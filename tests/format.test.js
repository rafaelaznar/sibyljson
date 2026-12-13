#!/usr/bin/env node
"use strict";

/* External checks of the Format button: the SQL and JavaScript formatters
   only move whitespace, keep every token in the same order, produce a
   vertical, indented layout and are idempotent. Run with
   `node tests/format.test.js`. */

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const ROOT = path.join(__dirname, "..");
const FORMATTER = path.join(ROOT, "src/sibyljson/engine/14-format.js");
const MESSAGES = path.join(ROOT, "src/sibyljson/i18n/messages.js");
const HEAD = path.join(ROOT, "index.html");
const SAMPLES = [
  "samples/es/educacion/pruebas-sql-educacion-es.json",
  "samples/es/empresa/pruebas-sql-empresa-es.json",
  "samples/es/salud/pruebas-sql-salud-es.json",
  "samples/en/education/tests-sql-education-en.json",
  "samples/en/enterprise/tests-sql-enterprise-en.json",
  "samples/en/health/tests-sql-health-en.json",
];

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

function loadFormatters() {
  const source = fs.readFileSync(FORMATTER, "utf8") + "\n;({ SqlFormatter, JsFormatter });";
  const context = vm.createContext({});
  return vm.runInContext(source, context, { filename: FORMATTER });
}

function tokenSignature(tokens) {
  return tokens
    .filter((token) => token.type !== "comment" && token.type !== "lineComment" && token.type !== "blockComment")
    .map((token) => `${token.type}:${token.raw}`)
    .join("\u0000");
}

const { SqlFormatter, JsFormatter } = loadFormatters();

test("SQL: clauses vertical, content indented and BETWEEN on one line", () => {
  const sql = "SELECT a.id, b.name FROM a INNER JOIN b ON b.id = a.id "
    + "WHERE a.x = 1 AND b.y BETWEEN 1 AND 2 ORDER BY b.name DESC, a.id LIMIT 5";
  const formatted = SqlFormatter.format(sql);
  assert.equal(
    formatted,
    "SELECT\n  a.id,\n  b.name\nFROM\n  a\n  INNER JOIN b\n    ON b.id = a.id\n"
      + "WHERE\n  a.x = 1\n  AND b.y BETWEEN 1 AND 2\nORDER BY\n  b.name DESC,\n  a.id\nLIMIT\n  5",
  );
  assert.equal(SqlFormatter.format(formatted), formatted, "idempotent");
  assert.equal(tokenSignature(SqlFormatter.tokenize(formatted)), tokenSignature(SqlFormatter.tokenize(sql)), "same tokens");
});

test("SQL: nested CASE keeps every branch on its own line", () => {
  const sql = "SELECT CASE WHEN a = 1 THEN CASE WHEN b = 1 THEN 'x' ELSE 'y' END ELSE 'z' END AS v FROM t";
  const formatted = SqlFormatter.format(sql);
  assert.ok(formatted.includes("      END\n    ELSE 'z'"), "the ELSE of the outer CASE is not glued to the nested END");
  assert.equal(SqlFormatter.format(formatted), formatted, "idempotent");
  assert.equal(tokenSignature(SqlFormatter.tokenize(formatted)), tokenSignature(SqlFormatter.tokenize(sql)), "same tokens");
});

test("SQL: PIVOT and comments stay readable and token-identical", () => {
  const sql = "PIVOT FROM ventas AS v -- origen\nROWS v.estado COLUMNS v.metodo "
    + "VALUES COUNT(*) AS n TOTALS ALL DEFAULT FILL 0";
  const formatted = SqlFormatter.format(sql);
  assert.equal(
    formatted,
    "PIVOT\nFROM\n  ventas AS v -- origen\nROWS\n  v.estado\nCOLUMNS\n  v.metodo\n"
      + "VALUES\n  COUNT(*) AS n\nTOTALS\n  ALL\nDEFAULT FILL\n  0",
  );
  assert.equal(SqlFormatter.format(formatted), formatted, "idempotent");
  assert.equal(tokenSignature(SqlFormatter.tokenize(formatted)), tokenSignature(SqlFormatter.tokenize(sql)), "same tokens");
});

test("SQL: PIVOT CONCAT measure keeps its commas and stays token-identical", () => {
  const sql = "PIVOT FROM ventas ROWS ventas.estado COLUMNS ventas.metodo "
    + "VALUES CONCAT('existen ', COUNT(*), ' ventas') AS frase, SUM(importe) AS total TOTALS ALL";
  const formatted = SqlFormatter.format(sql);
  assert.equal(
    formatted,
    "PIVOT\nFROM\n  ventas\nROWS\n  ventas.estado\nCOLUMNS\n  ventas.metodo\n"
      + "VALUES\n  CONCAT('existen ', COUNT(*), ' ventas') AS frase,\n  SUM(importe) AS total\nTOTALS\n  ALL",
  );
  assert.equal(SqlFormatter.format(formatted), formatted, "idempotent");
  assert.equal(tokenSignature(SqlFormatter.tokenize(formatted)), tokenSignature(SqlFormatter.tokenize(sql)), "same tokens");
});

test("JavaScript: statements, blocks and call chains are vertical", () => {
  const code = "const rows=tables[\"t\"];return rows.map((row)=>{if(row.x>1){return {x:row.x};}return null;}).filter(Boolean);";
  const formatted = JsFormatter.format(code);
  assert.equal(
    formatted,
    "const rows = tables[\"t\"];\nreturn rows\n  .map((row) => {\n    if (row.x > 1) {\n"
      + "      return {\n        x: row.x\n      };\n    }\n    return null;\n  })\n  .filter(Boolean);",
  );
  assert.equal(JsFormatter.format(formatted), formatted, "idempotent");
  assert.equal(tokenSignature(JsFormatter.tokenize(formatted)), tokenSignature(JsFormatter.tokenize(code)), "same tokens");
  new Function(formatted);
});

test("JavaScript: strings, templates, regexes, comments and parameters stay intact", () => {
  const code = [
    "const re = /a\\/b[cd]+/gi; // regex",
    "const text = `hi ${name} and ${1 + 2}`;",
    "const mask = {{ 1..10 | N }};",
    "const a = 10 / 2 / 5;",
  ].join("\n");
  const formatted = JsFormatter.format(code);
  assert.equal(JsFormatter.format(formatted), formatted, "idempotent");
  assert.equal(tokenSignature(JsFormatter.tokenize(formatted)), tokenSignature(JsFormatter.tokenize(code)), "same tokens");
  assert.ok(formatted.includes("/a\\/b[cd]+/gi"), "the regular expression is not touched");
  assert.ok(formatted.includes("`hi ${name} and ${1 + 2}`"), "the template literal is not touched");
  assert.ok(formatted.includes("{{ 1..10 | N }}"), "the parameter is not touched");
});

test("Every sample query and script is formatted without changing a token", () => {
  for (const relative of SAMPLES) {
    const project = JSON.parse(fs.readFileSync(path.join(ROOT, relative), "utf8"));
    for (const query of project.queries || []) {
      const formatted = SqlFormatter.format(query.sql);
      assert.equal(SqlFormatter.format(formatted), formatted, `${relative} / ${query.name}: SQL idempotent`);
      assert.equal(
        tokenSignature(SqlFormatter.tokenize(formatted)),
        tokenSignature(SqlFormatter.tokenize(query.sql)),
        `${relative} / ${query.name}: SQL tokens`,
      );
    }
    for (const script of project.scripts || []) {
      const formatted = JsFormatter.format(script.code);
      assert.equal(JsFormatter.format(formatted), formatted, `${relative} / ${script.name}: script idempotent`);
      assert.equal(
        tokenSignature(JsFormatter.tokenize(formatted)),
        tokenSignature(JsFormatter.tokenize(script.code)),
        `${relative} / ${script.name}: script tokens`,
      );
    }
  }
});

test("The two buttons are before Insert in the editor toolbars", () => {
  const head = fs.readFileSync(HEAD, "utf8");
  assert.ok(head.includes('<template data-icon="format">'), "the format icon template exists");
  assert.ok(head.indexOf('id="btn-format-query"') >= 0, "the query button exists");
  assert.ok(head.indexOf('id="btn-format-script"') >= 0, "the script button exists");
  assert.ok(head.indexOf('id="btn-format-query"') < head.indexOf('id="btn-insert"'), "the query button comes before Insert");
  assert.ok(head.indexOf('id="btn-format-script"') < head.indexOf('id="btn-script-insert"'), "the script button comes before Insert");
});

test("The messages exist in English and Spanish", () => {
  const context = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(MESSAGES, "utf8"), context, { filename: MESSAGES });
  const dictionaries = context.window.sibyljson.messages;
  for (const language of ["en", "es"]) {
    for (const key of [
      "format.button", "format.queryTip", "format.scriptTip", "format.queryDone",
      "format.scriptDone", "format.queryUnchanged", "format.scriptUnchanged",
      "format.emptyQuery", "format.emptyScript", "format.noQuery", "format.noScript", "format.error",
    ]) {
      assert.equal(typeof dictionaries[language][key], "string", `${language} has ${key}`);
    }
  }
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log(`OK   ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}`);
    console.error(error && error.stack ? error.stack : error);
  }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
if (failed > 0) {
  process.exitCode = 1;
}
