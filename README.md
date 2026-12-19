# sibyljson

https://rafaelaznar.github.io/sibyljson/

**SIBYLJSON** is a data analysis notebook: you **import** files or paste text, **JSON or CSV**, you **edit them as tables**, and you process them with the **SQL dialect** and with **JavaScript scripts**. Results are easily exportable to other programs in **CSV** format. Tables, queries, scripts and settings are saved together in **a project file in JSON format**. Everything runs entirely in the browser **without using local storage** and **without accessing the Internet**. Queries and scripts can also be **exported and imported separately**. A project can also contain **tests** (test mode): sibyljson runs them when it is opened and shows you the report. The project also includes a **viewer** to see the marked queries and scripts and a **Markdown editor** to easily generate documents with the data. The project comes with **example files** that serve as tests. Press **Help** to open the complete help in another tab.

**Planilandia** is a viewer for the results of marked queries and scripts. It allows for **exporting** results to **SVG** format. Sample files can be opened to test the program.

**sibylmarkdown** is a Markdown editor where you **edit** a document with the possibility of adding data from a query or a script created in a **SIBYLJSON** project. It also allows you to **preview** Markdown files with the data. The project comes with **example files** that serve as tests.

## Philosophy

* Concerning the architecture, the project is designed modularly, sharing the same code between sibyljson, sibylmarkdown and planilandia. The project is designed to be **easily maintainable** and **easily extendable**. The sources live in `src/` as independent scripts, and the three entry pages (`index.html`, `planilandia.html` and `sibylmarkdown.html`) load them directly with `<script defer>` tags. There is **no build step** and no generated copy: what the server publishes is exactly what is edited. The project is served over HTTP, so the example projects under `samples/` can be read with `fetch`.
* Never access the Internet under any circumstances.
* Do not use local storage: operate everything in the browser's memory.
* Simplify processes and the interface.
* Offer the widest possible SQL dialect, and also JavaScript for scripts.
* Bundle the **Sibyl** functional library for the scripts: `sibyl` (also `Sibyl` and `from`) is available inside every script, so rows can be filtered, grouped, joined and sorted with a fluent API without leaving the browser. Its EBNF specification, guide and test suite live in `src/sibyl/`; run `node src/sibyl/sibyl.node.js` to execute the tests.
* The formal grammar of the SQL and PIVOT query language lives in `src/sibyljson/sql.ebnf` (EBNF), next to the engine that implements it.
* Simplify type management to three types: string, number and boolean. Dates and other complex types are for the user to handle.
* For any change, always include tests, both internal and external, in the test files.
* Continue with the MIT license forever.

## Running

The sources live in `src/`:

* `src/sibyljson/engine/` is the canonical engine shared by the three applications.
* `src/sibyljson/ui/` is sibyljson's interface.
* `src/planilandia/ui/` is planilandia's viewer-specific interface; the rest of its UI is shared with sibyljson.
* `src/sibylmarkdown/` is sibylmarkdown's Markdown application.
* `samples/` holds the six example projects (`es` and `en`), which the sample buttons load from there.

The three entry pages are plain HTML that load the modules from `src/` with `<script defer>` tags, in order:

* `index.html` — sibyljson.
* `planilandia.html` — planilandia.
* `sibylmarkdown.html` — sibylmarkdown.

There is nothing to build. Publish the repository root, including `src/` and `samples/`. Any static server works, for example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/> for sibyljson, <http://localhost:8000/planilandia.html> for planilandia and <http://localhost:8000/sibylmarkdown.html> for sibylmarkdown. Planilandia and sibylmarkdown always use sibyljson's engine, never a copy.

Served over HTTP, the sample buttons read the chosen file from `samples/` with `fetch`. From `file://` the browser cannot read it, so the button opens the system file window and the user chooses the example JSON (for example `samples/es/educacion/pruebas-sql-educacion-es.json`).

## Tests

* The **Tests** window of sibyljson runs the in-browser battery (model, persistence, SQL, scripts and interface). Every change must add cases there. Served over HTTP, the battery also reads the three example projects of the language in use and runs the tests each file carries, all in the same report; from `file://` it runs only the internal cases, with no external load.
* `node tests/samples.test.js` checks, without a browser, that the six sample projects have a valid multilevel folder tree and that their Markdown documents follow the same hierarchy.
* `node tests/format.test.js` checks, without a browser, that the SQL and JavaScript formatters keep every token, are idempotent, format the six sample projects and that the Format button and its messages are wired.
* `node tests/pivot-concat.test.js` checks, without a browser, that the `VALUES` measures of a `PIVOT` accept `CONCAT` over quoted texts and the allowed aggregates, that a null argument propagates and that the `CONCAT` example of every sample project matches its asserted result.
* `node tests/sibylmarkdown-sync.test.js` checks that sibylmarkdown's two panel sync buttons sit in the top bar centred above the divider, that each one aligns the opposite panel while the fixed panel stays put, that the preview keeps the source line numbers when the document has embeds, and that their labels exist in Spanish and English.

## License

* This project uses marked v12.0.2 Copyright (c) 2011-2024, Christopher Jeffrey. (MIT Licensed)
* This project is licensed under the MIT License

## Final thoughts

* " You can't fence in the sea: if someone blocks your processing tools, use your knowledge to work around it."
