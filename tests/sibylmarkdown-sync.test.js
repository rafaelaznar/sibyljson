#!/usr/bin/env node
"use strict";

/* External checks of the two panel sync buttons of sibylmarkdown: they sit in
   the top bar, centred above the divider, and each one aligns the opposite
   panel without moving the fixed one. The preview line numbers must keep
   pointing at the source lines even when the document has embeds. Run with
   `node tests/sibylmarkdown-sync.test.js`. */

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const ROOT = path.join(__dirname, "..");
const PAGE = path.join(ROOT, "sibylmarkdown.html");
const APP = path.join(ROOT, "src/sibylmarkdown/app.js");

const page = fs.readFileSync(PAGE, "utf8");
const app = fs.readFileSync(APP, "utf8");

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

const style = page.slice(page.indexOf("<style>") + "<style>".length, page.indexOf("</style>"));

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = style.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `the page styles ${selector}`);
  return match[1];
}

test("The two sync buttons sit in the top bar, centred above the divider", () => {
  const bar = page.slice(
    page.indexOf('<header class="app-bar">'),
    page.indexOf("</header>"),
  );
  const groupStart = bar.indexOf('<div class="sync-buttons"');
  assert.ok(groupStart >= 0, "the sync group exists inside the top bar");
  assert.ok(
    bar.indexOf('data-i18n-aria-label="sync.group"', groupStart) >= 0,
    "the group has a translated accessible name",
  );
  const left = bar.indexOf('id="sync-left"');
  const right = bar.indexOf('id="sync-right"');
  assert.ok(left > groupStart, "the left button is inside the sync group");
  assert.ok(right > left, "the right button comes after the left one");
  assert.ok(bar.indexOf("</div>", right) > right, "both buttons share the sync group");
  assert.ok(
    groupStart > bar.indexOf('id="editor-font-increase"'),
    "the group follows the other editor tools",
  );
  const workspace = page.slice(
    page.indexOf('<main class="workspace">'),
    page.indexOf("</main>"),
  );
  assert.ok(!workspace.includes('id="sync-left"'), "the buttons are no longer over the panes");

  assert.match(rule(".app-bar"), /position:\s*relative/, "the top bar is the positioning context");
  const groupRule = rule(".sync-buttons");
  assert.match(groupRule, /position:\s*absolute/);
  assert.match(groupRule, /top:\s*50%/);
  assert.match(groupRule, /left:\s*50%/);
  assert.match(groupRule, /transform:\s*translate\(-50%,\s*-50%\)/, "the pair is centred on the divider");
  assert.match(
    style,
    /@media\s*\(max-width:\s*1080px\)\s*\{\s*\.sync-buttons\s*\{[^}]*position:\s*static/,
    "narrow screens keep the pair in the toolbar flow",
  );
  assert.match(
    rule('.app:not([data-mode="split"]) .sync-buttons'),
    /display:\s*none/,
    "the pair is hidden when there is no divider",
  );
});

test("Each button aligns the opposite panel while the fixed one stays put", () => {
  assert.match(
    app,
    /el\.syncLeft\.addEventListener\('click',\s*\(\)\s*=>\s*syncScrollPosition\('editor'\)\)/,
    "the left button moves the preview from the editor",
  );
  assert.match(
    app,
    /el\.syncRight\.addEventListener\('click',\s*\(\)\s*=>\s*syncScrollPosition\('preview'\)\)/,
    "the right button moves the editor from the preview",
  );
  assert.match(
    app,
    /const alignPreviewToEditor = \(\) => \{[\s\S]*?setScrollTop\(el\.previewPane,/,
    "alignPreviewToEditor scrolls the preview",
  );
  assert.match(
    app,
    /const alignEditorToPreview = \(\) => \{[\s\S]*?setScrollTop\(el\.editor,/,
    "alignEditorToPreview scrolls the editor",
  );
  assert.match(
    app,
    /const programmaticScroll = \{ editor: null, preview: null \}/,
    "the panel scrolls made by the app are remembered",
  );
  assert.match(app, /el\.editor\.addEventListener\('scroll', \(\) => onPanelScroll\('editor'\)\)/);
  assert.match(app, /el\.previewPane\.addEventListener\('scroll', \(\) => onPanelScroll\('preview'\)\)/);
  assert.match(
    app,
    /if \(Math\.abs\(panel\.scrollTop - expected\) <= 1\)/,
    "the scroll event of a moved panel does not trigger the reverse sync",
  );
});

test("Preview line numbers follow the source lines when the document has embeds", () => {
  assert.match(app, /const renderDocument = \(markdown, template, withLines = false, lineMap = null\) => \{/);
  assert.match(app, /return \{ markdown, directives, lineMap: null \};/);
  assert.match(app, /const lineMap = \[\];/);
  assert.match(app, /lineMap\.push\(index, index, index\)/, "the blank lines of an embed keep its source line");
  assert.match(app, /lineMap\.push\(index\)/, "every other preview line keeps its source line");
  assert.match(
    app,
    /renderDocument\(prepared\.markdown, state\.template, true, prepared\.lineMap\)/,
    "the renderer receives the line map",
  );
  assert.match(app, /first\.dataset\.line = String\(start\)/);
  assert.match(app, /first\.dataset\.lineEnd = String\(end\)/);
});

test("Both languages have the labels of the buttons and the group", () => {
  for (const key of ["sync.group", "sync.left", "sync.right"]) {
    const occurrences = app.split(`'${key}':`).length - 1;
    assert.equal(occurrences, 2, `${key} is translated to Spanish and English`);
  }
  assert.ok(
    page.includes('data-i18n-title="sync.left"') && page.includes('data-i18n-title="sync.right"'),
    "the buttons are wired to their translations",
  );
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
