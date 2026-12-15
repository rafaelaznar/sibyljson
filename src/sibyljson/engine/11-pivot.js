/* sibyljson · engine · 11-pivot (index.html 16969-19763) */
"use strict";

    /* =====================================================================
       5.6a PIVOT QUERY (version 2)
       PIVOT is a small declarative dialect on top of the SELECT engine:
       the query is parsed here, translated into a few SELECT statements and
       the rows are post-processed into the final pivot table. The SELECT
       engine still does the scanning, filtering, grouping, ordering and
       HAVING work; this module only knows how to turn a PIVOT query into
       those SELECTs and how to assemble their results.

       Shape of the language (see src/sibyljson/sql.ebnf):

         PIVOT FROM source [WHERE predicate]
           ROWS    axis
           COLUMNS axis
           VALUES  measure, ...
           [ TOTALS ... [COMPUTE FROM VISIBLE|SOURCE] ]
           [ DEFAULT FILL fill_spec ]

         axis = member, ... [KEEP predicate] [ORDER BY ...] [LIMIT ...]
         member = MEASURES | dimension [AS name] [NULLS ...]
       ===================================================================== */

    /** Parser of the PIVOT v2 dialect. It uses the SQL lexer, keeps the
     *  original text of every expression and produces a plain object (the
     *  AST). Parameters are kept as nodes and bound on the AST later. */
    class PivotParser {
      constructor(sql) {
        this.sql = String(sql);
        this.tokens = new SqlLexer(this.sql).tokenize();
        this.pos = 0;
      }

      peek(offset) {
        return this.tokens[this.pos + (offset || 0)] || this.tokens[this.tokens.length - 1];
      }

      next() {
        const token = this.peek();
        if (this.pos < this.tokens.length - 1) {
          this.pos += 1;
        }
        return token;
      }

      atEnd() {
        return this.peek().type === "eof";
      }

      isWord(token, word) {
        return Boolean(token)
          && (token.type === "identifier" || token.type === "keyword")
          && this.sql[token.start] !== "["
          && String(token.value).toUpperCase() === String(word).toUpperCase();
      }

      peekWord(word, offset) {
        return this.isWord(this.peek(offset), word);
      }

      isPunct(token, value) {
        return Boolean(token) && token.type === "punct" && token.value === value;
      }

      peekPunct(value, offset) {
        return this.isPunct(this.peek(offset), value);
      }

      describe(token) {
        return token && token.type !== "eof" ? (token.raw || token.value) : I18n.t("pivot.parse.end");
      }

      error(token, key, params) {
        const where = token || this.peek();
        throw new SqlParseError(I18n.t(key, params || {}), {
          line: where.line,
          col: where.col,
          snippet: sqlSnippet(this.sql, where.line, where.col),
          hint: I18n.t("pivot.parse.hint"),
        });
      }

      expectWord(word) {
        const token = this.next();
        if (!this.isWord(token, word)) {
          this.error(token, "pivot.parse.expected", { expected: word, found: this.describe(token) });
        }
        return token;
      }

      expectPunct(value) {
        const token = this.next();
        if (!this.isPunct(token, value)) {
          this.error(token, "pivot.parse.expected", { expected: value, found: this.describe(token) });
        }
        return token;
      }

      /** A name: an identifier, not a bare reserved word of PIVOT. A reserved
       *  word is written between brackets, as in the rest of the SQL. */
      isBareReserved(token) {
        return Boolean(token)
          && PivotEngine.RESERVED.includes(String(token.value).toUpperCase())
          && this.sql[token.start] !== "[";
      }

      expectName(token) {
        if (token.type !== "identifier" || this.isBareReserved(token)) {
          this.error(token, "pivot.parse.identifier", { found: this.describe(token) });
        }
        return token;
      }

      raw(start, end) {
        return end > start ? this.sql.slice(this.tokens[start].start, this.tokens[end - 1].end) : "";
      }

      /** Tokens of an expression as an object: raw text plus its parameters.
       *  Parameter starts are absolute in the complete SQL text; `relStart`
       *  and `relEnd` index the expression text, which is what rendering
       *  needs. */
      expression(start, end) {
        if (end <= start) {
          return null;
        }
        const base = this.tokens[start].start;
        const text = this.sql.slice(base, this.tokens[end - 1].end);
        const params = [];
        for (let index = start; index < end; index += 1) {
          const token = this.tokens[index];
          if (token.type !== "param") {
            continue;
          }
          const previous = this.tokens[index - 1];
          const listContext = Boolean(previous)
            && (previous.type === "keyword" || previous.type === "identifier")
            && String(previous.value).toUpperCase() === "IN";
          params.push({
            type: "param",
            raw: token.value,
            start: token.start,
            end: token.end,
            line: token.line,
            col: token.col,
            relStart: token.start - base,
            relEnd: token.end - base,
            listContext: listContext,
            ident: false,
          });
        }
        return {
          text: text,
          base: base,
          start: start,
          end: end,
          params: params,
        };
      }

      /** Consumes tokens until one of the stop words/punctuation at depth 0.
       *  The stop token is left for the caller. */
      takeUntil(stopWords, stopPuncts) {
        const words = (stopWords || []).map((word) => String(word).toUpperCase());
        const puncts = stopPuncts || [];
        let depth = 0;
        while (!this.atEnd()) {
          const token = this.peek();
          if (token.type === "punct") {
            if (token.value === "(") {
              depth += 1;
            } else if (token.value === ")") {
              if (depth === 0) {
                return;
              }
              depth -= 1;
            } else if (depth === 0 && puncts.includes(token.value)) {
              return;
            }
          }
          if (depth === 0 && (token.type === "identifier" || token.type === "keyword")
            && this.sql[token.start] !== "[") {
            if (words.includes(String(token.value).toUpperCase())) {
              return;
            }
          }
          this.next();
        }
      }

      /** Words that end a member expression (alias, options or the next
       *  clause). */
      memberStopWords() {
        return ["AS", "NULLS", "KEEP", "ORDER", "LIMIT", "MEASURES", "ROWS",
          "COLUMNS", "VALUES", "TOTALS", "DEFAULT"];
      }

      axisEndWords(kind) {
        return kind === "row"
          ? ["COLUMNS", "VALUES", "TOTALS", "DEFAULT"]
          : ["VALUES", "TOTALS", "DEFAULT"];
      }

      parseDimension() {
        const start = this.pos;
        this.takeUntil(this.memberStopWords(), [",", ";", ")"]);
        const end = this.pos;
        const expr = this.expression(start, end);
        if (!expr || !expr.text.trim()) {
          this.error(this.peek(), "pivot.parse.axisDim");
        }
        const trimmed = expr.text.trim();
        if (expr.params.length === 1 && trimmed === this.sql.slice(expr.params[0].start, expr.params[0].end)) {
          expr.params[0].ident = true;
        }
        const dimension = { expr: expr, alias: null, nulls: null };
        if (this.peekWord("AS")) {
          this.next();
          const alias = this.expectName(this.next());
          dimension.alias = alias.value;
        }
        if (this.peekWord("NULLS")) {
          this.next();
          if (this.peekWord("AS")) {
            this.next();
            const label = this.next();
            if (label.type !== "string") {
              this.error(label, "pivot.parse.expected", { expected: "a quoted label", found: this.describe(label) });
            }
            dimension.nulls = { mode: "label", label: label.value };
          } else if (this.peekWord("HIDE")) {
            this.next();
            dimension.nulls = { mode: "hide", label: null };
          } else {
            this.error(this.peek(), "pivot.parse.expected", { expected: "AS or HIDE", found: this.describe(this.peek()) });
          }
        }
        return dimension;
      }

      parseOrderItems(stopWords) {
        const items = [];
        const stops = (stopWords || []).concat(this.axisEndWords(this.currentAxisKind || "col"));
        while (!this.atEnd()) {
          if (this.peekWord("LIMIT") || this.peekWord("KEEP")
            || (this.currentAxisKind === "row" && this.peekWord("COLUMNS"))
            || this.peekPunct(";")) {
            break;
          }
          const start = this.pos;
          this.takeUntil(stops.concat(["WITHIN", "OTHERS", "LIMIT", "KEEP"]), [",", ";", ")"]);
          let end = this.pos;
          if (end <= start) {
            this.error(this.peek(), "pivot.parse.expected", { expected: "an expression in ORDER BY", found: this.describe(this.peek()) });
          }
          let direction = "asc";
          let nulls = null;
          if (end - start >= 2 && this.isWord(this.tokens[end - 2], "NULLS")
            && (this.isWord(this.tokens[end - 1], "FIRST") || this.isWord(this.tokens[end - 1], "LAST"))) {
            nulls = String(this.tokens[end - 1].value).toLowerCase();
            end -= 2;
          }
          if (end > start && (this.isWord(this.tokens[end - 1], "ASC") || this.isWord(this.tokens[end - 1], "DESC"))) {
            direction = String(this.tokens[end - 1].value).toLowerCase();
            end -= 1;
          }
          const expr = this.expression(start, end);
          if (!expr || !expr.text.trim()) {
            this.error(this.tokens[start], "pivot.parse.expected", { expected: "an expression in ORDER BY", found: this.describe(this.tokens[start]) });
          }
          items.push({ expr: expr, direction: direction, nulls: nulls });
          if (this.peekPunct(",")) {
            this.next();
            continue;
          }
          break;
        }
        return items;
      }

      parseIntValue() {
        const token = this.next();
        if (token.type === "param") {
          const param = this.expression(this.pos - 1, this.pos).params[0];
          param.ident = false;
          return { param: param };
        }
        if (token.type !== "number" || !Number.isInteger(token.value) || token.value < 0) {
          this.error(token, "pivot.parse.number");
        }
        return { value: token.value, param: null };
      }

      parseLimit() {
        const limit = {
          value: null,
          param: null,
          ranked: [],
          withinParent: false,
          others: null,
        };
        const parsed = this.parseIntValue();
        limit.value = parsed.value === undefined ? null : parsed.value;
        limit.param = parsed.param;
        if (this.peekWord("RANKED")) {
          this.next();
          this.expectWord("BY");
          limit.ranked = this.parseOrderItems(["WITHIN", "OTHERS"]);
          if (limit.ranked.length === 0) {
            this.error(this.peek(), "pivot.parse.expected", { expected: "an expression after RANKED BY", found: this.describe(this.peek()) });
          }
        }
        if (this.peekWord("WITHIN")) {
          this.next();
          this.expectWord("PARENT");
          limit.withinParent = true;
        }
        if (this.peekWord("OTHERS")) {
          this.next();
          this.expectWord("AS");
          const label = this.next();
          if (label.type !== "string") {
            this.error(label, "pivot.parse.expected", { expected: "a quoted label", found: this.describe(label) });
          }
          limit.others = { label: label.value };
        }
        return limit;
      }

      parseAxis(kind) {
        this.currentAxisKind = kind;
        const members = [];
        while (true) {
          if (this.peekWord("MEASURES")) {
            this.next();
            members.push({ type: "measures" });
          } else {
            members.push({ type: "dimension", dimension: this.parseDimension() });
          }
          if (this.peekPunct(",")) {
            this.next();
            continue;
          }
          break;
        }
        let keep = null;
        if (this.peekWord("KEEP")) {
          this.next();
          const start = this.pos;
          this.takeUntil(["ORDER", "LIMIT"].concat(this.axisEndWords(kind)), [";", ")"]);
          keep = this.expression(start, this.pos);
          if (!keep || !keep.text.trim()) {
            this.error(this.peek(), "pivot.parse.expected", { expected: "a predicate after KEEP", found: this.describe(this.peek()) });
          }
        }
        let orderBy = [];
        if (this.peekWord("ORDER")) {
          this.next();
          this.expectWord("BY");
          orderBy = this.parseOrderItems([]);
        }
        let limit = null;
        if (this.peekWord("LIMIT")) {
          this.next();
          limit = this.parseLimit();
        }
        return { members: members, keep: keep, orderBy: orderBy, limit: limit, kind: kind };
      }

      parseFillValue() {
        if (this.peekPunct("-") && this.peek(1) && this.peek(1).type === "number") {
          this.next();
          const number = this.next();
          return { value: -number.value, defined: true, param: null };
        }
        const token = this.next();
        if (token.type === "number" || token.type === "string") {
          return { value: token.value, defined: true, param: null };
        }
        if (token.type === "param") {
          const param = this.expression(this.pos - 1, this.pos).params[0];
          param.ident = false;
          return { value: null, defined: true, param: param };
        }
        if (this.isWord(token, "NULL")) {
          return { value: null, defined: true, param: null };
        }
        this.error(token, "pivot.parse.value");
        return { value: null, defined: false, param: null };
      }

      /** fill_spec: one value for both cases, or NO_DATA / NULL_RESULT items
       *  separated by spaces (never by commas: the comma belongs to the list
       *  of measures). */
      parseFillSpec(stopWords) {
        const spec = { bare: null, noData: null, nullResult: null };
        if (this.peekWord("NO_DATA") || this.peekWord("NULL_RESULT")) {
          while (this.peekWord("NO_DATA") || this.peekWord("NULL_RESULT")) {
            const kind = String(this.next().value).toUpperCase();
            const value = this.parseFillValue();
            if (kind === "NO_DATA") {
              spec.noData = value;
            } else {
              spec.nullResult = value;
            }
          }
          return spec;
        }
        const value = this.parseFillValue();
        spec.bare = value;
        return spec;
      }

      measureEnd(stopWords) {
        const start = this.pos;
        this.takeUntil(stopWords, [",", ";"]);
        return { start: start, end: this.pos };
      }

      parseMeasure() {
        const range = this.measureEnd(["SHOW", "AS", "FILL", "TOTALS", "DEFAULT"]);
        const root = this.parseMeasureRoot(range.start, range.end);
        const measure = { root: root, show: null, alias: null, fill: null, name: null };
        if (this.peekWord("SHOW")) {
          this.next();
          const mode = this.next();
          if (mode.type !== "identifier" && mode.type !== "keyword") {
            this.error(mode, "pivot.parse.show");
          }
          const text = String(mode.value).toUpperCase();
          if (!PivotEngine.SHOW_MODES.includes(text)) {
            this.error(mode, "pivot.parse.show", { found: this.describe(mode) });
          }
          measure.show = text;
        }
        if (this.peekWord("AS")) {
          this.next();
          const alias = this.expectName(this.next());
          measure.alias = alias.value;
        }
        if (this.peekWord("FILL")) {
          this.next();
          measure.fill = this.parseFillSpec(["TOTALS", "DEFAULT"]);
        }
        return measure;
      }

      parseMeasures() {
        const measures = [];
        while (!this.atEnd()) {
          if (this.peekWord("TOTALS") || this.peekWord("DEFAULT") || this.peekPunct(";")) {
            break;
          }
          measures.push(this.parseMeasure());
          if (this.peekPunct(",")) {
            this.next();
            continue;
          }
          break;
        }
        if (measures.length === 0) {
          this.error(this.peek(), "pivot.parse.aggregate");
        }
        return measures;
      }

      parseTotalOpts(stopWords) {
        const opts = { position: "after", label: null, only: null };
        const stops = stopWords || [];
        while (!this.atEnd()) {
          if (stops.some((word) => this.peekWord(word)) || this.peekPunct(";")) {
            break;
          }
          if (this.peekWord("POSITION")) {
            this.next();
            const token = this.next();
            if (this.isWord(token, "BEFORE")) {
              opts.position = "before";
            } else if (this.isWord(token, "AFTER")) {
              opts.position = "after";
            } else {
              this.error(token, "pivot.parse.expected", { expected: "BEFORE or AFTER", found: this.describe(token) });
            }
            continue;
          }
          if (this.peekWord("AS")) {
            this.next();
            const label = this.next();
            if (label.type !== "string") {
              this.error(label, "pivot.parse.expected", { expected: "a quoted label", found: this.describe(label) });
            }
            opts.label = label.value;
            continue;
          }
          if (this.peekWord("ONLY")) {
            this.next();
            const only = [];
            while (true) {
              if (stops.some((word) => this.peekWord(word)) || this.peekPunct(";")) {
                break;
              }
              const token = this.expectName(this.next());
              only.push(token.value);
              if (this.peekPunct(",")) {
                this.next();
                continue;
              }
              break;
            }
            opts.only = only;
            continue;
          }
          break;
        }
        return opts;
      }

      parseTotalItem() {
        let kind = null;
        let by = null;
        if (this.peekWord("GRAND")) {
          this.next();
          kind = "grand";
        } else if (this.peekWord("SUBTOTAL")) {
          this.next();
          this.expectWord("BY");
          const token = this.expectName(this.next());
          kind = "subtotal";
          by = token.value;
        } else {
          this.error(this.peek(), "pivot.parse.expected", { expected: "GRAND or SUBTOTAL BY", found: this.describe(this.peek()) });
        }
        const opts = this.parseTotalOpts(["GRAND", "SUBTOTAL", "ON", "COMPUTE", "TOTALS", "DEFAULT"]);
        return {
          kind: kind,
          by: by,
          position: opts.position,
          label: opts.label,
          only: opts.only,
        };
      }

      parseTotals() {
        const totals = { mode: "none", rows: [], columns: [], compute: "visible", allOpts: null };
        if (this.peekWord("ALL")) {
          this.next();
          totals.mode = "all";
          totals.allOpts = this.parseTotalOpts(["COMPUTE", "TOTALS", "DEFAULT"]);
          if (this.peekWord("COMPUTE")) {
            this.next();
            this.expectWord("FROM");
            const token = this.next();
            if (this.isWord(token, "VISIBLE")) {
              totals.compute = "visible";
            } else if (this.isWord(token, "SOURCE")) {
              totals.compute = "source";
            } else {
              this.error(token, "pivot.parse.expected", { expected: "VISIBLE or SOURCE", found: this.describe(token) });
            }
          }
          return totals;
        }
        totals.mode = "axes";
        let anySpec = false;
        while (!this.atEnd() && !this.peekPunct(";")) {
          if (this.peekWord("DEFAULT") || this.peekWord("TOTALS")) {
            break;
          }
          if (this.peekWord("COMPUTE")) {
            this.next();
            this.expectWord("FROM");
            const token = this.next();
            if (this.isWord(token, "VISIBLE")) {
              totals.compute = "visible";
            } else if (this.isWord(token, "SOURCE")) {
              totals.compute = "source";
            } else {
              this.error(token, "pivot.parse.expected", { expected: "VISIBLE or SOURCE", found: this.describe(token) });
            }
            break;
          }
          this.expectWord("ON");
          const axisToken = this.next();
          let axisName;
          if (this.isWord(axisToken, "ROWS")) {
            axisName = "rows";
          } else if (this.isWord(axisToken, "COLUMNS")) {
            axisName = "columns";
          } else {
            this.error(axisToken, "pivot.parse.expected", { expected: "ROWS or COLUMNS", found: this.describe(axisToken) });
          }
          let any = false;
          while (this.peekWord("GRAND") || this.peekWord("SUBTOTAL")) {
            totals[axisName].push(this.parseTotalItem());
            any = true;
          }
          if (!any) {
            this.error(this.peek(), "pivot.parse.expected", { expected: "GRAND or SUBTOTAL BY", found: this.describe(this.peek()) });
          }
          anySpec = true;
        }
        if (!anySpec) {
          this.error(this.peek(), "pivot.parse.expected", { expected: "ALL or ON ROWS/COLUMNS", found: this.describe(this.peek()) });
        }
        return totals;
      }

      parseSource() {
        const start = this.pos;
        this.takeUntil(["WHERE", "ROWS"], [";"]);
        const source = this.raw(start, this.pos).trim();
        if (!source) {
          this.error(this.peek(), "pivot.parse.expected", { expected: "a source after FROM", found: this.describe(this.peek()) });
        }
        return source;
      }

      parse() {
        this.expectWord("PIVOT");
        if (!this.peekWord("FROM")) {
          this.error(this.peek(), "pivot.parse.fromFirst", { found: this.describe(this.peek()) });
        }
        this.next();
        const source = this.parseSource();
        let where = null;
        if (this.peekWord("WHERE")) {
          this.next();
          const start = this.pos;
          this.takeUntil(["ROWS"], [";"]);
          where = this.expression(start, this.pos);
          if (!where || !where.text.trim()) {
            this.error(this.peek(), "pivot.parse.expected", { expected: "a predicate after WHERE", found: this.describe(this.peek()) });
          }
        }
        this.expectWord("ROWS");
        const row = this.parseAxis("row");
        this.expectWord("COLUMNS");
        const col = this.parseAxis("col");
        this.expectWord("VALUES");
        const values = this.parseMeasures();
        let totals = { mode: "none", rows: [], columns: [], compute: "visible", allOpts: null };
        if (this.peekWord("TOTALS")) {
          this.next();
          totals = this.parseTotals();
        }
        let defaultFill = { bare: null, noData: null, nullResult: null };
        if (this.peekWord("DEFAULT")) {
          this.next();
          this.expectWord("FILL");
          defaultFill = this.parseFillSpec(["TOTALS", ";"]);
        }
        if (this.peekPunct(";")) {
          this.next();
        }
        if (!this.atEnd()) {
          this.error(this.peek(), "pivot.parse.expected", { expected: "the end of the query", found: this.describe(this.peek()) });
        }
        return {
          sql: this.sql,
          source: source,
          where: where,
          row: row,
          col: col,
          values: values,
          totals: totals,
          defaultFill: defaultFill,
          measuresOn: null,
          measureLevel: null,
        };
      }

      /* --- Measure expression (arithmetic and CONCAT over aggregates) ------ */

      parseMeasureRoot(start, end) {
        const cursor = { pos: start, end: end };
        const root = this.parseMExpr(cursor);
        if (cursor.pos !== end) {
          this.error(this.tokens[cursor.pos] || this.peek(), "pivot.parse.aggregate");
        }
        return root;
      }

      parseMExpr(cursor) {
        let left = this.parseMTerm(cursor);
        while (cursor.pos < cursor.end
          && (this.isPunct(this.tokens[cursor.pos], "+") || this.isPunct(this.tokens[cursor.pos], "-"))) {
          const op = this.tokens[cursor.pos].value;
          cursor.pos += 1;
          const right = this.parseMTerm(cursor);
          left = { kind: "binary", op: op, left: left, right: right };
        }
        return left;
      }

      parseMTerm(cursor) {
        let left = this.parseMFactor(cursor);
        while (cursor.pos < cursor.end
          && (this.isPunct(this.tokens[cursor.pos], "*") || this.isPunct(this.tokens[cursor.pos], "/"))) {
          const op = this.tokens[cursor.pos].value;
          cursor.pos += 1;
          const right = this.parseMFactor(cursor);
          left = { kind: "binary", op: op, left: left, right: right };
        }
        return left;
      }

      parseMFactor(cursor) {
        if (cursor.pos >= cursor.end) {
          this.error(this.tokens[cursor.pos - 1] || this.peek(), "pivot.parse.aggregate");
        }
        const token = this.tokens[cursor.pos];
        if (this.isPunct(token, "-")) {
          cursor.pos += 1;
          return { kind: "negative", operand: this.parseMFactor(cursor) };
        }
        if (this.isPunct(token, "(")) {
          cursor.pos += 1;
          const inner = this.parseMExpr(cursor);
          if (!this.isPunct(this.tokens[cursor.pos], ")")) {
            this.error(this.tokens[cursor.pos] || token, "pivot.parse.expected", { expected: ")", found: this.describe(this.tokens[cursor.pos]) });
          }
          cursor.pos += 1;
          return inner;
        }
        if (token.type === "number") {
          cursor.pos += 1;
          return { kind: "number", value: token.value };
        }
        if (token.type === "string") {
          cursor.pos += 1;
          return { kind: "string", value: token.value };
        }
        if ((token.type === "identifier" || token.type === "keyword") && this.sql[token.start] !== "[") {
          const fn = String(token.value).toUpperCase();
          if (fn === "CONCAT") {
            return this.parseConcatNode(cursor);
          }
          if (!PivotEngine.AGGREGATES[fn]) {
            throw new SqlValidationError(
              I18n.t("pivot.validation.unsupportedAggregate", { name: String(token.value) }),
              { hint: I18n.t("pivot.validation.unsupportedAggregateHint") },
            );
          }
          return this.parseAggregateNode(cursor);
        }
        this.error(token, "pivot.parse.aggregate");
        return null;
      }

      /** CONCAT argument of a measure: text and aggregate expressions. Every
       *  argument is a full measure expression, so COUNT(*), SUM(x), numbers,
       *  quoted texts, parameters of aggregates and nested CONCAT calls can be
       *  mixed. */
      parseConcatNode(cursor) {
        const nameToken = this.tokens[cursor.pos];
        cursor.pos += 1;
        if (!this.isPunct(this.tokens[cursor.pos], "(")) {
          this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.expected", { expected: "(", found: this.describe(this.tokens[cursor.pos]) });
        }
        cursor.pos += 1;
        if (this.isPunct(this.tokens[cursor.pos], ")")) {
          throw new SqlValidationError(
            I18n.t("pivot.validation.concatArity", { count: 0 }),
            { hint: I18n.t("pivot.validation.concatArityHint") },
          );
        }
        const args = [];
        while (true) {
          if (cursor.pos >= cursor.end) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.aggregate");
          }
          args.push(this.parseMExpr(cursor));
          if (this.isPunct(this.tokens[cursor.pos], ",")) {
            cursor.pos += 1;
            continue;
          }
          break;
        }
        if (!this.isPunct(this.tokens[cursor.pos], ")")) {
          this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.expected", { expected: ")", found: this.describe(this.tokens[cursor.pos]) });
        }
        cursor.pos += 1;
        if (args.length < 1 || args.length > 9) {
          throw new SqlValidationError(
            I18n.t("pivot.validation.concatArity", { count: args.length }),
            { hint: I18n.t("pivot.validation.concatArityHint") },
          );
        }
        return { kind: "concat", args: args };
      }

      parseAggregateNode(cursor) {
        const nameToken = this.tokens[cursor.pos];
        const fn = String(nameToken.value).toUpperCase();
        cursor.pos += 1;
        if (!this.isPunct(this.tokens[cursor.pos], "(")) {
          this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.expected", { expected: "(", found: this.describe(this.tokens[cursor.pos]) });
        }
        cursor.pos += 1;
        let distinct = false;
        if (this.isWord(this.tokens[cursor.pos], "DISTINCT")) {
          distinct = true;
          cursor.pos += 1;
        }
        let star = false;
        let arg = null;
        if (this.isPunct(this.tokens[cursor.pos], "*")) {
          star = true;
          cursor.pos += 1;
          if (fn !== "COUNT") {
            throw new SqlValidationError(
              I18n.t("pivot.validation.starOnlyCount", { name: fn }),
              { hint: I18n.t("pivot.validation.starOnlyCountHint") },
            );
          }
          if (distinct) {
            throw new SqlValidationError(I18n.t("pivot.validation.distinctStar"), {});
          }
          if (!this.isPunct(this.tokens[cursor.pos], ")")) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.aggregate");
          }
        } else {
          const argStart = cursor.pos;
          let depth = 1;
          while (cursor.pos < cursor.end) {
            const token = this.tokens[cursor.pos];
            if (this.isPunct(token, "(")) {
              depth += 1;
            } else if (this.isPunct(token, ")")) {
              depth -= 1;
              if (depth === 0) {
                break;
              }
            }
            cursor.pos += 1;
          }
          if (cursor.pos >= cursor.end || cursor.pos === argStart) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.aggregate");
          }
          arg = this.expression(argStart, cursor.pos);
        }
        cursor.pos += 1; // closing parenthesis
        let filter = null;
        if (this.isWord(this.tokens[cursor.pos], "FILTER")) {
          cursor.pos += 1;
          if (!this.isPunct(this.tokens[cursor.pos], "(")) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.expected", { expected: "(", found: this.describe(this.tokens[cursor.pos]) });
          }
          cursor.pos += 1;
          if (!this.isWord(this.tokens[cursor.pos], "WHERE")) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.expected", { expected: "WHERE", found: this.describe(this.tokens[cursor.pos]) });
          }
          cursor.pos += 1;
          const filterStart = cursor.pos;
          let depth = 1;
          while (cursor.pos < cursor.end) {
            const token = this.tokens[cursor.pos];
            if (this.isPunct(token, "(")) {
              depth += 1;
            } else if (this.isPunct(token, ")")) {
              depth -= 1;
              if (depth === 0) {
                break;
              }
            }
            cursor.pos += 1;
          }
          if (cursor.pos >= cursor.end) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.aggregate");
          }
          if (cursor.pos === filterStart) {
            this.error(this.tokens[cursor.pos] || nameToken, "pivot.parse.expected", { expected: "an expression after WHERE", found: this.describe(this.tokens[cursor.pos]) });
          }
          filter = this.expression(filterStart, cursor.pos);
          cursor.pos += 1; // closing parenthesis of FILTER
        }
        return {
          kind: "aggregate",
          fn: fn,
          distinct: distinct,
          star: star,
          arg: arg,
          filter: filter,
          argSlot: null,
          filterSlot: null,
        };
      }
    }

    /** Runs a PIVOT v2 query: parse, validate, translate to SELECTs,
     *  execute and build the pivot table. */
    const PivotEngine = {
      /** Aggregate functions the PIVOT post-processor knows. */
      AGGREGATES: {
        SUM: true, COUNT: true, AVG: true, MIN: true, MAX: true, MEDIAN: true, STDDEV: true,
      },

      SHOW_MODES: [
        "PCT_OF_ROW_TOTAL", "PCT_OF_COLUMN_TOTAL", "PCT_OF_GRAND_TOTAL",
        "PCT_OF_ROW_PARENT", "PCT_OF_COLUMN_PARENT",
      ],

      MAX_MEMBERS_DEFAULT: 200,

      /** Words that cannot be used as a bare alias inside PIVOT. */
      RESERVED: ["ROWS", "COLUMNS", "VALUES", "TOTALS", "DEFAULT", "KEEP", "MEASURES", "LIMIT"],

      /** A name ready to be written inside a PIVOT: a reserved word of PIVOT
       *  goes between brackets even though it is not reserved in the host SQL. */
      sqlIdentifier(name) {
        const text = String(name);
        return PivotEngine.RESERVED.includes(text.toUpperCase())
          ? `[${text}]`
          : Utils.sqlIdentifier(text);
      },

      /** Is this SQL a PIVOT query? Comments are skipped by the lexer. */
      isPivot(sql) {
        try {
          const tokens = new SqlLexer(String(sql === undefined || sql === null ? "" : sql)).tokenize();
          return tokens.length > 0 && tokens[0].type !== "eof" && String(tokens[0].value).toUpperCase() === "PIVOT";
        } catch (err) {
          return false;
        }
      },

      runSafe(sql, project, state, selections) {
        try {
          return { ok: true, result: PivotEngine.run(sql, project, state, selections) };
        } catch (err) {
          return { ok: false, error: err };
        }
      },

      /** Runs a PIVOT query and returns { columns, rows, steps, ms }. */
      run(sql, project, state, selections) {
        // Parameters are bound on the AST: the generated SELECTs carry the
        // chosen values already quoted, and the structure of the query cannot
        // be changed by a value.
        const ast = new PivotParser(sql).parse();
        PivotEngine.bindParams(ast, project, state, selections, String(sql));
        PivotEngine.prepare(ast, project);
        PivotEngine.validate(ast, project);
        const builder = new PivotBuilder(ast, project, state);
        return builder.build();
      },

      /** Columns of a PIVOT query, for tips and the insert menu. It runs the
       *  query because the columns depend on the data of the axes. */
      columnsSafe(sql, project, state, selections) {
        const outcome = PivotEngine.runSafe(sql, project, state, selections);
        return outcome.ok
          ? { ok: true, columns: outcome.result.columns }
          : { ok: false, error: outcome.error };
      },

      /** Fields that a PIVOT query returns without reading a single row: the
       *  dimensions of the row axis (and the measure column, when the
       *  measures go on the rows). */
      staticColumns(sql) {
        try {
          const ast = new PivotParser(sql).parse();
          PivotEngine.prepare(ast, null);
          PivotEngine.validate(ast, null);
          const dims = PivotEngine.dimensions(ast.row);
          const columns = dims.map((dim) => dim.alias || PivotEngine.renderExpression(dim.expr).trim());
          if (PivotEngine.measuresOn(ast, "row")) {
            columns.splice(ast.row.measureLevel, 0, I18n.t("pivot.measureColumn"));
          }
          return { ok: true, columns: columns };
        } catch (err) {
          return { ok: false, error: err };
        }
      },

      /* --- Axis helpers -------------------------------------------------- */

      dimensions(axis) {
        return (axis.members || [])
          .filter((member) => member.type === "dimension")
          .map((member) => member.dimension);
      },

      measuresMemberIndex(axis) {
        return (axis.members || []).findIndex((member) => member.type === "measures");
      },

      measuresOn(ast, axisName) {
        const axis = axisName === "row" ? ast.row : ast.col;
        return PivotEngine.measuresMemberIndex(axis) >= 0;
      },

      /** The dimension an axis member alias (or expression) names, or -1. */
      dimensionIndex(axis, name) {
        const wanted = String(name === undefined || name === null ? "" : name).trim().toLowerCase();
        const dims = PivotEngine.dimensions(axis);
        return dims.findIndex((dim, index) => {
          const alias = dim.alias ? String(dim.alias).toLowerCase() : "";
          const expr = String(dim.expr.text).trim().toLowerCase();
          return (alias && alias === wanted) || expr === wanted || String(index + 1) === wanted;
        });
      },

      /** Visible name of a measure. */
      measureName(measure) {
        return measure.alias || measure.defaultName || measure.exprText || "";
      },

      /** Key of a tuple of values for the PIVOT axes. It delegates to the SQL
       *  executor so a number and an equal numeric text build one member,
       *  exactly as =, GROUP BY and DISTINCT do. */
      keyOf(values) {
        return SqlExecutor.keyOf(values || []);
      },

      /** Key of the first `level` values of a tuple. */
      prefixKey(values, level) {
        return PivotEngine.keyOf((values || []).slice(0, level));
      },

      /** Formatted value of a dimension, honouring NULLS AS and the OTHERS
       *  sentinel. */
      formatDim(dim, value) {
        if (PivotEngine.isOthersValue(value)) {
          return I18n.t("pivot.others");
        }
        if (value === null || value === undefined) {
          return dim && dim.nulls && dim.nulls.mode === "label" && dim.nulls.label
            ? dim.nulls.label
            : I18n.t("pivot.null");
        }
        return Utils.formatValue(value);
      },

      /** Sentinel used for the synthetic OTHERS member. */
      OTHERS: { pivotOthers: true },

      isOthersValue(value) {
        return Boolean(value && typeof value === "object" && value.pivotOthers === true);
      },

      /* --- Parameters ---------------------------------------------------- */

      /** Is the parameter at `index` the list of an IN / NOT IN? */
      paramListContext(tokens, index) {
        const previous = tokens[index - 1];
        return Boolean(previous)
          && (previous.type === "keyword" || previous.type === "identifier")
          && String(previous.value).toUpperCase() === "IN";
      },

      /** Every parameter of the AST, in the order it is written. */
      collectParams(ast) {
        const found = [];
        const visit = (value) => {
          if (value === null || typeof value !== "object") {
            return;
          }
          if (Array.isArray(value)) {
            value.forEach(visit);
            return;
          }
          if (value.type === "param") {
            found.push(value);
            return;
          }
          Object.keys(value).forEach((key) => visit(value[key]));
        };
        visit(ast);
        found.sort((left, right) => (left.start || 0) - (right.start || 0));
        return found;
      },

      /** Binds the parameters of the AST: the chosen option (or the default)
       *  is written in the node, ready to render. `selections` is the list
       *  of chosen option indexes, in the order of the parameters. */
      bindParams(ast, project, state, selections, sql) {
        const entries = PivotEngine.collectParams(ast);
        if (entries.length === 0) {
          return 0;
        }
        entries.forEach((node, index) => {
          let options;
          try {
            options = SqlParams.optionsOf(node.raw, project, SqlParams.stateOf(state), node.listContext);
          } catch (err) {
            if (node.ident) {
              const text = String(node.raw || "").trim();
              options = { info: { kind: "ident" }, options: [{ label: text, values: [text] }], defaultIndex: 0 };
            } else {
              SqlParams.position(err, node, sql);
              throw err;
            }
          }
          let selected = selections && Number.isInteger(selections[index])
            ? selections[index]
            : options.defaultIndex;
          if (selected < 0 || selected >= options.options.length) {
            selected = options.defaultIndex;
          }
          const values = options.options[selected].values;
          if (node.ident) {
            if (node.listContext || values.length !== 1) {
              throw new SqlValidationError(I18n.t("pivot.validation.identParam", { raw: node.raw }), {});
            }
            let text = values[0] === null || values[0] === undefined ? "" : String(values[0]);
            const bracket = /^\[([^\]]+)\]$/.exec(text);
            if (bracket) {
              text = bracket[1].trim();
            }
            if (!PivotEngine.isIdentifierText(text)) {
              throw new SqlValidationError(I18n.t("pivot.validation.identParam", { raw: node.raw }), {});
            }
            node.value = text;
          } else if (node.listContext) {
            node.values = values.slice();
          } else {
            node.value = values.length > 0 ? values[0] : null;
          }
        });
        return entries.length;
      },

      isIdentifierText(text) {
        // The value is written through PivotEngine.sqlIdentifier, so a name
        // with spaces or reserved words is bracketed. The whitelist still
        // rejects numbers, operators and anything that is not a name.
        const value = String(text).trim();
        return /^[\p{L}_][\p{L}\p{N}_ .-]*$/u.test(value);
      },

      /** Parameters of a PIVOT query for the drop-down bar. */
      analyzeParams(sql, project, state) {
        const ejecucion = SqlParams.stateOf(state);
        const params = [];
        let ast;
        try {
          ast = new PivotParser(sql).parse();
        } catch (err) {
          return { ok: false, error: err, params: [] };
        }
        PivotEngine.collectParams(ast).forEach((node) => {
          const info = SqlParams.describe(node.raw);
          const base = {
            raw: node.raw,
            source: info.source,
            label: info.label,
            start: node.start,
            end: node.end,
            line: node.line,
            col: node.col,
            listContext: node.listContext,
            header: info.label || info.source || "",
          };
          try {
            const options = SqlParams.optionsOf(node.raw, project, ejecucion, node.listContext);
            params.push(Object.assign(base, {
              kind: options.info.kind,
              options: options.options,
              defaultIndex: options.defaultIndex,
              error: "",
              hint: "",
            }));
          } catch (err) {
            if (node.ident) {
              const text = String(node.raw || "").trim();
              params.push(Object.assign(base, {
                kind: "ident",
                options: [{ label: text, values: [text] }],
                defaultIndex: 0,
                error: "",
                hint: "",
              }));
            } else {
              params.push(Object.assign(base, {
                kind: "invalid",
                options: [],
                defaultIndex: 0,
                error: err.message,
                hint: err.hint || "",
              }));
            }
          }
        });
        return { ok: true, params: params, error: null };
      },

      /** Legacy helper: the SQL with every {{ … }} replaced by its chosen
       *  value. It is kept for callers that only need the text; `run` binds
       *  the AST instead. */
      resolveParams(sql, project, state, selections) {
        const text = String(sql);
        if (!text.includes("{{")) {
          return text;
        }
        const analysis = PivotEngine.analyzeParams(text, project, state);
        if (!analysis.ok) {
          throw analysis.error;
        }
        let result = "";
        let cursor = 0;
        analysis.params.forEach((param, index) => {
          if (param.error) {
            const error = new SqlValidationError(param.error, {
              hint: param.hint || "",
              snippet: sqlSnippet(text, param.line, param.col),
            });
            error.line = param.line;
            error.col = param.col;
            throw error;
          }
          let selected = selections && Number.isInteger(selections[index])
            ? selections[index]
            : param.defaultIndex;
          if (selected < 0 || selected >= param.options.length) {
            selected = param.defaultIndex;
          }
          const values = param.options[selected].values;
          const literal = param.listContext
            ? (values.length > 0
              ? `(${values.map((value) => SqlParams.sqlLiteral(value)).join(", ")})`
              : "(SELECT NULL WHERE 1 = 0)")
            : SqlParams.sqlLiteral(values.length > 0 ? values[0] : null);
          result += text.slice(cursor, param.start) + literal;
          cursor = param.end;
        });
        return result + text.slice(cursor);
      },

      /* --- Rendering of expressions with bound parameters ----------------- */

      renderValue(param) {
        if (param.ident) {
          return PivotEngine.sqlIdentifier(param.value);
        }
        return SqlParams.sqlLiteral(param.value);
      },

      renderExpression(expr) {
        if (!expr) {
          return "";
        }
        let result = "";
        let cursor = 0;
        expr.params.forEach((param) => {
          if (param.ident) {
            result += expr.text.slice(cursor, param.relStart)
              + (param.value === undefined ? expr.text.slice(param.relStart, param.relEnd) : PivotEngine.sqlIdentifier(param.value));
            cursor = param.relEnd;
            return;
          }
          let replacement;
          if (param.listContext) {
            const values = param.values || [];
            replacement = values.length > 0
              ? `(${values.map((value) => SqlParams.sqlLiteral(value)).join(", ")})`
              : "(SELECT NULL WHERE 1 = 0)";
          } else if (!Object.hasOwn(param, "value")) {
            replacement = expr.text.slice(param.relStart, param.relEnd);
          } else {
            replacement = SqlParams.sqlLiteral(param.value);
          }
          result += expr.text.slice(cursor, param.relStart) + replacement;
          cursor = param.relEnd;
        });
        return result + expr.text.slice(cursor);
      },

      /** SQL aggregate equivalent of a measure aggregate, used by KEEP. The
       *  host SQL has no FILTER, so it becomes a CASE inside the aggregate. */
      renderAggregateSql(node) {
        const arg = node.arg ? PivotEngine.renderExpression(node.arg) : null;
        const filter = node.filter ? PivotEngine.renderExpression(node.filter) : null;
        if (filter) {
          if (node.star) {
            return `SUM(CASE WHEN (${filter}) THEN 1 ELSE 0 END)`;
          }
          const guarded = `CASE WHEN (${filter}) THEN (${arg}) END`;
          return `${node.fn}(${node.distinct ? "DISTINCT " : ""}${guarded})`;
        }
        if (node.star) {
          return "COUNT(*)";
        }
        return `${node.fn}(${node.distinct ? "DISTINCT " : ""}${arg})`;
      },

      renderMeasureRoot(node) {
        if (!node) {
          return "";
        }
        switch (node.kind) {
          case "aggregate":
            return PivotEngine.renderAggregateSql(node);
          case "number":
            return String(node.value);
          case "string":
            return SqlParams.sqlLiteral(node.value);
          case "concat":
            return `CONCAT(${node.args.map((arg) => PivotEngine.renderMeasureRoot(arg)).join(", ")})`;
          case "negative":
            return `(-${PivotEngine.renderMeasureRoot(node.operand)})`;
          case "binary":
            return `(${PivotEngine.renderMeasureRoot(node.left)} ${node.op} ${PivotEngine.renderMeasureRoot(node.right)})`;
          default:
            return "";
        }
      },

      /* --- Default names and preparation --------------------------------- */

      /** Is the measure a single aggregate over a simple column? */
      simpleMeasure(measure) {
        const root = measure.root;
        return root && root.kind === "aggregate";
      },

      defaultMeasureName(measure) {
        const root = measure.root;
        if (!root || root.kind !== "aggregate") {
          return null;
        }
        if (root.star) {
          return "count";
        }
        const text = root.arg ? root.arg.text.trim() : "";
        if (!/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)?$/.test(text)) {
          return null;
        }
        const column = text.split(".").pop();
        return `${root.fn.toLowerCase()}_${column}`;
      },

      /** Measures member placement: explicit or the default innermost column
       *  axis when there is more than one measure. */
      prepare(ast, project) {
        const rowMeasures = PivotEngine.measuresMemberIndex(ast.row) >= 0;
        const colMeasures = PivotEngine.measuresMemberIndex(ast.col) >= 0;
        if (rowMeasures && colMeasures) {
          throw new SqlValidationError(I18n.t("pivot.validation.measuresTwice"), {});
        }
        if (rowMeasures) {
          ast.measuresOn = "row";
          ast.row.measureLevel = ast.row.members.slice(0, PivotEngine.measuresMemberIndex(ast.row)).filter((member) => member.type === "dimension").length;
        } else if (colMeasures) {
          ast.measuresOn = "col";
          ast.col.measureLevel = ast.col.members.slice(0, PivotEngine.measuresMemberIndex(ast.col)).filter((member) => member.type === "dimension").length;
        } else if (ast.values.length > 1) {
          ast.col.members.push({ type: "measures" });
          ast.measuresOn = "col";
        }
        if (ast.measuresOn === "col" && ast.col.measureLevel === null) {
          ast.col.measureLevel = PivotEngine.dimensions(ast.col).length;
        }
        ast.row.dims = PivotEngine.dimensions(ast.row);
        ast.col.dims = PivotEngine.dimensions(ast.col);
        if (!ast.row.measureLevel && ast.row.measureLevel !== 0) {
          ast.row.measureLevel = ast.measuresOn === "row" ? PivotEngine.dimensions(ast.row).length : null;
        }
        if (!ast.col.measureLevel && ast.col.measureLevel !== 0) {
          ast.col.measureLevel = ast.measuresOn === "col" ? PivotEngine.dimensions(ast.col).length : null;
        }
        [ast.row, ast.col].forEach((axis) => {
          if (axis.limit && axis.limit.param && axis.limit.value === null) {
            const param = axis.limit.param;
            axis.limit.value = Object.hasOwn(param, "value") ? Number(param.value) : null;
            if (!Number.isInteger(axis.limit.value) || axis.limit.value < 0) {
              throw new SqlValidationError(I18n.t("pivot.validation.limitValue", { raw: param.raw }), {});
            }
          }
        });
        ast.values.forEach((measure) => {
          measure.exprText = PivotEngine.renderMeasureRoot(measure.root);
          measure.defaultName = PivotEngine.defaultMeasureName(measure);
          measure.name = PivotEngine.measureName(measure);
        });
        // Compile ORDER BY / RANKED BY items once the dimensions and the
        // measures are known.
        [ast.row, ast.col].forEach((axis) => {
          axis.orderBy.forEach((item) => {
            item.crit = PivotEngine.compileCriterion(ast, axis, item);
          });
          if (axis.limit) {
            axis.limit.ranked.forEach((item) => {
              item.crit = PivotEngine.compileCriterion(ast, axis, item);
            });
          }
        });
      },

      /** Classifies an ORDER BY / RANKED BY expression: a dimension, a
       *  position or an aggregate expression (possibly a measure alias). */
      compileCriterion(ast, axis, item) {
        const text = item.expr.text.trim();
        const bound = new Map();
        PivotEngine.collectParams(ast).forEach((param) => bound.set(param.start, param));
        const lower = text.toLowerCase();
        const dims = PivotEngine.dimensions(axis);
        for (let index = 0; index < dims.length; index += 1) {
          const dim = dims[index];
          if ((dim.alias && String(dim.alias).toLowerCase() === lower)
            || String(dim.expr.text).trim().toLowerCase() === lower) {
            return { kind: "dimension", index: index };
          }
        }
        if (/^\d+$/.test(lower)) {
          const position = Number(lower);
          if (position >= 1 && position <= dims.length) {
            return { kind: "dimension", index: position - 1 };
          }
        }
        const measure = ast.values.find((candidate) => PivotEngine.measureName(candidate).toLowerCase() === lower);
        if (measure) {
          return { kind: "measure", measure: measure, root: measure.root };
        }
        const parser = new PivotParser(ast.sql);
        try {
          const root = parser.parseMeasureRoot(item.expr.start, item.expr.end);
          PivotEngine.rebind(root, bound);
          return { kind: "measure", measure: null, root: root };
        } catch (err) {
          try {
            return PivotEngine.compileExpressionCriterion(ast, axis, item);
          } catch (expressionError) {
            if (expressionError instanceof SqlValidationError) {
              throw expressionError;
            }
            throw new SqlValidationError(
              I18n.t("pivot.validation.orderExpression", { expression: text }),
              { hint: I18n.t("pivot.validation.orderExpressionHint") },
            );
          }
        }
      },

      /** Parses an ORDER BY / RANKED BY expression with the full SQL expression
       *  grammar (CASE, comparisons, scalar functions…) and annotates the
       *  references that are not inside an aggregate: dimensions of this axis
       *  and measure aliases. It is used when the expression is not a plain
       *  measure expression (for example, a CASE used to sort member labels). */
      compileExpressionCriterion(ast, axis, item) {
        const rendered = PivotEngine.renderExpression(item.expr);
        let expression;
        try {
          const parsed = new SqlParser(`SELECT ${rendered}`).parse();
          if (parsed.columns.length !== 1 || parsed.columns[0].alias
            || parsed.from || parsed.joins.length || parsed.where
            || parsed.groupBy.length || parsed.having || parsed.distinct
            || parsed.orderBy.length || parsed.limit !== null || parsed.offset !== null) {
            throw new Error("not a single expression");
          }
          expression = parsed.columns[0].expr;
        } catch (err) {
          throw new Error("invalid ORDER BY expression");
        }
        const dims = PivotEngine.dimensions(axis);
        const measureRefs = [];
        const aggregateNodes = [];
        const simpleColumn = (text) => {
          const match = /^([A-Za-z_][A-Za-z0-9_]*)(?:\.([A-Za-z_][A-Za-z0-9_]*))?$/.exec(text.trim());
          return match ? { table: match[1] && match[2] ? match[1] : null, name: match[2] || match[1] } : null;
        };
        const dimensionIndex = (node) => {
          const lowerName = String(node.name).toLowerCase();
          const lowerQualified = node.table ? `${String(node.table).toLowerCase()}.${lowerName}` : lowerName;
          for (let index = 0; index < dims.length; index += 1) {
            const dim = dims[index];
            if (dim.alias && String(dim.alias).toLowerCase() === lowerName) {
              return index;
            }
            const text = String(dim.expr.text).trim();
            if (text.toLowerCase() === lowerQualified || (!node.table && text.toLowerCase() === lowerName)) {
              return index;
            }
            const simple = simpleColumn(text);
            if (simple && simple.name.toLowerCase() === lowerName
              && (!node.table || !simple.table || simple.table.toLowerCase() === String(node.table).toLowerCase())) {
              return index;
            }
          }
          return -1;
        };
        const measureIndex = (node) => {
          if (node.table) {
            return -1;
          }
          return ast.values.findIndex((candidate) => PivotEngine.measureName(candidate).toLowerCase() === String(node.name).toLowerCase());
        };
        const walk = (node, insideAggregate) => {
          if (!node || typeof node !== "object") {
            return;
          }
          if (node.type === "literal") {
            return;
          }
          if (node.type === "column") {
            if (insideAggregate) {
              return;
            }
            const dimIndex = dimensionIndex(node);
            if (dimIndex >= 0) {
              node.source = "__pivot_dims";
              node.field = `__d${dimIndex}`;
              delete node.meta;
              return;
            }
            const valueIndex = measureIndex(node);
            if (valueIndex >= 0) {
              const field = `__m${measureRefs.length}`;
              node.source = "__pivot_measures";
              node.field = field;
              delete node.meta;
              measureRefs.push({ field: field, measure: ast.values[valueIndex] });
              return;
            }
            throw new SqlValidationError(
              I18n.t("pivot.validation.orderExpression", { expression: item.expr.text.trim() }),
              { hint: I18n.t("pivot.validation.orderExpressionHint") },
            );
          }
          if (node.type === "call") {
            const name = String(node.name).toUpperCase();
            if (PivotEngine.AGGREGATES[name]) {
              if (insideAggregate) {
                throw new SqlValidationError(
                  I18n.t("sqlValidator.aggregateNested", { functionName: name }),
                  { hint: I18n.t("sqlValidator.aggregateNestedHint") },
                );
              }
              const star = node.args.length === 1 && node.args[0].type === "star";
              if (star && name !== "COUNT") {
                throw new SqlValidationError(
                  I18n.t("pivot.validation.starOnlyCount", { name: name }),
                  { hint: I18n.t("pivot.validation.starOnlyCountHint") },
                );
              }
              if (star && node.distinct) {
                throw new SqlValidationError(I18n.t("pivot.validation.distinctStar"), {});
              }
              node.func = name;
              node.fn = name;
              node.isAggregate = true;
              node.star = star;
              node.distinct = Boolean(node.distinct);
              node.argSql = star ? null : PivotEngine.renderSqlExpression(node.args[0]);
              node.filterSql = null;
              node.arg = null;
              node.filter = null;
              node.argSlot = null;
              node.filterSlot = null;
              aggregateNodes.push(node);
              return;
            }
            node.func = name;
            node.isAggregate = false;
            (node.args || []).forEach((arg) => walk(arg, insideAggregate));
            return;
          }
          if (node.type === "case") {
            walk(node.operand, insideAggregate);
            (node.whens || []).forEach((branch) => {
              walk(branch.when, insideAggregate);
              walk(branch.then, insideAggregate);
            });
            walk(node.else, insideAggregate);
            return;
          }
          if (node.type === "binary") {
            walk(node.left, insideAggregate);
            walk(node.right, insideAggregate);
            return;
          }
          if (node.type === "unary") {
            walk(node.operand, insideAggregate);
            return;
          }
          if (node.type === "isnull") {
            walk(node.expr, insideAggregate);
            return;
          }
          if (node.type === "between") {
            walk(node.expr, insideAggregate);
            walk(node.low, insideAggregate);
            walk(node.high, insideAggregate);
            return;
          }
          if (node.type === "like") {
            walk(node.expr, insideAggregate);
            walk(node.pattern, insideAggregate);
            return;
          }
          if (node.type === "in") {
            walk(node.expr, insideAggregate);
            if (node.param) {
              return;
            }
            if (node.query) {
              throw new Error("subqueries are not supported in an ORDER BY expression");
            }
            (node.values || []).forEach((value) => walk(value, insideAggregate));
            return;
          }
          if (node.type === "param") {
            throw new Error("unbound parameter in ORDER BY expression");
          }
          throw new Error("expression is not supported in ORDER BY");
        };
        walk(expression, false);
        return {
          kind: "expression",
          expr: expression,
          measureRefs: measureRefs,
          aggregateNodes: aggregateNodes,
        };
      },

      /** Renders a SQL expression AST to the SQL text selected for an
       *  aggregate argument or FILTER used by an ORDER BY criterion. */
      renderSqlExpression(node) {
        if (!node || typeof node !== "object") {
          return "";
        }
        switch (node.type) {
          case "literal":
            if (node.value === null) {
              return "NULL";
            }
            if (typeof node.value === "boolean") {
              return node.value ? "TRUE" : "FALSE";
            }
            if (typeof node.value === "number") {
              return String(node.value);
            }
            return SqlParams.sqlLiteral(node.value);
          case "column":
            return `${node.table ? `${node.table}.` : ""}${node.name}`;
          case "star":
            return "*";
          case "unary":
            return node.op === "not" ? `NOT (${PivotEngine.renderSqlExpression(node.operand)})` : `(${node.op}${PivotEngine.renderSqlExpression(node.operand)})`;
          case "binary":
            return `(${PivotEngine.renderSqlExpression(node.left)} ${node.op} ${PivotEngine.renderSqlExpression(node.right)})`;
          case "call":
            return `${node.name}(${node.distinct ? "DISTINCT " : ""}${(node.args || []).map((arg) => PivotEngine.renderSqlExpression(arg)).join(", ")})`;
          case "case": {
            const operand = node.operand ? `${PivotEngine.renderSqlExpression(node.operand)} ` : "";
            const branches = node.whens.map((branch) => `WHEN ${PivotEngine.renderSqlExpression(branch.when)} THEN ${PivotEngine.renderSqlExpression(branch.then)}`).join(" ");
            const otherwise = node.else ? ` ELSE ${PivotEngine.renderSqlExpression(node.else)}` : "";
            return `(CASE ${operand}${branches}${otherwise} END)`;
          }
          case "isnull":
            return `(${PivotEngine.renderSqlExpression(node.expr)} IS ${node.not ? "NOT " : ""}NULL)`;
          case "between":
            return `(${PivotEngine.renderSqlExpression(node.expr)} ${node.not ? "NOT " : ""}BETWEEN ${PivotEngine.renderSqlExpression(node.low)} AND ${PivotEngine.renderSqlExpression(node.high)})`;
          case "like": {
            const escape = node.escape === null || node.escape === undefined ? "" : ` ESCAPE ${SqlParams.sqlLiteral(node.escape)}`;
            return `(${PivotEngine.renderSqlExpression(node.expr)} ${node.not ? "NOT " : ""}LIKE ${PivotEngine.renderSqlExpression(node.pattern)}${escape})`;
          }
          case "in":
            return `(${PivotEngine.renderSqlExpression(node.expr)} ${node.not ? "NOT " : ""}IN (${(node.values || []).map((value) => PivotEngine.renderSqlExpression(value)).join(", ")}))`;
          default:
            throw new Error("unsupported expression inside an aggregate");
        }
      },

      /** Copies the bound values of the parameters of a root parsed again from
       *  the same SQL, so ORDER BY / RANKED BY aggregates use the selection. */
      rebind(node, bound) {
        if (!node || typeof node !== "object") {
          return;
        }
        if (node.kind === "aggregate") {
          [node.arg, node.filter].forEach((expr) => {
            if (!expr) {
              return;
            }
            expr.params.forEach((param) => {
              const source = bound.get(param.start);
              if (source) {
                param.value = source.value;
                param.values = source.values;
                param.ident = source.ident;
              }
            });
          });
          return;
        }
        if (node.kind === "concat") {
          node.args.forEach((arg) => PivotEngine.rebind(arg, bound));
          return;
        }
        PivotEngine.rebind(node.left, bound);
        PivotEngine.rebind(node.right, bound);
        PivotEngine.rebind(node.operand, bound);
      },

      /* --- Validation ----------------------------------------------------- */

      validate(ast, project) {
        const rowDims = PivotEngine.dimensions(ast.row);
        const colDims = PivotEngine.dimensions(ast.col);
        if (ast.row.members.length === 0 || ast.col.members.length === 0) {
          throw new SqlValidationError(I18n.t("pivot.validation.axisEmpty"), {});
        }
        if (rowDims.length === 0 && colDims.length === 0) {
          throw new SqlValidationError(I18n.t("pivot.validation.onlyMeasures"), {});
        }
        [ast.row, ast.col].forEach((axis) => {
          PivotEngine.dimensions(axis).forEach((dim) => {
            if (/\b(SUM|COUNT|AVG|MIN|MAX|MEDIAN|STDDEV)\s*\(/i.test(dim.expr.text)) {
              throw new SqlValidationError(
                I18n.t("pivot.validation.aggregateDimension", { expression: dim.expr.text.trim() }),
                { hint: I18n.t("pivot.validation.aggregateDimensionHint") },
              );
            }
          });
          if (axis.limit) {
            const dims = PivotEngine.dimensions(axis);
            if (dims.length === 0) {
              throw new SqlValidationError(I18n.t("pivot.validation.limitNeedsOrder"), {});
            }
            if (axis.limit.ranked.length === 0 && axis.orderBy.length === 0) {
              throw new SqlValidationError(I18n.t("pivot.validation.limitNeedsOrder"), {});
            }
            if (axis.limit.withinParent && dims.length < 2) {
              throw new SqlValidationError(I18n.t("pivot.validation.withinParentDims"), {});
            }
          }
        });
        // Measures: unique names and SHOW restrictions.
        const names = new Map();
        ast.values.forEach((measure) => {
          const name = PivotEngine.measureName(measure);
          if (!name) {
            throw new SqlValidationError(I18n.t("pivot.validation.measureName"), {});
          }
          const key = name.toLowerCase();
          if (names.has(key)) {
            throw new SqlValidationError(I18n.t("pivot.validation.duplicateMeasure", { name: name }), {});
          }
          names.set(key, measure);
          if (measure.show) {
            const root = measure.root;
            const valid = root && root.kind === "aggregate"
              && (root.fn === "SUM" || root.fn === "COUNT")
              && !root.distinct;
            if (!valid) {
              throw new SqlValidationError(
                I18n.t("pivot.validation.showMeasure", { name: name }),
                { hint: I18n.t("pivot.validation.showMeasureHint") },
              );
            }
          }
        });
        // Totals: destinations, dimensions, ONLY and duplicates.
        const checkAxisTotals = (axisName, axis) => {
          const items = axisName === "row" ? ast.totals.rows : ast.totals.columns;
          if (ast.totals.mode === "none") {
            return;
          }
          const seen = new Set();
          const checkItem = (item) => {
            let destination;
            if (item.kind === "grand") {
              destination = "grand";
            } else {
              const index = PivotEngine.dimensionIndex(axis, item.by);
              if (index < 0) {
                throw new SqlValidationError(I18n.t("pivot.validation.unknownDimension", { name: item.by }), {});
              }
              if (index >= PivotEngine.dimensions(axis).length - 1) {
                throw new SqlValidationError(
                  I18n.t("pivot.validation.subtotalLast", { dimension: item.by }),
                  { hint: I18n.t("pivot.validation.subtotalLastHint") },
                );
              }
              destination = `subtotal:${index}`;
            }
            if (seen.has(destination)) {
              throw new SqlValidationError(I18n.t("pivot.validation.duplicateTotal", { name: item.by || destination }), {});
            }
            seen.add(destination);
            if (item.only) {
              item.only.forEach((name) => {
                const measure = names.get(String(name).toLowerCase());
                if (!measure) {
                  throw new SqlValidationError(I18n.t("pivot.validation.onlyUnknown", { name: name }), {});
                }
                if (!measure.alias && !measure.defaultName) {
                  throw new SqlValidationError(I18n.t("pivot.validation.onlyNeedsAlias", { name: name }), {});
                }
              });
            }
          };
          if (ast.totals.mode === "all" && ast.totals.allOpts) {
            checkItem(Object.assign({ kind: "grand" }, ast.totals.allOpts));
            PivotEngine.dimensions(axis).slice(0, -1).forEach((dim) => {
              checkItem(Object.assign({ kind: "subtotal", by: dim.alias || dim.expr.text.trim() }, ast.totals.allOpts));
            });
          } else {
            items.forEach(checkItem);
          }
        };
        checkAxisTotals("row", ast.row);
        checkAxisTotals("col", ast.col);
        // A measure without alias only has a usable default name when it is a
        // single aggregate over a simple column. Otherwise ORDER BY, RANKED BY
        // and ONLY need the alias.
        [ast.row, ast.col].forEach((axis) => {
          const items = axis.orderBy.concat(axis.limit ? axis.limit.ranked : []);
          items.forEach((item) => {
            if (item.crit && item.crit.kind === "measure" && item.crit.measure
              && !item.crit.measure.alias && !item.crit.measure.defaultName) {
              throw new SqlValidationError(
                I18n.t("pivot.validation.measureNeedsAlias", { name: item.expr.text.trim() }),
                { hint: I18n.t("pivot.validation.measureNeedsAliasHint") },
              );
            }
          });
        });
      },

      /** Maximum number of members of an axis, configurable in the project
       *  settings (`pivotMaxMembers`). */
      maxMembers(project) {
        const settings = project && project.settings ? project.settings : {};
        const value = Number(settings.pivotMaxMembers);
        return Number.isFinite(value) && value > 0 ? Math.floor(value) : PivotEngine.MAX_MEMBERS_DEFAULT;
      },
    };

    /** Builds the pivot table from the detail rows and the member queries. */
    class PivotBuilder {
      constructor(ast, project, state) {
        this.ast = ast;
        this.project = project;
        this.steps = [];
        const base = state || SqlViews.newState();
        this.ejecucion = Object.assign({}, base, { ms: 0 });
        this.detail = [];
        this.rowAxis = null;
        this.colAxis = null;
        this.enriched = [];
        this.cellMap = new Map();
        this.aggregates = [];
        this.slots = 0;
        this.rowKeep = null;
        this.colKeep = null;
      }

      /** Runs one generated SELECT and records its step. */
      query(sql, labelKey) {
        const label = I18n.t(labelKey);
        const outcome = SqlEngine.runSafe(sql, this.project, this.ejecucion);
        if (!outcome.ok) {
          const error = outcome.error;
          const message = I18n.t("pivot.runtime.queryFailed", { phase: label, message: error.message });
          const wrapped = error instanceof SqlRuntimeError
            ? new SqlRuntimeError(message, { hint: error.hint || "" })
            : new SqlValidationError(message, { hint: error.hint || "" });
          wrapped.snippet = error.snippet || "";
          throw wrapped;
        }
        this.steps.push({ label, rows: outcome.result.rows.length, ms: outcome.result.ms });
        return outcome.result;
      }

      baseWhere() {
        return this.ast.where ? PivotEngine.renderExpression(this.ast.where) : "";
      }

      whereClause(filter) {
        return filter ? ` WHERE ${filter}` : "";
      }

      /** Slots of every aggregate used by measures, ORDER BY and RANKED BY. */
      prepareSlots() {
        this.aggregates = [];
        this.slots = 0;
        const seen = new Set();
        const visit = (node) => {
          if (!node || typeof node !== "object") {
            return;
          }
          if (node.kind === "aggregate") {
            if (seen.has(node)) {
              return;
            }
            seen.add(node);
            this.aggregates.push(node);
            if (!node.star && node.arg) {
              node.argSlot = this.slots;
              this.slots += 1;
            }
            if (node.filter) {
              node.filterSlot = this.slots;
              this.slots += 1;
            }
            return;
          }
          visit(node.left);
          visit(node.right);
          visit(node.operand);
          (node.args || []).forEach(visit);
        };
        const visitExpression = (node) => {
          if (!node || typeof node !== "object") {
            return;
          }
          if (node.type === "call" && node.isAggregate) {
            if (seen.has(node)) {
              return;
            }
            seen.add(node);
            this.aggregates.push(node);
            if (!node.star) {
              node.argSlot = this.slots;
              this.slots += 1;
            }
            if (node.filterSql) {
              node.filterSlot = this.slots;
              this.slots += 1;
            } else {
              node.filterSlot = null;
            }
            return;
          }
          if (node.type === "case") {
            visitExpression(node.operand);
            (node.whens || []).forEach((branch) => {
              visitExpression(branch.when);
              visitExpression(branch.then);
            });
            visitExpression(node.else);
            return;
          }
          if (node.type === "binary") {
            visitExpression(node.left);
            visitExpression(node.right);
            return;
          }
          if (node.type === "unary") {
            visitExpression(node.operand);
            return;
          }
          if (node.type === "isnull") {
            visitExpression(node.expr);
            return;
          }
          if (node.type === "between") {
            visitExpression(node.expr);
            visitExpression(node.low);
            visitExpression(node.high);
            return;
          }
          if (node.type === "like") {
            visitExpression(node.expr);
            visitExpression(node.pattern);
            return;
          }
          if (node.type === "in") {
            visitExpression(node.expr);
            (node.values || []).forEach(visitExpression);
            return;
          }
          if (node.type === "call") {
            (node.args || []).forEach(visitExpression);
          }
        };
        this.ast.values.forEach((measure) => visit(measure.root));
        [this.ast.row, this.ast.col].forEach((axis) => {
          axis.orderBy.forEach((item) => {
            if (item.crit && item.crit.kind === "expression") {
              visitExpression(item.crit.expr);
            } else {
              visit(item.crit && item.crit.root);
            }
          });
          if (axis.limit) {
            axis.limit.ranked.forEach((item) => {
              if (item.crit && item.crit.kind === "expression") {
                visitExpression(item.crit.expr);
              } else {
                visit(item.crit && item.crit.root);
              }
            });
          }
        });
      }

      /** Runs the detail SELECT: dimensions and aggregate arguments, with no
       *  GROUP BY. The post-processor aggregates these rows. */
      loadDetail() {
        this.prepareSlots();
        const selects = [];
        this.ast.row.dims.forEach((dim, index) => selects.push(`${PivotEngine.renderExpression(dim.expr)} AS __pr${index}`));
        this.ast.col.dims.forEach((dim, index) => selects.push(`${PivotEngine.renderExpression(dim.expr)} AS __pc${index}`));
        this.aggregates.forEach((node, index) => {
          if (!node.star && node.argSlot !== null) {
            const arg = node.argSql !== undefined && node.argSql !== null
              ? node.argSql
              : PivotEngine.renderExpression(node.arg);
            selects.push(`${arg} AS __pa${node.argSlot}`);
          }
          if (node.filterSlot !== null) {
            const filter = node.filterSql !== undefined && node.filterSql !== null
              ? node.filterSql
              : PivotEngine.renderExpression(node.filter);
            selects.push(`${filter} AS __pf${node.filterSlot}`);
          }
        });
        if (selects.length === 0) {
          selects.push("1 AS __one");
        }
        const sql = `SELECT ${selects.join(", ")} FROM ${this.ast.source}${this.whereClause(this.baseWhere())}`;
        const result = this.query(sql, "pivot.step.detail");
        const rowCount = this.ast.row.dims.length;
        const colCount = this.ast.col.dims.length;
        this.detail = result.rows.map((row) => ({
          r: row.slice(0, rowCount),
          c: row.slice(rowCount, rowCount + colCount),
          a: row.slice(rowCount + colCount),
        }));
      }

      /** Rewrites the names used by KEEP (dimension aliases and measure
       *  aliases) and renders its parameters. */
      renderCriterion(expr, axis) {
        const tokens = new SqlLexer(expr.text).tokenize();
        const aliases = new Map();
        PivotEngine.dimensions(axis).forEach((dim) => {
          if (dim.alias) {
            aliases.set(String(dim.alias).toLowerCase(), `(${PivotEngine.renderExpression(dim.expr)})`);
          }
        });
        this.ast.values.forEach((measure) => {
          aliases.set(PivotEngine.measureName(measure).toLowerCase(), `(${PivotEngine.renderMeasureRoot(measure.root)})`);
        });
        let result = "";
        let cursor = 0;
        // Parentheses opened by an aggregate function. An alias inside an
        // aggregate is the column of the aggregate, not the measure alias:
        // KEEP SUM(vacantes) > 50 must not become SUM(SUM(vacantes)) when the
        // measure is also called vacantes.
        const parens = [];
        let pendingAggregate = false;
        tokens.forEach((token, index) => {
          const insideAggregate = parens.some(Boolean);
          const raw = expr.text.slice(token.start, token.end);
          let replacement = raw;
          if (token.type === "param") {
            const param = (expr.params || []).find((candidate) => candidate.start === token.start + expr.base);
            if (param) {
              replacement = PivotEngine.renderValue(param);
            }
          } else if ((token.type === "identifier" || token.type === "keyword")
            && this.sqlBracket(token, expr)) {
            // A bracketed name is not a keyword.
          } else if (token.type === "identifier" || token.type === "keyword") {
            const previous = tokens[index - 1];
            const next = tokens[index + 1];
            const qualified = (previous && previous.type === "punct" && previous.value === ".")
              || (next && next.type === "punct" && next.value === ".");
            const functionCall = next && next.type === "punct" && next.value === "(";
            if (!insideAggregate && !qualified && !functionCall
              && aliases.has(String(token.value).toLowerCase())) {
              replacement = aliases.get(String(token.value).toLowerCase());
            }
            if (functionCall && PivotEngine.AGGREGATES[String(token.value).toUpperCase()]) {
              pendingAggregate = true;
            }
          }
          if (token.type === "punct" && token.value === "(") {
            parens.push(pendingAggregate);
            pendingAggregate = false;
          } else if (token.type === "punct" && token.value === ")" && parens.length > 0) {
            parens.pop();
          }
          result += expr.text.slice(cursor, token.start) + replacement;
          cursor = token.end;
        });
        return result + expr.text.slice(cursor);
      }

      sqlBracket(token, expr) {
        return expr.text[token.start] === "[";
      }

      /** Runs the GROUP BY … HAVING query that decides the members of one
       *  axis. KEEP is evaluated on every complete tuple of that axis with the
       *  whole other axis aggregated. */
      loadKeep(axis, name) {
        if (!axis.keep) {
          return null;
        }
        const dims = PivotEngine.dimensions(axis);
        if (dims.length === 0) {
          throw new SqlValidationError(I18n.t("pivot.validation.keepMeasures"), {});
        }
        const selects = dims.map((dim, index) => `${PivotEngine.renderExpression(dim.expr)} AS __pk${index}`);
        const groups = dims.map((dim) => PivotEngine.renderExpression(dim.expr)).join(", ");
        const criterion = this.renderCriterion(axis.keep, axis);
        const sql = `SELECT ${selects.join(", ")} FROM ${this.ast.source}${this.whereClause(this.baseWhere())} GROUP BY ${groups} HAVING ${criterion}`;
        const result = this.query(sql, "pivot.step.keep");
        return new Set(result.rows.map((row) => PivotEngine.keyOf(row.slice(0, dims.length))));
      }

      /** Rows of a prefix of one axis, indexed by level. */
      buildPrefixIndex(name) {
        const dims = name === "row" ? this.ast.row.dims : this.ast.col.dims;
        const index = [];
        for (let level = 0; level <= dims.length; level += 1) {
          index[level] = new Map();
        }
        this.detail.forEach((row) => {
          const values = name === "row" ? row.r : row.c;
          for (let level = 0; level <= dims.length; level += 1) {
            const key = PivotEngine.prefixKey(values, level);
            if (!index[level].has(key)) {
              index[level].set(key, []);
            }
            index[level].get(key).push(row);
          }
        });
        return index;
      }

      rowsForPrefix(index, values, level) {
        return index[level].get(PivotEngine.prefixKey(values, level)) || [];
      }

      /** Value of one aggregate or measure expression over a set of detail
       *  rows. */
      evalRoot(node, rows) {
        if (!node) {
          return null;
        }
        switch (node.kind) {
          case "number":
            return node.value;
          case "string":
            return node.value;
          case "concat": {
            const values = node.args.map((arg) => this.evalRoot(arg, rows));
            return values.some((value) => value === null || value === undefined)
              ? null
              : values.join("");
          }
          case "negative": {
            const value = this.evalRoot(node.operand, rows);
            return value === null ? null : -value;
          }
          case "binary": {
            const left = this.evalRoot(node.left, rows);
            const right = this.evalRoot(node.right, rows);
            if (left === null || right === null) {
              return null;
            }
            const a = SqlExecutor.coerceNumber(left, node.op);
            const b = SqlExecutor.coerceNumber(right, node.op);
            if (node.op === "+") {
              return a + b;
            }
            if (node.op === "-") {
              return a - b;
            }
            if (node.op === "*") {
              return a * b;
            }
            return b === 0 ? null : a / b;
          }
          case "aggregate":
            return this.evalAggregate(node, rows);
          default:
            return null;
        }
      }

      /** Evaluates a full SQL-expression criterion (for example a CASE) for
       *  one member or group: dimension references are the values of this
       *  axis and measure aliases and aggregates are computed from its rows. */
      evalCriterion(crit, values, rows) {
        const dimensions = {};
        values.forEach((value, index) => {
          dimensions[`__d${index}`] = value;
        });
        const measures = {};
        crit.measureRefs.forEach((ref) => {
          measures[ref.field] = this.evalRoot(ref.measure.root, rows);
        });
        const aggregates = new Map();
        crit.aggregateNodes.forEach((node) => {
          aggregates.set(node, this.evalAggregate(node, rows));
        });
        return SqlExecutor.evalExpr(crit.expr, {
          sources: { __pivot_dims: dimensions, __pivot_measures: measures },
          aggregates: aggregates,
          outer: null,
        });
      }

      evalAggregate(node, rows) {
        let selected = rows;
        if (node.filterSlot !== null) {
          selected = rows.filter((row) => row.a[node.filterSlot] === true);
        }
        if (node.star) {
          return selected.length;
        }
        let values = selected
          .map((row) => (node.argSlot === null ? null : row.a[node.argSlot]))
          .filter((value) => value !== null && value !== undefined);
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
        if (node.fn === "COUNT") {
          return values.length;
        }
        if (values.length === 0) {
          return null;
        }
        if (node.fn === "MIN" || node.fn === "MAX") {
          return values.reduce((best, value) => {
            const comparison = SqlExecutor.compareValues(value, best);
            if (node.fn === "MIN") {
              return comparison < 0 ? value : best;
            }
            return comparison > 0 ? value : best;
          });
        }
        const numbers = values.map((value) => SqlExecutor.coerceNumber(value, node.fn));
        if (node.fn === "MEDIAN") {
          const sorted = numbers.slice().sort((a, b) => a - b);
          const middle = Math.floor(sorted.length / 2);
          return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
        }
        if (node.fn === "STDDEV") {
          const mean = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
          const variance = numbers.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / numbers.length;
          return Math.sqrt(variance);
        }
        const total = numbers.reduce((sum, value) => sum + value, 0);
        return node.fn === "AVG" ? total / numbers.length : total;
      }

      /* --- Members of one axis ------------------------------------------- */

      compareOrder(left, right, direction, nulls) {
        const leftNull = left === null || left === undefined;
        const rightNull = right === null || right === undefined;
        if (leftNull && rightNull) {
          return 0;
        }
        if (leftNull) {
          return nulls === "first" ? -1 : 1;
        }
        if (rightNull) {
          return nulls === "first" ? 1 : -1;
        }
        const comparison = SqlExecutor.compareValues(left, right);
        return direction === "desc" ? -comparison : comparison;
      }

      compareScalar(left, right) {
        const leftNull = left === null || left === undefined;
        const rightNull = right === null || right === undefined;
        if (leftNull && rightNull) {
          return 0;
        }
        if (leftNull) {
          return 1;
        }
        if (rightNull) {
          return -1;
        }
        return SqlExecutor.compareValues(left, right);
      }

      compareDims(dims, left, right, level) {
        for (let index = 0; index < (level === undefined ? dims.length : level); index += 1) {
          const a = left[index];
          const b = right[index];
          const aNull = a === null || a === undefined;
          const bNull = b === null || b === undefined;
          if (aNull && bNull) {
            continue;
          }
          if (aNull) {
            return 1;
          }
          if (bNull) {
            return -1;
          }
          const comparison = SqlExecutor.compareValues(a, b);
          if (comparison !== 0) {
            return comparison;
          }
        }
        return 0;
      }

      /** Compares two leaves (or groups) by the ORDER BY / RANKED BY items. */
      compareByCriteria(criteria, leftValues, rightValues, level, leftRows, rightRows) {
        const dims = this.ast.row.dims.concat(this.ast.col.dims);
        for (let index = 0; index < criteria.length; index += 1) {
          const item = criteria[index];
          const crit = item.crit;
          if (!crit) {
            continue;
          }
          let left;
          let right;
          if (crit.kind === "dimension") {
            if (crit.index !== level) {
              continue;
            }
            left = leftValues[crit.index];
            right = rightValues[crit.index];
          } else if (crit.kind === "expression") {
            left = this.evalCriterion(crit, leftValues, leftRows);
            right = this.evalCriterion(crit, rightValues, rightRows);
          } else {
            left = this.evalRoot(crit.root, leftRows);
            right = this.evalRoot(crit.root, rightRows);
          }
          const comparison = this.compareOrder(left, right, item.direction, item.nulls || "last");
          if (comparison !== 0) {
            return comparison;
          }
        }
        return 0;
      }

      leafRows(prefixIndex, leaf) {
        return this.rowsForPrefix(prefixIndex, leaf.values, leaf.values.length);
      }

      sortLeaves(leaves, criteria, prefixIndex) {
        const value = (leaf) => this.ast.row.dims.length
          ? leaf.values
          : leaf.values;
        return leaves.slice().sort((left, right) => {
          if (left.isOthers !== right.isOthers) {
            return left.isOthers ? 1 : -1;
          }
          const comparison = this.compareByCriteria(
            criteria,
            left.values,
            right.values,
            left.values.length - 1,
            this.leafRows(prefixIndex, left),
            this.leafRows(prefixIndex, right),
          );
          if (comparison !== 0) {
            return comparison;
          }
          return this.compareDims(left.values, right.values, left.values.length);
        });
      }

      /** Group ordering at one level of the axis hierarchy. */
      compareGroups(left, right, level, criteria, prefixIndex) {
        if (left.isOthers !== right.isOthers) {
          return left.isOthers ? 1 : -1;
        }
        const comparison = this.compareByCriteria(
          criteria,
          left.values,
          right.values,
          level,
          this.rowsForPrefix(prefixIndex, left.values, level + 1),
          this.rowsForPrefix(prefixIndex, right.values, level + 1),
        );
        if (comparison !== 0) {
          return comparison;
        }
        return this.compareScalar(left.values[level], right.values[level]);
      }

      /** Decides which leaves are visible, which go to OTHERS and which
       *  disappear. */
      selectLeaves(axis, leaves, prefixIndex) {
        const dims = PivotEngine.dimensions(axis);
        const D = dims.length;
        const displayMap = new Map();
        leaves.forEach((leaf) => displayMap.set(leaf.key, leaf.hidden ? null : leaf.key));
        if (D === 0) {
          return { selected: leaves.filter((leaf) => !leaf.hidden), displayMap: displayMap, others: [] };
        }
        const kept = leaves.filter((leaf) => !leaf.hidden);
        const limit = axis.limit;
        if (!limit) {
          return { selected: kept, displayMap: displayMap, others: [] };
        }
        const criteria = limit.ranked.length ? limit.ranked : axis.orderBy;
        const groups = new Map();
        kept.forEach((leaf) => {
          const key = limit.withinParent ? PivotEngine.prefixKey(leaf.values, D - 1) : "__all";
          if (!groups.has(key)) {
            groups.set(key, []);
          }
          groups.get(key).push(leaf);
        });
        const selected = [];
        const excludedByParent = new Map();
        groups.forEach((group, key) => {
          const sorted = this.sortLeaves(group, criteria, prefixIndex);
          const chosen = sorted.slice(0, limit.value);
          chosen.forEach((leaf) => selected.push(leaf));
          const rest = sorted.slice(limit.value);
          if (rest.length > 0) {
            excludedByParent.set(key, rest);
          }
        });
        const others = [];
        if (limit.others) {
          excludedByParent.forEach((rest) => {
            const parentValues = rest[0].values.slice(0, D - 1);
            const values = parentValues.concat([PivotEngine.OTHERS]);
            const key = `__others__${PivotEngine.keyOf(values)}`;
            const entry = {
              values: values,
              key: key,
              isOthers: true,
              label: limit.others.label,
              hidden: false,
            };
            rest.forEach((leaf) => displayMap.set(leaf.key, key));
            selected.push(entry);
            others.push(entry);
          });
        } else {
          excludedByParent.forEach((rest) => {
            rest.forEach((leaf) => displayMap.set(leaf.key, null));
          });
        }
        return { selected: selected, displayMap: displayMap, others: others };
      }

      /** Total items of one axis: the grand total and the subtotals. */
      compileTotals(axis, name) {
        const dims = PivotEngine.dimensions(axis);
        const grand = { kind: "grand", position: "after", label: null, only: null };
        const subtotals = new Map();
        if (this.ast.totals.mode === "none") {
          return { grand: null, subtotals: subtotals };
        }
        if (this.ast.totals.mode === "all") {
          const opts = this.ast.totals.allOpts || {};
          grand.position = opts.position || "after";
          grand.label = opts.label || null;
          grand.only = opts.only || null;
          for (let index = 0; index < dims.length - 1; index += 1) {
            subtotals.set(index + 1, {
              kind: "subtotal",
              index: index,
              position: opts.position || "after",
              label: opts.label || null,
              only: opts.only || null,
            });
          }
          return { grand: grand, subtotals: subtotals };
        }
        const items = name === "row" ? this.ast.totals.rows : this.ast.totals.columns;
        items.forEach((item) => {
          if (item.kind === "grand") {
            grand.position = item.position;
            grand.label = item.label;
            grand.only = item.only;
          } else {
            const index = PivotEngine.dimensionIndex(axis, item.by);
            if (index >= 0) {
              subtotals.set(index + 1, Object.assign({ index: index }, item));
            }
          }
        });
        return { grand: grand, subtotals: subtotals };
      }

      totalLabel(entry, axis) {
        const dims = PivotEngine.dimensions(axis);
        const item = entry.item;
        if (item && item.label) {
          const level = entry.kind === "grand" ? 0 : entry.level;
          const dim = level > 0 ? dims[level - 1] : null;
          const value = level > 0 ? PivotEngine.formatDim(dim, entry.values[level - 1]) : "";
          const dimName = dim ? (dim.alias || dim.expr.text.trim()) : "";
          return String(item.label).replace(/\{value\}/g, value).replace(/\{dim\}/g, dimName);
        }
        if (entry.kind === "grand") {
          return I18n.t("pivot.total.grand");
        }
        const dim = dims[entry.level - 1];
        const value = PivotEngine.formatDim(dim, entry.values[entry.level - 1]);
        return value ? `${value} ${I18n.t("pivot.total.subtotal")}` : I18n.t("pivot.total.subtotal");
      }

      /** Ordered entries of one axis: leaves, OTHERS and totals. */
      buildEntries(name, axis, selected, prefixIndex) {
        const dims = PivotEngine.dimensions(axis);
        const D = dims.length;
        const totals = this.compileTotals(axis, name);
        const criteria = axis.orderBy;
        const entries = [];
        const totalEntry = (level, values) => {
          const item = level === 0 ? totals.grand : totals.subtotals.get(level);
          if (!item) {
            return;
          }
          entries.push({
            kind: level === 0 ? "grand" : "subtotal",
            level: level,
            values: values.slice(0, level),
            key: `__total__${level}__${PivotEngine.prefixKey(values, level)}`,
            item: item,
          });
        };
        const emit = (level, leaves, prefixValues) => {
          if (level === D) {
            leaves.forEach((leaf) => entries.push({
              kind: leaf.isOthers ? "others" : "leaf",
              level: D,
              values: leaf.values.slice(),
              key: leaf.key,
              label: leaf.label || null,
              item: null,
            }));
            return;
          }
          const groups = new Map();
          leaves.forEach((leaf) => {
            const value = leaf.values[level];
            const key = PivotEngine.keyOf([value]);
            if (!groups.has(key)) {
              groups.set(key, { value: value, leaves: [] });
            }
            groups.get(key).leaves.push(leaf);
          });
          const ordered = Array.from(groups.values()).sort((left, right) => {
            const leftValues = left.leaves[0].values;
            const rightValues = right.leaves[0].values;
            const comparison = this.compareByCriteria(
              criteria,
              leftValues,
              rightValues,
              level,
              this.rowsForPrefix(prefixIndex, leftValues, level + 1),
              this.rowsForPrefix(prefixIndex, rightValues, level + 1),
            );
            if (comparison !== 0) {
              return comparison;
            }
            const leftIsOthers = PivotEngine.isOthersValue(left.value);
            const rightIsOthers = PivotEngine.isOthersValue(right.value);
            if (leftIsOthers !== rightIsOthers) {
              return leftIsOthers ? 1 : -1;
            }
            return this.compareScalar(left.value, right.value);
          });
          ordered.forEach((group) => {
            const childPrefix = prefixValues.concat([group.value]);
            const subtotal = totals.subtotals.get(level + 1);
            if (subtotal && subtotal.position === "before") {
              totalEntry(level + 1, childPrefix);
            }
            emit(level + 1, group.leaves, childPrefix);
            if (subtotal && subtotal.position !== "before") {
              totalEntry(level + 1, childPrefix);
            }
          });
        };
        if (totals.grand && totals.grand.position === "before") {
          totalEntry(0, []);
        }
        if (D === 0) {
          selected.forEach((leaf) => entries.push({
            kind: leaf.isOthers ? "others" : "leaf",
            level: 0,
            values: [],
            key: leaf.key,
            label: leaf.label || null,
            item: null,
          }));
        } else {
          emit(0, selected, []);
        }
        if (totals.grand && totals.grand.position !== "before") {
          totalEntry(0, []);
        }
        return entries;
      }

      buildAxis(name) {
        const axis = name === "row" ? this.ast.row : this.ast.col;
        const dims = PivotEngine.dimensions(axis);
        const D = dims.length;
        const measuresOnAxis = this.ast.measuresOn === (name === "row" ? "row" : "col");
        const measureLevel = measuresOnAxis ? axis.measureLevel : null;
        const prefixIndex = this.buildPrefixIndex(name);
        const rawMap = new Map();
        this.detail.forEach((row) => {
          const values = name === "row" ? row.r : row.c;
          const key = PivotEngine.keyOf(values);
          if (!rawMap.has(key)) {
            rawMap.set(key, values.slice());
          }
        });
        const keep = name === "row" ? this.rowKeep : this.colKeep;
        const leaves = [];
        rawMap.forEach((values, key) => {
          const hiddenByNull = dims.some((dim, index) => dim.nulls
            && dim.nulls.mode === "hide"
            && (values[index] === null || values[index] === undefined));
          leaves.push({
            values: values,
            key: key,
            hidden: hiddenByNull || Boolean(keep && !keep.has(key)),
            isOthers: false,
          });
        });
        const selection = this.selectLeaves(axis, leaves, prefixIndex);
        const max = PivotEngine.maxMembers(this.project);
        if (selection.selected.length > max) {
          throw new SqlValidationError(
            I18n.t("pivot.validation.maxMembers", { axis: name, count: selection.selected.length, max: max }),
            { hint: I18n.t("pivot.validation.maxMembersHint") },
          );
        }
        const entries = this.buildEntries(name, axis, selection.selected, prefixIndex);
        return {
          name: name,
          axis: axis,
          dims: dims,
          measuresOnAxis: measuresOnAxis,
          measureLevel: measureLevel,
          entries: entries,
          displayMap: selection.displayMap,
          prefixIndex: prefixIndex,
          totals: this.compileTotals(axis, name),
        };
      }

      /** Labels of one entry for one measure. */
      labelsOf(axisObject, entry, measure) {
        const dims = axisObject.dims;
        const labels = new Array(dims.length).fill("");
        dims.forEach((dim, index) => {
          if (entry.kind === "leaf" || entry.kind === "others") {
            if (entry.kind === "others" && PivotEngine.isOthersValue(entry.values[index])) {
              labels[index] = entry.label || I18n.t("pivot.others");
            } else {
              labels[index] = PivotEngine.formatDim(dim, entry.values[index]);
            }
          } else if (entry.kind === "grand") {
            labels[index] = index === 0 ? this.totalLabel(entry, axisObject.axis) : "";
          } else if (index < entry.level - 1) {
            labels[index] = PivotEngine.formatDim(dim, entry.values[index]);
          } else if (index === entry.level - 1) {
            labels[index] = this.totalLabel(entry, axisObject.axis);
          }
        });
        if (axisObject.measuresOnAxis) {
          labels.splice(axisObject.measureLevel, 0, PivotEngine.measureName(measure));
        }
        return labels;
      }

      expandAxis(axisObject) {
        const measures = this.ast.values;
        const specs = [];
        axisObject.entries.forEach((entry) => {
          const list = axisObject.measuresOnAxis
            ? measures.map((measure, index) => ({ measure: measure, measureIndex: index }))
            : [{ measure: measures[0], measureIndex: 0 }];
          list.forEach((item) => {
            const labels = this.labelsOf(axisObject, entry, item.measure);
            specs.push({
              entry: entry,
              measure: item.measure,
              measureIndex: item.measureIndex,
              labels: labels,
              key: `${entry.key}\u0000${item.measureIndex}`,
            });
          });
        });
        return specs;
      }

      enrich() {
        this.enriched = this.detail.map((row) => {
          const rowKey = PivotEngine.keyOf(row.r);
          const colKey = PivotEngine.keyOf(row.c);
          const rowEntry = this.rowAxis.displayMap.get(rowKey);
          const colEntry = this.colAxis.displayMap.get(colKey);
          return Object.assign({}, row, {
            rowKey: rowKey,
            colKey: colKey,
            rowEntry: rowEntry === undefined ? null : rowEntry,
            colEntry: colEntry === undefined ? null : colEntry,
          });
        });
      }

      buildCellMap() {
        const map = new Map();
        this.enriched.forEach((row) => {
          if (row.rowEntry === null || row.colEntry === null) {
            return;
          }
          const key = `${row.rowEntry}\u0000${row.colEntry}`;
          if (!map.has(key)) {
            map.set(key, []);
          }
          map.get(key).push(row);
        });
        this.cellMap = map;
      }

      cellBucket(rowKey, colKey) {
        return this.cellMap.get(`${rowKey}\u0000${colKey}`) || [];
      }

      scopeOf(entry) {
        if (entry.kind === "leaf" || entry.kind === "others") {
          return { kind: "leaf", key: entry.key };
        }
        return { kind: "total", level: entry.level, prefix: PivotEngine.prefixKey(entry.values, entry.level) };
      }

      /** Rows that belong to a row/column scope. COMPUTE FROM VISIBLE leaves
       *  out the members hidden by NULLS HIDE, KEEP or LIMIT. */
      scopeRows(rowEntry, colEntry) {
        const visibleOnly = this.ast.totals.compute !== "source";
        const rowScope = this.scopeOf(rowEntry);
        const colScope = this.scopeOf(colEntry);
        return this.enriched.filter((row) => {
          if (rowScope.kind === "leaf") {
            if (row.rowEntry !== rowScope.key) {
              return false;
            }
          } else {
            if (visibleOnly && row.rowEntry === null) {
              return false;
            }
            if (PivotEngine.prefixKey(row.r, rowScope.level) !== rowScope.prefix) {
              return false;
            }
          }
          if (colScope.kind === "leaf") {
            if (row.colEntry !== colScope.key) {
              return false;
            }
          } else {
            if (visibleOnly && row.colEntry === null) {
              return false;
            }
            if (PivotEngine.prefixKey(row.c, colScope.level) !== colScope.prefix) {
              return false;
            }
          }
          return true;
        });
      }

      onlyAllows(item, measure) {
        if (!item || !item.only) {
          return true;
        }
        const name = PivotEngine.measureName(measure).toLowerCase();
        return item.only.some((candidate) => String(candidate).toLowerCase() === name);
      }

      /** Value and emptiness of a cell or a total before SHOW and FILL. */
      rawCell(rowEntry, colEntry, measure) {
        if (!this.onlyAllows(rowEntry.item, measure) || !this.onlyAllows(colEntry.item, measure)) {
          return { value: null, empty: false, allowed: false };
        }
        let rows;
        if ((rowEntry.kind === "leaf" || rowEntry.kind === "others")
          && (colEntry.kind === "leaf" || colEntry.kind === "others")) {
          rows = this.cellBucket(rowEntry.key, colEntry.key);
        } else {
          rows = this.scopeRows(rowEntry, colEntry);
        }
        return {
          value: this.evalRoot(measure.root, rows),
          empty: rows.length === 0,
          allowed: true,
        };
      }

      /** Closest subtotal level strictly below `level`; 0 means the grand
       *  total. Null when there is none. */
      parentLevel(axisObject, level) {
        let found = null;
        axisObject.totals.subtotals.forEach((item, subtotalLevel) => {
          if (subtotalLevel < level && (found === null || subtotalLevel > found)) {
            found = subtotalLevel;
          }
        });
        if (found === null) {
          return level === 0 ? null : 0;
        }
        return found;
      }

      /** Denominator of a percentage measure, with the same COMPUTE FROM
       *  criterion as the totals. */
      showDenominator(rowEntry, colEntry, measure) {
        const mode = measure.show;
        const scope = (entry, level) => {
          if (level === 0) {
            return { kind: "grand", level: 0, values: [], item: null };
          }
          return { kind: "subtotal", level: level, values: entry.values.slice(0, level), item: null };
        };
        const rowScopeFor = (level) => scope(rowEntry, level);
        const colScopeFor = (level) => scope(colEntry, level);
        if (mode === "PCT_OF_ROW_TOTAL") {
          return this.valueForScopes(rowEntry, { kind: "grand", level: 0, values: [], item: null }, measure);
        }
        if (mode === "PCT_OF_COLUMN_TOTAL") {
          return this.valueForScopes({ kind: "grand", level: 0, values: [], item: null }, colEntry, measure);
        }
        if (mode === "PCT_OF_GRAND_TOTAL") {
          return this.valueForScopes(
            { kind: "grand", level: 0, values: [], item: null },
            { kind: "grand", level: 0, values: [], item: null },
            measure,
          );
        }
        if (mode === "PCT_OF_ROW_PARENT") {
          const level = this.parentLevel(this.rowAxis, rowEntry.level);
          if (level === null) {
            return null;
          }
          return this.valueForScopes(rowScopeFor(level), { kind: "grand", level: 0, values: [], item: null }, measure);
        }
        if (mode === "PCT_OF_COLUMN_PARENT") {
          const level = this.parentLevel(this.colAxis, colEntry.level);
          if (level === null) {
            return null;
          }
          return this.valueForScopes({ kind: "grand", level: 0, values: [], item: null }, colScopeFor(level), measure);
        }
        return null;
      }

      valueForScopes(rowEntry, colEntry, measure) {
        const rows = this.scopeRows(rowEntry, colEntry);
        return this.evalRoot(measure.root, rows);
      }

      fillSpec(measure) {
        return measure.fill || this.ast.defaultFill;
      }

      filled(value, empty, measure) {
        const spec = this.fillSpec(measure);
        const choose = (candidate) => (candidate && candidate.defined
          ? (candidate.param && Object.hasOwn(candidate.param, "value") ? candidate.param.value : candidate.value)
          : undefined);
        if (empty) {
          if (spec) {
            const specific = choose(spec.noData);
            if (specific !== undefined) {
              return specific;
            }
            const bare = choose(spec.bare);
            if (bare !== undefined) {
              return bare;
            }
          }
          // The default fill is NULL: no source rows is NO_DATA, not a zero.
          return null;
        }
        if (value === null || value === undefined) {
          if (spec) {
            const specific = choose(spec.nullResult);
            if (specific !== undefined) {
              return specific;
            }
          }
          if (spec) {
            const bare = choose(spec.bare);
            if (bare !== undefined) {
              return bare;
            }
          }
          return null;
        }
        return value;
      }

      renderCell(rowEntry, colEntry, measure) {
        const computed = this.rawCell(rowEntry, colEntry, measure);
        if (!computed.allowed) {
          return null;
        }
        let value = computed.value;
        if (measure.show) {
          if (value === null || value === undefined) {
            return this.filled(null, computed.empty, measure);
          }
          const denominator = this.showDenominator(rowEntry, colEntry, measure);
          if (denominator === null || denominator === undefined || denominator === 0) {
            return this.filled(null, computed.empty, measure);
          }
          value = Math.round((value / denominator) * 10000) / 10000;
          return this.filled(value, computed.empty, measure);
        }
        return this.filled(value, computed.empty, measure);
      }

      uniqueHeaders(headers) {
        const seen = new Map();
        return headers.map((header) => {
          const text = String(header);
          const count = seen.get(text) || 0;
          seen.set(text, count + 1);
          return count === 0 ? text : `${text} (${count + 1})`;
        });
      }

      /** Runs the whole pipeline and returns the standard result object. */
      build() {
        const startedAt = performance.now();
        this.loadDetail();
        this.rowKeep = this.loadKeep(this.ast.row, "row");
        this.colKeep = this.loadKeep(this.ast.col, "col");
        this.rowAxis = this.buildAxis("row");
        this.colAxis = this.buildAxis("col");
        this.enrich();
        this.buildCellMap();

        const rowSpecs = this.expandAxis(this.rowAxis);
        const colSpecs = this.expandAxis(this.colAxis);
        const rowHeaders = this.rowAxis.dims.map((dim) => dim.alias || PivotEngine.renderExpression(dim.expr).trim());
        if (this.rowAxis.measuresOnAxis) {
          rowHeaders.splice(this.rowAxis.measureLevel, 0, I18n.t("pivot.measureColumn"));
        }
        const columns = [];
        const columnSpecs = [];
        colSpecs.forEach((spec) => {
          const label = spec.labels.filter((part) => part !== "").join(" · ");
          columnSpecs.push(spec);
          columns.push(label);
        });
        const rows = [];
        rowSpecs.forEach((rowSpec) => {
          const values = rowSpec.labels.slice();
          columnSpecs.forEach((colSpec) => {
            let measure = rowSpec.measure;
            if (this.rowAxis.measuresOnAxis) {
              measure = rowSpec.measure;
            } else if (this.colAxis.measuresOnAxis) {
              measure = colSpec.measure;
            }
            values.push(this.renderCell(rowSpec.entry, colSpec.entry, measure));
          });
          rows.push(values);
        });
        const layout = { columns: this.uniqueHeaders(rowHeaders.concat(columns)), rows: rows };
        const buildMs = performance.now() - startedAt;
        this.steps.push({
          label: I18n.t("pivot.step.build"),
          rows: layout.rows.length,
          ms: Math.round(buildMs * 1000) / 1000,
        });
        return {
          columns: layout.columns,
          rows: layout.rows,
          steps: this.steps,
          ms: Math.round((this.ejecucion.ms + buildMs) * 1000) / 1000,
        };
      }
    }

    /* --- 5.6b Parameters ({{ … }}) --------------------------------------- */

    /** Parameters of the queries and of the scripts. A placeholder written
     *  «{{ … }}» inside the SQL of a query or the JavaScript of a script is
     *  one parameter; its content says where the values offered by the
     *  drop-down come from:
     *    · a range of whole numbers:      {{ 1..100 }}
     *    · a SELECT over the project:     {{ SELECT id, descripcion FROM … }}
     *    · an existing table, query or script: {{ consulta_de_referencia }}
     *  The chosen value is what the parameter is worth when the query or the
     *  script runs. With no choice (tests, views, scripts that read it) the
     *  first option is used, so a parameterised query keeps working on its
     *  own. The selections belong to the interface: they are not written in
     *  the project. */
    const SqlParams = {
      /** Whole numbers an integer range may offer: the drop-down would choke
       *  with thousands of options. */
      MAX_RANGE_VALUES: 1000,

      /** Rows a parameter source may return before the drop-down is refused. */
      MAX_SOURCE_VALUES: 2000,

      /** Longest label of an option. */
      MAX_LABEL_LENGTH: 120,

      /** Content of a placeholder that is a range of whole numbers. */
      RANGE: /^\s*(-?\d+)\s*\.\.\s*(-?\d+)\s*$/,

      /** Reads the content of a placeholder: which kind it is, its source and
       *  its optional label. The label is written after a single bar:
       *  «1..10 | distancia». */
      describe(raw) {
        const content = String(raw === undefined || raw === null ? "" : raw).trim();
        const parts = SqlParams.splitLabel(content);
        const text = parts.source;
        const label = parts.label;
        if (text === "") {
          return { kind: "invalid", raw: content, source: text, label: label };
        }
        const range = SqlParams.RANGE.exec(text);
        if (range) {
          return {
            kind: "range",
            raw: content,
            source: text,
            label: label,
            from: Number(range[1]),
            to: Number(range[2]),
          };
        }
        if (/^select\b/i.test(text)) {
          return { kind: "subquery", raw: content, source: text, label: label, sql: text };
        }
        let name = text;
        const bracket = /^\[(.*)\]$/.exec(text);
        if (bracket) {
          name = bracket[1].trim();
        }
        return name === ""
          ? { kind: "invalid", raw: content, source: text, label: label }
          : { kind: "reference", raw: content, source: text, label: label, name: name };
      },

      /** Splits the content of a parameter into its source and its label.
       *  The separator is the first single «|» outside strings, bracketed
       *  names and comments; the «||» of the SQL is concatenation and never
       *  separates. A parameter without a bar has no label. */
      splitLabel(content) {
        const text = String(content);
        let quote = null;
        let bracket = false;
        let lineComment = false;
        let blockComment = false;
        for (let index = 0; index < text.length; index += 1) {
          const char = text[index];
          if (lineComment) {
            if (char === "\n") {
              lineComment = false;
            }
            continue;
          }
          if (blockComment) {
            if (char === "*" && text[index + 1] === "/") {
              blockComment = false;
              index += 1;
            }
            continue;
          }
          if (quote) {
            if (char === quote) {
              if (text[index + 1] === quote) {
                index += 1;
              } else {
                quote = null;
              }
            }
            continue;
          }
          if (bracket) {
            if (char === "]") {
              bracket = false;
            }
            continue;
          }
          if (char === "'" || char === "\"") {
            quote = char;
            continue;
          }
          if (char === "[") {
            bracket = true;
            continue;
          }
          if (char === "-" && text[index + 1] === "-") {
            lineComment = true;
            index += 1;
            continue;
          }
          if (char === "/" && text[index + 1] === "*") {
            blockComment = true;
            index += 1;
            continue;
          }
          if (char === "|") {
            if (text[index + 1] === "|") {
              index += 1;
              continue;
            }
            return {
              source: text.slice(0, index).trim(),
              label: text.slice(index + 1).trim(),
            };
          }
        }
        return { source: text.trim(), label: "" };
      },

      /** AST node of a parameter token, ready to be bound. */
      node(token) {
        return {
          type: "param",
          raw: token.value,
          start: token.start,
          end: token.end,
          line: token.line,
          col: token.col,
        };
      },

      /** Run state of the engine with the data of the parameters. */
      stateOf(state) {
        const ejecucion = state || SqlViews.newState();
        if (!Array.isArray(ejecucion.paramStack)) {
          ejecucion.paramStack = [];
        }
        return ejecucion;
      },

      /** Validation error of a parameter: message and hint from the language
       *  dictionary. */
      error(key, params) {
        return new SqlValidationError(
          I18n.t(key, params),
          { hint: I18n.t(`${key}Hint`, params) },
        );
      },

      /** Puts the position of the placeholder in an error that has none, so
       *  the panel can underline it in the original SQL. */
      position(error, node, sql) {
        if (!error || typeof error !== "object" || !node) {
          return error;
        }
        if (error.line === undefined && node.line !== undefined) {
          error.line = node.line;
          error.col = node.col;
          if (sql) {
            error.snippet = sqlSnippet(sql, node.line, node.col);
          }
        }
        return error;
      },

      /** Signature of a value: two options with the same value are one. */
      valueKey(value) {
        return `${typeof value}\u0000${JSON.stringify(value)}`;
      },

      /** Label of an option built from the columns of a row of the source:
       *  the value comes from the first column and the rest explains it. */
      rowLabel(row) {
        return (row || []).map((value) => Utils.formatValue(value)).join(" · ");
      },

      /** Label shortened to what the drop-down can show. */
      shortLabel(label) {
        const text = String(label === undefined || label === null ? "" : label);
        return text.length > SqlParams.MAX_LABEL_LENGTH
          ? `${text.slice(0, SqlParams.MAX_LABEL_LENGTH - 1)}…`
          : text;
      },

      /** Name looked up in the project, in the order the SQL uses: table
       *  first, then query, then script. */
      findSource(project, name, raw) {
        const resolved = ProjectGraph.resolveSqlSource(project, name);
        if (!resolved) {
          throw SqlParams.error("params.unknownSource", { raw: raw, name: name });
        }
        return resolved;
      },

      /** A table read as a parameter source: the values of its columns, with
       *  the type of each field already applied. */
      tableResult(project, name) {
        const table = (project.tables || []).find((candidate) => candidate.name === name);
        const columns = table.fields.map((field) => field.name);
        const rows = table.rows.map((row) => table.fields.map((field) => {
          const value = row[field.name];
          return field.type ? Model.convertValue(value, field.type) : (value === undefined ? null : value);
        }));
        return { columns: columns, rows: rows };
      },

      /** Result of the source of a parameter: a table, a query, a script or
       *  the SELECT written in the placeholder. Errors name the parameter. */
      sourceResult(info, project, state) {
        const ejecucion = SqlParams.stateOf(state);
        if (info.kind === "subquery") {
          const outcome = SqlEngine.runSafe(info.sql, project, ejecucion);
          if (!outcome.ok) {
            throw new SqlValidationError(
              I18n.t("params.sourceError", { raw: info.raw, message: outcome.error.message }),
              { hint: outcome.error.hint || I18n.t("params.sourceErrorHint") },
            );
          }
          return outcome.result;
        }
        const resolved = SqlParams.findSource(project, info.name, info.raw);
        const key = `${resolved.kind}\u0000${resolved.name.toLowerCase()}`;
        if (ejecucion.paramStack.includes(key)) {
          throw SqlParams.error("params.circular", { raw: info.raw, name: resolved.name });
        }
        ejecucion.paramStack.push(key);
        try {
          if (resolved.kind === "table") {
            return SqlParams.tableResult(project, resolved.name);
          }
          if (resolved.kind === "query") {
            const query = (project.queries || []).find((candidate) => candidate.name === resolved.name);
            const outcome = SqlEngine.runSafe(query.sql, project, ejecucion);
            if (!outcome.ok) {
              throw new SqlValidationError(
                I18n.t("params.sourceError", { raw: info.raw, message: outcome.error.message }),
                { hint: outcome.error.hint || I18n.t("params.sourceErrorHint") },
              );
            }
            return outcome.result;
          }
          const script = Model.findScript(project, resolved.name);
          const outcome = ScriptRunner.executeSync(script, project, ejecucion);
          if (!outcome.ok) {
            throw new SqlValidationError(
              I18n.t("params.sourceError", { raw: info.raw, message: outcome.error.message }),
              { hint: outcome.error.hint || I18n.t("params.sourceErrorHint") },
            );
          }
          return outcome.result;
        } finally {
          ejecucion.paramStack.pop();
        }
      },

      /** Options of a parameter and the default one. `listContext` is true
       *  when the parameter stands for the list of an IN / NOT IN: it then
       *  offers, whole, every value of the source. */
      optionsOf(raw, project, state, listContext) {
        const info = SqlParams.describe(raw);
        if (info.kind === "invalid") {
          throw SqlParams.error("params.invalid", { raw: info.raw });
        }
        if (info.kind === "range") {
          const count = Math.abs(info.to - info.from) + 1;
          if (count > SqlParams.MAX_RANGE_VALUES) {
            throw SqlParams.error("params.rangeTooBig", {
              raw: info.raw, count: count, max: SqlParams.MAX_RANGE_VALUES,
            });
          }
          const options = [];
          const step = info.to >= info.from ? 1 : -1;
          for (let value = info.from; step > 0 ? value <= info.to : value >= info.to; value += step) {
            options.push({ label: String(value), values: [value] });
          }
          return { info: info, options: options, defaultIndex: 0 };
        }
        const result = SqlParams.sourceResult(info, project, state);
        const rows = result.rows || [];
        if (rows.length > SqlParams.MAX_SOURCE_VALUES) {
          throw SqlParams.error("params.tooManyValues", {
            raw: info.raw, count: rows.length, max: SqlParams.MAX_SOURCE_VALUES,
          });
        }
        const values = [];
        const labels = [];
        const seen = new Set();
        rows.forEach((row) => {
          const value = row.length > 0 ? row[0] : null;
          // A null never matches and is no use in a filter.
          if (value === null) {
            return;
          }
          const key = SqlParams.valueKey(value);
          if (seen.has(key)) {
            return;
          }
          seen.add(key);
          values.push(value);
          labels.push(SqlParams.shortLabel(SqlParams.rowLabel(row)));
        });
        const options = values.map((value, index) => ({
          label: labels[index],
          values: [value],
        }));
        if (listContext && options.length > 1) {
          options.unshift({
            label: I18n.t("params.allOption", { count: options.length }),
            values: values.slice(),
          });
          return { info: info, options: options, defaultIndex: 0 };
        }
        if (options.length === 0) {
          if (listContext) {
            // An empty list matches nothing (and NOT IN matches every row).
            return {
              info: info,
              options: [{ label: I18n.t("params.emptyOption"), values: [] }],
              defaultIndex: 0,
            };
          }
          throw SqlParams.error("params.noValues", { raw: info.raw });
        }
        return { info: info, options: options, defaultIndex: 0 };
      },

      /** Parameters of an AST, in the order they are written, with the mark
       *  of those that stand for the list of an IN. */
      collect(ast) {
        const found = [];
        const visit = (value, parent) => {
          if (value === null || typeof value !== "object") {
            return;
          }
          if (Array.isArray(value)) {
            value.forEach((item) => visit(item, parent));
            return;
          }
          if (value.type === "param") {
            found.push({
              node: value,
              parent: parent || null,
              listContext: Boolean(parent && parent.type === "in" && parent.param === value),
            });
            return;
          }
          Object.keys(value).forEach((key) => {
            if (value[key] !== null && typeof value[key] === "object") {
              visit(value[key], value);
            }
          });
        };
        visit(ast, null);
        found.sort((left, right) => (left.node.start || 0) - (right.node.start || 0));
        return found;
      },

      /** Readable name of the field a parameter filters, taken from the
       *  expression around it: `edad >= {{ … }}` gives «edad», `IN {{ … }}`
       *  the column of the IN, `HAVING COUNT(*) >= {{ … }}` the aggregate.
       *  Empty when the parameter is not tied to a field. */
      headerOf(entry) {
        const node = entry.node;
        const parent = entry.parent;
        const nameOf = (expr) => {
          if (!expr || typeof expr !== "object") {
            return "";
          }
          if (expr.type === "column") {
            return expr.name ? String(expr.name) : "";
          }
          if (expr.type === "call") {
            return SqlPlanner.expressionLabel(expr);
          }
          return "";
        };
        if (!parent) {
          return "";
        }
        if (parent.type === "in") {
          return nameOf(parent.expr);
        }
        if (parent.type === "binary") {
          if (parent.op === "and" || parent.op === "or") {
            return "";
          }
          return nameOf(parent.left === node ? parent.right : parent.left);
        }
        if (parent.type === "between" && (parent.low === node || parent.high === node)) {
          return nameOf(parent.expr);
        }
        if (parent.type === "like" && parent.pattern === node) {
          return nameOf(parent.expr);
        }
        if (parent.type === "isnull") {
          return nameOf(parent.expr);
        }
        return "";
      },

      /** Binds the parameters of an AST: the chosen option (or the default)
       *  is written in the node, ready for the executor. `selections` is the
       *  list of chosen option indexes, in the order of the parameters. */
      bind(ast, project, state, selections, sql) {
        const ejecucion = SqlParams.stateOf(state);
        const entries = SqlParams.collect(ast);
        if (entries.length === 0) {
          return 0;
        }
        entries.forEach((entry, index) => {
          let options;
          try {
            options = SqlParams.optionsOf(entry.node.raw, project, ejecucion, entry.listContext);
          } catch (err) {
            SqlParams.position(err, entry.node, sql);
            throw err;
          }
          let selected = selections && Number.isInteger(selections[index])
            ? selections[index]
            : options.defaultIndex;
          if (selected < 0 || selected >= options.options.length) {
            selected = options.defaultIndex;
          }
          const values = options.options[selected].values;
          if (entry.listContext) {
            entry.node.values = values.slice();
          } else {
            entry.node.value = values.length > 0 ? values[0] : null;
          }
        });
        return entries.length;
      },

      /** Places of the {{ … }} of a SQL, read with the lexer of the engine
       *  (so the ones inside strings and comments do not count). A SQL that
       *  cannot be read has no parameters: they come back as an empty list. */
      paramSpans(sql) {
        try {
          return new SqlLexer(String(sql)).tokenize()
            .filter((token) => token.type === "param")
            .map((token) => ({ raw: token.raw, start: token.start, end: token.end }));
        } catch (err) {
          if (!(err instanceof SqlParseError)) {
            throw err;
          }
          return [];
        }
      },

      /** The text with the content of every {{ … }} rewritten by `rewrite`
       *  (the braces and the surrounding text are kept). With `script` the
       *  placeholders are scanned outside JavaScript strings and comments. */
      rewriteText(text, rewrite, script) {
        const source = String(text === undefined || text === null ? "" : text);
        const spans = script ? SqlParams.scanCode(source) : SqlParams.paramSpans(source);
        if (spans.length === 0) {
          return source;
        }
        let result = "";
        let cursor = 0;
        spans.forEach((span) => {
          const updated = rewrite(span.raw);
          const content = updated === undefined || updated === null ? span.raw : String(updated);
          result += source.slice(cursor, span.start);
          result += content === span.raw ? source.slice(span.start, span.end) : `{{${content}}}`;
          cursor = span.end;
        });
        return result + source.slice(cursor);
      },

      /** Analysis of the parameters of a SQL for the interface: every one
       *  with its label, its options and its default (or the reason why it
       *  cannot be offered). It runs the sources, never the query. */
      analyze(sql, project, state) {
        const ejecucion = SqlParams.stateOf(state);
        let ast;
        try {
          ast = new SqlParser(sql).parse();
        } catch (err) {
          if (PivotEngine.isPivot(sql)) {
            return PivotEngine.analyzeParams(sql, project, state);
          }
          return { ok: false, error: err, params: [] };
        }
        const params = SqlParams.collect(ast).map((entry) => {
          const info = SqlParams.describe(entry.node.raw);
          const base = {
            raw: entry.node.raw,
            source: info.source,
            label: info.label,
            start: entry.node.start,
            end: entry.node.end,
            line: entry.node.line,
            col: entry.node.col,
            listContext: entry.listContext,
            // The label of the parameter, when it has one, heads the
            // drop-down; otherwise the name of the field it filters.
            header: info.label || SqlParams.headerOf(entry),
          };
          try {
            const options = SqlParams.optionsOf(entry.node.raw, project, ejecucion, entry.listContext);
            return Object.assign(base, {
              kind: options.info.kind,
              options: options.options,
              defaultIndex: options.defaultIndex,
              error: "",
              hint: "",
            });
          } catch (err) {
            SqlParams.position(err, entry.node, sql);
            return Object.assign(base, {
              kind: "invalid",
              options: [],
              defaultIndex: 0,
              error: err.message,
              hint: err.hint || "",
            });
          }
        });
        return { ok: true, params: params, error: null };
      },

      /** Length of a JavaScript text literal, so the scanner can jump over
       *  it without reading placeholders inside it. */
      skipCodeString(code, start) {
        const quote = code[start];
        let index = start + 1;
        while (index < code.length) {
          if (code[index] === "\\") {
            index += 2;
            continue;
          }
          if (code[index] === quote) {
            return index + 1;
          }
          index += 1;
        }
        return code.length;
      },

      /** Placeholders of a JavaScript text: those outside its strings and
       *  comments, in code order. */
      scanCode(code) {
        const text = String(code === undefined || code === null ? "" : code);
        const spans = [];
        let index = 0;
        while (index < text.length) {
          const char = text[index];
          if (char === "'" || char === "\"" || char === "`") {
            index = SqlParams.skipCodeString(text, index);
            continue;
          }
          if (char === "/" && text[index + 1] === "/") {
            const end = text.indexOf("\n", index + 2);
            index = end < 0 ? text.length : end + 1;
            continue;
          }
          if (char === "/" && text[index + 1] === "*") {
            const end = text.indexOf("*/", index + 2);
            index = end < 0 ? text.length : end + 2;
            continue;
          }
          if (char === "{" && text[index + 1] === "{") {
            const end = text.indexOf("}}", index + 2);
            if (end < 0) {
              spans.push({
                raw: text.slice(index + 2).trim(),
                start: index,
                end: text.length,
                unterminated: true,
              });
              break;
            }
            spans.push({ raw: text.slice(index + 2, end).trim(), start: index, end: end + 2 });
            index = end + 2;
            continue;
          }
          index += 1;
        }
        return spans;
      },

      /** Analysis of the parameters of a script: every placeholder with its
       *  options and its default, or the reason why it cannot be offered. */
      analyzeCode(code, project, state) {
        const ejecucion = SqlParams.stateOf(state);
        const params = SqlParams.scanCode(code).map((span) => {
          const info = SqlParams.describe(span.raw);
          const base = {
            raw: span.raw,
            source: info.source,
            label: info.label,
            start: span.start,
            end: span.end,
            listContext: false,
            // A script has no fields: the label heads the drop-down and, with
            // no label, the interface numbers the parameter.
            header: info.label || "",
          };
          try {
            if (span.unterminated) {
              throw SqlParams.error("params.unterminated", { raw: span.raw });
            }
            const options = SqlParams.optionsOf(span.raw, project, ejecucion, false);
            return Object.assign(base, {
              kind: options.info.kind,
              options: options.options,
              defaultIndex: options.defaultIndex,
              error: "",
              hint: "",
            });
          } catch (err) {
            return Object.assign(base, {
              kind: "invalid",
              options: [],
              defaultIndex: 0,
              error: err.message,
              hint: err.hint || "",
            });
          }
        });
        return { ok: true, params: params };
      },

      /** SQL literal of a value of a parameter: numbers and booleans without
       *  quotes, text between single quotes (the ones inside, doubled). */
      sqlLiteral(value) {
        if (value === null || value === undefined) {
          return "NULL";
        }
        if (typeof value === "number") {
          return Number.isFinite(value) ? String(value) : "NULL";
        }
        if (typeof value === "boolean") {
          return value ? "TRUE" : "FALSE";
        }
        return `'${String(value).replace(/'/g, "''")}'`;
      },

      /** JavaScript literal of a value of a parameter. */
      jsLiteral(value) {
        if (value === null || value === undefined) {
          return "null";
        }
        if (typeof value === "number") {
          return Number.isFinite(value) ? String(value) : "null";
        }
        if (typeof value === "boolean") {
          return value ? "true" : "false";
        }
        if (typeof value === "string") {
          return JSON.stringify(value);
        }
        const json = JSON.stringify(value);
        return json === undefined ? "null" : json;
      },

      /** The JavaScript text with every placeholder replaced by the chosen
       *  value (the first option when there is none). */
      applyCode(code, analysis, selections) {
        let result = "";
        let cursor = 0;
        analysis.params.forEach((param, index) => {
          if (param.options.length === 0) {
            // Keep the reason the analysis found (a missing source, a circle…)
            // instead of a generic «no values».
            const error = new Error(param.error || I18n.t("params.noValues", { raw: param.raw }));
            error.hint = param.hint || "";
            throw error;
          }
          let selected = selections && Number.isInteger(selections[index])
            ? selections[index]
            : param.defaultIndex;
          if (selected < 0 || selected >= param.options.length) {
            selected = param.defaultIndex;
          }
          const option = param.options[selected] || param.options[param.defaultIndex] || param.options[0];
          const value = option.values.length > 0 ? option.values[0] : null;
          result += code.slice(cursor, param.start) + SqlParams.jsLiteral(value);
          cursor = param.end;
        });
        return result + code.slice(cursor);
      },
    };
