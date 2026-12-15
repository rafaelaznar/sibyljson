/* sibyljson · engine · 10-sql (index.html 11347-16968) */
"use strict";

    /* =====================================================================
       5 · SQL ENGINE
       5.1 errors · 5.2 lexer · 5.3 parser · 5.4 validator ·
       5.5 planner · 5.6 executor
       ===================================================================== */

    /* --- 5.1 SQL errors -------------------------------------------------- */

    /** Syntax error with position, underlined snippet and suggestion. */
    class SqlParseError extends Error {
      constructor(message, details) {
        super(message);
        this.name = "SqlParseError";
        const info = details || {};
        this.line = info.line === undefined ? null : info.line;
        this.col = info.col === undefined ? null : info.col;
        this.snippet = info.snippet || "";
        this.hint = info.hint || "";
      }
    }

    /** Semantic validation error (tables, columns, aggregates…). */
    class SqlValidationError extends Error {
      constructor(message, details) {
        super(message);
        this.name = "SqlValidationError";
        const info = details || {};
        this.snippet = info.snippet || "";
        this.hint = info.hint || "";
      }
    }

    /** Error while running (an invalid operation on a row). */
    class SqlRuntimeError extends Error {
      constructor(message, details) {
        super(message);
        this.name = "SqlRuntimeError";
        const info = details || {};
        this.hint = info.hint || "";
        this.rowIndex = info.rowIndex === undefined ? null : info.rowIndex;
      }
    }

    /** Snippet of the error line with a caret on the given column. */
    function sqlSnippet(sql, line, col) {
      if (!line || !col) {
        return "";
      }
      const lines = String(sql).split(/\r?\n/);
      const source = lines[line - 1];
      if (source === undefined) {
        return "";
      }
      const caretAt = Math.min(Math.max(col - 1, 0), source.length);
      return `${source}\n${" ".repeat(caretAt)}^`;
    }

    /** Closest candidate (edit distance ≤ 2) or null. */
    function suggestFrom(value, candidates) {
      const upper = String(value).toUpperCase();
      let best = null;
      let bestDistance = 3;
      candidates.forEach((candidate) => {
        const distance = Utils.levenshtein(upper, String(candidate).toUpperCase());
        if (distance < bestDistance) {
          best = candidate;
          bestDistance = distance;
        }
      });
      return best;
    }

    /* --- 5.2 Lexer ------------------------------------------------------- */

    /** Reserved words of the dialect (compared in upper case).
     *  INTERSECT and EXCEPT are reserved because they separate full queries,
     *  just like UNION: they cannot be used as bare names (write [intersect]). */
    const SQL_KEYWORDS = [
      "SELECT", "DISTINCT", "UNION", "INTERSECT", "EXCEPT", "FROM", "AS", "INNER", "LEFT", "RIGHT", "OUTER", "JOIN", "ON",
      "WHERE", "GROUP", "BY", "HAVING", "ORDER", "ASC", "DESC", "NULLS", "FIRST",
      "LAST", "LIMIT", "OFFSET", "AND", "OR", "NOT", "NULL", "TRUE", "FALSE",
      "IS", "IN", "BETWEEN", "LIKE", "ESCAPE", "EXISTS", "ANY", "SOME", "ALL",
      "CASE", "WHEN", "THEN", "ELSE", "END",
    ];

    /** Turns the SQL text into tokens with line and column. */
    class SqlLexer {
      constructor(sql) {
        this.sql = String(sql);
        this.pos = 0;
        this.line = 1;
        this.col = 1;
        this.tokens = [];
      }

      tokenize() {
        while (this.pos < this.sql.length) {
          const char = this.sql[this.pos];
          if (char === " " || char === "\t" || char === "\r" || char === "\n") {
            this.advance();
            continue;
          }
          if (char === "-" && this.sql[this.pos + 1] === "-") {
            this.skipLineComment();
            continue;
          }
          if (char === "/" && this.sql[this.pos + 1] === "*") {
            this.skipBlockComment();
            continue;
          }
          if (char === "'" || char === '"') {
            this.readString(char);
            continue;
          }
          if (char === "[") {
            this.readBracketIdentifier();
            continue;
          }
          if (char === "{" && this.sql[this.pos + 1] === "{") {
            this.readParameter();
            continue;
          }
          if (/[0-9]/.test(char) || (char === "." && /[0-9]/.test(this.sql[this.pos + 1] || ""))) {
            this.readNumber();
            continue;
          }
          if (/[\p{L}_]/u.test(char)) {
            this.readWord();
            continue;
          }
          this.readPunct();
        }
        this.tokens.push({ type: "eof", value: "", raw: "", line: this.line, col: this.col, start: this.pos, end: this.pos });
        return this.tokens;
      }

      /** Current position, for error messages. */
      mark() {
        return { line: this.line, col: this.col, pos: this.pos };
      }

      /** Moves one character on, updating line and column. */
      advance() {
        if (this.sql[this.pos] === "\n") {
          this.line += 1;
          this.col = 1;
        } else {
          this.col += 1;
        }
        this.pos += 1;
      }

      pushToken(type, value, raw, start) {
        this.tokens.push({ type, value, raw, line: start.line, col: start.col, start: start.pos, end: this.pos });
      }

      /** Line comment: -- up to the end of the line. */
      skipLineComment() {
        while (this.pos < this.sql.length && this.sql[this.pos] !== "\n") {
          this.advance();
        }
      }

      /** Block comment: /* … *\/ (an error when it is not closed). */
      skipBlockComment() {
        const start = this.mark();
        this.advance();
        this.advance();
        while (this.pos < this.sql.length) {
          if (this.sql[this.pos] === "*" && this.sql[this.pos + 1] === "/") {
            this.advance();
            this.advance();
            return;
          }
          this.advance();
        }
        throw new SqlParseError(I18n.t("sqlLexer.unclosedBlockComment"), {
          line: start.line,
          col: start.col,
          snippet: sqlSnippet(this.sql, start.line, start.col),
          hint: I18n.t("sqlLexer.closeCommentHint"),
        });
      }

      /** Text string between single or double quotes; the quote is escaped
       *  by doubling it ('' or ""). */
      readString(quote) {
        const start = this.mark();
        this.advance();
        let value = "";
        while (this.pos < this.sql.length) {
          const char = this.sql[this.pos];
          if (char === quote) {
            if (this.sql[this.pos + 1] === quote) {
              value += quote;
              this.advance();
              this.advance();
              continue;
            }
            this.advance();
            this.pushToken("string", value, value, start);
            return;
          }
          value += char;
          this.advance();
        }
        const type = quote === "'" ? I18n.t("sqlLexer.singleQuote") : I18n.t("sqlLexer.doubleQuote");
        throw new SqlParseError(I18n.t("sqlLexer.unclosedString"), {
          line: start.line,
          col: start.col,
          snippet: sqlSnippet(this.sql, start.line, start.col),
          hint: I18n.t("sqlLexer.closeStringHint", { quoteType: type }),
        });
      }

      /** Identifier between brackets ([name]), for names with spaces. */
      readBracketIdentifier() {
        const start = this.mark();
        this.advance();
        let value = "";
        while (this.pos < this.sql.length) {
          const char = this.sql[this.pos];
          if (char === "]") {
            this.advance();
            this.pushToken("identifier", value, value, start);
            return;
          }
          value += char;
          this.advance();
        }
        throw new SqlParseError(I18n.t("sqlLexer.unclosedBracketName"), {
          line: start.line,
          col: start.col,
          snippet: sqlSnippet(this.sql, start.line, start.col),
          hint: I18n.t("sqlLexer.closeNameHint"),
        });
      }

      /** Parameter between double braces: {{ … }}. Its content is one of
       *  the forms accepted by SqlParams (a range, a SELECT or a name). */
      readParameter() {
        const start = this.mark();
        this.advance();
        this.advance();
        let value = "";
        while (this.pos < this.sql.length) {
          if (this.sql[this.pos] === "}" && this.sql[this.pos + 1] === "}") {
            this.advance();
            this.advance();
            this.pushToken("param", value.trim(), value, start);
            return;
          }
          value += this.sql[this.pos];
          this.advance();
        }
        throw new SqlParseError(I18n.t("params.unterminated", { raw: value.trim() }), {
          line: start.line,
          col: start.col,
          snippet: sqlSnippet(this.sql, start.line, start.col),
          hint: I18n.t("params.unterminatedHint"),
        });
      }

      /** Whole or decimal number, with a dot. */
      readNumber() {
        const start = this.mark();
        let text = "";
        while (this.pos < this.sql.length && /[0-9]/.test(this.sql[this.pos])) {
          text += this.sql[this.pos];
          this.advance();
        }
        if (this.sql[this.pos] === ".") {
          text += ".";
          this.advance();
          while (this.pos < this.sql.length && /[0-9]/.test(this.sql[this.pos])) {
            text += this.sql[this.pos];
            this.advance();
          }
        }
        this.pushToken("number", Number(text), text, start);
      }

      /** Word: reserved word or identifier. */
      readWord() {
        const start = this.mark();
        let text = "";
        while (this.pos < this.sql.length && /[\p{L}\p{N}_]/u.test(this.sql[this.pos])) {
          text += this.sql[this.pos];
          this.advance();
        }
        const upper = text.toUpperCase();
        if (SQL_KEYWORDS.includes(upper)) {
          this.pushToken("keyword", upper, text, start);
        } else {
          this.pushToken("identifier", text, text, start);
        }
      }

      /** Operators, brackets and separators. */
      readPunct() {
        const start = this.mark();
        const two = this.sql.slice(this.pos, this.pos + 2);
        if (["<=", ">=", "<>", "!=", "==", "||"].includes(two)) {
          this.advance();
          this.advance();
          this.pushToken("punct", two, two, start);
          return;
        }
        const one = this.sql[this.pos];
        if (",.()*+-/%<>=;".includes(one)) {
          this.advance();
          this.pushToken("punct", one, one, start);
          return;
        }
        throw new SqlParseError(I18n.t("sqlLexer.invalidChar", { char: one }), {
          line: start.line,
          col: start.col,
          snippet: sqlSnippet(this.sql, start.line, start.col),
          hint: I18n.t("sqlLexer.invalidCharHint"),
        });
      }
    }

    /* --- 5.2b Renaming columns and tables in the SQL -------------------- */

    /** Rewrites in the SQL the references to a column or a table that has
     *  been renamed, so the queries of the project keep working. */
    const SqlRename = {
      /** Words that close the table block of the FROM/JOIN. UNION, INTERSECT
       *  and EXCEPT close it too: the SELECT that follows brings its own FROM. */
      SOURCE_END_KEYWORDS: ["ON", "WHERE", "GROUP", "HAVING", "ORDER", "LIMIT", "OFFSET", "UNION", "INTERSECT", "EXCEPT"],

      /** Token indexes of a VALUES source that the analysis of the FROM must
       *  ignore: the word VALUES, its rows and the optional column alias list.
       *  They are data, not tables or source aliases. A PIVOT also writes
       *  VALUES, now as the measure clause after the axes; what follows is a
       *  measure, not a parenthesised row, so it is left alone.
       *
       *  A row may hold a subquery (`(VALUES ((SELECT … FROM t)))`). That
       *  subquery is SQL, not data: its tokens are left visible so that
       *  analyzeSql reads its FROM/JOIN and the dependencies of `t` do not
       *  disappear. Only the row framing and the literal part are ignored. */
      valuesTokenIndexes(tokens) {
        const ignored = new Set();
        const columns = new Set();
        const aliases = new Set();
        // The VALUES of a PIVOT is the measure clause, not a source. The
        // table block and the derived sources end at the first top-level
        // ROWS; a VALUES after it is never a source.
        const isPivot = Boolean(tokens[0] && tokens[0].type !== "eof"
          && String(tokens[0].value).toUpperCase() === "PIVOT");
        let pivotRows = -1;
        if (isPivot) {
          let depth = 0;
          for (let position = 0; position < tokens.length; position += 1) {
            const token = tokens[position];
            if (token.type === "punct" && token.value === "(") {
              depth += 1;
            } else if (token.type === "punct" && token.value === ")") {
              depth -= 1;
            } else if (depth === 0 && token.type === "identifier"
              && String(token.value).toUpperCase() === "ROWS") {
              pivotRows = position;
              break;
            }
          }
        }
        tokens.forEach((token, index) => {
          if (token.type !== "identifier" || String(token.value).toUpperCase() !== "VALUES") {
            return;
          }
          if (pivotRows >= 0 && index > pivotRows) {
            return;
          }
          // A source alias named values is not a VALUES source. Without this
          // check, `(VALUES …) AS values (a)` made the alias look like a
          // second source and its qualified columns were renamed as tables.
          const previous = tokens[index - 1];
          if (previous && previous.type === "keyword" && previous.value === "AS") {
            return;
          }
          let cursor = index + 1;
          /** Does the parenthesis at `position` open a subquery? */
          const startsSubquery = (position) => {
            const open = tokens[position];
            const next = tokens[position + 1];
            return Boolean(open && next
              && open.type === "punct" && open.value === "("
              && ((next.type === "keyword" && next.value === "SELECT")
                || (next.type === "identifier" && String(next.value).toUpperCase() === "VALUES")));
          };
          const skipParentheses = () => {
            if (!(tokens[cursor] && tokens[cursor].type === "punct" && tokens[cursor].value === "(")) {
              return false;
            }
            // The parenthesis that frames the row is always data. Subqueries
            // found inside it are skipped without being added to `ignored`.
            ignored.add(cursor);
            let depth = 1;
            cursor += 1;
            while (cursor < tokens.length) {
              const current = tokens[cursor];
              if (current.type === "eof") {
                return false;
              }
              if (startsSubquery(cursor)) {
                let subDepth = 0;
                while (cursor < tokens.length) {
                  const inner = tokens[cursor];
                  if (inner.type === "eof") {
                    return false;
                  }
                  if (inner.type === "punct" && inner.value === "(") {
                    subDepth += 1;
                  } else if (inner.type === "punct" && inner.value === ")") {
                    subDepth -= 1;
                    if (subDepth === 0) {
                      cursor += 1;
                      break;
                    }
                  }
                  cursor += 1;
                }
                if (subDepth !== 0) {
                  return false;
                }
                continue;
              }
              ignored.add(cursor);
              if (current.type === "punct" && current.value === "(") {
                depth += 1;
              } else if (current.type === "punct" && current.value === ")") {
                depth -= 1;
                if (depth === 0) {
                  cursor += 1;
                  return true;
                }
              }
              cursor += 1;
            }
            return false;
          };
          const firstRowStart = cursor;
          if (!skipParentheses()) {
            return;
          }
          // Whole number of columns of the first row: what a bare comma at
          // depth 1 separates. It gives the default names column1, column2…
          let depth = 0;
          let width = 1;
          for (let position = firstRowStart; position < cursor; position += 1) {
            const current = tokens[position];
            if (current.type === "punct" && current.value === "(") {
              depth += 1;
            } else if (current.type === "punct" && current.value === ")") {
              depth -= 1;
            } else if (current.type === "punct" && current.value === "," && depth === 1) {
              width += 1;
            }
          }
          while (tokens[cursor] && tokens[cursor].type === "punct" && tokens[cursor].value === ",") {
            const comma = cursor;
            cursor += 1;
            if (!skipParentheses()) {
              cursor = comma;
              break;
            }
            ignored.add(comma);
          }
          // A derived values source closes its parenthesis and may declare an
          // alias with its own list of column names: `(VALUES …) AS t (a, b)`.
          let after = cursor;
          let declared = false;
          if (tokens[after] && tokens[after].type === "punct" && tokens[after].value === ")") {
            after += 1;
            if (tokens[after] && tokens[after].type === "keyword" && tokens[after].value === "AS") {
              after += 1;
              if (tokens[after] && tokens[after].type === "identifier") {
                aliases.add(String(tokens[after].value).toLowerCase());
                after += 1;
                if (tokens[after] && tokens[after].type === "punct" && tokens[after].value === "(") {
                  declared = true;
                  let aliasDepth = 0;
                  for (; after < tokens.length; after += 1) {
                    const current = tokens[after];
                    if (current.type === "eof") {
                      break;
                    }
                    ignored.add(after);
                    if (current.type === "punct" && current.value === "(") {
                      aliasDepth += 1;
                    } else if (current.type === "punct" && current.value === ")") {
                      aliasDepth -= 1;
                      if (aliasDepth === 0) {
                        break;
                      }
                    } else if (current.type === "identifier" && aliasDepth === 1) {
                      columns.add(String(current.value).toLowerCase());
                    }
                  }
                }
              }
            }
          }
          if (!declared) {
            for (let position = 1; position <= width; position += 1) {
              columns.add(`column${position}`);
            }
          }
          ignored.add(index);
        });
        return { ignored, columns, aliases };
      },

      /** Parses the SQL and works out what each identifier is: table name
       *  positions, identifiers of the FROM/JOIN block, declared aliases (of
       *  table and of output) and keys of the ORDER BY. Everything comes from
       *  the text itself: no structure is stored. */
      analyzeSql(tokens) {
        const tables = new Set();
        const enFuentes = new Set();
        const aliasFuente = new Set();
        const aliasOutput = new Set();
        const enOrden = new Set();
        const values = SqlRename.valuesTokenIndexes(tokens);
        const ignored = values.ignored;
        const isPivot = Boolean(tokens[0] && tokens[0].type !== "eof"
          && String(tokens[0].value).toUpperCase() === "PIVOT");
        let enTables = false;
        let esperandoTable = false;
        let esperandoAlias = false;
        let enOrderBy = false;
        // Open parentheses, with the source state that each one interrupts.
        // A subquery has its own FROM and, when it closes, the outer FROM/JOIN
        // block has to come back exactly as it was: otherwise a comma of the
        // surrounding expression would be read as a separator of tables.
        const opened = [];
        tokens.forEach((token, index) => {
          if (ignored.has(index)) {
            return;
          }
          // In a PIVOT query the table block ends at the first ROWS of the
          // axes. The identifiers that follow are dimensions, measures and
          // clauses, not table aliases. WHERE closes it already.
          if (isPivot && token.type === "identifier"
            && String(token.value).toUpperCase() === "ROWS"
            && enTables && opened.length === 0) {
            enTables = false;
            esperandoTable = false;
            esperandoAlias = false;
            return;
          }
          // A VALUES source ends the table block, except when VALUES is the
          // name of the source itself (`FROM values`) or an alias declared
          // with AS values.
          if (token.type === "identifier" && String(token.value).toUpperCase() === "VALUES"
            && !(enTables && esperandoTable)
            && !(tokens[index - 1] && tokens[index - 1].type === "keyword" && tokens[index - 1].value === "AS")) {
            enTables = false;
            esperandoTable = false;
            esperandoAlias = false;
            return;
          }
          if (token.type === "keyword") {
            if (token.value === "FROM" || token.value === "JOIN") {
              enTables = true;
              esperandoTable = true;
              esperandoAlias = false;
            } else if (token.value === "AS") {
              esperandoAlias = true;
            } else if (SqlRename.SOURCE_END_KEYWORDS.includes(token.value)) {
              enTables = false;
              esperandoTable = false;
              esperandoAlias = false;
            }
            if (token.value === "ORDER") {
              enOrderBy = true;
            } else if (token.value === "LIMIT" || token.value === "OFFSET") {
              enOrderBy = false;
            }
            return;
          }
          if (token.type !== "identifier") {
            if (token.type === "punct" && token.value === "(") {
              // A parenthesis that starts a derived source is opened while a
              // table is awaited; after it closes, its alias comes next. Any
              // other parenthesis (a scalar/IN/EXISTS subquery, a function
              // call…) only interrupts the source block for its own interior.
              opened.push({
                enTables,
                esperandoTable,
                esperandoAlias,
                derived: enTables && esperandoTable,
              });
              enTables = false;
              esperandoTable = false;
              esperandoAlias = false;
            } else if (token.type === "punct" && token.value === ")") {
              const previous = opened.pop();
              if (previous) {
                if (previous.derived) {
                  // The derived source closes: what follows is its alias.
                  enTables = true;
                  esperandoTable = false;
                  esperandoAlias = true;
                } else {
                  enTables = previous.enTables;
                  esperandoTable = previous.esperandoTable;
                  esperandoAlias = previous.esperandoAlias;
                }
              }
            } else if (enTables && token.type === "punct" && token.value === ",") {
              esperandoTable = true;
              esperandoAlias = false;
            }
            return;
          }
          if (esperandoAlias) {
            if (enTables) {
              enFuentes.add(index);
              aliasFuente.add(token.value.toLowerCase());
            } else {
              aliasOutput.add(token.value.toLowerCase());
            }
            esperandoAlias = false;
            return;
          }
          if (enTables) {
            enFuentes.add(index);
            if (esperandoTable) {
              tables.add(index);
              esperandoTable = false;
            }
            esperandoAlias = true;
            return;
          }
          if (enOrderBy) {
            enOrden.add(index);
          }
        });
        return {
          tables,
          enFuentes,
          aliasFuente,
          aliasOutput,
          alias: new Set([...aliasFuente, ...aliasOutput]),
          enOrden,
          values: ignored,
          valuesColumns: values.columns,
          valuesAliases: values.aliases,
        };
      },

      /** Token indexes that are references to the column `name`. */
      columnRefs(tokens, info, name) {
        const buscado = String(name).toLowerCase();
        const refs = [];
        tokens.forEach((token, index) => {
          if (token.type !== "identifier" || token.value.toLowerCase() !== buscado) {
            return;
          }
          if (info.enFuentes.has(index) || info.values.has(index)) {
            return;
          }
          if (info.valuesColumns.has(buscado)) {
            const before = tokens[index - 1];
            if (!before || before.type !== "punct" || before.value !== ".") {
              return;
            }
            const qualifier = tokens[index - 2];
            if (qualifier && qualifier.type === "identifier"
              && info.valuesAliases.has(String(qualifier.value).toLowerCase())) {
              return;
            }
          }
          const previous = tokens[index - 1];
          if (previous && previous.type === "keyword" && previous.value === "AS") {
            return;
          }
          if (info.enOrden.has(index) && info.aliasOutput.has(buscado)) {
            return;
          }
          refs.push(index);
        });
        return refs;
      },

      /** Token indexes that are references to the table `name`. */
      tableRefs(tokens, info, name) {
        const buscado = String(name).toLowerCase();
        const refs = [];
        tokens.forEach((token, index) => {
          if (token.type !== "identifier" || token.value.toLowerCase() !== buscado) {
            return;
          }
          if (info.values.has(index)) {
            return;
          }
          const next = tokens[index + 1];
          const cualifica = Boolean(next && next.type === "punct" && next.value === ".");
          if (!info.tables.has(index) && !(cualifica && !info.alias.has(buscado))) {
            return;
          }
          refs.push(index);
        });
        return refs;
      },

      /** Rewrites in the text the references given by their indexes. A name
       *  that cannot be written on its own (spaces, reserved word…) goes
       *  between brackets, or the SQL would stop making sense. */
      rewriteRefs(source, tokens, refs, newName) {
        let result = "";
        let copiado = 0;
        refs.forEach((index) => {
          const token = tokens[index];
          const text = source[token.start] === "[" ? `[${newName}]` : Utils.sqlIdentifier(newName);
          result += source.slice(copiado, token.start) + text;
          copiado = token.end;
        });
        return result + source.slice(copiado);
      },

      /** Last readings of SQL texts, keyed by the text itself: the analysis of
       *  the same query is asked for several times in a repaint (the usage
       *  graph, the tips and even a rename), and tokenising it again is the
       *  expensive part. The parsed object is shared and must be read, never
       *  changed. */
      parseCache: new Map(),

      /** How many SQL texts the cache keeps; the oldest one leaves first. */
      PARSE_CACHE_MAX: 2000,

      /** Tokens and analysis of a SQL, or null when it cannot be read (a half-
       *  written query must not stop renaming or deleting in the rest of the
       *  project: it is simply left alone and not counted). */
      parse(sql) {
        const source = String(sql);
        if (SqlRename.parseCache.has(source)) {
          return SqlRename.parseCache.get(source);
        }
        let parsed;
        try {
          const tokens = new SqlLexer(source).tokenize();
          parsed = { source, tokens, info: SqlRename.analyzeSql(tokens) };
        } catch (err) {
          if (!(err instanceof SqlParseError)) {
            throw err;
          }
          parsed = null;
        }
        SqlRename.parseCache.set(source, parsed);
        if (SqlRename.parseCache.size > SqlRename.PARSE_CACHE_MAX) {
          SqlRename.parseCache.delete(SqlRename.parseCache.keys().next().value);
        }
        return parsed;
      },

      /** Does the SQL text carry that name at all? A name is always written
       *  with its own letters (between brackets or not), so a text without
       *  them cannot reference it: this cheap test keeps the queries that have
       *  nothing to do with a rename from being read (tokenised and analysed). */
      mentions(sql, name) {
        return String(sql).toLowerCase().includes(String(name).toLowerCase());
      },

      /** The text with the trimmed part `from` replaced by `to`. */
      replaceTrimmed(text, from, to) {
        const index = String(text).indexOf(from);
        return index < 0 ? text : String(text).slice(0, index) + to + String(text).slice(index + from.length);
      },

      /** Does the SQL use the column, either outside or inside a {{ … }}? */
      usesColumn(sql, name) {
        const parsed = SqlRename.parse(sql);
        if (parsed && SqlRename.columnRefs(parsed.tokens, parsed.info, name).length > 0) {
          return true;
        }
        return SqlParams.paramSpans(sql).some((span) => {
          const info = SqlParams.describe(span.raw);
          return info.kind === "subquery" && SqlRename.usesColumn(info.sql, name);
        });
      },

      /** Does the SQL use the table, either outside or inside a {{ … }}? */
      usesTable(sql, name) {
        const buscado = String(name).toLowerCase();
        const parsed = SqlRename.parse(sql);
        if (parsed && SqlRename.tableRefs(parsed.tokens, parsed.info, name).length > 0) {
          return true;
        }
        return SqlParams.paramSpans(sql).some((span) => {
          const info = SqlParams.describe(span.raw);
          if (info.kind === "reference" && info.name.toLowerCase() === buscado) {
            return true;
          }
          return info.kind === "subquery" && SqlRename.usesTable(info.sql, name);
        });
      },

      /** Replaces the references to the column `oldName` with `newName`.
       *  It only touches identifiers — never texts or comments —, it leaves the
       *  table names and their FROM/JOIN aliases alone, it respects output
       *  aliases (AS name) and it does not confuse with the column an ORDER BY
       *  pointing at an alias. When the name was between brackets, they are
       *  kept. A SQL that cannot be read comes back unchanged. The parameters
       *  of the SQL are rewritten too: their SELECTs read columns.
       *
       *  With a `scope` ({ project, table }) it only rewrites the references
       *  that belong to that table's field: another table may have a field with
       *  the same name, and that one is a different column. Without it, every
       *  reference to the name is rewritten, which is what a name that is not a
       *  column of any table (a global alias, a PIVOT measure…) needs. */
      renameColumn(sql, oldName, newName, scope) {
        return SqlRename.renameColumnForField(sql, oldName, newName, scope).sql;
      },

      /** Writes `newName` in the given places, between brackets when the old
       *  name was written that way or the new one needs them. */
      rewriteColumnSpans(source, spans, newName) {
        let result = "";
        let cursor = 0;
        spans.forEach((span) => {
          const text = source[span.start] === "[" ? `[${newName}]` : Utils.sqlIdentifier(newName);
          result += source.slice(cursor, span.start) + text;
          cursor = span.end;
        });
        return result + source.slice(cursor);
      },

      /** The rename itself: returns the new SQL and whether the assert column
       *  names have to follow the field (they do not when the query returns
       *  that name through an alias, which keeps its own name). */
      renameColumnForField(sql, oldName, newName, scope) {
        const buscado = String(oldName).toLowerCase();
        const conParametros = SqlParams.rewriteText(sql, (content) => {
          const info = SqlParams.describe(content);
          if (info.kind !== "subquery") {
            return content;
          }
          const renamed = SqlRename.renameColumn(info.sql, oldName, newName, scope);
          return renamed === info.sql ? content : SqlRename.replaceTrimmed(content, info.sql, renamed);
        }, false);
        if (!scope) {
          const parsed = SqlRename.parse(conParametros);
          if (!parsed) {
            return { sql: String(sql), follows: false };
          }
          const refs = SqlRename.columnRefs(parsed.tokens, parsed.info, oldName);
          return {
            sql: SqlRename.rewriteRefs(parsed.source, parsed.tokens, refs, newName),
            follows: !parsed.info.aliasOutput.has(buscado),
          };
        }
        const context = SqlRename.renameContext(scope, oldName);
        const analysis = SqlRename.renameAnalysis(conParametros, context);
        if (!analysis) {
          // A PIVOT is not a SELECT: its columns are rewritten by name, and
          // only in the queries that can only be reading the field here.
          const updated = SqlRename.renameColumnByName(conParametros, oldName, newName, scope.table, scope.project);
          const parsed = SqlRename.parse(conParametros);
          return {
            sql: updated,
            follows: Boolean(parsed) && !parsed.info.aliasOutput.has(buscado),
          };
        }
        return {
          sql: analysis.spans.length === 0 ? conParametros : SqlRename.rewriteColumnSpans(conParametros, analysis.spans, newName),
          follows: analysis.produced && !analysis.shadowed,
        };
      },

      /** What is being renamed and the answers already worked out for the
       *  queries read as tables during this same rename. Nothing is run. */
      renameContext(scope, oldName) {
        const key = String(oldName).toLowerCase();
        if (scope.context && scope.context.oldName === key && scope.context.project === scope.project) {
          return scope.context;
        }
        const context = {
          project: scope.project,
          table: scope.table,
          oldName: key,
          views: new Map(),
          labels: new Map(),
          changes: new Map(),
        };
        scope.context = context;
        return context;
      },

      /** Reads the SQL and works out which references belong to the renamed
       *  field and where each one is written. Null when the SQL cannot be read
       *  as a SELECT (a PIVOT). Nothing is run. */
      renameAnalysis(sql, context) {
        let parser;
        let ast;
        try {
          parser = new SqlParser(sql, { spans: true });
          ast = parser.parse();
        } catch (err) {
          if (!(err instanceof SqlParseError)) {
            throw err;
          }
          return null;
        }
        const seen = new Set();
        const spans = [];
        SqlRename.collectRenames(ast, context, (node) => {
          const span = parser.spans.get(node);
          if (!span) {
            return;
          }
          const key = `${span.start}:${span.end}`;
          if (!seen.has(key)) {
            seen.add(key);
            spans.push(span);
          }
        });
        spans.sort((left, right) => left.start - right.start);
        const labels = SqlRename.outputLabelsOf(ast, context);
        return { spans, produced: labels.produced, shadowed: labels.shadowed };
      },

      /** Sources of a SELECT as the project knows them: a table (with its
       *  fields), a query read as a table (with the columns it returns), a
       *  derived table or a VALUES list (with its aliases). */
      sourcesOfQuery(query, context) {
        return [query.from].concat(query.joins || [])
          .filter(Boolean)
          .map((ref) => SqlRename.sourceOfRef(ref, context));
      },

      sourceOfRef(ref, context) {
        if (ref.subquery) {
          return {
            kind: "derived",
            ast: ref.subquery,
            alias: String(ref.alias || "").toLowerCase(),
            fields: SqlRename.labelsOfQuery(ref.subquery, context),
          };
        }
        if (ref.values) {
          const width = ref.values.length > 0 ? ref.values[0].length : 0;
          const declared = ref.columnAliases || [];
          const names = new Set();
          for (let index = 0; index < width; index += 1) {
            names.add(String(declared[index] || `column${index + 1}`).toLowerCase());
          }
          return { kind: "values", alias: String(ref.alias || "values").toLowerCase(), fields: names };
        }
        const name = ref.table === undefined || ref.table === null ? "" : String(ref.table);
        const alias = String(ref.alias || name).toLowerCase();
        const buscado = name.toLowerCase();
        const table = (context.project.tables || []).find(
          (candidate) => candidate.name.toLowerCase() === buscado,
        );
        if (table) {
          return {
            kind: "table",
            table: table,
            alias: alias,
            fields: new Set(table.fields.map((field) => field.name.toLowerCase())),
          };
        }
        const query = (context.project.queries || []).find(
          (candidate) => candidate.name.toLowerCase() === buscado,
        );
        if (query) {
          return { kind: "view", query: query, alias: alias, fields: SqlRename.queryLabels(query, context) };
        }
        // A script or a source that is not in the project: its columns cannot
        // be attributed, so nothing of it is renamed.
        return { kind: "unknown", alias: alias, fields: new Set() };
      },

      /** AST of a query of the project, or null when it cannot be read. */
      astOfQuery(query, context) {
        const key = String(query.name).toLowerCase();
        if (context.views.has(key)) {
          return context.views.get(key);
        }
        let ast = null;
        try {
          ast = new SqlParser(query.sql).parse();
        } catch (err) {
          if (!(err instanceof SqlParseError)) {
            throw err;
          }
        }
        context.views.set(key, ast);
        return ast;
      },

      /** Columns a query read as a table returns, lower case. A query that
       *  reads itself gives no columns (the circle is not followed). */
      queryLabels(query, context) {
        const key = String(query.name).toLowerCase();
        if (context.labels.has(key)) {
          return context.labels.get(key);
        }
        context.labels.set(key, new Set());
        const labels = SqlRename.labelsOfQuery(SqlRename.astOfQuery(query, context), context);
        context.labels.set(key, labels);
        return labels;
      },

      labelsOfQuery(ast, context) {
        if (!ast) {
          return new Set();
        }
        if (ast.type === "setop") {
          return SqlRename.labelsOfQuery(ast.left, context);
        }
        const sources = SqlRename.sourcesOfQuery(ast, context);
        const labels = new Set();
        (ast.columns || []).forEach((column) => {
          if (column.alias) {
            labels.add(String(column.alias).toLowerCase());
            return;
          }
          const expr = column.expr;
          if (expr.type === "star") {
            const expanded = expr.table === undefined
              ? sources
              : sources.filter((source) => source.alias === String(expr.table).toLowerCase());
            expanded.forEach((source) => source.fields.forEach((field) => labels.add(field)));
            return;
          }
          if (expr.type === "column") {
            labels.add(String(expr.name).toLowerCase());
          }
        });
        return labels;
      },

      /** Source a column reads from, as the validator resolves it: the
       *  qualifier first and then the nearest scope that has the name. Null
       *  when it is ambiguous or unknown: nothing is renamed then. */
      resolveColumnSource(node, sources, outer) {
        const scopes = [sources].concat(outer || []);
        const buscado = String(node.name).toLowerCase();
        if (node.table) {
          const qualifier = String(node.table).toLowerCase();
          for (const scope of scopes) {
            const found = scope.find((source) => source.alias === qualifier);
            if (found) {
              return found;
            }
          }
          return null;
        }
        for (const scope of scopes) {
          const matches = scope.filter((source) => source.fields.has(buscado));
          if (matches.length === 0) {
            continue;
          }
          return matches.length === 1 ? matches[0] : null;
        }
        return null;
      },

      /** Does the column `oldName` of that source take the new name? A table
       *  gives its own field; a query read as a table or a derived table gives
       *  the columns it returns under that name, when they come from the field
       *  and not from an alias. */
      sourceRenamesField(source, context) {
        if (!source) {
          return false;
        }
        if (source.kind === "table") {
          return source.table === context.table;
        }
        if (source.kind === "view") {
          return SqlRename.queryOutputChanges(source.query, context);
        }
        if (source.kind === "derived") {
          return SqlRename.outputChanges(source.ast, context);
        }
        return false;
      },

      queryOutputChanges(query, context) {
        const key = String(query.name).toLowerCase();
        if (context.changes.has(key)) {
          return context.changes.get(key);
        }
        context.changes.set(key, false);
        const changes = SqlRename.outputChanges(SqlRename.astOfQuery(query, context), context);
        context.changes.set(key, changes);
        return changes;
      },

      /** Does the query return, under the name of the field, a column that
       *  comes from that field? An output alias keeps its name, so it does not
       *  change; a star over the table does. */
      outputChanges(ast, context) {
        if (!ast) {
          return false;
        }
        if (ast.type === "setop") {
          return SqlRename.outputChanges(ast.left, context);
        }
        const sources = SqlRename.sourcesOfQuery(ast, context);
        let changes = false;
        (ast.columns || []).forEach((column) => {
          if (column.alias) {
            return;
          }
          const expr = column.expr;
          if (expr.type === "star") {
            const expanded = expr.table === undefined
              ? sources
              : sources.filter((source) => source.alias === String(expr.table).toLowerCase());
            if (expanded.some((source) => SqlRename.sourceRenamesField(source, context))) {
              changes = true;
            }
            return;
          }
          if (expr.type === "column" && String(expr.name).toLowerCase() === context.oldName) {
            if (SqlRename.sourceRenamesField(SqlRename.resolveColumnSource(expr, sources, []), context)) {
              changes = true;
            }
          }
        });
        return changes;
      },

      /** Does the query return the field under its own name? `produced` says so
       *  (a star that expands the table counts) and `shadowed` says whether an
       *  output alias takes that name, in which case the assert is left alone. */
      outputLabelsOf(ast, context) {
        let shadowed = false;
        const visit = (query) => {
          if (!query || typeof query !== "object") {
            return;
          }
          if (query.type === "setop") {
            visit(query.left);
            return;
          }
          (query.columns || []).forEach((column) => {
            if (column.alias && String(column.alias).toLowerCase() === context.oldName) {
              shadowed = true;
            }
          });
        };
        visit(ast);
        return { produced: SqlRename.outputChanges(ast, context), shadowed: shadowed };
      },

      /** Calls `visit` with every column node that belongs to the renamed
       *  field, the ones of the subqueries included, with the scopes the
       *  validator would use (the nearest one that has the name). */
      collectRenames(ast, context, visit) {
        const walkQuery = (query, outer) => {
          if (!query || typeof query !== "object") {
            return;
          }
          if (query.type === "setop") {
            walkQuery(query.left, outer);
            walkQuery(query.right, outer);
            // The ORDER BY of a set operation names the columns of the result,
            // which take their names from the left side: when that name changes,
            // the ORDER BY has to follow.
            if (SqlRename.outputChanges(query.left, context)) {
              (query.orderBy || []).forEach((item) => {
                const expr = item.expr;
                if (expr.type === "column" && !expr.table
                  && String(expr.name).toLowerCase() === context.oldName) {
                  visit(expr);
                }
              });
            }
            return;
          }
          const sources = SqlRename.sourcesOfQuery(query, context);
          const aliases = new Set((query.columns || [])
            .filter((column) => column.alias)
            .map((column) => String(column.alias).toLowerCase()));
          const walkExpression = (expr) => {
            if (!expr || typeof expr !== "object") {
              return;
            }
            if (expr.type === "column") {
              if (String(expr.name).toLowerCase() !== context.oldName) {
                return;
              }
              const source = SqlRename.resolveColumnSource(expr, sources, outer);
              if (SqlRename.sourceRenamesField(source, context)) {
                visit(expr);
              }
              return;
            }
            if (expr.type === "subquery") {
              walkQuery(expr.ast, [sources].concat(outer));
              return;
            }
            if (expr.query) {
              walkQuery(expr.query, [sources].concat(outer));
            }
            SqlValidator.childExpressions(expr).forEach(walkExpression);
          };
          (query.columns || []).forEach((column) => walkExpression(column.expr));
          [query.where, query.having].forEach(walkExpression);
          (query.joins || []).forEach((join) => walkExpression(join.on));
          (query.groupBy || []).forEach(walkExpression);
          (query.orderBy || []).forEach((item) => {
            // An ORDER BY that names an output alias points at that alias, not
            // at the column of the same name.
            if (item.expr.type === "column" && !item.expr.table
              && aliases.has(String(item.expr.name).toLowerCase())) {
              return;
            }
            walkExpression(item.expr);
          });
          [query.from].concat(query.joins || []).filter(Boolean).forEach((ref) => {
            if (ref.subquery) {
              walkQuery(ref.subquery, [sources].concat(outer));
            }
            (ref.values || []).forEach((row) => row.forEach(walkExpression));
          });
        };
        walkQuery(ast, []);
      },

      /** Every source the SQL reads, the SELECTs written in a parameter
       *  included. It reads the text: nothing is run. */
      eachSource(sql, project, visit) {
        const parsed = SqlRename.parse(sql);
        if (!parsed) {
          return;
        }
        parsed.info.tables.forEach((index) => {
          const source = ProjectGraph.resolveSqlSource(project, parsed.tokens[index].value);
          if (source) {
            visit(source);
          }
        });
        SqlParams.paramSpans(sql).forEach((span) => {
          const info = SqlParams.describe(span.raw);
          if (info.kind === "subquery") {
            SqlRename.eachSource(info.sql, project, visit);
            return;
          }
          if (info.kind !== "reference") {
            return;
          }
          const source = ProjectGraph.resolveSqlSource(project, info.name);
          if (source) {
            visit(source);
          }
        });
      },

      /** Does the query `name` read `table`, directly or through another query?
       *  It reads the SQL of the queries: nothing is run. */
      queryReadsTable(project, name, table, seen) {
        const key = String(name).toLowerCase();
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        const query = (project.queries || []).find((candidate) => candidate.name.toLowerCase() === key);
        if (!query) {
          return false;
        }
        let found = false;
        SqlRename.eachSource(query.sql, project, (source) => {
          if (source.kind === "table" && source.name === table.name) {
            found = true;
            return;
          }
          if (source.kind === "query" && SqlRename.queryReadsTable(project, source.name, table, seen)) {
            found = true;
          }
        });
        return found;
      },

      /** Rewrites the column by name in a query that cannot be read as a
       *  SELECT (a PIVOT, or a SQL the parser does not understand). It only
       *  touches the queries that can only be reading the field from `table`:
       *  the ones that read that table — or a query that reads it — and do not
       *  read another table with a field of that same name. */
      renameColumnByName(sql, oldName, newName, table, project) {
        const parsed = SqlRename.parse(sql);
        if (!parsed) {
          return String(sql);
        }
        const buscado = String(oldName).toLowerCase();
        let readsTable = false;
        let anotherOwner = false;
        SqlRename.eachSource(sql, project, (source) => {
          if (source.kind === "table") {
            const candidate = (project.tables || []).find((item) => item.name === source.name);
            if (candidate === table) {
              readsTable = true;
              return;
            }
            if (candidate && candidate.fields.some((field) => field.name.toLowerCase() === buscado)) {
              anotherOwner = true;
            }
            return;
          }
          if (source.kind === "query" && SqlRename.queryReadsTable(project, source.name, table, new Set())) {
            readsTable = true;
          }
        });
        if (!readsTable || anotherOwner) {
          return String(sql);
        }
        const refs = SqlRename.columnRefs(parsed.tokens, parsed.info, oldName);
        return SqlRename.rewriteRefs(parsed.source, parsed.tokens, refs, newName);
      },

      /** Renames the field of `table` in every query of the project: it
       *  rewrites the references that belong to that column — a field with the
       *  same name in another table is a different column and is left alone —
       *  and, in the queries that change, it also adjusts the assert column
       *  names (unless the query produces them with an alias, which is
       *  respected). The asserted values are not touched: renaming a field does
       *  not change the data. Returns how many queries changed. Only the
       *  queries that carry the name are read: the rest cannot use it.
       *
       *  `table` is the table itself or its name, and it must still have the
       *  old name of the field: call it before renaming the field in the
       *  table, or the queries will not resolve against it. */
      renameColumnInProject(project, table, oldName, newName) {
        if (newName === undefined) {
          throw new Error("renameColumnInProject needs the table of the field: renameColumnInProject(project, table, oldName, newName)");
        }
        const renamed = typeof table === "string" ? Model.findTable(project, table) : table;
        if (!renamed) {
          return 0;
        }
        const buscado = String(oldName).toLowerCase();
        const scope = { project, table: renamed };
        // Every query is read against the project as it is now: rewriting one
        // before reading the next would make the result depend on the order of
        // the list (the columns of a query read as a table would change).
        // A query that returns the column through a star does not write its
        // name in the SQL, so the asserted names are looked for too.
        const carriesAssert = (query) => Boolean(query.assert && query.assert.columns
          && query.assert.columns.some((name) => String(name).toLowerCase() === buscado));
        const updates = [];
        project.queries.forEach((query) => {
          if (!SqlRename.mentions(query.sql, oldName) && !carriesAssert(query)) {
            return;
          }
          const outcome = SqlRename.renameColumnForField(query.sql, oldName, newName, scope);
          if (outcome.sql !== query.sql || (outcome.follows && carriesAssert(query))) {
            updates.push({ query: query, outcome: outcome });
          }
        });
        updates.forEach((update) => {
          const query = update.query;
          query.sql = update.outcome.sql;
          if (query.assert && query.assert.columns && update.outcome.follows) {
            query.assert.columns = query.assert.columns.map((name) => (name.toLowerCase() === buscado ? newName : name));
          }
        });
        return updates.length;
      },

      /** Names of the queries that use the column (to warn before deleting it
       *  or to know what is left broken afterwards). Only the queries that
       *  carry the name are read. */
      queriesUsingField(project, fieldName) {
        return project.queries
          .filter((query) => SqlRename.mentions(query.sql, fieldName))
          .filter((query) => SqlRename.usesColumn(query.sql, fieldName))
          .map((query) => query.name);
      },

      /** Names of the queries that use the table. Only the queries that carry
       *  the name are read. */
      queriesUsingTable(project, tableName) {
        return project.queries
          .filter((query) => SqlRename.mentions(query.sql, tableName))
          .filter((query) => SqlRename.usesTable(query.sql, tableName))
          .map((query) => query.name);
      },

      /** Names in quotes, trimmed to `max` with an “and n more”. */
      listNames(names, max) {
        const limite = max === undefined ? 5 : max;
        const visibles = names.slice(0, limite).map((name) => `«${name}»`).join(", ");
        return names.length > limite ? I18n.t("sqlRename.andMore", { visibles: visibles, remaining: names.length - limite }) : visibles;
      },

      /** Replaces the references to the table `oldName` with `newName`: the
       *  uses in the FROM/JOIN and the qualified columns (table.field). It does
       *  not touch the aliases of the query, nor texts, nor comments. A SQL
       *  that cannot be read comes back unchanged. */
      renameTable(sql, oldName, newName) {
        // A SELECT written in a {{ … }} reads tables too, and a bare name in
        // the braces may point at the renamed object.
        const conParametros = SqlParams.rewriteText(sql, (content) => {
          const info = SqlParams.describe(content);
          if (info.kind === "reference" && info.name.toLowerCase() === String(oldName).toLowerCase()) {
            return SqlRename.replaceTrimmed(content, info.name, newName);
          }
          if (info.kind !== "subquery") {
            return content;
          }
          const renamed = SqlRename.renameTable(info.sql, oldName, newName);
          return renamed === info.sql ? content : SqlRename.replaceTrimmed(content, info.sql, renamed);
        }, false);
        const parsed = SqlRename.parse(conParametros);
        if (!parsed) {
          return String(sql);
        }
        const refs = SqlRename.tableRefs(parsed.tokens, parsed.info, oldName);
        return SqlRename.rewriteRefs(parsed.source, parsed.tokens, refs, newName);
      },

      /** Renames the table in every query of the project. The asserts need no
       *  adjustment: the output name of a column is the field's name, not the
       *  table's. Returns how many queries changed. Only the queries that
       *  carry the name are read: the rest cannot cite the table. */
      renameTableInProject(project, oldName, newName) {
        let changed = 0;
        project.queries.forEach((query) => {
          if (!SqlRename.mentions(query.sql, oldName)) {
            return;
          }
          const actualizado = SqlRename.renameTable(query.sql, oldName, newName);
          if (actualizado !== query.sql) {
            query.sql = actualizado;
            changed += 1;
          }
        });
        return changed;
      },
    };

    /* --- 5.3 Parser ------------------------------------------------------ */

    /** Recursive descent parser: SQL text → AST. */
    class SqlParser {
      /** `options.spans` asks the parser to remember where each column is
       *  written: renaming needs to rewrite exactly those references and
       *  nothing else. Off by default, so it costs nothing elsewhere. */
      constructor(sql, options) {
        this.sql = String(sql);
        this.tokens = new SqlLexer(this.sql).tokenize();
        this.index = 0;
        this.spans = options && options.spans ? new WeakMap() : null;
      }

      /** Parses the whole query. Throws SqlParseError when it is not valid. */
      parse() {
        const ast = this.parseQuery();
        this.matchPunct(";");
        const token = this.peek();
        if (token.type !== "eof") {
          throw this.expectedError(token, I18n.t("sqlParser.endOfQuery"));
        }
        return ast;
      }

      /** Parses a SELECT, a VALUES query or a chain of set operations
       *  (UNION, INTERSECT and EXCEPT, each with an optional ALL/DISTINCT
       *  quantifier), plus the ORDER BY and LIMIT of the whole result.
       *
       *  Set operators bind by precedence, as in the SQL standard: INTERSECT
       *  binds tighter than UNION and EXCEPT, and UNION and EXCEPT share one
       *  level and associate from the left. Thus
       *      A UNION B INTERSECT C EXCEPT D
       *  is read as (A UNION (B INTERSECT C)) EXCEPT D. */
      parseQuery() {
        let query = this.parseUnionExceptChain();
        const orderBy = [];
        if (this.matchKeyword("ORDER")) {
          this.expectKeyword("BY");
          orderBy.push(...this.parseOrderList());
        }
        let limit = null;
        let offset = null;
        if (this.matchKeyword("LIMIT")) {
          const first = this.expectNumber("LIMIT");
          if (this.matchPunct(",")) {
            offset = first;
            limit = this.expectNumber("LIMIT");
          } else {
            limit = first;
            if (this.matchKeyword("OFFSET")) {
              offset = this.expectNumber("OFFSET");
            }
          }
        }
        // In a set operation they order and cut the combined result; in a
        // single SELECT, that same result.
        query.orderBy = orderBy;
        query.limit = limit;
        query.offset = offset;
        return query;
      }

      /** UNION and EXCEPT chain: both have the same precedence and associate
       *  from the left. Every operand is an INTERSECT chain, which binds
       *  tighter, so the parser builds the tree the standard prescribes. */
      parseUnionExceptChain() {
        let query = this.parseIntersectChain();
        while (true) {
          const operator = this.parseSetOperator(["UNION", "EXCEPT"]);
          if (!operator) {
            return query;
          }
          const right = this.parseIntersectChain();
          query = SqlParser.setOperationNode(operator, query, right);
        }
      }

      /** INTERSECT chain: the tightest-binding set operator, also left
       *  associative. Its operands are plain SELECT/VALUES bodies. */
      parseIntersectChain() {
        let query = this.parseQueryBody();
        while (true) {
          const operator = this.parseSetOperator(["INTERSECT"]);
          if (!operator) {
            return query;
          }
          const right = this.parseQueryBody();
          query = SqlParser.setOperationNode(operator, query, right);
        }
      }

      /** Reads one set operator (UNION, INTERSECT or EXCEPT) and its optional
       *  ALL/DISTINCT quantifier. It returns null without consuming anything
       *  when the next token is not one of `operators`. The node is always of
       *  type "setop": `operator` ("union", "intersect" or "except") chooses
       *  the semantics and `all` keeps or removes the repeated rows. */
      parseSetOperator(operators) {
        const token = this.peek();
        if (token.type !== "keyword" || !operators.includes(token.value)) {
          return null;
        }
        this.next();
        const all = this.matchKeyword("ALL") !== null;
        if (!all) {
          this.matchKeyword("DISTINCT");
        }
        return { name: token.value.toLowerCase(), all };
      }

      /** AST node shared by every set operation. ORDER BY and LIMIT are
       *  filled in by parseQuery once the whole chain has been read. */
      static setOperationNode(operator, left, right) {
        return {
          type: "setop",
          operator: operator.name,
          all: operator.all,
          left,
          right,
          orderBy: [],
          limit: null,
          offset: null,
        };
      }

      /** A SELECT block or a VALUES list. Both are queries: they can be
       *  united, ordered and read as subqueries. */
      parseQueryBody() {
        if (this.isValuesWord(this.peek())) {
          return this.parseValuesQuery();
        }
        return this.parseSelect();
      }

      /** Is this token the word VALUES? It is not reserved: it only starts a
       *  VALUES query or a derived values source, so a table or a column may
       *  still be called «values». */
      isValuesWord(token) {
        return Boolean(token)
          && (token.type === "identifier" || token.type === "keyword")
          && String(token.value).toUpperCase() === "VALUES";
      }

      /** One SELECT block: everything up to HAVING (ORDER BY and LIMIT belong
       *  to the query that may combine several SELECTs). FROM is optional:
       *  without it the query works over a single row with no columns. */
      parseSelect() {
        this.expectKeyword("SELECT");
        const distinct = this.matchKeyword("DISTINCT") !== null;
        const columns = this.parseSelectList();
        const from = this.parseFrom();
        const joins = [];
        if (from) {
          while (this.matchPunct(",")) {
            const ref = this.parseTableRef(I18n.t("sqlParser.afterComma"));
            joins.push({
              kind: "inner",
              table: ref.table,
              alias: ref.alias,
              subquery: ref.subquery,
              values: ref.values,
              columnAliases: ref.columnAliases,
              on: null,
            });
          }
          while (true) {
            const join = this.tryParseJoin();
            if (!join) {
              break;
            }
            joins.push(join);
          }
        }
        const where = this.matchKeyword("WHERE") ? this.parseExpression() : null;
        let groupBy = [];
        if (this.matchKeyword("GROUP")) {
          this.expectKeyword("BY");
          groupBy = this.parseExpressionList();
        }
        const having = this.matchKeyword("HAVING") ? this.parseExpression() : null;
        return { type: "select", distinct, columns, from, joins, where, groupBy, having, orderBy: [], limit: null, offset: null };
      }

      parseSelectList() {
        const columns = [];
        do {
          let expr;
          if (this.matchPunct("*")) {
            expr = { type: "star" };
          } else {
            expr = this.parseExpression();
          }
          let alias = null;
          if (this.matchKeyword("AS")) {
            alias = this.expectIdentifierName(I18n.t("sqlParser.columnAlias"));
          }
          columns.push({ expr, alias });
        } while (this.matchPunct(","));
        return columns;
      }

      /** FROM table [AS alias]. Returns null when the SELECT has no FROM:
       *  aliases require AS so a misspelled word (for example WERE) is not
       *  taken for an alias. */
      parseFrom() {
        if (!this.matchKeyword("FROM")) {
          return null;
        }
        return this.parseTableRef(I18n.t("sqlParser.afterFrom"));
      }

      /** A VALUES query: `VALUES (expr, …), (expr, …)`. It is read as a
       *  SELECT * over a source of rows, so UNION, ORDER BY, LIMIT and the
       *  subqueries work the same as with any other query. The columns are
       *  named column1, column2… unless the source declares aliases. */
      parseValuesQuery() {
        const rows = this.parseValuesRows();
        return {
          type: "select",
          distinct: false,
          columns: [{ expr: { type: "star" }, alias: null }],
          from: { table: null, subquery: null, values: rows, alias: null, columnAliases: [] },
          joins: [],
          where: null,
          groupBy: [],
          having: null,
          orderBy: [],
          limit: null,
          offset: null,
        };
      }

      /** Rows of a VALUES list, already consumed the word VALUES. Every row
       *  is a parenthesised list of expressions and all rows must have the
       *  same number of columns. */
      parseValuesRows() {
        const start = this.peek();
        if (!this.isValuesWord(start)) {
          throw this.expectedError(start, "VALUES");
        }
        this.next();
        const rows = [];
        const starts = [];
        do {
          starts.push(this.peek());
          this.expectPunct("(");
          const row = [];
          if (!(this.peek().type === "punct" && this.peek().value === ")")) {
            do {
              row.push(this.parseExpression());
            } while (this.matchPunct(","));
          }
          if (row.length === 0) {
            throw this.expectedError(this.peek(), I18n.t("sqlParser.expression"));
          }
          this.expectPunct(")");
          rows.push(row);
        } while (this.matchPunct(","));
        const width = rows[0].length;
        rows.forEach((row, index) => {
          if (row.length !== width) {
            const where = starts[index];
            throw new SqlParseError(
              I18n.t("sqlParser.valuesRowWidth", { expected: width, found: row.length }),
              {
                line: where.line,
                col: where.col,
                snippet: sqlSnippet(this.sql, where.line, where.col),
              },
            );
          }
        });
        return rows;
      }

      /** Optional names after the alias of a values source:
       *  `(VALUES …) AS t (a, b)`. */
      parseColumnAliasList() {
        if (!this.matchPunct("(")) {
          return [];
        }
        const names = [];
        do {
          names.push(this.expectIdentifierName(I18n.t("sqlParser.valuesColumnAlias")));
        } while (this.matchPunct(","));
        this.expectPunct(")");
        return names;
      }

      /** Table reference with an optional alias: «table», «table AS alias»,
       *  «(SELECT …) AS alias» or «(VALUES …) AS alias (column, …)». */
      parseTableRef(contexto) {
        if (this.peek().type === "punct" && this.peek().value === "(") {
          this.next();
          let ref;
          if (this.isValuesWord(this.peek())) {
            ref = { table: null, subquery: null, values: this.parseValuesRows() };
          } else {
            const token = this.peek();
            if (!(token.type === "keyword" && token.value === "SELECT")) {
              throw this.expectedError(token, "SELECT");
            }
            ref = { table: null, subquery: this.parseQuery() };
          }
          this.expectPunct(")");
          if (!this.matchKeyword("AS")) {
            throw this.expectedError(this.peek(), I18n.t("sqlParser.derivedTableAlias"));
          }
          const alias = this.expectIdentifierName(I18n.t("sqlParser.tableAlias"));
          const columnAliases = ref.values ? this.parseColumnAliasList() : [];
          return Object.assign(ref, { alias, columnAliases });
        }
        const table = this.expectIdentifierName(I18n.t("sqlParser.tableName", { context: contexto }));
        let alias = null;
        if (this.matchKeyword("AS")) {
          alias = this.expectIdentifierName(I18n.t("sqlParser.tableAlias"));
        }
        return { table, alias };
      }

      /** Quantifier after a comparison: ANY, SOME (both «any») or ALL. */
      matchQuantifier() {
        const token = this.peek();
        if (token.type === "keyword" && ["ANY", "SOME", "ALL"].includes(token.value)) {
          this.next();
          return token.value === "ALL" ? "all" : "any";
        }
        return null;
      }

      /** «(SELECT …)» or «(VALUES …)» read as a subquery: returns the AST of
       *  the inner query. It is used for the predicates (IN, ANY/ALL, EXISTS)
       *  and the scalar subqueries. */
      parseSubquery() {
        this.expectPunct("(");
        const token = this.peek();
        if (!(token.type === "keyword" && token.value === "SELECT") && !this.isValuesWord(token)) {
          throw this.expectedError(token, "SELECT");
        }
        const ast = this.parseQuery();
        this.expectPunct(")");
        return ast;
      }

      tryParseJoin() {
        let kind = null;
        if (this.matchKeyword("INNER")) {
          kind = "inner";
          this.expectKeyword("JOIN");
        } else if (this.matchKeyword("LEFT")) {
          this.matchKeyword("OUTER");
          kind = "left";
          this.expectKeyword("JOIN");
        } else if (this.matchKeyword("RIGHT")) {
          this.matchKeyword("OUTER");
          kind = "right";
          this.expectKeyword("JOIN");
        } else if (this.matchKeyword("JOIN")) {
          kind = "inner";
        } else {
          return null;
        }
        const ref = this.parseTableRef(I18n.t("sqlParser.ofJoin"));
        this.expectKeyword("ON");
        const on = this.parseExpression();
        return { kind, table: ref.table, alias: ref.alias, subquery: ref.subquery, values: ref.values, columnAliases: ref.columnAliases, on };
      }

      parseOrderList() {
        const items = [];
        do {
          const expr = this.parseExpression();
          let direction = "asc";
          if (this.matchKeyword("ASC")) {
            direction = "asc";
          } else if (this.matchKeyword("DESC")) {
            direction = "desc";
          }
          let nulls = null;
          if (this.matchKeyword("NULLS")) {
            if (this.matchKeyword("FIRST")) {
              nulls = "first";
            } else {
              this.expectKeyword("LAST");
              nulls = "last";
            }
          }
          items.push({ expr, direction, nulls });
        } while (this.matchPunct(","));
        return items;
      }

      parseExpressionList() {
        const items = [];
        do {
          items.push(this.parseExpression());
        } while (this.matchPunct(","));
        return items;
      }

      parseExpression() {
        return this.parseOr();
      }

      parseOr() {
        let left = this.parseAnd();
        while (this.matchKeyword("OR")) {
          left = { type: "binary", op: "or", left, right: this.parseAnd() };
        }
        return left;
      }

      parseAnd() {
        let left = this.parseNot();
        while (this.matchKeyword("AND")) {
          left = { type: "binary", op: "and", left, right: this.parseNot() };
        }
        return left;
      }

      parseNot() {
        if (this.matchKeyword("NOT")) {
          if (this.peek().type === "keyword" && this.peek().value === "EXISTS") {
            this.next();
            return { type: "exists", query: this.parseSubquery(), not: true };
          }
          return { type: "unary", op: "not", operand: this.parseNot() };
        }
        return this.parseComparison();
      }

      parseComparison() {
        let left = this.parseAdditive();
        while (true) {
          const token = this.peek();
          if (token.type === "punct" && ["=", "==", "!=", "<>", "<", "<=", ">", ">="].includes(token.value)) {
            this.next();
            const op = token.value === "==" ? "=" : (token.value === "!=" ? "<>" : token.value);
            const quantifier = this.matchQuantifier();
            if (quantifier) {
              left = { type: "quantified", op, quantifier, expr: left, query: this.parseSubquery() };
              continue;
            }
            left = { type: "binary", op, left, right: this.parseAdditive() };
            continue;
          }
          if (token.type === "keyword" && token.value === "IS") {
            this.next();
            const not = this.matchKeyword("NOT") !== null;
            this.expectKeyword("NULL");
            left = { type: "isnull", expr: left, not };
            continue;
          }
          const negated = token.type === "keyword" && token.value === "NOT";
          const after = negated ? this.peekAhead(1) : token;
          if (after.type === "keyword" && after.value === "BETWEEN") {
            if (negated) {
              this.next();
            }
            this.next();
            const low = this.parseAdditive();
            this.expectKeyword("AND");
            const high = this.parseAdditive();
            left = { type: "between", expr: left, low, high, not: negated };
            continue;
          }
          if (after.type === "keyword" && after.value === "LIKE") {
            if (negated) {
              this.next();
            }
            this.next();
            const pattern = this.parseAdditive();
            let escape = null;
            if (this.matchKeyword("ESCAPE")) {
              const tokenEscape = this.peek();
              if (tokenEscape.type !== "string") {
                throw this.expectedError(tokenEscape, I18n.t("sqlParser.escapeChar"));
              }
              this.next();
              escape = tokenEscape.value;
            }
            left = { type: "like", expr: left, pattern, escape, not: negated };
            continue;
          }
          if (after.type === "keyword" && after.value === "IN") {
            if (negated) {
              this.next();
            }
            this.next();
            if (this.peek().type === "param") {
              left = {
                type: "in",
                expr: left,
                query: null,
                values: null,
                param: SqlParams.node(this.next()),
                not: negated,
              };
              continue;
            }
            this.expectPunct("(");
            if ((this.peek().type === "keyword" && this.peek().value === "SELECT") || this.isValuesWord(this.peek())) {
              const query = this.parseQuery();
              this.expectPunct(")");
              left = { type: "in", expr: left, query, values: null, not: negated };
              continue;
            }
            const values = [];
            do {
              values.push(this.parseExpression());
            } while (this.matchPunct(","));
            this.expectPunct(")");
            left = { type: "in", expr: left, values, not: negated };
            continue;
          }
          return left;
        }
      }

      parseAdditive() {
        let left = this.parseMultiplicative();
        while (true) {
          const token = this.peek();
          if (token.type === "punct" && (token.value === "+" || token.value === "-")) {
            this.next();
            left = { type: "binary", op: token.value, left, right: this.parseMultiplicative() };
            continue;
          }
          return left;
        }
      }

      parseMultiplicative() {
        let left = this.parseConcat();
        while (true) {
          const token = this.peek();
          if (token.type === "punct" && (token.value === "*" || token.value === "/" || token.value === "%")) {
            this.next();
            left = { type: "binary", op: token.value, left, right: this.parseConcat() };
            continue;
          }
          return left;
        }
      }

      parseConcat() {
        let left = this.parseUnary();
        while (this.matchPunct("||")) {
          left = { type: "binary", op: "||", left, right: this.parseUnary() };
        }
        return left;
      }

      parseUnary() {
        const token = this.peek();
        if (token.type === "punct" && (token.value === "-" || token.value === "+")) {
          this.next();
          return { type: "unary", op: token.value, operand: this.parseUnary() };
        }
        return this.parsePrimary();
      }

      parsePrimary() {
        const token = this.peek();
        if (token.type === "param") {
          return SqlParams.node(this.next());
        }
        if (token.type === "number" || token.type === "string") {
          this.next();
          return { type: "literal", value: token.value };
        }
        if (token.type === "keyword") {
          if (token.value === "NULL") {
            this.next();
            return { type: "literal", value: null };
          }
          if (token.value === "TRUE") {
            this.next();
            return { type: "literal", value: true };
          }
          if (token.value === "FALSE") {
            this.next();
            return { type: "literal", value: false };
          }
          if (token.value === "EXISTS") {
            this.next();
            return { type: "exists", query: this.parseSubquery(), not: false };
          }
          if (token.value === "CASE") {
            this.next();
            return this.parseCase();
          }
          if (token.value === "SELECT") {
            throw this.expectedError(token, I18n.t("sqlParser.expression"));
          }
          throw this.expectedError(token, I18n.t("sqlParser.expression"));
        }
        if (token.type === "punct" && token.value === "(") {
          this.next();
          if ((this.peek().type === "keyword" && this.peek().value === "SELECT") || this.isValuesWord(this.peek())) {
            const ast = this.parseQuery();
            this.expectPunct(")");
            return { type: "subquery", ast };
          }
          const expr = this.parseExpression();
          this.expectPunct(")");
          return expr;
        }
        if (this.matchPunct("*")) {
          return { type: "star" };
        }
        if (token.type === "identifier") {
          this.next();
          if (this.peek().type === "punct" && this.peek().value === "(") {
            return this.parseCall(token.value);
          }
          let table = null;
          let name = token.value;
          if (this.peek().type === "punct" && this.peek().value === ".") {
            this.next();
            const second = this.peek();
            if (second.type === "punct" && second.value === "*") {
              this.next();
              return { type: "star", table: name };
            }
            if (second.type !== "identifier") {
              throw this.expectedError(second, I18n.t("sqlParser.columnNameAfterDot"));
            }
            this.next();
            table = name;
            name = second.value;
          }
          const column = { type: "column", table, name };
          if (this.spans) {
            // Only the name, not the qualifier: « tabla.columna » keeps its
            // table and only the column is written again when it is renamed.
            const written = this.tokens[this.index - 1];
            this.spans.set(column, { start: written.start, end: written.end });
          }
          return column;
        }
        throw this.expectedError(token, I18n.t("sqlParser.expression"));
      }

      /** CASE expression, already consumed the CASE keyword. Two forms:
       *
       *   CASE WHEN condition THEN result … [ELSE result] END
       *   CASE value WHEN candidate THEN result … [ELSE result] END
       *
       * The searched form keeps the condition; the simple one keeps the value
       * to compare and every candidate. The runtime decides between them. */
      parseCase() {
        let operand = null;
        if (!(this.peek().type === "keyword" && this.peek().value === "WHEN")) {
          operand = this.parseExpression();
        }
        if (this.matchKeyword("WHEN")) {
          const whens = [];
          do {
            const when = this.parseExpression();
            this.expectKeyword("THEN");
            const then = this.parseExpression();
            whens.push({ when, then });
          } while (this.matchKeyword("WHEN"));
          const elseExpr = this.matchKeyword("ELSE") ? this.parseExpression() : null;
          this.expectKeyword("END");
          return { type: "case", operand, whens, else: elseExpr };
        }
        throw this.expectedError(this.peek(), "WHEN");
      }

      parseCall(name) {
        if (String(name).toUpperCase() === "GROUP_CONCAT") {
          return this.parseGroupConcat(name);
        }
        this.expectPunct("(");
        const distinct = this.matchKeyword("DISTINCT") !== null;
        const args = [];
        if (this.matchPunct("*")) {
          args.push({ type: "star" });
        } else if (!(this.peek().type === "punct" && this.peek().value === ")")) {
          do {
            args.push(this.parseExpression());
          } while (this.matchPunct(","));
        }
        this.expectPunct(")");
        return { type: "call", name, distinct, args };
      }

      /** GROUP_CONCAT([DISTINCT] expression [TOP n]
       *              [ORDER BY expr [ASC|DESC] [, …]]
       *              [SEPARATOR string])
       *
       *  TOP, ORDER BY and SEPARATOR are optional and may be written in any
       *  order after the value, although the canonical order is the one above.
       *  The argument is a single expression: GROUP_CONCAT(x, y) is rejected
       *  because the comma does not start any of the options. */
      parseGroupConcat(name) {
        this.expectPunct("(");
        const distinct = this.matchKeyword("DISTINCT") !== null;
        const arg = this.parseExpression();
        let top = null;
        let orderBy = [];
        let orderBySeen = false;
        let separator = null;
        while (true) {
          const token = this.peek();
          const word = token.type === "identifier" ? String(token.value).toUpperCase() : "";
          if (word === "TOP" && top === null) {
            this.next();
            top = this.expectNumber("TOP");
            continue;
          }
          if (token.type === "keyword" && token.value === "ORDER" && !orderBySeen) {
            this.next();
            this.expectKeyword("BY");
            orderBy = this.parseOrderList();
            orderBySeen = true;
            continue;
          }
          if (word === "SEPARATOR" && separator === null) {
            this.next();
            const literal = this.peek();
            if (literal.type !== "string") {
              throw this.expectedError(literal, I18n.t("sqlParser.separatorString"));
            }
            this.next();
            separator = literal.value;
            continue;
          }
          break;
        }
        this.expectPunct(")");
        return { type: "call", name, distinct, args: [arg], top, orderBy, separator };
      }

      peek() {
        return this.tokens[this.index];
      }

      peekAhead(offset) {
        return this.tokens[Math.min(this.index + offset, this.tokens.length - 1)];
      }

      next() {
        const token = this.tokens[this.index];
        if (token.type !== "eof") {
          this.index += 1;
        }
        return token;
      }

      matchKeyword(keyword) {
        const token = this.peek();
        if (token.type === "keyword" && token.value === keyword) {
          return this.next();
        }
        return null;
      }

      matchPunct(value) {
        const token = this.peek();
        if (token.type === "punct" && token.value === value) {
          return this.next();
        }
        return null;
      }

      expectKeyword(keyword) {
        const token = this.peek();
        if (token.type === "keyword" && token.value === keyword) {
          return this.next();
        }
        throw this.expectedError(token, keyword);
      }

      expectPunct(value) {
        const token = this.peek();
        if (token.type === "punct" && token.value === value) {
          return this.next();
        }
        throw this.expectedError(token, `«${value}»`);
      }

      expectNumber(what) {
        const token = this.peek();
        if (token.type === "number" && Number.isInteger(token.value) && token.value >= 0) {
          return this.next().value;
        }
        throw this.expectedError(token, I18n.t("sqlParser.integerAfter", { what: what }));
      }

      expectIdentifierName(what) {
        const token = this.peek();
        if (token.type === "identifier") {
          return this.next().value;
        }
        throw this.expectedError(token, what);
      }

      /** Syntax error with position, snippet and keyword suggestion. */
      expectedError(token, expected) {
        const found = token.type === "eof" ? I18n.t("sqlParser.endOfQuery") : `«${token.raw}»`;
        let hint = "";
        if (token.type === "identifier" || token.type === "keyword") {
          const suggestion = suggestFrom(token.raw, SQL_KEYWORDS);
          if (suggestion && suggestion !== String(token.raw).toUpperCase()) {
            hint = I18n.t("sqlParser.didYouMean", { suggestion: suggestion });
          }
        }
        const aliasContexts = ["FROM", "ON", I18n.t("sqlParser.endOfQuery")];
        if (!hint && token.type === "identifier" && aliasContexts.includes(expected)) {
          hint = I18n.t("sqlParser.aliasHint", { rawToken: token.raw, rawExample: token.raw });
        }
        return new SqlParseError(
          I18n.t("sqlParser.expectedButFound", { expected: expected, found: found, line: token.line, column: token.col }),
          {
            line: token.line,
            col: token.col,
            snippet: sqlSnippet(this.sql, token.line, token.col),
            hint,
          },
        );
      }
    }

    /* --- 5.3b Queries as tables (views) --------------------------------- */

    /** Resolves the sources a query can read: the tables of the project and,
     *  by name, any query named in the FROM/JOIN, whose result is read as if
     *  it were a table. The table wins: when a name exists as a table and as a
     *  query, the table wins. Queries can be chained, but not in a circle. */
    const SqlViews = {
      /** State of one run: stack of queries in progress (to detect circles),
       *  cache of materialisations and accumulated time. */
      newState() {
        return { stack: [], cache: new Map(), ms: 0, names: null };
      },

      /** Finds a source by name. Returns { table, query } — the project table or
       *  the synthetic table that comes from running the query — or null when
       *  neither exists. */
      findSource(name, project, state) {
        const buscado = String(name).toLowerCase();
        // A run reuses one name index: resolving each FROM/JOIN by walking the
        // three lists again was quadratic when a query is read as a table.
        let index = null;
        if (state) {
          if (!state.names) {
            state.names = ProjectGraph.nameIndex(project);
          }
          index = state.names;
        }
        const table = index
          ? index.tables.get(buscado)
          : project.tables.find((candidate) => candidate.name.toLowerCase() === buscado);
        if (table) {
          return { table, query: null };
        }
        const query = index
          ? index.queries.get(buscado)
          : (project.queries || []).find(
            (candidate) => candidate.name.toLowerCase() === buscado,
          );
        if (query) {
          return { table: SqlViews.materialize(query, project, state), query, script: null };
        }
        const script = index
          ? index.scripts.get(buscado)
          : (project.scripts || []).find(
            (candidate) => candidate.name.toLowerCase() === buscado,
          );
        if (!script) {
          return null;
        }
        return { table: ScriptRunner.materialize(script, project, state), query: null, script };
      },

      /** Runs the query and returns its result as a table: the same columns and
       *  rows, with the type of each column deduced from its values. Errors of
       *  the query are wrapped to say where they come from; when queries are
       *  read in a circle, the circle is reported. The state is optional:
       *  without it a fresh one is started (no cache or stack is shared with
       *  the caller). */
      materialize(query, project, state) {
        const ejecucion = state || SqlViews.newState();
        const key = query.name.toLowerCase();
        if (ejecucion.cache.has(key)) {
          return ejecucion.cache.get(key);
        }
        if (ejecucion.stack.some((item) => item.key === key)) {
          throw SqlViews.cycleError(ejecucion.stack, query.name);
        }
        ejecucion.stack.push({ key, name: query.name });
        let result;
        try {
          if (PivotEngine.isPivot(query.sql)) {
            result = PivotEngine.run(query.sql, project, ejecucion);
          } else {
            const ast = new SqlParser(query.sql).parse();
            if (String(query.sql).includes("{{")) {
              SqlParams.bind(ast, project, ejecucion, null, String(query.sql));
            }
            const resolved = SqlValidator.validate(ast, project, ejecucion);
            result = SqlExecutor.execute(SqlPlanner.build(ast, resolved));
          }
        } catch (err) {
          throw SqlViews.wrapError(query, err);
        } finally {
          ejecucion.stack.pop();
        }
        ejecucion.ms += result.ms;
        const table = SqlViews.resultTable(query, result);
        ejecucion.cache.set(key, table);
        return table;
      },

      /** Runs the AST of an inline subquery (a derived table of the FROM) and
       *  returns its result as a table: the same columns and rows, with the
       *  type of each column deduced from its values. Unlike a view, it is not
       *  cached or named: it belongs to the query that writes it. */
      materializeAst(ast, project, state, label) {
        const ejecucion = state || SqlViews.newState();
        const resolved = SqlValidator.validate(ast, project, ejecucion);
        const result = SqlExecutor.execute(SqlPlanner.build(ast, resolved));
        ejecucion.ms += result.ms;
        return SqlViews.resultTable({ name: label || "", description: "" }, result);
      },

      /** Synthetic table with the query result: the columns of the plan (alias
       *  and asterisk included), each row as an object and the type of each
       *  column deduced from its values. */
      resultTable(query, result) {
        const rows = result.rows.map((row) => SqlViews.rowObject(result.columns, row));
        return {
          name: query.name,
          description: query.description || "",
          idField: null,
          nextId: 0,
          fields: result.columns.map((name) => ({
            name,
            description: null,
            type: Model.fieldTypeFromRows(rows, name),
          })),
          rows,
        };
      },

      /** Result row (a list of values) as an object with the name of each
       *  column: that is how the engine reads it, just like the rows of a
       *  table. When the query repeats a column name, the last one wins. */
      rowObject(columns, values) {
        const row = {};
        columns.forEach((name, index) => {
          row[name] = values[index] === undefined ? null : values[index];
        });
        return row;
      },

      /** Is there a query with that name and no table covering it? It is the
       *  check findSource does, but without running anything. */
      isQuery(project, name, index) {
        const buscado = String(name).toLowerCase();
        if (index) {
          return !index.tables.has(buscado) && index.queries.has(buscado);
        }
        const esTable = (project.tables || []).some(
          (table) => table.name.toLowerCase() === buscado,
        );
        return !esTable && (project.queries || []).some(
          (query) => query.name.toLowerCase() === buscado,
        );
      },

      /** Names of the queries that a SQL reads as a table: the identifiers of
       *  the FROM/JOIN that exist as a query and not as a table. It only looks
       *  at the text: when it cannot be parsed, none. */
      sourceNames(sql, project, index) {
        const parsed = SqlRename.parse(sql);
        if (!parsed) {
          return [];
        }
        const { tokens, info } = parsed;
        const names = [];
        const vistos = new Set();
        const add = (name) => {
          const key = String(name).toLowerCase();
          if (vistos.has(key) || !SqlViews.isQuery(project, name, index)) {
            return;
          }
          vistos.add(key);
          names.push(name);
        };
        info.tables.forEach((tokenIndex) => add(tokens[tokenIndex].value));
        // A parameter may read a query as a table too.
        SqlParams.paramSpans(sql).forEach((span) => {
          const parameter = SqlParams.describe(span.raw);
          if (parameter.kind === "reference") {
            add(parameter.name);
            return;
          }
          if (parameter.kind !== "subquery") {
            return;
          }
          const inner = SqlRename.parse(parameter.sql);
          if (inner) {
            inner.info.tables.forEach((tableIndex) => add(inner.tokens[tableIndex].value));
          }
        });
        return names;
      },

      /** Which queries each query reads as a table and who reads it. Returns
       *  { lee, leen }: two Maps keyed by the name of each project query, with
       *  lists of names, in project order. It is worked out from the SQL texts
       *  (nothing is stored) and runs no query. The answer is kept while the
       *  SQL and the names do not change, which is what repainting the sidebar
       *  after renaming a folder asks for. */
      usage(project, key) {
        const firma = key === undefined ? SqlViews.usageKey(project) : key;
        if (SqlViews.usageMemo.key === firma) {
          return SqlViews.usageMemo.usage;
        }
        const queries = project.queries || [];
        const names = ProjectGraph.nameIndex(project);
        const porKey = new Map(queries.map((query) => [query.name.toLowerCase(), query.name]));
        const lee = new Map();
        const leen = new Map();
        queries.forEach((query) => {
          const targets = [];
          SqlViews.sourceNames(query.sql, project, names).forEach((name) => {
            const canonico = porKey.get(name.toLowerCase()) || name;
            if (!targets.includes(canonico)) {
              targets.push(canonico);
            }
          });
          lee.set(query.name, targets);
          leen.set(query.name, []);
        });
        lee.forEach((targets, name) => {
          targets.forEach((target) => {
            const lectores = leen.get(target);
            if (lectores && !lectores.includes(name)) {
              lectores.push(name);
            }
          });
        });
        SqlViews.usageMemo = { key: firma, usage: { lee, leen } };
        return SqlViews.usageMemo.usage;
      },

      /** Last analysis of who reads whom, with the signature of the project it
       *  was worked out from (empty at the start). */
      usageMemo: { key: null, usage: null },

      /** Cheap signature of what the usage depends on: every query with its
       *  SQL and the names of the tables (a source that names a table is not
       *  read as a query). */
      usageKey(project) {
        const queries = (project.queries || []).map((query) => `${query.name}#${query.sql}`).join("~");
        const tables = (project.tables || []).map((table) => table.name).join("|");
        return `${queries}@${tables}`;
      },

      /** Error of a query used as a table: it says whose it is. Errors that
       *  already come from another query (or a circle) are left as they are,
       *  as they already explain the problem. */
      wrapError(query, err) {
        if (err && err.sqlViewError) {
          return err;
        }
        const envuelto = new SqlValidationError(
          I18n.t("sqlViews.queryNotRunnable", { queryName: query.name, message: err.message }),
          { hint: err.hint || I18n.t("sqlViews.checkSqlHint") },
        );
        envuelto.sqlViewError = true;
        return envuelto;
      },

      /** Error of queries read in a circle, with the whole chain so the loop
       *  can be seen. */
      cycleError(stack, name) {
        const cadena = stack.map((item) => item.name).concat([name]).join(" → ");
        const error = new SqlValidationError(
          I18n.t("sqlViews.circularQueries", { chain: cadena }),
          { hint: I18n.t("sqlViews.circularQueriesHint") },
        );
        error.sqlViewError = true;
        return error;
      },
    };

    /* --- 5.3b Dependency graph ------------------------------------------- */

    /** Graph of who reads whom across tables, queries and scripts. It is
     *  worked out from the SQL text and from the literal accesses of the
     *  scripts: nothing is run and nothing is stored in the project. */
    const ProjectGraph = {
      /** One access to the data containers of a script: tables["…"],
       *  queries["…"] or scripts["…"]. */
      SCRIPT_REF_SOURCE: "\\b(tables|queries|scripts)\\s*\\[\\s*(?:\"((?:\\\\.|[^\"\\\\])*)\"|'((?:\\\\.|[^'\\\\])*)')\\s*\\]",

      /** Key of a node: the kind is part of it because a table, a query and a
       *  script may share their name. */
      nodeKey(kind, name) {
        return `${kind}\u0000${name}`;
      },

      refKey(ref) {
        return ProjectGraph.nodeKey(ref.kind, ref.name);
      },

      sameRef(left, right) {
        return left.kind === right.kind && left.name === right.name;
      },

      /** Names of the project indexed by lower-case name and kind. The first
       *  object of each name wins, exactly as the searches below do. It lets
       *  the graph and the validator resolve a FROM/JOIN without walking the
       *  three lists once per source. */
      nameIndex(project) {
        const index = {
          tables: new Map(),
          queries: new Map(),
          scripts: new Map(),
          exact: { tables: new Set(), queries: new Set(), scripts: new Set() },
        };
        const add = (map, exact, item) => {
          const key = item.name.toLowerCase();
          if (!map.has(key)) {
            map.set(key, item);
          }
          exact.add(item.name);
        };
        (project.tables || []).forEach((item) => add(index.tables, index.exact.tables, item));
        (project.queries || []).forEach((item) => add(index.queries, index.exact.queries, item));
        (project.scripts || []).forEach((item) => add(index.scripts, index.exact.scripts, item));
        return index;
      },

      /** Source of a FROM/JOIN: a table first, then a query and then a script.
       *  With an index the three lookups are direct instead of linear. */
      resolveSqlSource(project, name, index) {
        const buscado = String(name).toLowerCase();
        if (!index) {
          const table = (project.tables || []).find(
            (candidate) => candidate.name.toLowerCase() === buscado,
          );
          if (table) {
            return { kind: "table", name: table.name };
          }
          const query = (project.queries || []).find(
            (candidate) => candidate.name.toLowerCase() === buscado,
          );
          if (query) {
            return { kind: "query", name: query.name };
          }
          const script = (project.scripts || []).find(
            (candidate) => candidate.name.toLowerCase() === buscado,
          );
          return script ? { kind: "script", name: script.name } : null;
        }
        const table = index.tables.get(buscado);
        if (table) {
          return { kind: "table", name: table.name };
        }
        const query = index.queries.get(buscado);
        if (query) {
          return { kind: "query", name: query.name };
        }
        const script = index.scripts.get(buscado);
        return script ? { kind: "script", name: script.name } : null;
      },

      /** Unescapes the text of a JavaScript string, as written between the
       *  quotes of a literal access. */
      unescapeScriptName(raw) {
        return String(raw).replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (all, code) => {
          if (code[0] === "u" || code[0] === "x") {
            return String.fromCharCode(parseInt(code.slice(1), 16));
          }
          switch (code) {
            case "n": return "\n";
            case "r": return "\r";
            case "t": return "\t";
            case "b": return "\b";
            case "f": return "\f";
            case "v": return "\v";
            case "0": return "\0";
            default: return code;
          }
        });
      },

      /** Literal accesses of a script, with the quote style each one uses. */
      scriptRefs(code) {
        const pattern = new RegExp(ProjectGraph.SCRIPT_REF_SOURCE, "g");
        const refs = [];
        let match;
        while ((match = pattern.exec(String(code || ""))) !== null) {
          const container = match[1];
          const quote = match[2] !== undefined ? "\"" : "'";
          const raw = match[2] !== undefined ? match[2] : match[3];
          refs.push({
            container,
            kind: container === "tables" ? "table" : (container === "queries" ? "query" : "script"),
            name: ProjectGraph.unescapeScriptName(raw),
            quote,
            start: match.index,
            end: match.index + match[0].length,
          });
        }
        return refs;
      },

      /** Data sources of a query: every table, query or script named in its
       *  FROM/JOIN, in the order it appears. */
      querySources(project, query, names) {
        const parsed = SqlRename.parse(query.sql);
        const sources = [];
        const seen = new Set();
        const add = (resolved) => {
          if (!resolved) {
            return;
          }
          const key = ProjectGraph.refKey(resolved);
          if (seen.has(key)) {
            return;
          }
          seen.add(key);
          sources.push(resolved);
        };
        if (parsed) {
          parsed.info.tables.forEach((index) => {
            add(ProjectGraph.resolveSqlSource(project, parsed.tokens[index].value, names));
          });
        }
        // A parameter of the query may read a source too: its SELECTs and the
        // names written in the braces are dependencies as well.
        SqlParams.paramSpans(query.sql).forEach((span) => {
          const info = SqlParams.describe(span.raw);
          if (info.kind === "reference") {
            add(ProjectGraph.resolveSqlSource(project, info.name, names));
            return;
          }
          if (info.kind !== "subquery") {
            return;
          }
          const inner = SqlRename.parse(info.sql);
          if (inner) {
            inner.info.tables.forEach((tableIndex) => {
              add(ProjectGraph.resolveSqlSource(project, inner.tokens[tableIndex].value, names));
            });
          }
        });
        return sources;
      },

      /** Data sources of a script: the literal accesses that name something
       *  that exists in the project, in code order. */
      scriptSources(project, script, names) {
        const sources = [];
        const seen = new Set();
        const index = names || ProjectGraph.nameIndex(project);
        const add = (kind, name) => {
          const list = kind === "table"
            ? index.exact.tables
            : (kind === "query" ? index.exact.queries : index.exact.scripts);
          if (!list.has(name)) {
            return;
          }
          const key = ProjectGraph.nodeKey(kind, name);
          if (seen.has(key)) {
            return;
          }
          seen.add(key);
          sources.push({ kind: kind, name: name });
        };
        ProjectGraph.scriptRefs(script.code).forEach((ref) => add(ref.kind, ref.name));
        // The {{ … }} of the code read sources too.
        SqlParams.scanCode(script.code).forEach((span) => {
          const info = SqlParams.describe(span.raw);
          if (info.kind === "reference") {
            const resolved = ProjectGraph.resolveSqlSource(project, info.name, index);
            if (resolved) {
              add(resolved.kind, resolved.name);
            }
            return;
          }
          if (info.kind !== "subquery") {
            return;
          }
          const parsed = SqlRename.parse(info.sql);
          if (parsed) {
            parsed.info.tables.forEach((tableIndex) => {
              const resolved = ProjectGraph.resolveSqlSource(project, parsed.tokens[tableIndex].value, index);
              if (resolved) {
                add(resolved.kind, resolved.name);
              }
            });
          }
        });
        return sources;
      },

      /** Signature of everything the graph depends on. */
      signature(project) {
        const tables = (project.tables || []).map((table) => table.name).join("|");
        const queries = (project.queries || []).map((query) => `${query.name}#${query.sql}`).join("~");
        const scripts = (project.scripts || []).map((script) => `${script.name}#${script.code}`).join("~");
        return `${tables}@${queries}@${scripts}`;
      },

      /** Last graph, with the signature of the project it was built from. */
      memo: { key: null, graph: null },

      /** Whole graph: { nodes, sources, dependents }. The signature can be
       *  passed already worked out, so a repaint does not build it twice. */
      build(project, key) {
        const signature = key === undefined ? ProjectGraph.signature(project) : key;
        if (ProjectGraph.memo.key === signature) {
          return ProjectGraph.memo.graph;
        }
        const names = ProjectGraph.nameIndex(project);
        const nodes = new Map();
        const sources = new Map();
        const dependents = new Map();
        const register = (kind, name) => {
          const nodeKey = ProjectGraph.nodeKey(kind, name);
          if (!nodes.has(nodeKey)) {
            const node = { kind, name, sources: [], dependents: [] };
            nodes.set(nodeKey, node);
            sources.set(nodeKey, node.sources);
            dependents.set(nodeKey, node.dependents);
          }
          return nodes.get(nodeKey);
        };
        (project.tables || []).forEach((table) => register("table", table.name));
        (project.queries || []).forEach((query) => register("query", query.name));
        (project.scripts || []).forEach((script) => register("script", script.name));
        (project.queries || []).forEach((query) => {
          const node = nodes.get(ProjectGraph.nodeKey("query", query.name));
          node.sources = ProjectGraph.querySources(project, query, names);
          sources.set(ProjectGraph.nodeKey("query", query.name), node.sources);
          node.sources.forEach((source) => {
            const target = nodes.get(ProjectGraph.refKey(source));
            if (target) {
              target.dependents.push({ kind: "query", name: query.name });
            }
          });
        });
        (project.scripts || []).forEach((script) => {
          const node = nodes.get(ProjectGraph.nodeKey("script", script.name));
          node.sources = ProjectGraph.scriptSources(project, script, names);
          sources.set(ProjectGraph.nodeKey("script", script.name), node.sources);
          node.sources.forEach((source) => {
            const target = nodes.get(ProjectGraph.refKey(source));
            if (target) {
              target.dependents.push({ kind: "script", name: script.name });
            }
          });
        });
        const graph = { nodes, sources, dependents };
        ProjectGraph.memo = { key: signature, graph };
        return graph;
      },

      /** Direct sources of a node of an already built graph. */
      sourcesIn(graph, kind, name) {
        const list = graph.sources.get(ProjectGraph.nodeKey(kind, name));
        return list || [];
      },

      /** Direct dependents of a node of an already built graph. */
      dependentsIn(graph, kind, name) {
        const list = graph.dependents.get(ProjectGraph.nodeKey(kind, name));
        return list || [];
      },

      /** Direct sources of a node. */
      sourcesOf(project, kind, name) {
        return ProjectGraph.sourcesIn(ProjectGraph.build(project), kind, name);
      },

      /** Direct dependents of a node. */
      dependentsOf(project, kind, name) {
        return ProjectGraph.dependentsIn(ProjectGraph.build(project), kind, name);
      },

      /** Nodes of one kind, in project order. */
      nodesOfKind(project, kind) {
        return (kind === "table"
          ? project.tables || []
          : (kind === "query" ? project.queries || [] : project.scripts || []))
          .map((item) => ({ kind, name: item.name }));
      },

      /** Every node, tables first and then queries and scripts. */
      allNodes(project) {
        return ["table", "query", "script"].reduce(
          (nodes, kind) => nodes.concat(ProjectGraph.nodesOfKind(project, kind)),
          [],
        );
      },

      /** Is a node read by another query or script? */
      isView(project, kind, name) {
        return ProjectGraph.dependentsOf(project, kind, name).length > 0;
      },

      /** Text of a name, quoted and with its kind, for tips and lists. */
      describeRef(ref) {
        const key = ref.kind === "table" ? "ui.refTable" : (ref.kind === "query" ? "ui.refQuery" : "ui.refScript");
        return I18n.t(key, { name: ref.name });
      },

      /** Escapes a name as a JavaScript string with that quote style. */
      scriptString(name, quote) {
        if (quote === "\"") {
          return JSON.stringify(name);
        }
        const escaped = String(name)
          .replace(/\\/g, "\\\\")
          .replace(/'/g, "\\'")
          .replace(/\n/g, "\\n")
          .replace(/\r/g, "\\r")
          .replace(/\t/g, "\\t");
        return `'${escaped}'`;
      },

      /** Rewrites in every script the literal accesses of that kind. Returns
       *  how many scripts changed. */
      renameScriptRefs(project, kind, oldName, newName) {
        const container = kind === "table" ? "tables" : (kind === "query" ? "queries" : "scripts");
        let changed = 0;
        (project.scripts || []).forEach((script) => {
          const code = String(script.code || "");
          const pattern = new RegExp(ProjectGraph.SCRIPT_REF_SOURCE, "g");
          let updated = code.replace(pattern, (all, used, doubleQuoted, singleQuoted) => {
            if (used !== container) {
              return all;
            }
            const quote = doubleQuoted !== undefined ? "\"" : "'";
            const raw = doubleQuoted !== undefined ? doubleQuoted : singleQuoted;
            const name = ProjectGraph.unescapeScriptName(raw);
            if (name !== oldName) {
              return all;
            }
            return `${used}[${ProjectGraph.scriptString(newName, quote)}]`;
          });
          // Parameters that name the object (or read it in a SELECT).
          updated = SqlParams.rewriteText(updated, (content) => {
            const info = SqlParams.describe(content);
            const resolved = info.kind === "reference"
              ? ProjectGraph.resolveSqlSource(project, info.name)
              : null;
            if (resolved && resolved.kind === kind && resolved.name.toLowerCase() === String(oldName).toLowerCase()) {
              return SqlRename.replaceTrimmed(content, info.name, newName);
            }
            if (info.kind !== "subquery") {
              return content;
            }
            return SqlRename.replaceTrimmed(content, info.sql, SqlRename.renameTable(info.sql, oldName, newName));
          }, true);
          if (updated !== code) {
            script.code = updated;
            changed += 1;
          }
        });
        return changed;
      },
    };

    /* --- 5.4 Validator --------------------------------------------------- */

    /** Scalar functions available (min./max. arguments and usage). */
    const SQL_SCALAR_FUNCTIONS = {
      ABS: { min: 1, max: 1, doc: "sqlFunctions.abs" },
      ROUND: { min: 1, max: 2, doc: "sqlFunctions.round" },
      UPPER: { min: 1, max: 1, doc: "sqlFunctions.upper" },
      LOWER: { min: 1, max: 1, doc: "sqlFunctions.lower" },
      LENGTH: { min: 1, max: 1, doc: "sqlFunctions.length" },
      TRIM: { min: 1, max: 1, doc: "sqlFunctions.trim" },
      SUBSTR: { min: 2, max: 3, doc: "sqlFunctions.substr" },
      REGEXPR_REPLACE: { min: 3, max: 4, doc: "sqlFunctions.regexprReplace" },
      REGEXP_REPLACE: { min: 3, max: 4, doc: "sqlFunctions.regexprReplace" },
      REGEXPR_INSTR: { min: 2, max: 3, doc: "sqlFunctions.regexprInstr" },
      REGEXP_INSTR: { min: 2, max: 3, doc: "sqlFunctions.regexprInstr" },
      CONCAT: { min: 1, max: 9, doc: "sqlFunctions.concat" },
      COALESCE: { min: 1, max: 9, doc: "sqlFunctions.coalesce" },
      IFNULL: { min: 2, max: 2, doc: "sqlFunctions.ifnull" },
      NULLIF: { min: 2, max: 2, doc: "sqlFunctions.nullif" },
      IF: { min: 3, max: 3, doc: "sqlFunctions.if" },
    };

    /** Aggregate functions available (min./max. arguments and usage). */
    const SQL_AGGREGATE_FUNCTIONS = {
      COUNT: { min: 1, max: 1, doc: "sqlFunctions.count" },
      SUM: { min: 1, max: 1, doc: "sqlFunctions.sum" },
      AVG: { min: 1, max: 1, doc: "sqlFunctions.avg" },
      MIN: { min: 1, max: 1, doc: "sqlFunctions.min" },
      MAX: { min: 1, max: 1, doc: "sqlFunctions.max" },
      GROUP_CONCAT: { min: 1, max: 1, doc: "sqlFunctions.groupConcat" },
    };

    /** Resolves tables/columns, checks aggregates and annotates the AST. */
    const SqlValidator = {
      /** Validates and annotates the AST against the project. The state
       *  (optional) is the SqlViews one: it chains queries used as tables
       *  without falling into circles. Returns { sources, hasAggregates } or
       *  throws SqlValidationError. */
      validate(ast, project, state) {
        return SqlValidator.validateQuery(ast, project, state, []);
      },

      /** Validates a SELECT or a set operation (UNION, INTERSECT or EXCEPT).
       *  `outerSources` are the sources of the enclosing queries, so a
       *  correlated subquery can point at them. */
      validateQuery(ast, project, state, outerSources) {
        if (ast.type !== "setop") {
          return SqlValidator.validateSelect(ast, project, state, outerSources);
        }
        return SqlValidator.validateSetOperation(ast, project, state, outerSources);
      },

      /** Validates a set operation (UNION, INTERSECT or EXCEPT, with or without
       *  ALL): both sides are full queries and must return the same number of
       *  columns. The notes each side needs to be planned are kept in the node
       *  (left.resolved, right.resolved), together with the output columns,
       *  which its ORDER BY can name. The operator only changes the rows the
       *  executor returns, never the shape of the result. */
      validateSetOperation(ast, project, state, outerSources) {
        const ejecucion = state || SqlViews.newState();
        const izquierda = SqlValidator.validateQuery(ast.left, project, ejecucion, outerSources);
        const derecha = SqlValidator.validateQuery(ast.right, project, ejecucion, outerSources);
        ast.left.resolved = izquierda;
        ast.right.resolved = derecha;
        const columnasIzquierda = SqlValidator.outputColumnCount(ast.left, izquierda.sources);
        const columnasDerecha = SqlValidator.outputColumnCount(ast.right, derecha.sources);
        // The message names the operator that failed (UNION, INTERSECT…), so
        // the user knows which of the chained operations is wrong.
        const operador = ast.operator.toUpperCase();
        if (columnasIzquierda !== columnasDerecha) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.unionColumnCount", { operator: operador, left: columnasIzquierda, right: columnasDerecha }),
            { hint: I18n.t("sqlValidator.unionColumnCountHint") },
          );
        }
        ast.columnCount = columnasIzquierda;
        ast.columnLabels = ast.left.type === "setop"
          ? ast.left.columnLabels
          : SqlPlanner.buildProjectItems(ast.left, izquierda).map((item) => item.label);
        SqlValidator.validateSetOperationOrder(ast);
        const outerRefs = new Set([...izquierda.outerRefs, ...derecha.outerRefs]);
        return { sources: [], outer: outerSources || [], hasAggregates: false, outerRefs };
      },

      /** ORDER BY of a set operation: it can only point at the columns of the
       *  result, by their position or by their name. The names come from the
       *  left side (the standard rule, shared by UNION, INTERSECT and EXCEPT). */
      validateSetOperationOrder(ast) {
        ast.orderBy.forEach((item) => {
          const expr = item.expr;
          if (expr.type === "literal" && Number.isInteger(expr.value)) {
            if (expr.value < 1 || expr.value > ast.columnCount) {
              throw new SqlValidationError(
                I18n.t("sqlValidator.orderByPositionOutOfRange", { position: expr.value, columnCount: ast.columnCount }),
                { hint: I18n.t("sqlValidator.orderByPositionHint") },
              );
            }
            item.ordinal = expr.value;
            return;
          }
          const alias = expr.type === "column" && !expr.table
            ? ast.columnLabels.find((label) => label.toLowerCase() === expr.name.toLowerCase())
            : null;
          if (alias) {
            item.aliasRef = alias;
            return;
          }
          throw new SqlValidationError(
            I18n.t("sqlValidator.unionOrderBy", { operator: ast.operator.toUpperCase() }),
            { hint: I18n.t("sqlValidator.unionOrderByHint") },
          );
        });
      },

      /** Validates and annotates one SELECT. `outerSources` are the sources of
       *  the enclosing queries, so a correlated subquery can point at them.
       *  Returns { sources, outer, hasAggregates } or throws. */
      validateSelect(ast, project, state, outerSources) {
        const sources = SqlValidator.resolveSources(ast, project, state);
        const context = {
          sources,
          outer: outerSources || [],
          project,
          state: state || SqlViews.newState(),
          groupKeys: new Set(),
          groupSignatures: new Set(),
          requiresGrouping: false,
          outerRefs: new Set(),
          outputAliases: ast.columns.filter((col) => col.alias).map((col) => col.alias),
        };
        // The output aliases named in WHERE, GROUP BY and HAVING silently
        // become the expression the SELECT gives that name (see
        // SqlValidator.expandOutputAliases). It is done before walking the
        // clauses: the aliased expression has to be validated and annotated
        // as any other node, and GROUP BY must already hold the real
        // expression so the grouping keys are the columns it reads, not the
        // alias name.
        const aliasExpressions = SqlValidator.outputAliasExpressions(ast, context);
        if (aliasExpressions.size > 0) {
          ast.groupBy = ast.groupBy.map((expr) => SqlValidator.expandOutputAliases(expr, aliasExpressions));
          ast.where = SqlValidator.expandOutputAliases(ast.where, aliasExpressions);
          ast.having = SqlValidator.expandOutputAliases(ast.having, aliasExpressions);
        }
        ast.groupBy.forEach((expr) => SqlValidator.walk(expr, "group", context, false));
        // The grouping model: a SELECT/HAVING/ORDER BY expression is constant
        // per group when every column it reads is a grouping column, or when
        // it matches a GROUP BY expression (or a subexpression of it does).
        // groupKeys holds the columns that are grouping keys by themselves;
        // groupSignatures the whole grouping expressions. The grouping is
        // attached to the sources so a correlated subquery of this query can
        // check the outer columns it reads (see checkOuterReference).
        context.groupKeys = SqlValidator.groupKeys(ast);
        context.groupSignatures = SqlValidator.groupSignatures(ast);
        context.requiresGrouping = SqlValidator.queryUsesAggregates(ast)
          || ast.groupBy.length > 0
          || Boolean(ast.having);
        const grouping = { requiresGrouping: context.requiresGrouping, keys: context.groupKeys };
        sources.forEach((source) => { source.grouping = grouping; });
        SqlValidator.walk(ast.where, "where", context, false);
        ast.joins.forEach((join) => SqlValidator.walk(join.on, "on", context, false));
        if (ast.having) {
          SqlValidator.walk(ast.having, "having", context, false);
          SqlValidator.checkGrouping(ast.having, context);
        }
        ast.columns.forEach((col) => {
          if (col.expr.type === "star") {
            SqlValidator.checkStar(col.expr, context);
            SqlValidator.checkStarGrouping(col.expr, context);
          } else {
            SqlValidator.walk(col.expr, "select", context, false);
            SqlValidator.checkGrouping(col.expr, context);
          }
        });
        ast.orderBy.forEach((item) => SqlValidator.validateOrderItem(item, context, SqlValidator.outputColumnCount(ast, sources)));
        return { sources, outer: context.outer, hasAggregates: context.requiresGrouping, outerRefs: context.outerRefs };
      },

      /** Output aliases of a SELECT that can be used from WHERE, GROUP BY and
       *  HAVING: lower-case alias → the expression the SELECT gives it.
       *
       *  This is an extension to the standard, which only lets ORDER BY name
       *  an output alias. It is deliberately additive: a name that already
       *  belongs to a field of the FROM/JOIN sources (or of an enclosing query,
       *  for a correlated subquery) keeps resolving to that column, exactly as
       *  before, so no existing query changes meaning. Only a bare name that
       *  would fail with «column not found» today is taken from the SELECT
       *  list. The first of two equal aliases wins, as in ORDER BY. */
      outputAliasExpressions(ast, context) {
        const reserved = new Set();
        const reserve = (sources) => (sources || []).forEach((source) => {
          source.fields.forEach((canonical, lower) => reserved.add(lower));
        });
        reserve(context.sources);
        reserve(context.outer);
        const expressions = new Map();
        ast.columns.forEach((col) => {
          if (!col.alias) {
            return;
          }
          const key = col.alias.toLowerCase();
          if (reserved.has(key) || expressions.has(key)) {
            return;
          }
          expressions.set(key, col.expr);
        });
        return expressions;
      },

      /** Replaces, inside a WHERE/GROUP BY/HAVING expression, every bare name
       *  that is an output alias by the SELECT expression itself. Sharing the
       *  node is safe because every use lives in the same query: it is
       *  validated and planned again for each clause, the annotations are the
       *  same, and an aggregate named in HAVING is computed only once (the
       *  executor keys its aggregates by node). Inside the SELECT expression
       *  no further aliases are expanded: an alias names a SELECT expression,
       *  not another alias. */
      expandOutputAliases(expr, aliases) {
        if (!expr || typeof expr !== "object") {
          return expr;
        }
        if (expr.type === "column" && !expr.table) {
          const target = aliases.get(String(expr.name).toLowerCase());
          if (target) {
            return target;
          }
        }
        // Rebuild the children in place. The walk is the same one the other
        // generic traversals use: CASE stores its branches as {when, then}
        // objects, and a subquery (a whole SELECT) is not an expression, so
        // this rewrite never reaches into another query.
        if (expr.type === "case") {
          if (expr.operand) {
            expr.operand = SqlValidator.expandOutputAliases(expr.operand, aliases);
          }
          expr.whens.forEach((branch) => {
            branch.when = SqlValidator.expandOutputAliases(branch.when, aliases);
            branch.then = SqlValidator.expandOutputAliases(branch.then, aliases);
          });
          if (expr.else) {
            expr.else = SqlValidator.expandOutputAliases(expr.else, aliases);
          }
          return expr;
        }
        const isExpression = (value) => value && typeof value === "object"
          && typeof value.type === "string" && value.type !== "select" && value.type !== "setop";
        Object.keys(expr).forEach((key) => {
          const value = expr[key];
          if (Array.isArray(value)) {
            value.forEach((item, index) => {
              if (isExpression(item)) {
                value[index] = SqlValidator.expandOutputAliases(item, aliases);
              }
            });
          } else if (isExpression(value)) {
            expr[key] = SqlValidator.expandOutputAliases(value, aliases);
          }
        });
        return expr;
      },

      /** Resolves the sources of the FROM and the JOINs against the project: a
       *  table, a query used as a table (SqlViews) or a VALUES list. A SELECT
       *  without FROM has no sources: it works over a single row. */
      resolveSources(ast, project, state) {
        if (!ast.from) {
          return [];
        }
        const ejecucion = state || SqlViews.newState();
        const refs = [{
          name: ast.from.table,
          alias: ast.from.alias,
          subquery: ast.from.subquery,
          values: ast.from.values,
          columnAliases: ast.from.columnAliases,
        }];
        ast.joins.forEach((join) => refs.push({
          name: join.table,
          alias: join.alias,
          subquery: join.subquery,
          values: join.values,
          columnAliases: join.columnAliases,
        }));
        const sources = [];
        const used = new Set();
        refs.forEach((ref) => {
          let table;
          let fromQuery = null;
          let fromScript = null;
          if (ref.values) {
            table = SqlValidator.valuesTable(ref, project, ejecucion);
          } else if (ref.subquery) {
            table = SqlViews.materializeAst(ref.subquery, project, ejecucion, ref.alias);
          } else {
            const encontrada = SqlViews.findSource(ref.name, project, ejecucion);
            if (!encontrada) {
              throw SqlValidator.unknownSource(ref.name, project);
            }
            table = encontrada.table;
            fromQuery = encontrada.query ? encontrada.query.name : null;
            fromScript = encontrada.script ? encontrada.script.name : null;
          }
          const alias = ref.alias || table.name;
          const key = alias.toLowerCase();
          if (used.has(key)) {
            throw new SqlValidationError(
              I18n.t("sqlValidator.aliasDuplicated", { alias: alias }),
              { hint: I18n.t("sqlValidator.aliasDuplicatedHint", { alias: alias }) },
            );
          }
          used.add(key);
          sources.push({
            alias,
            table,
            fromQuery,
            fromScript,
            fromSubquery: Boolean(ref.subquery),
            fromValues: Boolean(ref.values),
            fields: new Map(table.fields.map((field) => [field.name.toLowerCase(), field.name])),
          });
        });
        return sources;
      },

      /** Synthetic table with the rows of a VALUES source. Every expression is
       *  validated and evaluated once, with no columns at hand (a VALUES list
       *  is data, not a query over other sources). The names come from the
       *  alias list, or column1, column2… when there is none. */
      valuesTable(ref, project, state) {
        const width = ref.values[0].length;
        const aliases = ref.columnAliases || [];
        if (aliases.length > 0 && aliases.length !== width) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.valuesAliasCount", { aliases: aliases.length, columns: width }),
            { hint: I18n.t("sqlValidator.valuesAliasCountHint") },
          );
        }
        const names = [];
        const seen = new Set();
        for (let index = 0; index < width; index += 1) {
          const name = aliases[index] || `column${index + 1}`;
          if (seen.has(name.toLowerCase())) {
            throw new SqlValidationError(
              I18n.t("sqlValidator.valuesColumnDuplicated", { columnName: name }),
              { hint: I18n.t("sqlValidator.valuesColumnDuplicatedHint") },
            );
          }
          seen.add(name.toLowerCase());
          names.push(name);
        }
        const context = {
          sources: [],
          outer: [],
          project,
          state: state || SqlViews.newState(),
          groupKeys: new Set(),
          requiresGrouping: false,
          outerRefs: new Set(),
          outputAliases: [],
        };
        ref.values.forEach((row) => {
          row.forEach((expr) => SqlValidator.walk(expr, "values", context, false));
        });
        ref.values.forEach((row) => {
          row.forEach((expr) => SqlPlanner.prepareExpression(expr));
        });
        const rows = ref.values.map((row) => {
          const values = row.map((expr) => SqlExecutor.evalExpr(expr, { sources: {}, aggregates: null, outer: null }));
          const object = {};
          names.forEach((name, index) => {
            object[name] = values[index] === undefined ? null : values[index];
          });
          return object;
        });
        return {
          name: ref.alias || "values",
          description: "",
          idField: null,
          nextId: 0,
          fields: names.map((name) => ({
            name,
            description: null,
            type: Model.fieldTypeFromRows(rows, name),
          })),
          rows,
        };
      },

      /** Validates the inner SELECT of a subquery node against the project and
       *  the enclosing sources (so it can be correlated). The resolved data is
       *  kept in the node for the planner. When `singleColumn` is true the
       *  subquery must return exactly one column (IN, ANY/ALL and scalar).
       *  `contextName` is the clause that contains the subquery and
       *  `insideAggregate` tells whether it is an argument of an aggregate.
       *  Both are recorded on the copies of the outer sources handed to the
       *  inner query, so every correlated reference knows whether it reads a
       *  representative row per group (and whether the aggregate still sees
       *  every row) at the level it belongs to. */
      validateSubquery(node, context, singleColumn, contextName, insideAggregate) {
        const inner = node.query || node.ast;
        const outerCheck = ["select", "having", "order"].includes(contextName);
        const outer = context.sources.map((source) => ({
          ...source,
          outerCheck,
          outerAggregate: Boolean(insideAggregate),
        })).concat(context.outer || []);
        const resolved = SqlValidator.validateQuery(inner, context.project, context.state, outer);
        node.resolved = resolved;
        // It is correlated when it reads a column that its own sources do not
        // provide: that row has to be at hand for every outer row. The
        // references that the enclosing query cannot satisfy either travel up,
        // so an outer select knows it is correlated too.
        node.correlated = resolved.outerRefs.size > 0;
        const ownAliases = new Set(resolved.sources.map((source) => source.alias.toLowerCase()));
        const parentAliases = new Set(context.sources.map((source) => source.alias.toLowerCase()));
        resolved.outerRefs.forEach((alias) => {
          if (!ownAliases.has(alias) && !parentAliases.has(alias)) {
            context.outerRefs.add(alias);
          }
        });
        if (singleColumn && SqlValidator.outputColumnCount(inner, resolved.sources) !== 1) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.subqueryOneColumn"),
            { hint: I18n.t("sqlValidator.subqueryOneColumnHint") },
          );
        }
      },

      /** Unknown source error: it lists the tables and reminds that any query
       *  of the project can be used as a table too. The concrete query that
       *  looks like the misspelled name goes in the hint (“Did you mean…?”),
       *  not in a list of all of them. */
      unknownSource(name, project) {
        const tables = project.tables.map((table) => table.name);
        const queries = (project.queries || []).map((query) => query.name);
        const suggestion = suggestFrom(name, tables.concat(queries));
        const message = tables.length > 0
          ? I18n.t("sqlValidator.tableNotFoundWithList", { tableName: name, tables: tables.join(", ") })
          : I18n.t("sqlValidator.tableNotFoundNoTables", { tableName: name });
        const cola = queries.length > 0
          ? I18n.t("sqlValidator.queriesAsTablesHint")
          : I18n.t("sqlValidator.importDataFirst");
        return new SqlValidationError(message + cola, {
          hint: suggestion && suggestion !== name ? I18n.t("sqlParser.didYouMean", { suggestion: suggestion }) : "",
        });
      },

      /** Does any expression of the query use aggregate functions? */
      queryUsesAggregates(ast) {
        let found = false;
        const inspect = (expr) => {
          if (!expr || found) {
            return;
          }
          if (expr.type === "call" && SQL_AGGREGATE_FUNCTIONS[expr.name.toUpperCase()]) {
            found = true;
            return;
          }
          SqlValidator.childExpressions(expr).forEach(inspect);
        };
        ast.columns.forEach((col) => inspect(col.expr));
        inspect(ast.having);
        ast.orderBy.forEach((item) => inspect(item.expr));
        return found;
      },

      /** Direct subexpressions of a node (for generic walks). The AST of a
       *  subquery (a whole SELECT) and of a set operation (UNION, INTERSECT or
       *  EXCEPT) are not expressions: they are left out so walks do not reach
       *  into another query. */
      childExpressions(expr) {
        const children = [];
        // CASE keeps its branches in { when, then } objects: walk them by hand
        // so every generic walk (aggregates, sources, subqueries, grouping)
        // reaches the conditions and the results.
        if (expr.type === "case") {
          if (expr.operand) {
            children.push(expr.operand);
          }
          expr.whens.forEach((branch) => {
            children.push(branch.when);
            children.push(branch.then);
          });
          if (expr.else) {
            children.push(expr.else);
          }
          return children;
        }
        // GROUP_CONCAT keeps its ORDER BY expressions in item objects, which
        // are not expressions themselves: walk their `expr` so the generic
        // walks reach the subqueries and the sources they read.
        if (expr.type === "call" && Array.isArray(expr.orderBy) && expr.orderBy.length > 0) {
          expr.args.forEach((arg) => children.push(arg));
          expr.orderBy.forEach((item) => children.push(item.expr));
          return children;
        }
        const isExpression = (value) => value && typeof value === "object"
          && typeof value.type === "string" && value.type !== "select" && value.type !== "setop";
        Object.values(expr).forEach((value) => {
          if (Array.isArray(value)) {
            value.forEach((item) => {
              if (isExpression(item)) {
                children.push(item);
              }
            });
          } else if (isExpression(value)) {
            children.push(value);
          }
        });
        return children;
      },

      /** «source.field» keys of the columns that are grouping keys by
       *  themselves: `GROUP BY a` or `GROUP BY t.a`. A column that only
       *  appears inside a larger grouping expression is not a key by itself:
       *  grouping by `a + b` does not make `a` constant. Those expressions
       *  are compared as a whole through groupSignatures(). */
      groupKeys(ast) {
        const keys = new Set();
        ast.groupBy.forEach((expr) => {
          if (expr.type === "column") {
            keys.add(`${expr.source}.${expr.field}`.toLowerCase());
          }
        });
        return keys;
      },

      /** Stable signatures of the expressions written in GROUP BY. A SELECT,
       *  HAVING or ORDER BY expression that matches one of them is constant
       *  inside a group even when its columns are not keys by themselves:
       *  `GROUP BY a + b` allows `SELECT a + b` (and functions of it). */
      groupSignatures(ast) {
        const signatures = new Set();
        ast.groupBy.forEach((expr) => signatures.add(SqlValidator.expressionSignature(expr)));
        return signatures;
      },

      /** Stable signature of an expression, used to compare a SELECT, HAVING
       *  or ORDER BY expression with the GROUP BY ones. Validation annotations
       *  (source, field, meta, resolved plans…) are ignored; a column is
       *  identified by its resolved source and field when available, so «a»
       *  and «t.a» give the same signature. A subquery is serialised without
       *  its resolved data, so two equal subqueries compare equal. */
      expressionSignature(expr) {
        const skipped = new Set([
          "source", "field", "meta", "valueTable", "resolved", "plan",
          "outer", "correlated", "outerRefs", "ordinal", "aliasRef",
          "resultType", "sqlViewError",
        ]);
        const sign = (value) => {
          if (value === null || typeof value !== "object") {
            return JSON.stringify(value);
          }
          if (Array.isArray(value)) {
            return `[${value.map(sign).join(",")}]`;
          }
          if (value.type === "column") {
            const source = String(value.source || value.table || "").toLowerCase();
            const field = String(value.field || value.name || "").toLowerCase();
            return `{"type":"column","source":${JSON.stringify(source)},"field":${JSON.stringify(field)}}`;
          }
          return `{${Object.keys(value)
            .filter((key) => !skipped.has(key))
            .sort()
            .map((key) => `${JSON.stringify(key)}:${sign(value[key])}`)
            .join(",")}}`;
        };
        return sign(expr);
      },

      /** Checks that an expression of SELECT, HAVING or ORDER BY is constant
       *  inside each group. Every column outside an aggregate has to be a
       *  grouping key, unless the expression (or a subexpression of it)
       *  matches a GROUP BY expression. Subtrees that do not match are
       *  explored; aggregates hide their arguments from the check because
       *  those are summarised over the whole group. Subqueries have their own
       *  grouping rules and their outer references are checked when resolved
       *  (see checkOuterReference). */
      checkGrouping(expr, context) {
        if (!expr || !context.requiresGrouping) {
          return;
        }
        if (expr.type === "call" && expr.isAggregate) {
          return;
        }
        if (context.groupSignatures.has(SqlValidator.expressionSignature(expr))) {
          return;
        }
        if (expr.type === "column") {
          if (expr.outer) {
            return;
          }
          const key = `${expr.source}.${expr.field}`.toLowerCase();
          if (!context.groupKeys.has(key)) {
            throw new SqlValidationError(
              I18n.t("sqlValidator.columnNeedsGroupBy", { columnName: expr.name }),
              { hint: I18n.t("sqlValidator.columnNeedsGroupByHint", { columnName: expr.name, columnName: expr.name }) },
            );
          }
          return;
        }
        // A subquery is evaluated with its own sources and grouping; the
        // enclosing query only cares about the outer columns it reads, which
        // checkOuterReference has already validated.
        if (expr.type === "subquery" || expr.type === "exists") {
          return;
        }
        if (expr.type === "in" && expr.query) {
          SqlValidator.checkGrouping(expr.expr, context);
          return;
        }
        if (expr.type === "quantified") {
          SqlValidator.checkGrouping(expr.expr, context);
          return;
        }
        SqlValidator.childExpressions(expr).forEach((child) => SqlValidator.checkGrouping(child, context));
      },

      /** Checks the columns that an asterisk expands with grouping. The star
       *  is expanded by the planner after validation, so it never reaches
       *  resolveColumn: each field it would return has to be a grouping key
       *  here. Without grouping the star keeps meaning every field. */
      checkStarGrouping(expr, context) {
        if (!context.requiresGrouping) {
          return;
        }
        const sources = expr.table === undefined
          ? context.sources
          : context.sources.filter((source) => source.alias.toLowerCase() === expr.table.toLowerCase());
        sources.forEach((source) => {
          source.table.fields.forEach((field) => {
            const key = `${source.alias}.${field.name}`.toLowerCase();
            if (!context.groupKeys.has(key)) {
              throw new SqlValidationError(
                I18n.t("sqlValidator.columnNeedsGroupBy", { columnName: field.name }),
                { hint: I18n.t("sqlValidator.columnNeedsGroupByHint", { columnName: field.name, columnName: field.name }) },
              );
            }
          });
        });
      },

      /** Walks an expression, validating and annotating every node. */
      walk(expr, contextName, context, insideAggregate) {
        if (!expr) {
          return;
        }
        switch (expr.type) {
          case "literal":
            return;
          case "param":
            return;
          case "star":
            throw new SqlValidationError(
              I18n.t("sqlValidator.asteriskMisplaced"),
              { hint: I18n.t("sqlValidator.asteriskMisplacedHint") },
            );
          case "column":
            SqlValidator.resolveColumn(expr, context);
            return;
          case "unary":
            SqlValidator.walk(expr.operand, contextName, context, insideAggregate);
            return;
          case "binary":
            SqlValidator.walk(expr.left, contextName, context, insideAggregate);
            SqlValidator.walk(expr.right, contextName, context, insideAggregate);
            return;
          case "isnull":
            SqlValidator.walk(expr.expr, contextName, context, insideAggregate);
            return;
          case "between":
            SqlValidator.walk(expr.expr, contextName, context, insideAggregate);
            SqlValidator.walk(expr.low, contextName, context, insideAggregate);
            SqlValidator.walk(expr.high, contextName, context, insideAggregate);
            return;
          case "like":
            SqlValidator.walk(expr.expr, contextName, context, insideAggregate);
            SqlValidator.walk(expr.pattern, contextName, context, insideAggregate);
            return;
          case "in":
            SqlValidator.walk(expr.expr, contextName, context, insideAggregate);
            if (expr.param) {
              return;
            }
            if (expr.query) {
              SqlValidator.validateSubquery(expr, context, true, contextName, insideAggregate);
            } else {
              expr.values.forEach((value) => SqlValidator.walk(value, contextName, context, insideAggregate));
            }
            return;
          case "exists":
            SqlValidator.validateSubquery(expr, context, false, contextName, insideAggregate);
            return;
          case "quantified":
            SqlValidator.walk(expr.expr, contextName, context, insideAggregate);
            SqlValidator.validateSubquery(expr, context, true, contextName, insideAggregate);
            return;
          case "subquery":
            SqlValidator.validateSubquery(expr, context, true, contextName, insideAggregate);
            return;
          case "case":
            SqlValidator.validateCase(expr, contextName, context, insideAggregate);
            return;
          case "call":
            SqlValidator.validateCall(expr, contextName, context, insideAggregate);
            return;
          default:
            throw new SqlValidationError(I18n.t("sqlValidator.unsupportedExpression", { type: expr.type }), {});
        }
      },

      /** Resolves a column against the sources and annotates it. Grouping is
       *  checked later, once the whole expression is known (checkGrouping). */
      resolveColumn(node, context) {
        let source = null;
        if (node.table) {
          source = context.sources.find(
            (candidate) => candidate.alias.toLowerCase() === node.table.toLowerCase(),
          );
          const outerSource = source ? null : (context.outer || []).find(
            (candidate) => candidate.alias.toLowerCase() === node.table.toLowerCase(),
          );
          if (!source && !outerSource) {
            const names = context.sources.concat(context.outer || []).map((candidate) => candidate.alias);
            const suggestion = suggestFrom(node.table, names);
            throw new SqlValidationError(
              I18n.t("sqlValidator.sourceNotFound", { alias: node.table, sources: names.join(", ") }),
              { hint: suggestion && suggestion !== node.table ? I18n.t("sqlParser.didYouMean", { suggestion: suggestion }) : "" },
            );
          }
          const target = source || outerSource;
          const canonical = target.fields.get(node.name.toLowerCase());
          if (!canonical) {
            throw SqlValidator.columnNotFound(target, node.name);
          }
          node.source = target.alias;
          node.field = canonical;
          node.meta = target.table.fields.find((field) => field.name === canonical) || null;
          node.valueTable = target.table;
          if (outerSource) {
            node.outer = true;
            context.outerRefs.add(outerSource.alias.toLowerCase());
            SqlValidator.checkOuterReference(node, outerSource);
            return;
          }
        } else {
          const matches = context.sources.filter((candidate) => candidate.fields.has(node.name.toLowerCase()));
          if (matches.length === 0) {
            if (context.sources.length === 0 && (!context.outer || context.outer.length === 0)) {
              throw new SqlValidationError(
                I18n.t("sqlValidator.columnWithoutFrom", { columnName: node.name }),
                { hint: I18n.t("sqlValidator.columnWithoutFromHint") },
              );
            }
            const outerMatches = (context.outer || []).filter(
              (candidate) => candidate.fields.has(node.name.toLowerCase()),
            );
            if (outerMatches.length > 1) {
              const options = outerMatches.map((candidate) => `${candidate.alias}.${candidate.fields.get(node.name.toLowerCase())}`);
              throw new SqlValidationError(
                I18n.t("sqlValidator.columnAmbiguous", { columnName: node.name, tables: outerMatches.map((candidate) => `«${candidate.alias}»`).join(I18n.t("misc.and")) }),
                { hint: I18n.t("sqlValidator.ambiguousColumnHint", { options: options.join(I18n.t("misc.or")) }) },
              );
            }
            if (outerMatches.length === 1) {
              const source = outerMatches[0];
              node.source = source.alias;
              node.field = source.fields.get(node.name.toLowerCase());
              node.meta = source.table.fields.find((field) => field.name === node.field) || null;
              node.valueTable = source.table;
              node.outer = true;
              context.outerRefs.add(source.alias.toLowerCase());
              SqlValidator.checkOuterReference(node, source);
              return;
            }
            throw SqlValidator.columnNotFoundAny(context.sources, node.name);
          }
          if (matches.length > 1) {
            const options = matches.map((candidate) => `${candidate.alias}.${candidate.fields.get(node.name.toLowerCase())}`);
            throw new SqlValidationError(
              I18n.t("sqlValidator.columnAmbiguous", { columnName: node.name, tables: matches.map((candidate) => `«${candidate.alias}»`).join(I18n.t("misc.and")) }),
              { hint: I18n.t("sqlValidator.ambiguousColumnHint", { options: options.join(I18n.t("misc.or")) }) },
            );
          }
          node.source = matches[0].alias;
          node.field = matches[0].fields.get(node.name.toLowerCase());
          node.meta = matches[0].table.fields.find((field) => field.name === node.field) || null;
          node.valueTable = matches[0].table;
        }
      },

      /** A correlated subquery evaluated after grouping (in SELECT, HAVING or
       *  ORDER BY) sees one representative row per group: an outer column it
       *  reads has to be a grouping column of the query that owns it. Inside
       *  an aggregate of the outer query every row is still visible, so the
       *  check is skipped there. The flags live on the outer source copies
       *  (see validateSubquery), so a query read from WHERE, ON or GROUP BY
       *  keeps its own rows: no check, and the same applies to the deeper
       *  references that pass through it. */
      checkOuterReference(node, source) {
        if (!source.outerCheck || source.outerAggregate) {
          return;
        }
        const grouping = source.grouping;
        if (!grouping || !grouping.requiresGrouping) {
          return;
        }
        const key = `${node.source}.${node.field}`.toLowerCase();
        if (!grouping.keys.has(key)) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.columnNeedsGroupBy", { columnName: node.name }),
            { hint: I18n.t("sqlValidator.columnNeedsGroupByHint", { columnName: node.name, columnName: node.name }) },
          );
        }
      },

      /** Detailed error for a column that does not exist in a given table. */
      columnNotFound(source, name) {
        const available = [...source.fields.values()];
        const suggestion = suggestFrom(name, available);
        return new SqlValidationError(
          I18n.t("sqlValidator.columnNotInTable", { columnName: name, tableName: source.alias, available: available.join(", ") }),
          { hint: suggestion && suggestion.toLowerCase() !== name.toLowerCase() ? I18n.t("sqlParser.didYouMean", { suggestion: suggestion }) : "" },
        );
      },

      /** Error for a column that does not exist in any of the sources. */
      columnNotFoundAny(sources, name) {
        if (sources.length === 1) {
          return SqlValidator.columnNotFound(sources[0], name);
        }
        const all = sources.flatMap((source) => [...source.fields.values()]);
        const suggestion = suggestFrom(name, all);
        const available = sources.flatMap((source) => [...source.fields.values()].map((field) => `${source.alias}.${field}`));
        return new SqlValidationError(
          I18n.t("sqlValidator.columnNotInAnyTable", { columnName: name, available: available.join(", ") }),
          { hint: suggestion && suggestion.toLowerCase() !== name.toLowerCase() ? I18n.t("sqlParser.didYouMean", { suggestion: suggestion }) : "" },
        );
      },

      /** Number of columns of the result: each asterisk counts the fields of
       *  the sources it refers to (all of them, or the one of the `alias.*`).
       *  A set operation (UNION, INTERSECT, EXCEPT) returns the columns of its
       *  sides, which the validator has already checked to match. */
      outputColumnCount(ast, sources) {
        if (ast.type === "setop") {
          return ast.columnCount;
        }
        let total = 0;
        ast.columns.forEach((col) => {
          if (col.expr.type !== "star") {
            total += 1;
            return;
          }
          sources
            .filter((source) => col.expr.table === undefined || source.alias.toLowerCase() === col.expr.table.toLowerCase())
            .forEach((source) => {
              total += source.table.fields.length;
            });
        });
        return total;
      },

      /** Checks the use of the asterisk as an item of the column list. */
      checkStar(expr, context) {
        if (!expr.table) {
          if (context.sources.length === 0) {
            throw new SqlValidationError(
              I18n.t("sqlValidator.starWithoutFrom"),
              { hint: I18n.t("sqlValidator.starWithoutFromHint") },
            );
          }
          return;
        }
        const source = context.sources.find(
          (candidate) => candidate.alias.toLowerCase() === expr.table.toLowerCase(),
        );
        if (!source) {
          const names = context.sources.map((candidate) => candidate.alias);
          const suggestion = suggestFrom(expr.table, names);
          throw new SqlValidationError(
            I18n.t("sqlValidator.sourceNotFound", { alias: expr.table, sources: names.join(", ") }),
            { hint: suggestion && suggestion !== expr.table ? I18n.t("sqlParser.didYouMean", { suggestion: suggestion }) : "" },
          );
        }
        expr.source = source.alias;
      },

      /** Validates a CASE expression and checks that every result branch has
       *  a common type. The searched form (operand null) uses each `when` as a
       *  condition; the simple form compares the operand with each one. */
      validateCase(node, contextName, context, insideAggregate) {
        if (node.operand) {
          SqlValidator.walk(node.operand, contextName, context, insideAggregate);
        }
        node.whens.forEach((branch) => {
          SqlValidator.walk(branch.when, contextName, context, insideAggregate);
          SqlValidator.walk(branch.then, contextName, context, insideAggregate);
        });
        if (node.else) {
          SqlValidator.walk(node.else, contextName, context, insideAggregate);
        }
        SqlValidator.checkResultTypes(node, "CASE", node.whens.map((branch) => branch.then).concat(node.else ? [node.else] : []));
      },

      /** Type of an expression, as far as the engine can know it without
       *  running it. `null` is a value that fits any branch; `unknown` is an
       *  expression whose type cannot be told in advance. */
      expressionType(expr) {
        if (!expr) {
          return "null";
        }
        switch (expr.type) {
          case "literal":
            return expr.value === null ? "null" : typeof expr.value;
          case "param":
            return Object.hasOwn(expr, "value") && expr.value !== null ? typeof expr.value : "unknown";
          case "column": {
            if (!expr.meta || !Model.FIELD_TYPES.includes(expr.meta.type)) {
              return "unknown";
            }
            // A field declared as string may hold numbers (tables created in
            // code or imported without inference). The value read at runtime
            // is the number, so the branch type follows the values.
            if (expr.meta.type === "string" && expr.valueTable && Array.isArray(expr.valueTable.rows)) {
              return Model.fieldTypeFromRows(expr.valueTable.rows, expr.field);
            }
            return expr.meta.type;
          }
          case "unary":
            return expr.op === "not" ? "boolean" : "number";
          case "binary":
            if (expr.op === "and" || expr.op === "or") {
              return "boolean";
            }
            if (["=", "==", "!=", "<>", "<", "<=", ">", ">="].includes(expr.op)) {
              return "boolean";
            }
            return expr.op === "||" ? "string" : "number";
          case "isnull":
          case "between":
          case "like":
          case "in":
          case "exists":
          case "quantified":
            return "boolean";
          case "case":
            return expr.resultType || "unknown";
          case "subquery": {
            const ast = expr.query || expr.ast;
            if (!ast || ast.type !== "select" || !ast.columns || ast.columns.length !== 1) {
              return "unknown";
            }
            const column = ast.columns[0];
            return column && column.expr && column.expr.type !== "star"
              ? SqlValidator.expressionType(column.expr)
              : "unknown";
          }
          case "call":
            return SqlValidator.callType(expr);
          default:
            return "unknown";
        }
      },

      /** Type returned by a function call, according to its name. */
      callType(node) {
        const name = node.func || String(node.name || "").toUpperCase();
        if (node.isAggregate) {
          if (name === "COUNT" || name === "SUM" || name === "AVG") {
            return "number";
          }
          if (name === "GROUP_CONCAT") {
            return "string";
          }
          return node.args && node.args[0] ? SqlValidator.expressionType(node.args[0]) : "unknown";
        }
        if (["ABS", "ROUND", "LENGTH", "REGEXPR_INSTR", "REGEXP_INSTR"].includes(name)) {
          return "number";
        }
        if (["UPPER", "LOWER", "TRIM", "SUBSTR", "REGEXPR_REPLACE", "REGEXP_REPLACE", "CONCAT"].includes(name)) {
          return "string";
        }
        if (name === "COALESCE" || name === "IFNULL") {
          return SqlValidator.commonType((node.args || []).map((arg) => SqlValidator.expressionType(arg))).type;
        }
        if (name === "NULLIF") {
          return node.args && node.args[0] ? SqlValidator.expressionType(node.args[0]) : "unknown";
        }
        if (name === "IF") {
          return SqlValidator.commonType((node.args || []).map((arg) => SqlValidator.expressionType(arg)).slice(1)).type;
        }
        return "unknown";
      },

      /** Common type of a list of branch types. NULL and unknown fit any type;
       *  two different known types have no common type (conflict). */
      commonType(types) {
        let common = "null";
        for (const type of types) {
          if (type === "null" || type === "unknown" || type === undefined) {
            continue;
          }
          if (common === "null") {
            common = type;
          } else if (common !== type) {
            return { type: null, conflict: true };
          }
        }
        return { type: common, conflict: false };
      },

      /** Checks the common type of the result branches of CASE/IF and stores
       *  it in the node. A mismatch is a validation error, not a silent
       *  coercion. */
      checkResultTypes(node, expression, branches) {
        const types = branches.map((branch) => SqlValidator.expressionType(branch));
        const merged = SqlValidator.commonType(types);
        if (merged.conflict) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.caseTypes", { expression: expression, types: types.join(", ") }),
            { hint: I18n.t("sqlValidator.caseTypesHint") },
          );
        }
        node.resultType = merged.type;
      },

      /** Validates a function: existence, use, arity and arguments. */
      validateCall(node, contextName, context, insideAggregate) {
        const name = node.name.toUpperCase();
        const aggregate = SQL_AGGREGATE_FUNCTIONS[name];
        const scalar = SQL_SCALAR_FUNCTIONS[name];
        if (!aggregate && !scalar) {
          const candidates = [...Object.keys(SQL_SCALAR_FUNCTIONS), ...Object.keys(SQL_AGGREGATE_FUNCTIONS)].sort();
          const suggestion = suggestFrom(name, candidates);
          throw new SqlValidationError(
            I18n.t("sqlValidator.functionNotFound", { functionName: node.name }),
            {
              hint: I18n.t("sqlValidator.availableFunctionsHint", { candidates: candidates.join(", "), suggestionHint: suggestion && suggestion !== name ? ` ¿Quisiste decir «${suggestion}»?` : "" }),
            },
          );
        }
        if (aggregate && (contextName === "where" || contextName === "on")) {
          const clause = contextName === "where" ? "WHERE" : "ON";
          throw new SqlValidationError(
            I18n.t("sqlValidator.aggregateNotAllowed", { functionName: name, clause: clause }),
            { hint: I18n.t("sqlValidator.aggregateNotAllowedHint") },
          );
        }
        if (aggregate && contextName === "group") {
          throw new SqlValidationError(
            I18n.t("sqlValidator.aggregateInGroupBy", { functionName: name }),
            { hint: I18n.t("sqlValidator.aggregateInGroupByHint") },
          );
        }
        if (aggregate && contextName === "values") {
          throw new SqlValidationError(
            I18n.t("sqlValidator.aggregateInValues", { functionName: name }),
            { hint: I18n.t("sqlValidator.aggregateInValuesHint") },
          );
        }
        if (aggregate && insideAggregate) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.aggregateNested", { functionName: name }),
            { hint: I18n.t("sqlValidator.aggregateNestedHint") },
          );
        }
        const info = aggregate || scalar;
        if (node.args.length < info.min || node.args.length > info.max) {
          const esperado = info.min === info.max
            ? I18n.t("sqlValidator.argsExactly", { min: info.min })
            : I18n.t("sqlValidator.argsBetween", { min: info.min, max: info.max });
          throw new SqlValidationError(
            I18n.t("sqlValidator.wrongArgCount", { functionName: name, expected: esperado, received: node.args.length }),
            { hint: I18n.t("sqlValidator.usageHint", { doc: I18n.t(info.doc) }) },
          );
        }
        if (node.distinct && !aggregate) {
          throw new SqlValidationError(
            I18n.t("sqlValidator.distinctOutsideAggregate"),
            { hint: I18n.t("sqlValidator.distinctOutsideAggregateHint") },
          );
        }
        const isStar = node.args.length === 1 && node.args[0].type === "star";
        if (isStar && name !== "COUNT") {
          throw new SqlValidationError(
            I18n.t("sqlValidator.asteriskOnlyInCount", { functionName: name }),
            { hint: I18n.t("sqlValidator.asteriskOnlyInCountHint", { functionName: name }) },
          );
        }
        if (isStar && node.distinct) {
          throw new SqlValidationError(I18n.t("sqlValidator.distinctStar"), {
            hint: I18n.t("sqlValidator.distinctStarHint"),
          });
        }
        node.func = name;
        node.isAggregate = Boolean(aggregate);
        if (!isStar) {
          node.args.forEach((arg) => SqlValidator.walk(arg, contextName, context, insideAggregate || Boolean(aggregate)));
          // The ORDER BY of GROUP_CONCAT runs once per row of the group, so it
          // sees every row (as the concatenated value does) and it cannot hold
          // another aggregate.
          if (Array.isArray(node.orderBy)) {
            node.orderBy.forEach((item) => {
              SqlValidator.walk(item.expr, contextName, context, insideAggregate || Boolean(aggregate));
            });
          }
        }
        // IF(condition, x, y) is shorthand for CASE WHEN condition THEN x ELSE y
        // END: both result branches must share a type, checked now.
        if (name === "IF") {
          SqlValidator.checkResultTypes(node, "IF", node.args.slice(1));
        }
      },

      /** Validates an ORDER BY item. A bare whole number is the position of a
       *  result column (ORDER BY 2) and is noted in item.ordinal; a name equal
       *  to an output alias takes precedence over a column. */
      validateOrderItem(item, context, columnCount) {
        const expr = item.expr;
        if (expr.type === "literal" && Number.isInteger(expr.value)) {
          if (expr.value < 1 || expr.value > columnCount) {
            throw new SqlValidationError(
              I18n.t("sqlValidator.orderByPositionOutOfRange", { position: expr.value, columnCount: columnCount }),
              { hint: I18n.t("sqlValidator.orderByPositionHint") },
            );
          }
          item.ordinal = expr.value;
          return;
        }
        if (expr.type === "column" && !expr.table) {
          const alias = context.outputAliases.find(
            (candidate) => candidate.toLowerCase() === expr.name.toLowerCase(),
          );
          if (alias) {
            item.aliasRef = alias;
            return;
          }
        }
        SqlValidator.walk(expr, "order", context, false);
        SqlValidator.checkGrouping(expr, context);
      },
    };

    /* --- 5.5 Planner and 5.6 Executor ------------------------------------ */

    /** Chains conditions with AND (or null when there is none). */
    function combineAnd(conditions) {
      const list = conditions.filter((condition) => condition !== null && condition !== undefined);
      if (list.length === 0) {
        return null;
      }
      return list.reduce((left, right) => ({ type: "binary", op: "and", left, right }));
    }

    /** Splits a condition into its conjuncts (top-level ANDs). */
    function splitConjuncts(expr) {
      if (!expr) {
        return [];
      }
      if (expr.type === "binary" && expr.op === "and") {
        return [...splitConjuncts(expr.left), ...splitConjuncts(expr.right)];
      }
      return [expr];
    }

    /** Aliases of the sources named by an already validated expression. */
    function expressionSources(expr) {
      const aliases = new Set();
      const visit = (node) => {
        if (!node) {
          return;
        }
        if (node.type === "column" && node.source) {
          aliases.add(node.source);
          return;
        }
        SqlValidator.childExpressions(node).forEach(visit);
      };
      visit(expr);
      return aliases;
    }

    /** True when the expression, or a subquery inside it, reads one of the
     *  given source aliases (written in lower case). It is used to keep the
     *  previous plan for the ON clauses that name a table of a comma join,
     *  which standard SQL does not allow but this dialect accepts. */
    function expressionReadsAnySource(expr, aliases) {
      let found = false;
      const visit = (node) => {
        if (!node || found) {
          return;
        }
        if (isSubqueryNode(node)) {
          const refs = node.resolved ? node.resolved.outerRefs : null;
          if (!refs) {
            found = true;
            return;
          }
          refs.forEach((alias) => {
            if (aliases.has(String(alias).toLowerCase())) {
              found = true;
            }
          });
          return;
        }
        if (node.type === "column" && node.source && aliases.has(String(node.source).toLowerCase())) {
          found = true;
          return;
        }
        SqlValidator.childExpressions(node).forEach(visit);
      };
      visit(expr);
      return found;
    }

    /** Nodes that carry a whole query: their AST is not walked as an
     *  expression, but their `resolved` notes say which outer aliases they
     *  read. */
    function isSubqueryNode(node) {
      return node.type === "subquery" || node.type === "exists" || node.type === "quantified"
        || (node.type === "in" && Boolean(node.query));
    }

    /** True when a subquery of the expression is correlated with an alias of
     *  this same query other than `alias` (the source the condition would be
     *  pushed into). Such a condition has to wait until that alias is at hand:
     *  below its JOIN the missing column reads as null and the row is dropped.
     *  Correlations with enclosing queries do not count: their row travels in
     *  `outer` at every point of the plan. `queryAliases` holds the lower-case
     *  aliases of the query. */
    function expressionReadsOtherSources(expr, alias, queryAliases) {
      let elsewhere = false;
      const visit = (node) => {
        if (!node || elsewhere) {
          return;
        }
        if (isSubqueryNode(node)) {
          const refs = node.resolved ? node.resolved.outerRefs : null;
          if (!refs) {
            // Without the notes of the validation the push cannot be proven safe.
            elsewhere = true;
            return;
          }
          refs.forEach((ref) => {
            const lower = String(ref).toLowerCase();
            if (lower !== alias && queryAliases.has(lower)) {
              elsewhere = true;
            }
          });
          if (elsewhere) {
            return;
          }
        }
        SqlValidator.childExpressions(node).forEach(visit);
      };
      visit(expr);
      return elsewhere;
    }

    /** Builds the optimised logical plan (pushed filters, hash joins…). */
    const SqlPlanner = {
      /** Label of the scan step: it warns when the source is not a project
       *  table but a query read as a table. */
      sourceLabel(source) {
        if (source.fromValues) {
          return I18n.t("sqlPlanner.scanValues", { alias: source.alias, rows: source.table.rows.length });
        }
        if (source.fromQuery) {
          return I18n.t("sqlPlanner.scanQuery", { alias: source.alias, queryName: source.fromQuery });
        }
        if (source.fromScript) {
          return I18n.t("sqlPlanner.scanScript", { alias: source.alias, scriptName: source.fromScript });
        }
        if (source.fromSubquery) {
          return I18n.t("sqlPlanner.scanSubquery", { alias: source.alias });
        }
        return I18n.t("sqlPlanner.scan", { alias: source.alias });
      },

      /** When the condition is a column-to-column equality between the tables
       *  already joined and the right table, it returns the oriented pair;
       *  otherwise null. */
      matchEquiCondition(conjunct, leftAliases, rightAlias) {
        if (conjunct.type !== "binary" || conjunct.op !== "=") {
          return null;
        }
        const leftRefs = expressionSources(conjunct.left);
        const rightRefs = expressionSources(conjunct.right);
        const leftOnLeft = leftRefs.size > 0 && [...leftRefs].every((alias) => leftAliases.has(alias));
        const rightOnRight = rightRefs.size > 0 && [...rightRefs].every((alias) => alias === rightAlias);
        if (leftOnLeft && rightOnRight) {
          return { left: conjunct.left, right: conjunct.right };
        }
        const rightOnLeft = rightRefs.size > 0 && [...rightRefs].every((alias) => leftAliases.has(alias));
        const leftOnRight = leftRefs.size > 0 && [...leftRefs].every((alias) => alias === rightAlias);
        if (rightOnLeft && leftOnRight) {
          return { left: conjunct.right, right: conjunct.left };
        }
        return null;
      },

      /** Index of the first JOIN that has an ON. The joins written before it
       *  are the comma joins of the FROM; -1 when all of them are commas. */
      firstExplicitJoin(ast) {
        return ast.joins.findIndex((join) => Boolean(join.on));
      },

      /** True when an ON of the explicit JOIN chain names a table of a comma
       *  join. Standard SQL does not allow it, so those queries keep the
       *  previous left-to-right plan (and the WHERE waits for the end): they
       *  still run exactly as before instead of failing. */
      joinChainReadsCommaSource(ast, resolved, firstExplicit) {
        const commaAliases = new Set(resolved.sources
          .slice(0, firstExplicit)
          .map((source) => String(source.alias).toLowerCase()));
        return ast.joins.slice(firstExplicit)
          .some((join) => expressionReadsAnySource(join.on, commaAliases));
      },

      /** Plan of a FROM with comma joins followed by a RIGHT JOIN. JOIN binds
       *  more tightly than the comma, so the explicit JOIN chain starts at the
       *  last comma source and the earlier comma sources are crossed after it:
       *  the RIGHT JOIN null-extends only its own left side, never the tables
       *  of the FROM list. Crossing them afterwards also makes a WHERE
       *  equality between comma tables run after the null-extension, as SQL
       *  requires. */
      buildCommaGroupWithRightJoin(ast, resolved, firstExplicit, remaining) {
        const base = resolved.sources[firstExplicit];
        let op = { op: "scan", source: base, label: SqlPlanner.sourceLabel(base) };
        const leftAliases = new Set([base.alias]);
        for (let index = firstExplicit; index < ast.joins.length; index += 1) {
          const rightSource = resolved.sources[index + 1];
          op = SqlPlanner.buildJoin(op, ast.joins[index], rightSource, leftAliases, remaining, true);
          leftAliases.add(rightSource.alias);
        }
        for (let index = firstExplicit - 2; index >= 0; index -= 1) {
          const commaSource = resolved.sources[index + 1];
          op = SqlPlanner.buildCommaJoin(op, commaSource, leftAliases, remaining);
          leftAliases.add(commaSource.alias);
        }
        return SqlPlanner.buildCommaJoin(op, resolved.sources[0], leftAliases, remaining);
      },

      /** Crosses one source that is outside the explicit JOIN chain: the
       *  FROM source or a table written after a comma. The equalities of the
       *  WHERE become hash pairs here because every source they name is
       *  already at hand (the chain, including its null-extended rows). */
      buildCommaJoin(input, source, leftAliases, remaining) {
        return SqlPlanner.buildJoin(input, { kind: "inner", on: null }, source, leftAliases, remaining, true);
      },

      /** Returns { root, columns } from the validated AST. */
      build(ast, resolved) {
        if (ast.type === "setop") {
          return SqlPlanner.buildSetOperation(ast);
        }
        SqlPlanner.prepareSubqueries(ast);
        const fromSource = resolved.sources[0] || null;
        let op = fromSource
          ? { op: "scan", source: fromSource, label: SqlPlanner.sourceLabel(fromSource) }
          : { op: "oneRow", label: I18n.t("sqlPlanner.oneRow") };

        // 1. Filters: the conditions that only use the first table are
        //    pushed into the scan; the rest are applied at the end. Without a
        //    FROM there is nothing to push into: they filter the single row.
        //    A condition is only pushed when nothing inside it reads another
        //    table of the query either: a subquery correlated with a table of
        //    a JOIN needs that row at hand, and below the JOIN it is not.
        //    A RIGHT JOIN can null-extend the first table, so its conditions
        //    have to wait until after the join: pushing them would drop the
        //    right rows that find no pair.
        const whereConjuncts = splitConjuncts(ast.where);
        const hasRightJoin = ast.joins.some((join) => join.kind === "right");
        const queryAliases = new Set(resolved.sources.map((source) => source.alias.toLowerCase()));
        const pushed = fromSource && !hasRightJoin
          ? whereConjuncts.filter((condition) => {
            const aliases = expressionSources(condition);
            if (aliases.size !== 1 || !aliases.has(fromSource.alias)) {
              return false;
            }
            return !expressionReadsOtherSources(condition, fromSource.alias.toLowerCase(), queryAliases);
          })
          : [];
        const remaining = whereConjuncts.filter((condition) => !pushed.includes(condition));
        if (pushed.length > 0) {
          op = { op: "filter", input: op, condition: combineAnd(pushed), label: I18n.t("sqlPlanner.filterWhere") };
        }

        // 2. JOINs. JOIN binds more tightly than the comma, so a RIGHT JOIN
        //    that follows comma joins only null-extends its own left side; the
        //    comma sources are crossed after it (see buildCommaGroupWithRightJoin).
        //    With inner and left joins both groupings give the same rows, so
        //    the written order is kept. An ON that names a comma source is an
        //    extension of this dialect: it keeps the previous left-to-right
        //    plan, and the WHERE waits for the end so the null-extension is
        //    applied first. Equalities between the two sides use hashing.
        //    sources[0] is the FROM: JOIN number i is sources[i + 1] (the name
        //    written can differ in case from the table's, which is the alias).
        const firstExplicit = SqlPlanner.firstExplicitJoin(ast);
        const groupedByRightJoin = hasRightJoin
          && firstExplicit > 0
          && !SqlPlanner.joinChainReadsCommaSource(ast, resolved, firstExplicit);
        if (groupedByRightJoin) {
          op = SqlPlanner.buildCommaGroupWithRightJoin(ast, resolved, firstExplicit, remaining);
        } else {
          const leftAliases = new Set(fromSource ? [fromSource.alias] : []);
          ast.joins.forEach((join, joinIndex) => {
            const rightSource = resolved.sources[joinIndex + 1];
            op = SqlPlanner.buildJoin(op, join, rightSource, leftAliases, remaining, !hasRightJoin);
            leftAliases.add(rightSource.alias);
          });
        }

        if (remaining.length > 0) {
          op = { op: "filter", input: op, condition: combineAnd(remaining), label: I18n.t("sqlPlanner.filterWhereAfterJoin") };
        }

        // 3. Aggregation (GROUP BY, aggregate functions or HAVING alone).
        //    HAVING always filters groups: without GROUP BY or aggregates it
        //    still means the single global group, never a row-by-row filter.
        const aggregateNodes = SqlPlanner.collectAggregates(ast);
        if (aggregateNodes.length > 0 || ast.groupBy.length > 0 || ast.having) {
          op = {
            op: "aggregate",
            input: op,
            groupExprs: ast.groupBy,
            aggregates: aggregateNodes,
            label: ast.groupBy.length > 0 ? I18n.t("sqlPlanner.groupByKeys", { count: ast.groupBy.length }) : I18n.t("sqlPlanner.globalAggregate"),
          };
        }

        // 4. HAVING after aggregating.
        if (ast.having) {
          op = { op: "filter", input: op, condition: ast.having, label: I18n.t("sqlPlanner.filterHaving") };
        }

        // 5. Projection (expands asterisks and labels every column).
        const items = SqlPlanner.buildProjectItems(ast, resolved);
        op = { op: "project", input: op, items, label: I18n.t("sqlPlanner.projection", { count: items.length }) };

        if (ast.distinct) {
          op = { op: "distinct", input: op, label: "DISTINCT" };
        }

        if (ast.orderBy.length > 0) {
          const keys = SqlPlanner.buildSortKeys(ast, items);
          op = { op: "sort", input: op, keys, label: I18n.t("sqlPlanner.sortKeys", { count: keys.length }) };
        }

        return { root: SqlPlanner.withLimit(op, ast), columns: items.map((item) => item.label) };
      },

      /** Plan of a set operation (UNION, INTERSECT or EXCEPT, with or without
       *  ALL): both sides run and the executor combines their rows according
       *  to `operator` and `all`. ORDER BY and LIMIT apply to the combined
       *  result and can only name its columns. */
      buildSetOperation(ast) {
        const izquierda = SqlPlanner.build(ast.left, ast.left.resolved);
        const derecha = SqlPlanner.build(ast.right, ast.right.resolved);
        let op = {
          op: "setop",
          operator: ast.operator,
          all: ast.all,
          left: izquierda.root,
          right: derecha.root,
          label: SqlPlanner.setOperationLabel(ast),
        };
        if (ast.orderBy.length > 0) {
          const items = izquierda.columns.map((label) => ({ label }));
          const keys = SqlPlanner.buildSortKeys(ast, items);
          op = { op: "sort", input: op, keys, label: I18n.t("sqlPlanner.sortKeys", { count: keys.length }) };
        }
        return { root: SqlPlanner.withLimit(op, ast), columns: izquierda.columns };
      },

      /** Label of the step shown in the plan: the operator and, when it is
       *  written, ALL. The i18n key pairs keep the text translated as a whole. */
      setOperationLabel(ast) {
        const labels = {
          union: ["sqlPlanner.union", "sqlPlanner.unionAll"],
          intersect: ["sqlPlanner.intersect", "sqlPlanner.intersectAll"],
          except: ["sqlPlanner.except", "sqlPlanner.exceptAll"],
        };
        const pair = labels[ast.operator] || labels.union;
        return I18n.t(ast.all ? pair[1] : pair[0]);
      },

      /** LIMIT/OFFSET step of the query, or the same plan when it has none. */
      withLimit(op, ast) {
        if (ast.limit === null) {
          return op;
        }
        const suffix = ast.offset ? I18n.t("sqlPlanner.limitSkip", { offset: ast.offset }) : "";
        return { op: "limit", input: op, limit: ast.limit, offset: ast.offset || 0, label: I18n.t("sqlPlanner.limit", { limit: ast.limit, suffix: suffix }) };
      },

      /** Builds, once, the plan of every subquery the query carries (predicates
       *  and scalar subqueries). The node keeps it and the executor runs it,
       *  row by row, with the outer row at hand (correlation). */
      prepareSubqueries(ast) {
        ast.columns.forEach((col) => SqlPlanner.prepareExpression(col.expr));
        ast.groupBy.forEach((expr) => SqlPlanner.prepareExpression(expr));
        SqlPlanner.prepareExpression(ast.where);
        ast.joins.forEach((join) => SqlPlanner.prepareExpression(join.on));
        SqlPlanner.prepareExpression(ast.having);
        ast.orderBy.forEach((item) => SqlPlanner.prepareExpression(item.expr));
      },

      /** Builds the plan of every subquery of one expression. It is used by
       *  the walk above and by the values sources, whose expressions are
       *  validated and run before the query has a plan of its own. */
      prepareExpression(expr) {
        if (!expr || typeof expr.type !== "string") {
          return;
        }
        if (expr.type === "subquery" || expr.type === "exists" || expr.type === "quantified"
          || (expr.type === "in" && expr.query)) {
          expr.plan = SqlPlanner.build(expr.query || expr.ast, expr.resolved);
          return;
        }
        SqlValidator.childExpressions(expr).forEach(SqlPlanner.prepareExpression);
      },

      /** Join step of `input` with `rightSource`. With ON, the equalities
       *  between the two sides (`pairs`) go by hash and the rest (`residuals`)
       *  is checked row by row. Without ON (comma join) the equalities come
       *  from the WHERE: they are removed from `remaining`, which this method
       *  changes.
       *
       *  `extractWherePairs` can be false to keep those equalities out of the
       *  join: the left-to-right plan uses it when a later RIGHT JOIN is going
       *  to null-extend this side, because then the WHERE must be checked
       *  after the join, not before. */
      buildJoin(input, join, rightSource, leftAliases, remaining, extractWherePairs) {
        const pairs = [];
        const residuals = [];
        if (join.on) {
          splitConjuncts(join.on).forEach((conjunct) => {
            const pair = SqlPlanner.matchJoinPair(conjunct, leftAliases, rightSource.alias);
            if (pair) {
              pairs.push(pair);
            } else {
              residuals.push(conjunct);
            }
          });
        } else if (extractWherePairs !== false) {
          remaining.slice().forEach((conjunct) => {
            const pair = SqlPlanner.matchEquiCondition(conjunct, leftAliases, rightSource.alias);
            if (pair) {
              pairs.push(pair);
              remaining.splice(remaining.indexOf(conjunct), 1);
            }
          });
        }
        const usesHash = pairs.length > 0;
        const kindLabel = join.kind === "right"
          ? "RIGHT JOIN"
          : (join.kind === "left" ? "LEFT JOIN" : "JOIN");
        return {
          op: usesHash ? "hashJoin" : "nestedLoopJoin",
          input,
          right: { op: "scan", source: rightSource, label: SqlPlanner.sourceLabel(rightSource) },
          kind: join.kind,
          pairs,
          condition: combineAnd(residuals),
          rightAlias: rightSource.alias,
          leftAliases: [...leftAliases],
          label: `${kindLabel} «${rightSource.alias}» (${usesHash ? "hash" : "bucle"})`,
        };
      },

      /** True when the expression carries a subquery correlated with a table:
       *  such an expression only gives its value where the outer row is at
       *  hand, so it cannot be the key of one side of a hash join. An
       *  uncorrelated subquery gives the same value for every row and does not
       *  count. The AST of a subquery is not walked: `outerRefs` already
       *  gathers the references of the subqueries nested inside it. */
      hasCorrelatedSubquery(expr) {
        if (!expr || typeof expr.type !== "string") {
          return false;
        }
        if (isSubqueryNode(expr)) {
          return !expr.resolved || expr.resolved.outerRefs.size > 0;
        }
        return SqlValidator.childExpressions(expr).some((child) => SqlPlanner.hasCorrelatedSubquery(child));
      },

      /** Like matchEquiCondition, but for an ON: a side with no columns (a
       *  literal) counts as belonging to either table, so `ON a.x = 5` is also
       *  resolved by hash. A side with a correlated subquery does not: it runs
       *  with the row where it is written, so it stays as a residual condition,
       *  checked when the two rows are already merged. */
      matchJoinPair(conjunct, leftAliases, rightAlias) {
        if (conjunct.type !== "binary" || conjunct.op !== "=") {
          return null;
        }
        const leftRefs = [...expressionSources(conjunct.left)];
        const rightRefs = [...expressionSources(conjunct.right)];
        const onLeft = (refs, expr) => !SqlPlanner.hasCorrelatedSubquery(expr)
          && refs.every((alias) => leftAliases.has(alias));
        const onRight = (refs, expr) => !SqlPlanner.hasCorrelatedSubquery(expr)
          && refs.every((alias) => alias === rightAlias);
        if (onLeft(leftRefs, conjunct.left) && onRight(rightRefs, conjunct.right)) {
          return { left: conjunct.left, right: conjunct.right };
        }
        if (onLeft(rightRefs, conjunct.right) && onRight(leftRefs, conjunct.left)) {
          return { left: conjunct.right, right: conjunct.left };
        }
        return null;
      },

      /** ORDER BY keys: an output alias or a column number is sorted by the
       *  value already projected (columnIndex); the rest is evaluated on the
       *  source row. Nulls go first in ASC and last in DESC unless NULLS
       *  FIRST/LAST says otherwise. */
      buildSortKeys(ast, items) {
        return ast.orderBy.map((item) => {
          let columnIndex = null;
          if (item.aliasRef) {
            columnIndex = items.findIndex((projectItem) => projectItem.label === item.aliasRef);
          } else if (item.ordinal) {
            columnIndex = item.ordinal - 1;
          }
          return {
            aliasRef: item.aliasRef || null,
            expr: columnIndex === null ? item.expr : null,
            columnIndex,
            direction: item.direction,
            nulls: item.nulls || (item.direction === "desc" ? "last" : "first"),
          };
        });
      },

      /** Aggregate nodes used in columns, HAVING and ORDER BY. */
      collectAggregates(ast) {
        const found = [];
        const visit = (expr) => {
          if (!expr) {
            return;
          }
          if (expr.type === "call" && expr.isAggregate) {
            if (!found.includes(expr)) {
              found.push(expr);
            }
            return;
          }
          SqlValidator.childExpressions(expr).forEach(visit);
        };
        ast.columns.forEach((col) => visit(col.expr));
        visit(ast.having);
        ast.orderBy.forEach((item) => visit(item.expr));
        return found;
      },

      /** Expands asterisks and prepares the output columns. */
      buildProjectItems(ast, resolved) {
        const items = [];
        ast.columns.forEach((col) => {
          if (col.expr.type === "star") {
            const sources = col.expr.table === undefined
              ? resolved.sources
              : resolved.sources.filter((source) => source.alias.toLowerCase() === col.expr.table.toLowerCase());
            sources.forEach((source) => {
              source.table.fields.forEach((field) => {
                items.push({
                  expr: { type: "column", table: null, name: field.name, source: source.alias, field: field.name, meta: field },
                  label: field.name,
                });
              });
            });
            return;
          }
          items.push({ expr: col.expr, label: col.alias || SqlPlanner.expressionLabel(col.expr) });
        });
        return items;
      },

      /** Readable label of an expression, for the result header. */
      expressionLabel(expr) {
        switch (expr.type) {
          case "param":
            return "{{ " + expr.raw + " }}";
          case "column":
            return expr.name;
          case "literal":
            return Utils.formatValue(expr.value);
          case "star":
            return expr.table ? `${expr.table}.*` : "*";
          case "call": {
            const distinct = expr.distinct ? "DISTINCT " : "";
            const args = expr.args.map(SqlPlanner.expressionLabel).join(", ");
            if (expr.func === "GROUP_CONCAT") {
              let options = "";
              if (expr.top !== null && expr.top !== undefined) {
                options += ` TOP ${expr.top}`;
              }
              if (Array.isArray(expr.orderBy) && expr.orderBy.length > 0) {
                options += ` ORDER BY ${expr.orderBy.map((item) => {
                  const direction = item.direction === "desc" ? " DESC" : " ASC";
                  return SqlPlanner.expressionLabel(item.expr) + direction;
                }).join(", ")}`;
              }
              if (expr.separator !== null && expr.separator !== undefined) {
                options += ` SEPARATOR '${String(expr.separator).replace(/'/g, "''")}'`;
              }
              return `${expr.name}(${distinct}${args}${options})`;
            }
            return `${expr.name}(${distinct}${args})`;
          }
          case "unary":
            return `${expr.op === "not" ? "NOT " : expr.op}${SqlPlanner.expressionLabel(expr.operand)}`;
          case "binary":
            return `${SqlPlanner.expressionLabel(expr.left)} ${expr.op.toUpperCase()} ${SqlPlanner.expressionLabel(expr.right)}`;
          case "isnull":
            return `${SqlPlanner.expressionLabel(expr.expr)} IS ${expr.not ? "NOT " : ""}NULL`;
          case "between":
            return `${SqlPlanner.expressionLabel(expr.expr)} ${expr.not ? "NOT " : ""}BETWEEN ${SqlPlanner.expressionLabel(expr.low)} AND ${SqlPlanner.expressionLabel(expr.high)}`;
          case "like":
            return `${SqlPlanner.expressionLabel(expr.expr)} ${expr.not ? "NOT " : ""}LIKE ${SqlPlanner.expressionLabel(expr.pattern)}`;
          case "in":
            return expr.query
              ? `${SqlPlanner.expressionLabel(expr.expr)} ${expr.not ? "NOT " : ""}IN (…)`
              : `${SqlPlanner.expressionLabel(expr.expr)} ${expr.not ? "NOT " : ""}IN (${expr.values.map(SqlPlanner.expressionLabel).join(", ")})`;
          case "exists":
            return `${expr.not ? "NOT " : ""}EXISTS (…)`;
          case "quantified":
            return `${SqlPlanner.expressionLabel(expr.expr)} ${expr.op.toUpperCase()} ${expr.quantifier.toUpperCase()} (…)`;
          case "subquery":
            return I18n.t("sqlPlanner.subqueryColumn");
          case "case":
            return expr.operand
              ? `CASE ${SqlPlanner.expressionLabel(expr.operand)} … END`
              : "CASE … END";
          default:
            return "?";
        }
      },
    };

    /** Runs the logical plan, recording times and counts per step. */
    const SqlExecutor = {
      /** LIKE patterns already compiled (key: escape + pattern) and their cap. */
      likeCache: new Map(),
      LIKE_CACHE_MAX: 200,

      /** Returns { columns, rows, steps, ms }. `outer` is the row context of the
       *  enclosing query when this plan is a subquery (null at the top). */
      execute(plan, outer) {
        const steps = [];
        const items = SqlExecutor.evalOp(plan.root, steps, outer || null);
        const rows = items.map((item) => item.values);
        const ms = steps.reduce((total, step) => total + step.ms, 0);
        return { columns: plan.columns, rows, steps, ms };
      },

      evalOp(op, steps, outer) {
        switch (op.op) {
          case "scan":
            return SqlExecutor.evalScan(op, steps, outer);
          case "oneRow":
            return SqlExecutor.evalOneRow(op, steps, outer);
          case "filter":
            return SqlExecutor.evalFilter(op, steps, outer);
          case "hashJoin":
          case "nestedLoopJoin":
            return SqlExecutor.evalJoin(op, steps, outer);
          case "aggregate":
            return SqlExecutor.evalAggregate(op, steps, outer);
          case "project":
            return SqlExecutor.evalProject(op, steps, outer);
          case "distinct":
            return SqlExecutor.evalDistinct(op, steps, outer);
          case "setop":
            return SqlExecutor.evalSetOperation(op, steps, outer);
          case "sort":
            return SqlExecutor.evalSort(op, steps, outer);
          case "limit":
            return SqlExecutor.evalLimit(op, steps, outer);
          default:
            throw new SqlRuntimeError(I18n.t("sqlExecutor.unknownPlanOp", { operation: op.op }), {});
        }
      },

      recordStep(steps, label, rows, startedAt) {
        steps.push({ label, rows, ms: Math.round((performance.now() - startedAt) * 1000) / 1000 });
      },

      evalScan(op, steps, outer) {
        const startedAt = performance.now();
        const rows = op.source.table.rows.map((row) => ({
          sources: { [op.source.alias]: row },
          aggregates: null,
          outer: outer || null,
        }));
        SqlExecutor.recordStep(steps, op.label, rows.length, startedAt);
        return rows;
      },

      /** A SELECT without FROM: one row with no table columns, so the
       *  projection and the aggregates see exactly one row. */
      evalOneRow(op, steps, outer) {
        const startedAt = performance.now();
        const rows = [{ sources: {}, aggregates: null, outer: outer || null }];
        SqlExecutor.recordStep(steps, op.label, rows.length, startedAt);
        return rows;
      },

      evalFilter(op, steps, outer) {
        const input = SqlExecutor.evalOp(op.input, steps, outer);
        const startedAt = performance.now();
        const output = input.filter((context) => SqlExecutor.evalCondition(op.condition, context) === true);
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      evalJoin(op, steps, outer) {
        const left = SqlExecutor.evalOp(op.input, steps, outer);
        const right = SqlExecutor.evalOp(op.right, steps, outer);
        const startedAt = performance.now();
        const output = op.op === "hashJoin"
          ? SqlExecutor.hashJoin(op, left, right)
          : SqlExecutor.nestedLoopJoin(op, left, right);
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      mergeSources(leftContext, rightContext) {
        return {
          sources: Object.assign({}, leftContext.sources, rightContext.sources),
          aggregates: null,
          outer: leftContext.outer || null,
        };
      },

      nullExtended(leftContext, rightAlias) {
        return {
          sources: Object.assign({}, leftContext.sources, { [rightAlias]: null }),
          aggregates: null,
          outer: leftContext.outer || null,
        };
      },

      /** Null-extends the left side of a RIGHT JOIN: every alias of the left
       *  input points to no row, so all of its columns read as null. `outer`
       *  comes from the right row, which is the one that is kept. */
      nullExtendedLeft(rightContext, leftAliases) {
        const sources = Object.assign({}, rightContext.sources);
        (leftAliases || []).forEach((alias) => {
          sources[alias] = null;
        });
        return {
          sources,
          aggregates: null,
          outer: rightContext.outer || null,
        };
      },

      /** Stable signature of a list of values for DISTINCT, UNION, GROUP BY and
       *  hash joins. It follows the same rules as compareValues: a number and
       *  a numeric text that compare equal share a key (10 and '10'), while a
       *  boolean and a text never do. This keeps grouping and joining
       *  consistent with the = operator. */
      keyOf(values) {
        return JSON.stringify(values.map((value) => {
          const numeric = Utils.numericValue(value);
          if (numeric !== null) {
            return ["number", numeric === 0 ? 0 : numeric];
          }
          if (value === null || value === undefined) {
            return ["null"];
          }
          if (typeof value === "boolean") {
            return ["boolean", value];
          }
          return ["string", String(value)];
        }));
      },

      /** Hash join O(n+m): builds the table with the right side. A key with
       *  null matches nothing (null = null is not true in SQL). With a RIGHT
       *  JOIN the right rows that found no pair are added at the end, with the
       *  left columns at null. */
      hashJoin(op, left, right) {
        const buckets = new Map();
        right.forEach((rightContext) => {
          const keyValues = op.pairs.map((pair) => SqlExecutor.evalExpr(pair.right, rightContext));
          if (keyValues.some((value) => value === null)) {
            return;
          }
          const key = SqlExecutor.keyOf(keyValues);
          if (!buckets.has(key)) {
            buckets.set(key, []);
          }
          buckets.get(key).push(rightContext);
        });
        const output = [];
        const matchedRight = new Set();
        left.forEach((leftContext) => {
          const keyValues = op.pairs.map((pair) => SqlExecutor.evalExpr(pair.left, leftContext));
          const candidates = keyValues.some((value) => value === null)
            ? []
            : (buckets.get(SqlExecutor.keyOf(keyValues)) || []);
          let matched = false;
          candidates.forEach((rightContext) => {
            const merged = SqlExecutor.mergeSources(leftContext, rightContext);
            if (SqlExecutor.residualPasses(op, merged)) {
              matched = true;
              matchedRight.add(rightContext);
              output.push(merged);
            }
          });
          if (!matched && op.kind === "left") {
            output.push(SqlExecutor.nullExtended(leftContext, op.rightAlias));
          }
        });
        if (op.kind === "right") {
          right.forEach((rightContext) => {
            if (!matchedRight.has(rightContext)) {
              output.push(SqlExecutor.nullExtendedLeft(rightContext, op.leftAliases));
            }
          });
        }
        return output;
      },

      /** Nested loop for conditions that are not equalities. With a RIGHT JOIN
       *  the right rows left without a pair are added at the end, with the
       *  left columns at null. */
      nestedLoopJoin(op, left, right) {
        const output = [];
        const matchedRight = new Set();
        left.forEach((leftContext) => {
          let matched = false;
          right.forEach((rightContext) => {
            const merged = SqlExecutor.mergeSources(leftContext, rightContext);
            if (SqlExecutor.residualPasses(op, merged)) {
              matched = true;
              matchedRight.add(rightContext);
              output.push(merged);
            }
          });
          if (!matched && op.kind === "left") {
            output.push(SqlExecutor.nullExtended(leftContext, op.rightAlias));
          }
        });
        if (op.kind === "right") {
          right.forEach((rightContext) => {
            if (!matchedRight.has(rightContext)) {
              output.push(SqlExecutor.nullExtendedLeft(rightContext, op.leftAliases));
            }
          });
        }
        return output;
      },

      residualPasses(op, context) {
        if (!op.condition) {
          return true;
        }
        return SqlExecutor.evalCondition(op.condition, context) === true;
      },

      evalAggregate(op, steps, outer) {
        const input = SqlExecutor.evalOp(op.input, steps, outer);
        const startedAt = performance.now();
        const groups = new Map();
        input.forEach((context) => {
          const keyValues = op.groupExprs.map((expr) => SqlExecutor.evalExpr(expr, context));
          const key = op.groupExprs.length > 0 ? SqlExecutor.keyOf(keyValues) : "()";
          if (!groups.has(key)) {
            groups.set(key, { representative: context, contexts: [] });
          }
          groups.get(key).contexts.push(context);
        });
        if (op.groupExprs.length === 0 && groups.size === 0) {
          groups.set("()", {
            representative: { sources: {}, aggregates: null, outer: outer || null },
            contexts: [],
          });
        }
        const output = [];
        // Every group keeps a representative row: the validator only lets through
        // columns that are grouping keys, or expressions that match a GROUP BY
        // one, so every value read from the representative is constant per group.
        groups.forEach((group) => {
          const aggregates = new Map();
          op.aggregates.forEach((node) => {
            aggregates.set(node, SqlExecutor.computeAggregate(node, group.contexts));
          });
          output.push({
            sources: group.representative.sources,
            aggregates,
            outer: group.representative.outer || null,
          });
        });
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      /** Default separator of GROUP_CONCAT when SEPARATOR is not written. */
      GROUP_CONCAT_SEPARATOR: ", ",

      /** Concatenates the non-null values of one group. The values are
       *  converted to text as CONCAT does. DISTINCT removes repeated values
       *  before ordering; ORDER BY (with ASC/DESC and NULLS FIRST/LAST) sorts
       *  the rows by the expressions written inside the call; TOP keeps the
       *  first n and SEPARATOR joins them without a trailing separator. An
       *  empty group (or one with only nulls) gives NULL, like the other
       *  aggregates. */
      computeGroupConcat(node, contexts) {
        const entries = [];
        contexts.forEach((context) => {
          const value = SqlExecutor.evalExpr(node.args[0], context);
          if (value === null) {
            return;
          }
          const keys = (node.orderBy || []).map((item) => SqlExecutor.evalExpr(item.expr, context));
          entries.push({ value, keys });
        });
        let selected = entries;
        if (node.distinct) {
          const seen = new Set();
          selected = entries.filter((entry) => {
            const key = SqlExecutor.keyOf([entry.value]);
            if (seen.has(key)) {
              return false;
            }
            seen.add(key);
            return true;
          });
        }
        if (node.orderBy && node.orderBy.length > 0) {
          const keys = node.orderBy.map((item) => ({
            direction: item.direction === "desc" ? "desc" : "asc",
            nulls: item.nulls || (item.direction === "desc" ? "last" : "first"),
          }));
          selected = selected.slice().sort((left, right) => {
            for (let index = 0; index < keys.length; index += 1) {
              const comparison = SqlExecutor.compareByKey(left.keys[index], right.keys[index], keys[index]);
              if (comparison !== 0) {
                return comparison;
              }
            }
            return 0;
          });
        }
        if (node.top !== null && node.top !== undefined) {
          selected = selected.slice(0, node.top);
        }
        if (selected.length === 0) {
          return null;
        }
        const separator = node.separator === null || node.separator === undefined
          ? SqlExecutor.GROUP_CONCAT_SEPARATOR
          : node.separator;
        return selected.map((entry) => String(entry.value)).join(separator);
      },

      /** Computes an aggregate over the rows of a group. */
      computeAggregate(node, contexts) {
        const func = node.func;
        const star = node.args.length === 1 && node.args[0].type === "star";
        if (func === "GROUP_CONCAT" && !star) {
          return SqlExecutor.computeGroupConcat(node, contexts);
        }
        let values = [];
        if (!star) {
          values = contexts
            .map((context) => SqlExecutor.evalExpr(node.args[0], context))
            .filter((value) => value !== null);
          if (node.distinct) {
            const seen = new Set();
            values = values.filter((value) => {
              const key = SqlExecutor.keyOf([value]);
              if (seen.has(key)) {
                return false;
              }
              seen.add(key);
              return true;
            });
          }
        }
        if (func === "COUNT") {
          return star ? contexts.length : values.length;
        }
        if (values.length === 0) {
          return null;
        }
        if (func === "MIN" || func === "MAX") {
          return values.reduce((best, value) => {
            const comparison = SqlExecutor.compareValues(value, best);
            if (func === "MIN") {
              return comparison < 0 ? value : best;
            }
            return comparison > 0 ? value : best;
          });
        }
        const numbers = values.map((value) => SqlExecutor.coerceNumber(value, func));
        const total = numbers.reduce((sum, value) => sum + value, 0);
        return func === "SUM" ? total : total / numbers.length;
      },

      evalProject(op, steps, outer) {
        const input = SqlExecutor.evalOp(op.input, steps, outer);
        const startedAt = performance.now();
        const output = input.map((context) => ({
          values: op.items.map((item) => SqlExecutor.evalExpr(item.expr, context)),
          context,
        }));
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      evalDistinct(op, steps, outer) {
        const input = SqlExecutor.evalOp(op.input, steps, outer);
        const startedAt = performance.now();
        const output = SqlExecutor.dropRepeated(input);
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      /** Drops the items whose row of values was already seen. */
      dropRepeated(items) {
        const seen = new Set();
        return items.filter((item) => {
          const key = SqlExecutor.keyOf(item.values);
          if (seen.has(key)) {
            return false;
          }
          seen.add(key);
          return true;
        });
      },

      /** Runs both sides and combines their rows according to the set
       *  operator:
       *  · UNION [ALL]: concatenation; plain UNION drops the repeated rows.
       *  · INTERSECT [ALL]: rows of the left that also appear on the right;
       *    plain INTERSECT returns each one once and INTERSECT ALL returns it
       *    min(count on the left, count on the right) times.
       *  · EXCEPT [ALL]: rows of the left that do not appear on the right;
       *    plain EXCEPT returns each one once and EXCEPT ALL returns it
       *    max(0, count on the left - count on the right) times.
       *  Rows are compared by value with the same rules as = (keyOf), but
       *  null is equal to null here: a set operation works with whole rows,
       *  not with the three-valued logic of comparisons. The order is the one
       *  of the left side; UNION ALL then adds the right rows. */
      evalSetOperation(op, steps, outer) {
        const izquierda = SqlExecutor.evalOp(op.left, steps, outer);
        const derecha = SqlExecutor.evalOp(op.right, steps, outer);
        const startedAt = performance.now();
        let output;
        if (op.operator === "intersect") {
          output = SqlExecutor.intersectRows(izquierda, derecha, op.all);
        } else if (op.operator === "except") {
          output = SqlExecutor.exceptRows(izquierda, derecha, op.all);
        } else {
          // UNION (and, defensively, any other operator) stacks both sides.
          const todas = izquierda.concat(derecha);
          output = op.all ? todas : SqlExecutor.dropRepeated(todas);
        }
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      /** Number of times each whole row appears, with the key that DISTINCT,
       *  UNION, GROUP BY and hash joins already use. */
      rowCounts(items) {
        const counts = new Map();
        items.forEach((item) => {
          const key = SqlExecutor.keyOf(item.values);
          counts.set(key, (counts.get(key) || 0) + 1);
        });
        return counts;
      },

      /** INTERSECT [ALL]. Without ALL each common row appears once; with ALL
       *  it appears min(left count, right count) times. The left order is
       *  kept, which is also the order the standard leaves unspecified. */
      intersectRows(izquierda, derecha, all) {
        const rightCounts = SqlExecutor.rowCounts(derecha);
        const seen = new Set();
        const output = [];
        izquierda.forEach((item) => {
          const key = SqlExecutor.keyOf(item.values);
          const remaining = rightCounts.get(key) || 0;
          if (remaining === 0) {
            return;
          }
          if (all) {
            // Every emitted left row consumes one occurrence from the right:
            // that is exactly the multiset intersection.
            rightCounts.set(key, remaining - 1);
            output.push(item);
            return;
          }
          if (!seen.has(key)) {
            seen.add(key);
            output.push(item);
          }
        });
        return output;
      },

      /** EXCEPT [ALL]. Without ALL each left row appears once when no equal
       *  row is on the right; with ALL every right occurrence cancels one left
       *  occurrence, so each row appears max(0, left - right) times. */
      exceptRows(izquierda, derecha, all) {
        const rightCounts = SqlExecutor.rowCounts(derecha);
        const seen = new Set();
        const output = [];
        izquierda.forEach((item) => {
          const key = SqlExecutor.keyOf(item.values);
          const remaining = rightCounts.get(key) || 0;
          if (all) {
            if (remaining > 0) {
              rightCounts.set(key, remaining - 1);
              return;
            }
            output.push(item);
            return;
          }
          if (remaining === 0 && !seen.has(key)) {
            seen.add(key);
            output.push(item);
          }
        });
        return output;
      },

      evalSort(op, steps, outer) {
        const input = SqlExecutor.evalOp(op.input, steps, outer);
        const startedAt = performance.now();
        const output = input.slice().sort((a, b) => SqlExecutor.compareByKeys(op.keys, a, b));
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      compareByKeys(keys, a, b) {
        for (const key of keys) {
          const valueA = SqlExecutor.sortValue(key, a);
          const valueB = SqlExecutor.sortValue(key, b);
          const comparison = SqlExecutor.compareByKey(valueA, valueB, key);
          if (comparison !== 0) {
            return comparison;
          }
        }
        return 0;
      },

      sortValue(key, item) {
        if (key.columnIndex !== null && key.columnIndex >= 0) {
          return item.values[key.columnIndex];
        }
        return SqlExecutor.evalExpr(key.expr, item.context);
      },

      /** Order of one key: the missing values go where NULLS FIRST/LAST says
       *  — DESC does not flip their place — and the rest is compared by value,
       *  flipping the direction only when the key is descending. */
      compareByKey(valueA, valueB, key) {
        if (valueA === null || valueB === null) {
          if (valueA === null && valueB === null) {
            return 0;
          }
          const first = key.nulls === "first" ? -1 : 1;
          return valueA === null ? first : -first;
        }
        const comparison = SqlExecutor.compareValues(valueA, valueB);
        return key.direction === "desc" ? -comparison : comparison;
      },

      /** Order between values, and the single source of truth for every
       *  comparison: =, <>, <, <=, >, >=, BETWEEN, IN, CASE, NULLIF, ANY/ALL,
       *  MIN/MAX and ORDER BY all call this method, so they answer the same.
       *
       *  Implicit coercion (only the types of a cell: number, string, boolean
       *  and null):
       *  · number + numeric text → compare by numeric value, in both
       *    directions: 10 = '10', ' 10 ' >= 10. It also unifies '10' and
       *    '010'. Text that is not a number is never turned into a number
       *    ('1e3' stays text).
       *  · boolean + boolean → false < true; booleans are not numbers and are
       *    not mixed with text ('1' is not true). A boolean field converts
       *    its «true»/«false» texts when it is read (Model.convertValue).
       *  · text + text → binary collation: Unicode code point, case- and
       *    accent-sensitive, ñ is a different letter and sorts after z
       *    (see the help: there is no hidden accent folding).
       *  · different types → boolean < number < text, and they are never
       *    equal (except the numeric text ↔ number case above). */
      compareValues(a, b) {
        const na = Utils.numericValue(a);
        const nb = Utils.numericValue(b);
        if (na !== null && nb !== null) {
          if (na < nb) {
            return -1;
          }
          return na > nb ? 1 : 0;
        }
        if (typeof a === typeof b) {
          if (typeof a === "string") {
            if (a < b) {
              return -1;
            }
            return a > b ? 1 : 0;
          }
          if (a === b) {
            return 0;
          }
          return a === false ? -1 : 1;
        }
        const rank = { boolean: 1, number: 2, string: 3 };
        return rank[typeof a] - rank[typeof b];
      },

      evalLimit(op, steps, outer) {
        const input = SqlExecutor.evalOp(op.input, steps, outer);
        const startedAt = performance.now();
        const output = input.slice(op.offset, op.offset + op.limit);
        SqlExecutor.recordStep(steps, op.label, output.length, startedAt);
        return output;
      },

      /** Evaluates a condition, requiring true/false/null with a detailed error. */
      evalCondition(expr, context) {
        const value = SqlExecutor.evalExpr(expr, context);
        if (value === null || typeof value === "boolean") {
          return value;
        }
        const description = typeof value === "string"
          ? I18n.t("sqlExecutor.textValue", { value: value })
          : (typeof value === "number" ? I18n.t("sqlExecutor.numberValue", { value: value }) : typeof value);
        throw new SqlRuntimeError(
          I18n.t("sqlExecutor.conditionNotBoolean", { description: description }),
          { hint: I18n.t("sqlExecutor.comparisonHint") },
        );
      },

      /** Evaluation of an expression against a row context. A column that is
       *  not in the sources of the row comes from an enclosing query (a
       *  correlated subquery): the chain of contexts is walked outwards. */
      evalExpr(expr, context) {
        switch (expr.type) {
          case "literal":
            return expr.value;
          case "param":
            if (!Object.hasOwn(expr, "value")) {
              throw new SqlRuntimeError(I18n.t("params.notBound"), {});
            }
            return expr.value;
          case "column": {
            let scope = context;
            let row = null;
            let found = false;
            while (scope) {
              if (Object.prototype.hasOwnProperty.call(scope.sources, expr.source)) {
                row = scope.sources[expr.source];
                found = true;
                break;
              }
              scope = scope.outer || null;
            }
            const value = found && row ? row[expr.field] : null;
            return expr.meta ? Model.convertValue(value, expr.meta.type) : value;
          }
          case "unary":
            return SqlExecutor.evalUnary(expr, context);
          case "binary":
            return SqlExecutor.evalBinary(expr, context);
          case "isnull": {
            const value = SqlExecutor.evalExpr(expr.expr, context);
            return expr.not ? value !== null : value === null;
          }
          case "between":
            return SqlExecutor.evalBetween(expr, context);
          case "like":
            return SqlExecutor.evalLike(expr, context);
          case "in":
            return SqlExecutor.evalIn(expr, context);
          case "exists":
            return SqlExecutor.evalExists(expr, context);
          case "quantified":
            return SqlExecutor.evalQuantified(expr, context);
          case "subquery":
            return SqlExecutor.evalScalarSubquery(expr, context);
          case "case":
            return SqlExecutor.evalCase(expr, context);
          case "call":
            if (expr.isAggregate) {
              return context.aggregates ? context.aggregates.get(expr) : null;
            }
            if (expr.func === "IF") {
              return SqlExecutor.evalIf(expr, context);
            }
            return SqlExecutor.evalScalarFunction(expr, context);
          default:
            throw new SqlRuntimeError(I18n.t("sqlExecutor.cannotEvaluate", { expressionType: expr.type }), {});
        }
      },

      /** CASE, in both forms. Only the chosen result is evaluated, and the
       *  WHEN conditions are tried in order, so the first true one wins. A
       *  NULL condition is not true. Without a true branch and without ELSE the
       *  result is NULL. In the simple form the comparison is `=`: a NULL
       *  operand or candidate never matches. */
      evalCase(expr, context) {
        if (expr.operand) {
          const value = SqlExecutor.evalExpr(expr.operand, context);
          if (value !== null) {
            for (const branch of expr.whens) {
              const candidate = SqlExecutor.evalExpr(branch.when, context);
              if (candidate !== null && SqlExecutor.strictEquals(value, candidate)) {
                return SqlExecutor.evalExpr(branch.then, context);
              }
            }
          }
          return expr.else ? SqlExecutor.evalExpr(expr.else, context) : null;
        }
        for (const branch of expr.whens) {
          if (SqlExecutor.evalCondition(branch.when, context) === true) {
            return SqlExecutor.evalExpr(branch.then, context);
          }
        }
        return expr.else ? SqlExecutor.evalExpr(expr.else, context) : null;
      },

      /** IF(condition, x, y), the shorthand of CASE WHEN condition THEN x ELSE
       *  y END. The condition must be boolean (NULL counts as not true) and
       *  only the chosen branch is evaluated. */
      evalIf(expr, context) {
        const condition = SqlExecutor.evalCondition(expr.args[0], context);
        return SqlExecutor.evalExpr(condition === true ? expr.args[1] : expr.args[2], context);
      },

      evalUnary(expr, context) {
        const value = SqlExecutor.evalExpr(expr.operand, context);
        if (expr.op === "not") {
          if (value === null) {
            return null;
          }
          if (typeof value !== "boolean") {
            const description = typeof value === "string" ? I18n.t("sqlExecutor.textValue", { value: value }) : String(value);
            throw new SqlRuntimeError(
              I18n.t("sqlExecutor.notExpectedBoolean", { description: description }),
              { hint: I18n.t("sqlExecutor.notHint") },
            );
          }
          return !value;
        }
        if (value === null) {
          return null;
        }
        const number = SqlExecutor.coerceNumber(value, I18n.t("sqlExecutor.operatorPlain", { operator: expr.op }));
        return expr.op === "-" ? -number : number;
      },

      evalBinary(expr, context) {
        const { op } = expr;
        if (op === "and" || op === "or") {
          const left = SqlExecutor.evalCondition(expr.left, context);
          if (op === "and") {
            if (left === false) {
              return false;
            }
            const right = SqlExecutor.evalCondition(expr.right, context);
            if (right === false) {
              return false;
            }
            return left === null || right === null ? null : true;
          }
          if (left === true) {
            return true;
          }
          const right = SqlExecutor.evalCondition(expr.right, context);
          if (right === true) {
            return true;
          }
          return left === null || right === null ? null : false;
        }
        const left = SqlExecutor.evalExpr(expr.left, context);
        const right = SqlExecutor.evalExpr(expr.right, context);
        switch (op) {
          case "=":
          case "<>": {
            if (left === null || right === null) {
              return null;
            }
            const equal = SqlExecutor.strictEquals(left, right);
            return op === "=" ? equal : !equal;
          }
          case "<":
          case "<=":
          case ">":
          case ">=": {
            if (left === null || right === null) {
              return null;
            }
            const comparison = SqlExecutor.compareValues(left, right);
            if (op === "<") {
              return comparison < 0;
            }
            if (op === "<=") {
              return comparison <= 0;
            }
            if (op === ">") {
              return comparison > 0;
            }
            return comparison >= 0;
          }
          case "+":
          case "-":
          case "*":
          case "/":
          case "%": {
            if (left === null || right === null) {
              return null;
            }
            const a = SqlExecutor.coerceNumber(left, I18n.t("sqlExecutor.operatorQuoted", { operator: op }));
            const b = SqlExecutor.coerceNumber(right, I18n.t("sqlExecutor.operatorQuoted", { operator: op }));
            if (op === "+") {
              return a + b;
            }
            if (op === "-") {
              return a - b;
            }
            if (op === "*") {
              return a * b;
            }
            if (b === 0) {
              return null;
            }
            return op === "/" ? a / b : a % b;
          }
          case "||":
            if (left === null || right === null) {
              return null;
            }
            return `${left}${right}`;
          default:
            throw new SqlRuntimeError(I18n.t("sqlExecutor.unsupportedOperator", { operator: op }), {});
        }
      },

      /** Equality with the same rules as < and >. It used to require the same
       *  JavaScript type, which made '10' = 10 false while '10' <= 10 was
       *  true. The name is kept so the rest of the engine (IN, CASE, NULLIF,
       *  ANY/ALL) shares one entry point, but it is no longer type-strict. */
      strictEquals(left, right) {
        return SqlExecutor.compareValues(left, right) === 0;
      },

      /** Converts to a number for arithmetic; a detailed error when it cannot.
       *  It accepts the same numeric texts as comparisons (Utils.numericValue:
       *  integer or decimal, with or without surrounding spaces), so
       *  ' 3 ' + 2 works and is not rejected by a different rule. */
      coerceNumber(value, where) {
        const numeric = Utils.numericValue(value);
        if (numeric !== null) {
          return numeric;
        }
        const description = typeof value === "string"
          ? I18n.t("sqlExecutor.textValue", { value: value })
          : (typeof value === "boolean" ? I18n.t("sqlExecutor.booleanValue", { value: value }) : typeof value);
        throw new SqlRuntimeError(
          I18n.t("sqlExecutor.expectedNumber", { where: where, description: description }),
          { hint: I18n.t("sqlExecutor.numericColumnHint") },
        );
      },

      evalBetween(expr, context) {
        const value = SqlExecutor.evalExpr(expr.expr, context);
        if (value === null) {
          return null;
        }
        const low = SqlExecutor.evalExpr(expr.low, context);
        const high = SqlExecutor.evalExpr(expr.high, context);
        if (low === null || high === null) {
          return null;
        }
        const within = SqlExecutor.compareValues(value, low) >= 0 && SqlExecutor.compareValues(value, high) <= 0;
        return expr.not ? !within : within;
      },

      evalLike(expr, context) {
        const value = SqlExecutor.evalExpr(expr.expr, context);
        if (value === null) {
          return null;
        }
        const pattern = SqlExecutor.evalExpr(expr.pattern, context);
        if (pattern === null) {
          return null;
        }
        const escape = expr.escape || "\\";
        const matches = SqlExecutor.likeToRegExp(String(pattern), escape).test(String(value));
        return expr.not ? !matches : matches;
      },

      /** LIKE pattern → regular expression. Text uses the same binary
       *  collation as = and ORDER BY: it is case- and accent-sensitive, so
       *  «Ana» matches 'A%' but not 'a%'. Use LOWER(x) / UPPER(x) when a
       *  case-insensitive match is wanted. Flag «s» makes % and _ stand for a
       *  line break too. Every compiled pattern is cached: it is used once per
       *  row. */
      likeToRegExp(pattern, escape) {
        const key = `${escape}\u0000${pattern}`;
        let regex = SqlExecutor.likeCache.get(key);
        if (!regex) {
          regex = new RegExp(`^${SqlExecutor.likeSource(pattern, escape)}$`, "s");
          if (SqlExecutor.likeCache.size >= SqlExecutor.LIKE_CACHE_MAX) {
            SqlExecutor.likeCache.clear();
          }
          SqlExecutor.likeCache.set(key, regex);
        }
        return regex;
      },

      /** Body of the regular expression of a LIKE pattern. */
      likeSource(pattern, escape) {
        let source = "";
        for (let index = 0; index < pattern.length; index += 1) {
          const char = pattern[index];
          if (char === escape && index + 1 < pattern.length) {
            index += 1;
            source += SqlExecutor.escapeRegExpChar(pattern[index]);
          } else if (char === "%") {
            source += ".*";
          } else if (char === "_") {
            source += ".";
          } else {
            source += SqlExecutor.escapeRegExpChar(char);
          }
        }
        return source;
      },

      escapeRegExpChar(char) {
        return /[.*+?^${}()|[\]\\]/.test(char) ? "\\" + char : char;
      },

      evalIn(expr, context) {
        const value = SqlExecutor.evalExpr(expr.expr, context);
        if (value === null) {
          return null;
        }
        const candidates = expr.param
          ? (expr.param.values || [])
          : (expr.query
            ? SqlExecutor.subqueryColumn(expr, context)
            : expr.values.map((item) => SqlExecutor.evalExpr(item, context)));
        let sawNull = false;
        let match = false;
        candidates.forEach((candidate) => {
          if (candidate === null) {
            sawNull = true;
            return;
          }
          if (SqlExecutor.strictEquals(value, candidate)) {
            match = true;
          }
        });
        if (match) {
          return expr.not ? false : true;
        }
        if (sawNull) {
          return null;
        }
        return expr.not ? true : false;
      },

      /** Runs the plan of a subquery with the outer row at hand and returns the
       *  projected items (each one carries its `values`). An uncorrelated
       *  subquery gives the same result for every row, so it is run once and
       *  its items are reused. */
      subqueryItems(node, context) {
        if (node.correlated) {
          return SqlExecutor.evalOp(node.plan.root, [], context);
        }
        if (!node.cachedItems) {
          node.cachedItems = SqlExecutor.evalOp(node.plan.root, [], context);
        }
        return node.cachedItems;
      },

      /** First column of every row of a subquery, in row order. */
      subqueryColumn(node, context) {
        return SqlExecutor.subqueryItems(node, context).map((item) => item.values[0]);
      },

      /** Scalar subquery: the single value of its only row, null when it has no
       *  rows. More than one row is an error, as in SQL. */
      evalScalarSubquery(expr, context) {
        const items = SqlExecutor.subqueryItems(expr, context);
        if (items.length > 1) {
          throw new SqlRuntimeError(
            I18n.t("sqlExecutor.scalarSubqueryManyRows", { count: items.length }),
            { hint: I18n.t("sqlExecutor.scalarSubqueryManyRowsHint") },
          );
        }
        return items.length === 0 ? null : items[0].values[0];
      },

      evalExists(expr, context) {
        const any = SqlExecutor.subqueryItems(expr, context).length > 0;
        return expr.not ? !any : any;
      },

      /** Comparison against the values of a subquery: x op ANY (…) is true when
       *  the comparison holds for at least one value; x op ALL (…) is true when
       *  it holds for every value. A null value leaves the answer unknown when
       *  no other value decides it. */
      evalQuantified(expr, context) {
        const value = SqlExecutor.evalExpr(expr.expr, context);
        const candidates = SqlExecutor.subqueryColumn(expr, context);
        let sawNull = false;
        for (const candidate of candidates) {
          const outcome = SqlExecutor.compareWith(expr.op, value, candidate);
          if (expr.quantifier === "all") {
            if (outcome === false) {
              return false;
            }
          } else if (outcome === true) {
            return true;
          }
          if (outcome === null) {
            sawNull = true;
          }
        }
        if (sawNull) {
          return null;
        }
        return expr.quantifier === "all";
      },

      /** Comparison of two values with a comparison operator, with SQL's three
       *  values: null when either side is null. */
      compareWith(op, left, right) {
        if (left === null || right === null) {
          return null;
        }
        if (op === "=") {
          return SqlExecutor.strictEquals(left, right);
        }
        if (op === "<>") {
          return !SqlExecutor.strictEquals(left, right);
        }
        const comparison = SqlExecutor.compareValues(left, right);
        if (op === "<") {
          return comparison < 0;
        }
        if (op === "<=") {
          return comparison <= 0;
        }
        if (op === ">") {
          return comparison > 0;
        }
        return comparison >= 0;
      },

      /** Compiles a regular expression with its flags, with a detailed error
       *  when the pattern is not valid. */
      compileRegex(pattern, flags) {
        try {
          return new RegExp(pattern, flags);
        } catch (err) {
          throw new SqlRuntimeError(
            I18n.t("sqlExecutor.invalidRegex", { message: err.message }),
            { hint: I18n.t("sqlExecutor.invalidRegexHint") },
          );
        }
      },

      evalScalarFunction(expr, context) {
        const args = expr.args.map((arg) => SqlExecutor.evalExpr(arg, context));
        switch (expr.func) {
          case "ABS":
            return args[0] === null ? null : Math.abs(SqlExecutor.coerceNumber(args[0], "ABS"));
          case "ROUND": {
            if (args[0] === null) {
              return null;
            }
            const number = SqlExecutor.coerceNumber(args[0], "ROUND");
            const decimals = args.length > 1 && args[1] !== null ? SqlExecutor.coerceNumber(args[1], "ROUND") : 0;
            const factor = 10 ** decimals;
            // Half values go away from zero, as in SQL (Math.round always rounds
            // towards +∞: -2.5 gave -2). A -0 result comes back as 0.
            const rounded = (Math.sign(number) * Math.round(Math.abs(number) * factor)) / factor;
            return rounded === 0 ? 0 : rounded;
          }
          case "UPPER":
            return args[0] === null ? null : String(args[0]).toUpperCase();
          case "LOWER":
            return args[0] === null ? null : String(args[0]).toLowerCase();
          case "LENGTH":
            return args[0] === null ? null : String(args[0]).length;
          case "TRIM":
            return args[0] === null ? null : String(args[0]).trim();
          case "SUBSTR": {
            if (args[0] === null || args[1] === null) {
              return null;
            }
            const text = String(args[0]);
            const start = SqlExecutor.coerceNumber(args[1], "SUBSTR");
            const begin = start > 0 ? start - 1 : (start < 0 ? Math.max(text.length + start, 0) : 0);
            if (args.length < 3 || args[2] === null) {
              return text.slice(begin);
            }
            const length = Math.max(SqlExecutor.coerceNumber(args[2], "SUBSTR"), 0);
            return text.slice(begin, begin + length);
          }
          case "REGEXPR_REPLACE":
          case "REGEXP_REPLACE": {
            if (args[0] === null || args[1] === null || args[2] === null) {
              return null;
            }
            const text = String(args[0]);
            const pattern = String(args[1]);
            const replacement = String(args[2]);
            const extra = args.length > 3 && args[3] !== null ? String(args[3]) : "";
            const flags = extra.includes("g") ? extra : `g${extra}`;
            return text.replace(SqlExecutor.compileRegex(pattern, flags), replacement);
          }
          case "REGEXPR_INSTR":
          case "REGEXP_INSTR": {
            if (args[0] === null || args[1] === null) {
              return null;
            }
            const text = String(args[0]);
            const pattern = String(args[1]);
            const flags = args.length > 2 && args[2] !== null ? String(args[2]) : "";
            const match = SqlExecutor.compileRegex(pattern, flags).exec(text);
            return match ? match.index + 1 : 0;
          }
          case "CONCAT":
            return args.some((value) => value === null) ? null : args.join("");
          case "COALESCE": {
            const found = args.find((value) => value !== null);
            return found === undefined ? null : found;
          }
          case "IFNULL":
            return args[0] === null ? args[1] : args[0];
          case "NULLIF":
            return SqlExecutor.strictEquals(args[0], args[1]) ? null : args[0];
          default:
            throw new SqlRuntimeError(I18n.t("sqlExecutor.unsupportedFunction", { func: expr.func }), {});
        }
      },
    };

    /** Entry point of the engine: parse, validate, plan and run. */
    const SqlEngine = {
      run(sql, project, state, selections) {
        if (PivotEngine.isPivot(sql)) {
          return PivotEngine.run(sql, project, state, selections);
        }
        const ejecucion = state || SqlViews.newState();
        const before = ejecucion.ms;
        const ast = new SqlParser(sql).parse();
        // The placeholders are worth their chosen value (or the first option)
        // before validating: the rest of the engine only sees their value.
        if (String(sql).includes("{{")) {
          SqlParams.bind(ast, project, ejecucion, selections, String(sql));
        }
        const resolved = SqlValidator.validate(ast, project, ejecucion);
        const plan = SqlPlanner.build(ast, resolved);
        const result = SqlExecutor.execute(plan);
        // The time includes the queries and scripts read as tables (their rows
        // are computed before reading them), even if their steps are not mixed
        // in. With a shared state only the time of this query is added.
        result.ms += ejecucion.ms - before;
        return result;
      },

      /** Like run(), but returns { ok } instead of throwing errors. */
      runSafe(sql, project, state, selections) {
        try {
          return { ok: true, result: SqlEngine.run(sql, project, state, selections) };
        } catch (err) {
          return { ok: false, error: err };
        }
      },

      /** Names of the columns the query would return, without running it
       *  (the plan already has them resolved: alias and asterisk included).
       *  Returns { ok: true, columns } or { ok: false, error }. */
      columnsSafe(sql, project, state, selections) {
        if (PivotEngine.isPivot(sql)) {
          return PivotEngine.columnsSafe(sql, project, state, selections);
        }
        const ejecucion = state || SqlViews.newState();
        try {
          const ast = new SqlParser(sql).parse();
          if (String(sql).includes("{{")) {
            SqlParams.bind(ast, project, ejecucion, selections, String(sql));
          }
          const resolved = SqlValidator.validate(ast, project, ejecucion);
          return { ok: true, columns: SqlPlanner.build(ast, resolved).columns };
        } catch (err) {
          return { ok: false, error: err };
        }
      },
    };
