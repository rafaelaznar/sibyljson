#!/usr/bin/env node
"use strict";

/* External checks of CONCAT inside the VALUES measures of PIVOT: text and
   aggregate arguments, NULL propagation, FILL, KEEP/ORDER BY and the new
   examples of the six sample projects. Run with
   `node tests/pivot-concat.test.js`. */

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const ROOT = path.join(__dirname, "..");
const ENGINE = [
  "src/sibyljson/i18n/messages.js",
  "src/sibyljson/engine/01-core.js",
  "src/sibyljson/engine/02-i18n-service.js",
  "src/sibyljson/engine/05-model.js",
  "src/sibyljson/engine/10-sql.js",
  "src/sibyljson/engine/11-pivot.js",
];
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

function loadEngine() {
  const context = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    performance: { now: () => Date.now() },
  });
  context.window = context;
  context.globalThis = context;
  ENGINE.forEach((relative) => {
    vm.runInContext(fs.readFileSync(path.join(ROOT, relative), "utf8"), context, { filename: relative });
  });
  return { context, SqlEngine: vm.runInContext("SqlEngine", context) };
}

const { context, SqlEngine } = loadEngine();

function run(sql, project) {
  const outcome = SqlEngine.runSafe(sql, project);
  assert.ok(outcome.ok, `the query runs: ${outcome.error && outcome.error.message}\n${sql}`);
  return outcome.result;
}

/** The engine runs in another vm realm, so its arrays do not share the
 *  prototype that assert.deepEqual expects: compare JSON values instead. */
function equalJson(actual, expected) {
  assert.equal(JSON.stringify(actual), JSON.stringify(expected));
}

function pairsProject(rows) {
  return {
    name: "pairs",
    tables: [{
      name: "pairs",
      fields: [{ name: "a" }, { name: "b" }, { name: "v" }],
      rows,
    }],
    queries: [],
    scripts: [],
    settings: {},
  };
}

test("CONCAT composes a text with COUNT and SUM in every cell and in totals", () => {
  const project = {
    name: "sales",
    tables: [{
      name: "sales",
      fields: [{ name: "region" }, { name: "year" }, { name: "amount" }],
      rows: [
        { region: "North", year: 2024, amount: 10 },
        { region: "North", year: 2024, amount: 20 },
        { region: "South", year: 2024, amount: 5 },
      ],
    }],
    queries: [],
    scripts: [],
    settings: {},
  };
  const result = run(`
    PIVOT FROM sales
    ROWS    region
    COLUMNS year
    VALUES  CONCAT('existen ', COUNT(*), ' elementos de ', SUM(amount), ' tipos') AS frase
    TOTALS  ON ROWS GRAND
            ON COLUMNS GRAND;
  `, project);
  equalJson(result.columns, ["region", "2024", "Grand total"]);
  equalJson(result.rows, [
    ["North", "existen 2 elementos de 30 tipos", "existen 2 elementos de 30 tipos"],
    ["South", "existen 1 elementos de 5 tipos", "existen 1 elementos de 5 tipos"],
    ["Grand total", "existen 3 elementos de 35 tipos", "existen 3 elementos de 35 tipos"],
  ]);
});

test("CONCAT accepts every aggregate allowed in PIVOT", () => {
  const project = pairsProject([
    { a: "x", b: "p", v: 1 },
    { a: "x", b: "p", v: 3 },
    { a: "x", b: "q", v: 2 },
  ]);
  const result = run(
    "PIVOT FROM pairs ROWS a COLUMNS b VALUES "
      + "CONCAT('n=', COUNT(*), ' s=', SUM(v), ' a=', AVG(v), ' min=', MIN(v)) AS agg1, "
      + "CONCAT('max=', MAX(v), ' m=', MEDIAN(v), ' d=', STDDEV(v)) AS agg2",
    project,
  );
  assert.equal(
    result.rows[0][1],
    "n=2 s=4 a=2 min=1",
    "COUNT, SUM, AVG, MIN can be arguments of CONCAT",
  );
  assert.equal(
    result.rows[0][2],
    "max=3 m=2 d=1",
    "MAX, MEDIAN and STDDEV too",
  );
});

test("A null argument makes the CONCAT measure null and FILL distinguishes the cases", () => {
  const project = pairsProject([
    { a: "x", b: "p", v: 1 },
    { a: "x", b: "q", v: null },
    { a: "y", b: "p", v: 3 },
  ]);
  const result = run(`
    PIVOT FROM pairs
    ROWS    a
    COLUMNS b
    VALUES  CONCAT('n=', COUNT(*), CONCAT(' / s=', SUM(v))) AS frase
    DEFAULT FILL NO_DATA 'sin datos' NULL_RESULT 'nulo';
  `, project);
  equalJson(result.rows, [
    ["x", "n=1 / s=1", "nulo"],
    ["y", "n=1 / s=3", "sin datos"],
  ]);
});

test("CONCAT is a measure expression in KEEP and ORDER BY", () => {
  const result = run(`
    PIVOT FROM pairs
    ROWS    a
            KEEP CONCAT('', COUNT(*)) <> ''
            ORDER BY frase DESC
    COLUMNS b
    VALUES  CONCAT('n=', COUNT(*)) AS frase;
  `, pairsProject([
    { a: "x", b: "p", v: 1 },
    { a: "x", b: "p", v: 3 },
    { a: "y", b: "p", v: 2 },
  ]));
  equalJson(result.rows.map((row) => row[0]), ["x", "y"]);
});

test("CONCAT arity is checked with one to nine arguments", () => {
  for (const sql of [
    "PIVOT FROM pairs ROWS a COLUMNS b VALUES CONCAT() AS x",
    "PIVOT FROM pairs ROWS a COLUMNS b VALUES CONCAT('1','2','3','4','5','6','7','8','9','10') AS x",
  ]) {
    const outcome = SqlEngine.runSafe(sql, pairsProject([{ a: "x", b: "p", v: 1 }]));
    assert.equal(outcome.ok, false, `the query fails: ${sql}`);
    assert.equal(outcome.error.name, "SqlValidationError", "it is a validation error");
    assert.ok(outcome.error.message.includes("CONCAT"), "the message names CONCAT");
  }
});

test("The six sample projects carry a CONCAT example with its asserted result", () => {
  for (const relative of SAMPLES) {
    const project = JSON.parse(fs.readFileSync(path.join(ROOT, relative), "utf8"));
    const examples = project.queries.filter((query) => /\bPIVOT\b/i.test(query.sql) && /\bCONCAT\s*\(/i.test(query.sql));
    assert.ok(examples.length >= 1, `${relative} has a PIVOT example with CONCAT`);
    for (const query of examples) {
      assert.ok(query.assert, `${relative} / ${query.name}: it has an asserted result`);
      const result = run(query.sql, project);
      equalJson(result.columns, query.assert.columns);
      equalJson(result.rows, query.assert.rows);
    }
  }
});

test("The internal engine exposes the CONCAT measure nodes", () => {
  const PivotParser = vm.runInContext("PivotParser", context);
  const ast = new PivotParser(
    "PIVOT FROM pairs ROWS a COLUMNS b VALUES CONCAT('n=', COUNT(*), ' s=', SUM(v)) AS frase",
  ).parse();
  assert.equal(ast.values[0].root.kind, "concat");
  assert.equal(ast.values[0].root.args.length, 4);
  assert.equal(ast.values[0].root.args[1].kind, "aggregate");
  assert.equal(ast.values[0].root.args[1].fn, "COUNT");
  assert.equal(ast.values[0].root.args[3].fn, "SUM");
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
