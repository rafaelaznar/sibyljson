/* sibylmarkdown · bridge to the canonical sibyljson engine */
"use strict";
window.sibylmarkdownEngine = {
  Utils, I18n, Model, Persistence, Search,
  SqlLexer, SqlParser, SqlValidator, SqlViews, SqlPlanner,
  SqlExecutor, SqlEngine, SqlParams, ProjectGraph, ScriptRunner,
  Sibyl: globalThis.Sibyl, sibyl: globalThis.sibyl,
};
