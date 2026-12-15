/* sibyljson · ui · 30-self-tests (index.html 30822-43663) */
"use strict";

    /* =====================================================================
       11 · SELF-TESTS
       Internal test battery, runnable with window.sibyljson.selfTest().
       Naming convention: When_<action>_Expect_<result>.
       ===================================================================== */

    /** Throws an Error with the detail when the condition is false. */
    function assert(condition, message) {
      if (!condition) {
        throw new Error(message || "afirmación fallida");
      }
    }

    /** Compares by serialised value (JSON) and throws an Error with the detail. */
    function assertEqual(actual, expected, message) {
      const a = JSON.stringify(actual);
      const e = JSON.stringify(expected);
      if (a !== e) {
        throw new Error(`${message ? message + ": " : ""}se esperaba ${e}, se recibió ${a}`);
      }
    }

    /** Registration and run of the self-test cases. */
    const SelfTests = {
      cases: [],

      add(name, fn) {
        this.cases.push({ name, fn });
      },

      /** Runs `body` with the interface in one language and switches back:
       *  I18n.applyDom re-translates the static markup, so reading the DOM
       *  inside body() tells whether that text is wired to the dictionaries. */
      inLanguage(code, body) {
        const before = I18n.current;
        I18n.setLanguage(code);
        try {
          body();
        } finally {
          I18n.setLanguage(before);
        }
      },

      async run() {
        // The battery is automation, not a user action: the start-up notice
        // must not change the geometry of the page it measures.
        if (typeof QuickStart !== "undefined") {
          QuickStart.hide();
        }
        // Some cases measure widths and positions: the size of the window of
        // whoever runs the battery would change the result, so the whole run is
        // measured over a stable, wide page and the real width is put back. The
        // width leaves room for the top bar with its icons and the longest
        // labels (Spanish) in one line, including the save buttons and the
        // files and tests menu buttons: the battery gives the same layout even
        // if it is run with one and browser font metrics differ a little.
        const ancho = document.body.style.minWidth;
        document.body.style.minWidth = "1920px";
        const language = I18n.current;
        // The language also travels in the settings: a case that fails halfway
        // (before restoring what it changed) must not leave the following run
        // in the other language, so the whole state is put back here. The
        // battery itself always runs in English, whichever language the user
        // has chosen: its expected texts are the English ones.
        const settingsLanguage = Settings.current.language;
        Settings.current.language = I18n.DEFAULT_LANGUAGE;
        I18n.setLanguage(I18n.DEFAULT_LANGUAGE);
        UiLanguage.sync();
        // Some cases compare exact colours: the battery always runs on the
        // light theme and the theme of the user is put back at the end.
        const theme = Theme.current;
        Theme.apply("claro", { quiet: true });
        try {
          const results = [];
          for (const { name, fn } of this.cases) {
            // A case that fails after switching language must not leave the
            // following cases in the other language: the battery is always
            // English, and each case starts from that known state.
            if (I18n.current !== I18n.DEFAULT_LANGUAGE || Settings.current.language !== I18n.DEFAULT_LANGUAGE) {
              Settings.current.language = I18n.DEFAULT_LANGUAGE;
              I18n.setLanguage(I18n.DEFAULT_LANGUAGE);
              UiLanguage.sync();
            }
            try {
              await fn();
              results.push({ name, ok: true, detail: "" });
            } catch (err) {
              results.push({ name, ok: false, detail: String((err && err.message) || err) });
            }
          }
          // Served over HTTP, the battery also reads the three examples of the
          // language in use and runs the tests each file carries. They appear
          // in the same report; their results do not touch the open project.
          if (typeof UiSamples !== "undefined" && UiSamples.isHttp()) {
            const sampleLanguage = language === "en" ? "en" : "es";
            const languageLabel = sampleLanguage === "en" ? "English" : "Spanish";
            for (const domain of UiSamples.DOMAINS) {
              const sample = UiSamples.sampleFor(sampleLanguage, domain);
              const capital = domain.charAt(0).toUpperCase() + domain.slice(1);
              const name = `When_${capital}ExampleIn${languageLabel}_Expect_AllItsTestsPass`;
              let outcome;
              if (!sample) {
                outcome = { ok: false, detail: `the example ${sampleLanguage}/${domain} is not declared` };
              } else {
                try {
                  const text = await UiSamples.textOf(sample);
                  outcome = SelfTests.exampleOutcome(sample, text);
                } catch (err) {
                  outcome = { ok: false, detail: `${sample.file}: ${err.message}` };
                }
              }
              results.push({ name, ok: outcome.ok, detail: outcome.detail });
            }
          }
          Settings.current.language = settingsLanguage;
          I18n.setLanguage(language);
          UiLanguage.sync();
          const failed = results.filter((r) => !r.ok);
          return {
            total: results.length,
            passed: results.length - failed.length,
            failed: failed.length,
            results,
          };
        } finally {
          Theme.apply(theme, { quiet: true });
          document.body.style.minWidth = ancho;
        }
      },

      /** Runs the project tests of one example from its JSON text and turns
       *  the outcome into a case of the battery. Self-contained: the caller
       *  provides the text (the battery reads it when the page is served over
       *  HTTP). */
      exampleOutcome(sample, text) {
        let parsed;
        try {
          parsed = Persistence.parseProject(text);
        } catch (err) {
          return { ok: false, detail: `${sample.file}: ${err.message}` };
        }
        if (!parsed.ok) {
          return { ok: false, detail: `${sample.file}: ${JSON.stringify(parsed.errors || [])}` };
        }
        const report = ProjectTests.run(parsed.project);
        const summary = `${sample.file}: ${ProjectTests.summaryLine(report)}`;
        if (report.failed > 0) {
          return { ok: false, detail: `${summary}\n${ProjectTests.failureText(report)}` };
        }
        if (report.passed === 0) {
          return { ok: false, detail: `${sample.file}: no tests were run` };
        }
        return { ok: true, detail: summary };
      },

      /** Report summary in one line (for the status bar). */
      summaryLine(report) {
        const partes = [ProjectTests.testCaseText(report.total), I18n.t("projectTests.passedCount", { count: report.passed })];
        if (report.failed > 0) {
          partes.push(I18n.t("projectTests.failedCount", { count: report.failed }));
        }
        return I18n.t("selfTests.summaryLine", { summary: partes.join(" · ") });
      },

      /** Status label of a case in the report. */
      statusLabel(ok) {
        return ok ? I18n.t("selfTests.okMark") : I18n.t("selfTests.failMark");
      },

      /** Detail of the cases that fail. When none fails, it says so. */
      failureText(report) {
        const lines = [];
        report.results.forEach((item, index) => {
          if (item.ok) {
            return;
          }
          lines.push(`${index + 1}. ${item.name}`);
          lines.push(`   · ${item.detail}`);
          lines.push("");
        });
        if (lines.length === 0) {
          return report.failed === 0
            ? I18n.t("selfTests.noFailures", { count: report.total })
            : "";
        }
        return lines.join("\n").trimEnd();
      },

      /** Full report as text (to copy or attach). */
      detailText(report) {
        const lines = [SelfTests.summaryLine(report), ""];
        report.results.forEach((item, index) => {
          lines.push(`${index + 1}. [${item.ok ? "OK" : I18n.t("selfTests.failedMark")}] ${item.name}`);
          if (item.detail) {
            String(item.detail).split("\n").forEach((line) => lines.push(`   · ${line}`));
          }
        });
        return lines.join("\n");
      },
    };

    window.sibyljson.selfTest = () => SelfTests.run();

    /** Runs the test battery of the project and returns the report (without
     *  opening any window): external automation. */
    window.sibyljson.runProjectTests = () => ProjectTests.run(Store.project);

    /* --- Cases T2: utilities and model ---------------------------------- */

    SelfTests.add("When_SlugifyWithAccents_Expect_CleanName", () => {
      assertEqual(Utils.slugify("Ñandú y Cía."), "nandu_y_cia", "accents and symbols");
      assertEqual(Utils.slugify("report final.csv"), "report_final_csv", "spaces and full stop");
      assertEqual(Utils.slugify("!!!"), "", "without valid characters");
    });

    SelfTests.add("When_InferValueNumeric_Expect_Number", () => {
      assertEqual(Utils.inferValue("123"), 123, "integer");
      assertEqual(Utils.inferValue("-4.5"), -4.5, "negative decimal");
      assert(Utils.inferValue("1e3") === "1e3", "scientific notation stays text");
    });

    SelfTests.add("When_InferValueBooleanAndEmpty_Expect_BooleanAndNull", () => {
      assertEqual(Utils.inferValue("true"), true, "true");
      assertEqual(Utils.inferValue("FALSE"), false, "FALSE");
      assertEqual(Utils.inferValue(""), null, "empty");
      assertEqual(Utils.inferValue("hola"), "hola", "text");
    });

    SelfTests.add("When_InferValueWithSpaces_Expect_Trimmed", () => {
      assertEqual(Utils.inferValue(" 31 "), 31, "spaces do not stop it being a number");
      assertEqual(Utils.inferValue(" hola "), "hola", "the text is trimmed");
      assertEqual(Utils.inferValue("   "), null, "only spaces → null");
    });

    SelfTests.add("When_DetectTypesOfReadData_Expect_MostGeneralTypePerColumn", () => {
      const csv = Importer.parseText("code;flag;empty\n00123;true;\n00456;;\n", {
        config: { delimiter: ";", customDelimiter: "", header: true, infer: false, skipInvalid: false },
        format: "csv",
      });
      assertEqual(Importer.detectTypes(csv), ["number", "boolean", "string"], "CSV: number, boolean and a column with no values");
      const json = Importer.parseText('[{"a": 1, "b": "x", "c": true}, {"a": 2, "b": "y", "c": false}]', {
        config: { header: true, infer: true, skipInvalid: false },
        format: "json",
      });
      assertEqual(Importer.detectTypes(json), ["number", "string", "boolean"], "JSON: the types it already carries");
    });

    SelfTests.add("When_WithTypesOfReadData_Expect_EachCellStoredInItsChosenType", () => {
      const parsed = Importer.parseText("a;b;c\n00123;hola;1\n;2.5;\n", {
        config: { delimiter: ";", customDelimiter: "", header: true, infer: false, skipInvalid: false },
        format: "csv",
      });
      const asText = Importer.withTypes(parsed, ["string", "string", "string"]);
      assert(asText.ok, "text fits everything");
      assertEqual(asText.rows[0], ["00123", "hola", "1"], "the leading zeros survive in text");
      assertEqual(asText.rows[1], [null, "2.5", null], "an empty cell is null");
      const mixed = Importer.withTypes(parsed, ["number", "number", "boolean"]);
      assertEqual(mixed.ok, false, "«hola» does not fit a number");
      assertEqual(mixed.errors.length, 1, "only that cell fails");
      assert(mixed.errors[0].includes("hola"), "the message names the value: " + mixed.errors[0]);
      const numbers = Importer.withTypes(parsed, ["number", "string", "number"]);
      assertEqual(numbers.rows[0], [123, "hola", 1], "the text of a number becomes a number");
    });

    SelfTests.add("When_ImportWithChosenTypes_Expect_FieldsOfThatTypeAndTextKept", () => {
      const project = { name: "types", tables: [], queries: [] };
      const report = Importer.importText(project, "code;amount\n00123;4\n00456;5", {
        fileName: "codes.csv",
        baseName: "codes",
        config: { delimiter: ";", customDelimiter: "", header: true, infer: false, skipInvalid: false },
        format: "csv",
        fieldTypes: ["string", "number"],
      });
      assert(report.ok, "the import works: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].fields.map((field) => field.type), ["string", "number"], "the chosen types are kept");
      assertEqual(project.tables[0].rows[0], { code: "00123", amount: 4 }, "the zeros survive in text and the number is a number");
    });

    SelfTests.add("When_ImportTypesWindow_Expect_RowPerColumnAndChosenTypesBack", () => {
      const parsed = Importer.parseText("code;n\n00123;4\n00456;5", {
        config: { delimiter: ";", customDelimiter: "", header: true, infer: false, skipInvalid: false },
        format: "csv",
      });
      let applied = null;
      let cancelled = 0;
      UiImportTypes.open({
        fileName: "codes.csv",
        parsed,
        types: Importer.detectTypes(parsed),
        current: null,
        note: null,
        onApply: (types) => { applied = types; },
        onCancel: () => { cancelled += 1; },
      });
      const rows = () => Array.from(document.querySelectorAll("#table-import-types tbody tr"));
      const selects = () => Array.from(document.querySelectorAll("#table-import-types select.column-type"));
      assertEqual(rows().length, 2, "one row per column");
      assertEqual(document.getElementById("import-types-file").textContent, "codes.csv", "the file is named");
      assertEqual(selects().map((select) => select.value), ["number", "number"], "the detected type comes first");
      assert(rows()[0].textContent.includes("00123"), "the examples show the values as read");
      selects()[0].value = "string";
      document.getElementById("btn-apply-types").click();
      assertEqual(applied, ["string", "number"], "the chosen types come back");
      assertEqual(document.getElementById("dlg-import-types").open, false, "the window closes");
      UiImportTypes.open({
        fileName: "x.csv",
        parsed,
        types: ["string", "string"],
        current: ["string", "number"],
        note: "nota",
        onCancel: () => { cancelled += 1; },
      });
      assert(document.getElementById("import-types-note").textContent.includes("nota"), "the note is shown");
      assertEqual(rows()[1].className, "type-changed", "a column whose type differs is marked");
      assertEqual(selects().map((select) => select.value), ["string", "number"], "the type of the table comes first");
      document.getElementById("btn-cancel-types").click();
      assertEqual(cancelled, 1, "cancelling tells the pending operation");
      assertEqual(UiImportTypes.pending, null, "and nothing is left pending");
    });

    SelfTests.add("When_ImportPastedWithColumnTypes_Expect_TextKeptWithLeadingZeros", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject({ name: "types", tables: [], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) });
      document.getElementById("import-separador").value = ";";
      document.getElementById("import-header").checked = true;
      document.getElementById("import-name").value = "codes";
      document.getElementById("import-pasted").value = "code;amount\n00123;4\n00456;5";
      UiImport.importPasted();
      assertEqual(document.getElementById("dlg-import-types").open, true, "the window of the types opens");
      const selects = () => Array.from(document.querySelectorAll("#table-import-types select.column-type"));
      assertEqual(selects().map((select) => select.value), ["number", "number"], "the inferred types are offered");
      selects()[0].value = "string";
      document.getElementById("btn-apply-types").click();
      const table = Model.findTable(Store.project, "codes");
      assert(table, "the table is created");
      assertEqual(table.fields.map((field) => field.type), ["string", "number"], "with the chosen types");
      assertEqual(table.rows[0], { code: "00123", amount: 4 }, "the zeros survive in the text column");
      assertEqual(document.getElementById("import-pasted").value, "", "the paste box is emptied");
      Store.replaceProject(antes.project);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_StoreValueAsBoolean_Expect_NullNullFalseZeroAndTheRestTrue", () => {
      const stored = (raw) => Importer.cellValue(raw, "boolean", typeof raw === "string").value;
      assertEqual(stored(null), null, "null stays null");
      assertEqual(stored("null"), null, "the text null is null");
      assertEqual(stored("NULL"), null, "in any case");
      assertEqual(stored(""), false, "the empty cell is false");
      assertEqual(stored("false"), false, "false is false");
      assertEqual(stored(false), false, "the JSON false is false");
      assertEqual(stored(0), false, "zero is false");
      assertEqual(stored("0"), false, "the text zero too");
      assertEqual(stored("true"), true, "true is true");
      assertEqual(stored(1), true, "one is true");
      assertEqual(stored("hola"), true, "any other text is true");
      assertEqual(stored("00123"), true, "and any other number too");
    });

    SelfTests.add("When_LevenshteinDistance_Expect_EditCount", () => {
      assertEqual(Utils.levenshtein("name", "names"), 1, "one insertion");
      assertEqual(Utils.levenshtein("casa", "casa"), 0, "equal");
    });

    SelfTests.add("When_FormatValue_Expect_DisplayStrings", () => {
      assertEqual(Utils.formatValue(null), "null", "null");
      assertEqual(Utils.formatValue(true), "true", "boolean");
      assertEqual(Utils.formatValue(3.5), "3.5", "number");
      assertEqual(Utils.formatValue("ana"), "ana", "text");
    });

    SelfTests.add("When_ResultToCsv_Expect_QuotingAndNulls", () => {
      const result = {
        columns: ["name", "age"],
        rows: [["Ana; la jefa", 31], ["Luis", null], ['di "hola"', true], ["linea\nnew", 2]],
      };
      const comma = Utils.resultToCsv(result, { delimiter: ",", header: true });
      assertEqual(
        comma,
        "name,age\r\nAna; la jefa,31\r\nLuis,\r\n\"di \"\"hola\"\"\",true\r\n\"linea\nnew\",2",
        "comma: quotes only when needed and empty null",
      );
      const puntoYComma = Utils.resultToCsv(result, { delimiter: ";", header: false });
      assertEqual(puntoYComma.split("\r\n")[0], '"Ana; la jefa";31', "semicolon: cell with ; quoted");
      const tab = Utils.resultToCsv(result, { delimiter: "\t", header: false });
      assertEqual(tab.split("\r\n")[0], "Ana; la jefa\t31", "tab: no quotes if not needed");
    });

    SelfTests.add("When_ResultToCsvRoundTrip_Expect_SameValues", () => {
      const result = { columns: ["a", "b"], rows: [["x;1", 2.5], [null, true]] };
      const csv = Utils.resultToCsv(result, { delimiter: ";", header: true });
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, csv, {
        fileName: "result.csv",
        baseName: "result",
        config: { delimiter: ";", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "the CSV of the result can be imported back: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].rows, [{ a: "x;1", b: 2.5 }, { a: null, b: true }], "round trip values");
    });

    SelfTests.add("When_ResultToCsvDecimalComma_Expect_CommaInNumbers", () => {
      const result = { columns: ["n", "t"], rows: [[3.5, "3.5"], [2, null]] };
      const punto = Utils.resultToCsv(result, { delimiter: ";", header: true });
      assertEqual(punto, "n;t\r\n3.5;3.5\r\n2;", "without decimal comma: full stop, and the texts untouched");
      const comma = Utils.resultToCsv(result, { delimiter: ";", header: true, decimalComma: true });
      assertEqual(comma, "n;t\r\n3,5;3.5\r\n2;", "with decimal comma: only the numbers change");
    });

    SelfTests.add("When_PageInfo_Expect_TotalsAndPageSize", () => {
      assertEqual(
        Utils.pageInfo(250, 0, 100),
        {
          page: 0,
          pages: 3,
          start: 1,
          end: 100,
          startIndex: 0,
          endIndex: 100,
          text: I18n.t("utils.rowsPageInfo", { start: 1, end: 100, total: 250, page: 1, pages: 3, perPage: 100 }),
        },
        "first page with totals and page size",
      );
      assertEqual(Utils.pageInfo(250, 9, 100).page, 2, "a page out of range is clamped to the last one");
      assertEqual(Utils.pageInfo(250, 2, 100).end, 250, "the last page trims the end");
      assertEqual(
        Utils.pageInfo(0, 0, 100).text,
        I18n.t("utils.zeroRowsPerPage", { perPage: 100 }),
        "no rows",
      );
      assertEqual(Utils.pageInfo(0, 0, 100).pages, 1, "there is always one page");
    });

    SelfTests.add("When_SettingsApply_Expect_PanelsSynced", () => {
      Settings.current.rowsPerPageTable = 50;
      Settings.current.rowsPerPageQuery = 25;
      Settings.current.importCsv.delimiter = ";";
      Settings.current.exportCsv.header = false;
      Settings.current.exportCsv.decimalComma = true;
      Settings.apply();
      assertEqual(Ui.state.pageSize, 50, "rows per page of tables");
      assertEqual(document.getElementById("import-separador").value, ";", "delimiter when importing");
      assertEqual(document.getElementById("csv-header").checked, false, "header when exporting");
      assertEqual(document.getElementById("csv-decimal-comma").checked, true, "decimal comma when exporting");
      Settings.reset();
      Settings.apply();
      assertEqual(Ui.state.pageSize, 200, "goes back to the default of tables");
      assertEqual(Settings.current.rowsPerPageQuery, 100, "default value of queries");
      assertEqual(document.getElementById("import-separador").value, "tab", "default delimiter when importing: Tab");
      assertEqual(document.getElementById("csv-separador").value, ";", "default delimiter when exporting: ;");
      assertEqual(document.getElementById("csv-header").checked, true, "default header");
      assertEqual(document.getElementById("csv-decimal-comma").checked, false, "decimals with a full stop by default");
    });

    SelfTests.add("When_ProjectSettings_Expect_SavedAndLoaded", () => {
      const project = {
        name: "with settings",
        tables: [],
        queries: [],
        settings: {
          language: "es",
          rowsPerPageTable: 30,
          rowsPerPageQuery: 40,
          pivotMaxMembers: 200,
          importCsv: { delimiter: ";", customDelimiter: "", header: false, skipInvalid: true },
          exportCsv: { delimiter: "otro", customDelimiter: "|", header: false, decimalComma: true },
        },
      };
      const ida = Persistence.parseProject(Persistence.serializeProject(project));
      assert(ida.ok, "valid project: " + JSON.stringify(ida.errors));
      assertEqual(ida.project.settings, project.settings, "the settings of the project go and come back");
      const withoutSettings = Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tables":[],"queries":[]}');
      assert(withoutSettings.ok, "valid project: " + JSON.stringify(withoutSettings.errors));
      assertEqual(withoutSettings.project.settings, DEFAULT_SETTINGS, "without settings → default values");
      const malos = Persistence.parseProject(JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "p",
        tables: [],
        queries: [],
        settings: { rowsPerPageTable: "muchas", importCsv: { delimiter: "?" } },
      }));
      assert(!malos.ok, "invalid settings must be rejected");
      assert(malos.errors.some((e) => e.includes("settings.rowsPerPageTable")), "error with the key: " + JSON.stringify(malos.errors));
      assert(malos.errors.some((e) => e.includes("settings.importCsv.delimiter")), "delimiter error: " + JSON.stringify(malos.errors));
    });

    SelfTests.add("When_DefaultSettings_Expect_TabImportAndSemicolonExport", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      assertEqual(DEFAULT_SETTINGS.importCsv.delimiter, "tab", "when importing, Tab by default");
      assertEqual(DEFAULT_SETTINGS.importCsv.customDelimiter, "", "no custom delimiter when importing");
      assertEqual(DEFAULT_SETTINGS.exportCsv.delimiter, ";", "when exporting, ; by default");
      assertEqual(DEFAULT_SETTINGS.exportCsv.decimalComma, false, "when exporting, decimals with a full stop by default");
      // A new project inherits those values in the panels.
      Store.replaceProject({ name: "Untitled", tables: [], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) });
      Settings.apply();
      assertEqual(document.getElementById("import-separador").value, "tab", "import panel on Tab");
      assertEqual(document.getElementById("csv-separador").value, ";", "CSV dialog on ;");
      // And they really work: with the default delimiter, a text with tabs is split into columns.
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "name\tage\nAna\t31\nLuis\t28", {
        fileName: "data pegados",
        baseName: "pasted",
        config: Settings.current.importCsv,
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].fields.map((f) => f.name), ["name", "age"], "two columns because of the tabs");
      assertEqual(project.tables[0].rows[0], { name: "Ana", age: 31 }, "values of the first row");
      Store.replaceProject(antes.project);
      UiProject.showName();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ShowWaitingWindow_Expect_SpinnerAppearsOnlyIfItLasts", () => {
      const dialog = document.getElementById("busy-overlay");
      // Run from its own button, the battery keeps this window open: the case
      // would be measuring the window of that run.
      if (dialog.open) {
        return;
      }
      assertEqual(dialog.open, false, "the waiting window starts closed");
      // Without awaiting: show() only waits for the browser to paint the spinner.
      Busy.show(I18n.t("busy.runningQuery", { name: "q1" }));
      assertEqual(dialog.open, true, "it opens while the work runs");
      assertEqual(
        document.getElementById("busy-message").textContent,
        I18n.t("busy.runningQuery", { name: "q1" }),
        "with the message of the work",
      );
      assertEqual(
        getComputedStyle(dialog).opacity,
        "0",
        "and it is not painted at once, so work that ends immediately does not make it flash",
      );
      const cancel = new Event("cancel", { cancelable: true });
      dialog.dispatchEvent(cancel);
      assertEqual(cancel.defaultPrevented, true, "Escape cannot close it while the work runs");
      Busy.hide();
      assertEqual(dialog.open, false, "it closes when the work ends");
    });

    SelfTests.add("When_ExportCsvClicked_Expect_PreviewWindowWithDownload", () => {
      assertEqual(document.getElementById("btn-ver-csv"), null, "the «See CSV» button is gone");
      document.getElementById("btn-exportar-csv").click();
      const dialogo = document.getElementById("dlg-csv");
      assertEqual(dialogo.open, true, "«Export CSV…» opens the preview in the pop-up");
      assert(document.getElementById("btn-descargar-csv") !== null, "the window has a «Download CSV» button");
      const box = document.getElementById("csv-decimal-comma");
      const header = document.getElementById("csv-header");
      const separador = document.getElementById("csv-separador");
      const previous = { separador: separador.value, header: header.checked, comma: box.checked };
      UiQueries.lastResult = { columns: ["n", "t"], rows: [[3.5, 3.5], [2, null]] };
      separador.value = ";";
      header.checked = true;
      box.checked = false;
      UiQueries.renderCsv();
      // The <textarea> normalises the line breaks of the value to LF.
      assertEqual(document.getElementById("query-csv-text").value, "n;t\n3.5;3.5\n2;", "preview with a decimal point");
      box.checked = true;
      UiQueries.renderCsv();
      assertEqual(document.getElementById("query-csv-text").value, "n;t\n3,5;3,5\n2;", "the decimal comma changes the numbers of the preview");
      separador.value = previous.separador;
      header.checked = previous.header;
      box.checked = previous.comma;
      UiQueries.closeCsv();
      assertEqual(dialogo.open, false, "it closes with “Close”");
      UiQueries.lastResult = null;
      UiQueries.renderCsv();
    });

    SelfTests.add("When_ExportCsvWithManyRows_Expect_EveryRowInTheBox", () => {
      const antes = { result: UiQueries.lastResult, header: document.getElementById("csv-header").checked };
      const header = document.getElementById("csv-header");
      UiQueries.lastResult = {
        columns: ["n"],
        rows: Array.from({ length: 1200 }, (_, i) => [i + 1]),
      };
      header.checked = false;
      UiQueries.renderCsv();
      const lines = document.getElementById("query-csv-text").value.split("\n");
      assertEqual(lines.length, 1200, "the box carries every row of the result, not only the first thousand");
      assertEqual(lines[lines.length - 1], "1200", "down to the last one");
      assertEqual(
        document.getElementById("query-csv-warning").textContent,
        I18n.t("misc.rowsCountDot", { count: 1200 }),
        "and the note counts them all, with no warning about a cap",
      );
      header.checked = true;
      UiQueries.renderCsv();
      assertEqual(document.getElementById("query-csv-text").value.split("\n").length, 1201, "with the header it is one line more");
      header.checked = antes.header;
      UiQueries.lastResult = antes.result;
      UiQueries.renderCsv();
    });

    SelfTests.add("When_ExportTableAsCSV_Expect_DataWithChosenOptions", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject({
        name: "table-csv",
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [
            { name: "code", description: null, type: "string" },
            { name: "capacity", description: null, type: "number" },
          ],
          rows: [{ code: "K-101", capacity: 60.5 }, { code: "K-102", capacity: 45 }],
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("classrooms");
      document.getElementById("btn-export-csv-table").click();
      const dialog = document.getElementById("dlg-table-csv");
      assertEqual(dialog.open, true, "the button opens the window");
      assertEqual(
        document.getElementById("dlg-table-csv-table").textContent,
        I18n.t("tableCsv.title", { name: "classrooms", rows: 2 }),
        "with the table and its row count",
      );
      const textarea = document.getElementById("table-csv-text");
      document.getElementById("table-csv-separador").value = ";";
      document.getElementById("table-csv-header").checked = true;
      document.getElementById("table-csv-decimal-comma").checked = false;
      UiTableCsv.render();
      assertEqual(textarea.value, "code;capacity\nK-101;60.5\nK-102;45", "the data with header and ;");

      document.getElementById("table-csv-separador").value = ",";
      document.getElementById("table-csv-header").checked = false;
      UiTableCsv.render();
      assertEqual(textarea.value, "K-101,60.5\nK-102,45", "without header and with ,");

      document.getElementById("table-csv-separador").value = ";";
      document.getElementById("table-csv-header").checked = true;
      document.getElementById("table-csv-decimal-comma").checked = true;
      UiTableCsv.render();
      assertEqual(textarea.value, "code;capacity\nK-101;60,5\nK-102;45", "the decimal comma changes the numbers of the preview");

      UiTableCsv.close();
      assertEqual(dialog.open, false, "it closes with “Close”");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    /** Runs `body` with the download and the waiting window stubbed and returns
     *  what would have been downloaded ({ fileName, text, mime }) or null. */
    const conDescargaSimulada = (body) => {
      const originalRun = Busy.run;
      const originalChunks = Utils.downloadChunks;
      let downloaded = null;
      Busy.run = (message, task) => task();
      Utils.downloadChunks = (fileName, chunks, mime) => {
        downloaded = { fileName, text: chunks.join(""), mime };
      };
      try {
        body();
      } finally {
        Busy.run = originalRun;
        Utils.downloadChunks = originalChunks;
      }
      return downloaded;
    };

    SelfTests.add("When_ExportTableJsonClicked_Expect_ArrayOfObjectsWithEveryRow", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      const rows = Array.from({ length: 1200 }, (_, index) => ({ code: `K-${index + 1}`, capacity: index }));
      Store.replaceProject({
        name: "table-json",
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [
            { name: "code", description: null, type: "string" },
            { name: "capacity", description: null, type: "number" },
          ],
          rows,
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("classrooms");
      const downloaded = conDescargaSimulada(() => document.getElementById("btn-export-json-table").click());
      assert(downloaded !== null, "the button downloads a file");
      assertEqual(downloaded.fileName, "classrooms.json", "with the name of the table");
      const esperado = rows.map((row) => ({ code: row.code, capacity: row.capacity }));
      assertEqual(JSON.parse(downloaded.text), esperado, "an array of objects with the field names as keys");
      assertEqual(JSON.parse(downloaded.text).length, 1200, "with every row of the table, not only the page on screen");
      assertEqual(downloaded.text, JSON.stringify(esperado, null, 2), "with two-space indentation");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ExportQueryJsonClicked_Expect_ArrayOfObjectsWithColumnNames", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        result: UiQueries.lastResult,
        page: UiQueries.page,
      };
      Store.replaceProject({
        name: "query-json",
        tables: [],
        queries: [{ name: "Ciudades", description: "", sql: "SELECT 1 AS one", assert: null }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      UiQueries.select("Ciudades");
      UiQueries.lastResult = { columns: ["n", "t"], rows: [[3.5, "a"], [2, null]] };
      const downloaded = conDescargaSimulada(() => document.getElementById("btn-export-json-query").click());
      assert(downloaded !== null, "the button downloads a file");
      assertEqual(downloaded.fileName, "ciudades.json", "with the name of the query");
      assertEqual(
        JSON.parse(downloaded.text),
        [{ n: 3.5, t: "a" }, { n: 2, t: null }],
        "an array of objects with the column names as keys, keeping null",
      );
      assertEqual(downloaded.text, JSON.stringify([{ n: 3.5, t: "a" }, { n: 2, t: null }], null, 2), "with two-space indentation");

      UiQueries.lastResult = antes.result;
      UiQueries.page = antes.page;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ExportQueryJsonWithoutResult_Expect_StatusExplains", () => {
      const antes = { result: UiQueries.lastResult, page: UiQueries.page };
      UiQueries.lastResult = null;
      const downloaded = conDescargaSimulada(() => document.getElementById("btn-export-json-query").click());
      assertEqual(downloaded, null, "nothing is downloaded");
      assertEqual(
        document.getElementById("status").textContent,
        I18n.t("queries.jsonRunBeforeExport"),
        "the message says the query has to be run first",
      );
      UiQueries.lastResult = antes.result;
      UiQueries.page = antes.page;
    });

    SelfTests.add("When_ExportTableCsvWithManyRows_Expect_EveryRowInTheBox", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        header: document.getElementById("table-csv-header").checked,
      };
      Store.replaceProject({
        name: "table-csv-larga",
        tables: [{
          name: "big",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "n", description: null, type: "number" }],
          rows: Array.from({ length: 1200 }, (_, i) => ({ n: i + 1 })),
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("big");
      document.getElementById("table-csv-header").checked = false;
      UiTableCsv.render();
      const lines = document.getElementById("table-csv-text").value.split("\n");
      assertEqual(lines.length, 1200, "the box carries every row of the table, not only the first thousand");
      assertEqual(lines[lines.length - 1], "1200", "down to the last one");
      assertEqual(
        document.getElementById("table-csv-warning").textContent,
        I18n.t("misc.rowsCountDot", { count: 1200 }),
        "and the note counts them all, with no warning about a cap",
      );
      document.getElementById("table-csv-header").checked = antes.header;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_NewTableWithIdField_Expect_RowsNumbered", () => {
      const table = Model.createTable("t", [{ name: "name" }]);
      Model.addRow(table, { name: "a" });
      Model.addRow(table, { name: "b" });
      Model.createIdField(table, "id");
      assertEqual(table.rows.map((row) => row.id), [1, 2], "consecutive ids");
      assertEqual(table.nextId, 3, "next id");
      assertEqual(table.fields[0].name, "id", "the id goes first");
      Model.addRow(table, { name: "c" });
      assertEqual(table.rows[2].id, 3, "id of the new row");
      assertEqual(table.nextId, 4, "next id after adding");
    });

    SelfTests.add("When_DeleteField_Expect_KeysRemoved", () => {
      const table = Model.createTable("t", [{ name: "a" }, { name: "b" }]);
      Model.addRow(table, { a: 1, b: 2 });
      Model.deleteField(table, "b");
      assertEqual(Object.keys(table.rows[0]), ["a"], "key removed from the rows");
      assertEqual(table.fields.map((f) => f.name), ["a"], "field removed");
    });

    SelfTests.add("When_RenameField_Expect_KeysRenamed", () => {
      const table = Model.createTable("t", [{ name: "a" }]);
      Model.addRow(table, { a: 7 });
      Model.renameField(table, "a", "b");
      assertEqual(table.rows[0], { b: 7 }, "keys renamed");
      assertEqual(table.fields[0].name, "b", "field renamed");
    });

    SelfTests.add("When_RenameColumnInSql_Expect_ColumnReferencesUpdated", () => {
      const sql = "SELECT name, UPPER(name) AS name FROM alumnos AS a WHERE a.name LIKE 'A%' OR name_completo = 'name'";
      assertEqual(
        SqlRename.renameColumn(sql, "name", "name_completo"),
        "SELECT name_completo, UPPER(name_completo) AS name FROM alumnos AS a WHERE a.name_completo LIKE 'A%' OR name_completo = 'name'",
        "the references to the column change, not the alias, the texts or the similar names",
      );
    });

    SelfTests.add("When_RenameColumnInSqlWithOutputAlias_Expect_AliasAndOrderKept", () => {
      assertEqual(
        SqlRename.renameColumn("SELECT surnames AS name FROM alumnos ORDER BY name", "name", "name_completo"),
        "SELECT surnames AS name FROM alumnos ORDER BY name",
        "the output alias and the ORDER BY that uses it stay as they are",
      );
      assertEqual(
        SqlRename.renameColumn("SELECT name AS alumno FROM alumnos ORDER BY name", "name", "name_completo"),
        "SELECT name_completo AS alumno FROM alumnos ORDER BY name_completo",
        "if the ORDER BY does not point at an alias, it follows the column",
      );
      assertEqual(
        SqlRename.renameColumn("SELECT name AS name FROM alumnos", "name", "name_completo"),
        "SELECT name_completo AS name FROM alumnos",
        "the column is renamed even if the alias repeats the old name",
      );
    });

    SelfTests.add("When_QueriesUsingFieldOrTable_Expect_OnlyTheOnesThatUseThem", () => {
      const project = {
        name: "t",
        testing: false,
        tables: [],
        queries: [
          { name: "field", description: "", sql: "SELECT code FROM classrooms", assert: null },
          { name: "alias", description: "", sql: "SELECT surnames AS code FROM teachers", assert: null },
          { name: "text", description: "", sql: "SELECT seats FROM classrooms WHERE code = 'code'", assert: null },
          { name: "table", description: "", sql: "SELECT name FROM classrooms", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      assertEqual(SqlRename.queriesUsingField(project, "code"), ["field", "text"], "the alias and the text do not count as uses of the column");
      assertEqual(SqlRename.queriesUsingTable(project, "classrooms"), ["field", "text", "table"], "the queries that read the table");
      assertEqual(SqlRename.queriesUsingField(project, "inexistente"), [], "no uses, empty list");
      assertEqual(SqlRename.listNames(["a", "b", "c", "d", "e", "f"]), "«a», «b», «c», «d», «e» and 1 more", "trimmed list");
    });

    SelfTests.add("When_DeleteFieldUsedByQueries_Expect_WarningWithNames", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
      };
      Store.replaceProject({
        name: "borrado",
        testing: false,
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }, { name: "seats", description: null, type: "number" }],
          rows: [{ code: "K-101", seats: 60 }],
        }],
        queries: [
          { name: "usa", description: "", sql: "SELECT code FROM classrooms", assert: null },
          { name: "otra", description: "", sql: "SELECT seats FROM classrooms", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Dialogs.log = [];
      Dialogs.answer = false;
      Ui.selectTable("classrooms");
      await Ui.deleteField(0);
      assertEqual(Dialogs.log.length, 1, "deleting asks for confirmation");
      assert(Dialogs.log[0].includes("«usa»"), "the warning names the query affected: " + Dialogs.log[0]);
      assert(!Dialogs.log[0].includes("«otra»"), "and not the ones that do not use the field");
      assertEqual(Store.project.tables[0].fields.length, 2, "cancelling deletes nothing");
      Dialogs.answer = true;
      await Ui.deleteField(0);
      assertEqual(Store.project.tables[0].fields.map((field) => field.name), ["seats"], "accepting deletes the field");
      assert(document.getElementById("status").textContent.includes("«usa»"), "the status records the orphan queries: " + document.getElementById("status").textContent);
      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DeleteTableUsedByQueries_Expect_WarningWithNames", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
      };
      Store.replaceProject({
        name: "borrado-table",
        testing: false,
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }],
          rows: [{ code: "K-101" }],
        }],
        queries: [
          { name: "usa", description: "", sql: "SELECT code FROM classrooms", assert: null },
          { name: "otra", description: "", sql: "SELECT 1 FROM otras", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Dialogs.log = [];
      Dialogs.answer = false;
      Ui.selectTable("classrooms");
      await Ui.deleteTable();
      assertEqual(Dialogs.log.length, 1, "deleting asks for confirmation");
      assert(Dialogs.log[0].includes("«usa»"), "the warning names the query affected: " + Dialogs.log[0]);
      assert(!Dialogs.log[0].includes("«otra»"), "and not the ones that do not use the table");
      assertEqual(Store.project.tables.length, 1, "cancelling deletes nothing");
      Dialogs.answer = true;
      await Ui.deleteTable();
      assertEqual(Store.project.tables.length, 0, "accepting deletes the table");
      assert(document.getElementById("status").textContent.includes("«usa»"), "the status records the orphan queries: " + document.getElementById("status").textContent);
      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameColumnInSqlWithSources_Expect_TablesAndAliasesKept", () => {
      assertEqual(
        SqlRename.renameColumn("SELECT name FROM name", "name", "titulo"),
        "SELECT titulo FROM name",
        "the table of the FROM is not touched",
      );
      assertEqual(
        SqlRename.renameColumn("SELECT * FROM campuses AS name, name AS s WHERE s.name IS NULL", "name", "titulo"),
        "SELECT * FROM campuses AS name, name AS s WHERE s.titulo IS NULL",
        "tables and aliases of the FROM are respected",
      );
      assertEqual(
        SqlRename.renameColumn("SELECT a.name FROM classrooms AS a INNER JOIN name AS b ON b.id = a.id", "name", "titulo"),
        "SELECT a.titulo FROM classrooms AS a INNER JOIN name AS b ON b.id = a.id",
        "the JOIN and its ON stay untouched",
      );
    });

    SelfTests.add("When_RenameColumnInSqlWithRightJoin_Expect_JoinKept", () => {
      assertEqual(
        SqlRename.renameColumn("SELECT b.name FROM classrooms AS a RIGHT JOIN name AS b ON b.id = a.id", "name", "titulo"),
        "SELECT b.titulo FROM classrooms AS a RIGHT JOIN name AS b ON b.id = a.id",
        "the RIGHT JOIN and its table are not mistaken for aliases",
      );
    });

    SelfTests.add("When_RenameColumnInSqlWithBrackets_Expect_BracketsKept", () => {
      assertEqual(
        SqlRename.renameColumn("SELECT [importe neto] FROM sales", "importe neto", "importe_bruto"),
        "SELECT [importe_bruto] FROM sales",
        "a name in brackets stays in brackets",
      );
      assertEqual(
        SqlRename.renameColumn("SELECT surnames FROM alumnos", "name", "razon_social"),
        "SELECT surnames FROM alumnos",
        "another name is not touched",
      );
      assertEqual(
        SqlRename.renameColumn("-- name\nSELECT name FROM t", "name", "titulo"),
        "-- name\nSELECT titulo FROM t",
        "the comment is not touched",
      );
    });

    SelfTests.add("When_RenameTableInSql_Expect_SourcesAndQualifiersUpdated", () => {
      assertEqual(
        SqlRename.renameTable("SELECT classrooms.code FROM classrooms WHERE classrooms.capacity > 20", "classrooms", "salas"),
        "SELECT salas.code FROM salas WHERE salas.capacity > 20",
        "the FROM and the qualified columns change",
      );
      assertEqual(
        SqlRename.renameTable("SELECT a.code FROM classrooms AS a", "classrooms", "salas"),
        "SELECT a.code FROM salas AS a",
        "the alias of the query is not touched",
      );
      assertEqual(
        SqlRename.renameTable("SELECT b.name FROM classrooms AS a INNER JOIN buildings AS b ON b.id = a.id", "classrooms", "salas"),
        "SELECT b.name FROM salas AS a INNER JOIN buildings AS b ON b.id = a.id",
        "only the renamed table changes",
      );
      assertEqual(
        SqlRename.renameTable("SELECT b.name FROM classrooms AS a RIGHT JOIN buildings AS b ON b.id = a.id", "buildings", "edificios"),
        "SELECT b.name FROM classrooms AS a RIGHT JOIN edificios AS b ON b.id = a.id",
        "the table after a RIGHT JOIN changes too",
      );
      assertEqual(
        SqlRename.renameTable("SELECT * FROM campuses, classrooms WHERE classrooms.id = campuses.id", "classrooms", "salas"),
        "SELECT * FROM campuses, salas WHERE salas.id = campuses.id",
        "with commas the table is found too",
      );
      assertEqual(
        SqlRename.renameTable("SELECT classrooms FROM classrooms", "classrooms", "salas"),
        "SELECT classrooms FROM salas",
        "a column with the name of the table is not touched",
      );
      assertEqual(
        SqlRename.renameTable("SELECT 'classrooms' FROM classrooms -- classrooms", "classrooms", "salas"),
        "SELECT 'classrooms' FROM salas -- classrooms",
        "texts and comments untouched",
      );
      assertEqual(
        SqlRename.renameTable("SELECT classrooms.code FROM x AS classrooms", "classrooms", "salas"),
        "SELECT classrooms.code FROM x AS classrooms",
        "if «classrooms» is an alias of the query, it is not the renamed table",
      );
    });

    SelfTests.add("When_RenameTableInProject_Expect_QueriesUpdated", () => {
      const project = {
        name: "t",
        testing: false,
        tables: [],
        queries: [
          { name: "usa", description: "", sql: "SELECT code FROM classrooms", assert: null },
          { name: "cualifica", description: "", sql: "SELECT classrooms.seats FROM classrooms", assert: null },
          { name: "otra", description: "", sql: "SELECT name FROM buildings", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const changed = SqlRename.renameTableInProject(project, "classrooms", "salas");
      assertEqual(changed, 2, "only the queries that use the table change");
      assertEqual(project.queries[0].sql, "SELECT code FROM salas", "the table of the FROM is updated");
      assertEqual(project.queries[1].sql, "SELECT salas.seats FROM salas", "and the qualified columns too");
      assertEqual(project.queries[2].sql, "SELECT name FROM buildings", "the others are not touched");
    });

    SelfTests.add("When_RenameTableFromToolbar_Expect_QueriesAndEditorUpdated", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "renombrado-table",
        testing: false,
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }],
          rows: [{ code: "K-101" }],
        }],
        queries: [
          { name: "q1", description: "", sql: "SELECT classrooms.code FROM classrooms", assert: null },
          { name: "q2", description: "", sql: "SELECT 1 FROM otras", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.state.activeQuery = "q1";
      Ui.selectTable("classrooms");
      document.getElementById("table-name").value = "Salas 2026";
      Ui.renameTable();
      assertEqual(Store.project.tables[0].name, "salas_2026", "the name is normalised as usual");
      assertEqual(Store.project.queries[0].sql, "SELECT salas_2026.code FROM salas_2026", "the query follows the new table");
      assertEqual(Store.project.queries[1].sql, "SELECT 1 FROM otras", "the query that does not use it does not change");
      assertEqual(document.getElementById("query-sql").value, "SELECT salas_2026.code FROM salas_2026", "the editor does not keep the old text");
      assert(document.getElementById("status").textContent.includes("1 query updated"), "the status says so: " + document.getElementById("status").textContent);
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameColumnInProject_Expect_OnlyUsedQueriesUpdated", () => {
      const table = Model.createTable("classrooms", [{ name: "code" }, { name: "seats" }]);
      const project = {
        name: "t",
        testing: false,
        tables: [table],
        queries: [
          { name: "usa", description: "", sql: "SELECT code FROM classrooms WHERE code LIKE 'K%'", assert: null },
          { name: "no-usa", description: "", sql: "SELECT seats FROM classrooms", assert: null },
          { name: "literal", description: "", sql: "SELECT seats FROM classrooms WHERE code = 'code'", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const changed = SqlRename.renameColumnInProject(project, table, "code", "code_classroom");
      assertEqual(changed, 2, "only the queries that cite the column count");
      assertEqual(project.queries[0].sql, "SELECT code_classroom FROM classrooms WHERE code_classroom LIKE 'K%'", "the one that uses it is updated");
      assertEqual(project.queries[1].sql, "SELECT seats FROM classrooms", "the one that does not use it does not change");
      assertEqual(project.queries[2].sql, "SELECT seats FROM classrooms WHERE code_classroom = 'code'", "the literal is respected");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_AssertColumnsAligned", () => {
      const project = {
        name: "t",
        testing: true,
        tables: [Model.createTable("classrooms", [{ name: "code" }, { name: "capacity", type: "number" }])],
        queries: [{
          name: "q",
          description: "",
          sql: "SELECT code, capacity FROM classrooms",
          assert: { columns: ["code", "capacity"], rows: [["K-101", 60]], rowCount: null, ignoreOrder: false },
        }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const changed = SqlRename.renameColumnInProject(project, "classrooms", "capacity", "seats_max");
      assertEqual(changed, 1, "one query updated");
      assertEqual(project.queries[0].sql, "SELECT code, seats_max FROM classrooms", "the SQL follows the field");
      assertEqual(project.queries[0].assert.columns, ["code", "seats_max"], "the asserted names follow the field");
      assertEqual(project.queries[0].assert.rows, [["K-101", 60]], "the asserted values are not touched");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_OtherTablesKeepTheirSameNamedColumn", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "empleados", description: "", sql: "SELECT name FROM employees", assert: null },
        { name: "departamentos", description: "", sql: "SELECT name FROM departments", assert: null },
        { name: "ambas", description: "", sql: "SELECT employees.name, departments.name FROM employees, departments", assert: null },
        { name: "cualificada", description: "", sql: "SELECT departments.name FROM departments", assert: null },
        { name: "otra-tabla", description: "", sql: "SELECT name FROM departments WHERE name = 'name'", assert: null },
      ];
      const changed = SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(changed, 2, "only the queries that read that column of that table change");
      assertEqual(project.queries[0].sql, "SELECT nombre FROM employees", "the table of the field follows");
      assertEqual(project.queries[1].sql, "SELECT name FROM departments", "the other table keeps its field");
      assertEqual(
        project.queries[2].sql,
        "SELECT employees.nombre, departments.name FROM employees, departments",
        "in a query that reads both, only the column of the renamed table changes, and its table is kept",
      );
      assertEqual(project.queries[3].sql, "SELECT departments.name FROM departments", "a qualified name of another table is left alone");
      assertEqual(project.queries[4].sql, "SELECT name FROM departments WHERE name = 'name'", "nor the other table nor the text");
      Model.renameField(project.tables[0], "name", "nombre");
      const ambas = SqlEngine.runSafe(project.queries[2].sql, project);
      assert(ambas.ok, "the query that reads both tables runs: " + (ambas.error && ambas.error.message));
      assertEqual(ambas.result.columns, ["nombre", "name"], "with the name of each table");
      assert(SqlEngine.runSafe(project.queries[1].sql, project).ok, "and the query of the other table still runs");
      assert(SqlEngine.runSafe(project.queries[4].sql, project).ok, "as the one that filters it");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_OtherTablesAssertKept", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "empleados", description: "", sql: "SELECT name FROM employees",
          assert: { columns: ["name"], rows: [["Ana"]], rowCount: null, ignoreOrder: false } },
        { name: "departamentos", description: "", sql: "SELECT name FROM departments",
          assert: { columns: ["name"], rows: [["Sales"]], rowCount: null, ignoreOrder: false } },
        { name: "alias", description: "", sql: "SELECT name AS name FROM employees",
          assert: { columns: ["name"], rows: [["Ana"]], rowCount: null, ignoreOrder: false } },
      ];
      SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(project.queries[0].assert.columns, ["nombre"], "the assert of the field follows");
      assertEqual(project.queries[1].assert.columns, ["name"], "the assert of the other table does not");
      assertEqual(project.queries[2].sql, "SELECT nombre AS name FROM employees", "the expression follows, the alias stays");
      assertEqual(project.queries[2].assert.columns, ["name"], "and the assert keeps the alias name");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_StarAssertFollows", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "estrella", description: "", sql: "SELECT * FROM employees",
          assert: { columns: ["name", "age"], rows: [["Ana", 31]], rowCount: null, ignoreOrder: false } },
        { name: "estrella-dep", description: "", sql: "SELECT * FROM departments",
          assert: { columns: ["name", "manager"], rows: [["Sales", "Ana"]], rowCount: null, ignoreOrder: false } },
      ];
      const changed = SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(changed, 1, "only the query whose asserted names change is counted");
      assertEqual(project.queries[0].sql, "SELECT * FROM employees", "the star writes no column name");
      assertEqual(project.queries[0].assert.columns, ["nombre", "age"], "but the asserted names follow the field");
      assertEqual(project.queries[1].assert.columns, ["name", "manager"], "and the ones of the other table stay");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_ParametersOfOtherTablesKept", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "con-parametro", description: "", sql: "SELECT name FROM employees WHERE name IN {{ SELECT name FROM departments }}", assert: null },
      ];
      const changed = SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(changed, 1, "the query changes");
      assertEqual(
        project.queries[0].sql,
        "SELECT nombre FROM employees WHERE nombre IN {{ SELECT name FROM departments }}",
        "the SELECT written in the parameter keeps the column of the other table",
      );
    });

    SelfTests.add("When_RenameColumnInProject_Expect_DerivedTableFollows", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "derivada", description: "", sql: "SELECT name FROM (SELECT name FROM employees) AS t", assert: null },
      ];
      const changed = SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(changed, 1, "the query changes");
      assertEqual(
        project.queries[0].sql,
        "SELECT nombre FROM (SELECT nombre FROM employees) AS t",
        "the derived table and the reference to its column follow",
      );
      Model.renameField(project.tables[0], "name", "nombre");
      assert(SqlEngine.runSafe(project.queries[0].sql, project).ok, "and it still runs");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_QualifiedNameKeepsItsTable", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "cualificada", description: "", sql: "SELECT employees.name FROM employees ORDER BY employees.name", assert: null },
        { name: "union", description: "", sql: "SELECT name FROM employees UNION SELECT name FROM departments ORDER BY name", assert: null },
      ];
      SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(
        project.queries[0].sql,
        "SELECT employees.nombre FROM employees ORDER BY employees.nombre",
        "only the column changes: the table that qualifies it stays",
      );
      assertEqual(
        project.queries[1].sql,
        "SELECT nombre FROM employees UNION SELECT name FROM departments ORDER BY nombre",
        "the ORDER BY of the set operation follows the name of the result",
      );
      Model.renameField(project.tables[0], "name", "nombre");
      assert(SqlEngine.runSafe(project.queries[1].sql, project).ok, "and the set operation still runs");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_AliasesAndBracketsRespected", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "alias", description: "", sql: "SELECT age AS name FROM employees ORDER BY name", assert: null },
        { name: "columna", description: "", sql: "SELECT name AS alumno FROM employees ORDER BY name", assert: null },
        { name: "cualificada", description: "", sql: "SELECT employees.name FROM employees", assert: null },
      ];
      SqlRename.renameColumnInProject(project, project.tables[0], "name", "name completo");
      assertEqual(project.queries[0].sql, "SELECT age AS name FROM employees ORDER BY name", "the output alias and the ORDER BY that uses it stay");
      assertEqual(
        project.queries[1].sql,
        "SELECT [name completo] AS alumno FROM employees ORDER BY [name completo]",
        "the column follows and goes between brackets, the alias does not change",
      );
      assertEqual(project.queries[2].sql, "SELECT employees.[name completo] FROM employees", "a qualified reference keeps its table");
      Model.renameField(project.tables[0], "name", "name completo");
      assert(SqlEngine.runSafe(project.queries[2].sql, project).ok, "and it still runs");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_QueryReadAsTableFollows", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "vista", description: "", sql: "SELECT name FROM employees", assert: null },
        { name: "lee_vista", description: "", sql: "SELECT name FROM vista", assert: null },
        { name: "vista_alias", description: "", sql: "SELECT age AS name FROM employees", assert: null },
        { name: "lee_vista_alias", description: "", sql: "SELECT name FROM vista_alias", assert: null },
      ];
      const changed = SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(project.queries[0].sql, "SELECT nombre FROM employees", "the query read as a table follows");
      assertEqual(project.queries[1].sql, "SELECT nombre FROM vista", "and the one that reads it, because its column changes name");
      assertEqual(project.queries[2].sql, "SELECT age AS name FROM employees", "the alias keeps its own name");
      assertEqual(project.queries[3].sql, "SELECT name FROM vista_alias", "so the query that reads the aliased view does not change");
      assertEqual(changed, 2, "only the two queries whose text changes are counted");
      Model.renameField(project.tables[0], "name", "nombre");
      assert(SqlEngine.runSafe(project.queries[1].sql, project).ok, "the query over the view runs");
      assert(SqlEngine.runSafe(project.queries[3].sql, project).ok, "and the one over the aliased view");
    });

    SelfTests.add("When_RenameColumnInProject_Expect_QueryReadAsTableOfAnotherTableKept", () => {
      const project = buildSqlTestProject();
      project.queries = [
        { name: "vista_dep", description: "", sql: "SELECT name FROM departments", assert: null },
        { name: "lee_vista_dep", description: "", sql: "SELECT name FROM vista_dep", assert: null },
      ];
      const changed = SqlRename.renameColumnInProject(project, project.tables[0], "name", "nombre");
      assertEqual(changed, 0, "nothing changes");
      assertEqual(project.queries[0].sql, "SELECT name FROM departments", "the view of the other table keeps its column");
      assertEqual(project.queries[1].sql, "SELECT name FROM vista_dep", "and the query that reads it");
    });

    SelfTests.add("When_RenameFieldFromDialog_Expect_QueriesAndEditorUpdated", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "renombrado",
        testing: false,
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }, { name: "seats", description: null, type: "number" }],
          rows: [{ code: "K-101", seats: 60 }],
        }],
        queries: [
          { name: "q1", description: "", sql: "SELECT code FROM classrooms", assert: null },
          { name: "q2", description: "", sql: "SELECT seats FROM classrooms", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.state.activeQuery = "q1";
      Ui.selectTable("classrooms");
      Ui.renderFields(Model.findTable(Store.project, "classrooms"));
      const input = document.querySelector("#table-fields input.field-name");
      input.value = "code_classroom";
      Ui.commitFieldName(input);
      assertEqual(Store.project.queries[0].sql, "SELECT code_classroom FROM classrooms", "the query that used the field follows the rename");
      assertEqual(Store.project.queries[1].sql, "SELECT seats FROM classrooms", "the other query is left alone");
      assertEqual(document.getElementById("query-sql").value, "SELECT code_classroom FROM classrooms", "the editor does not keep the old text");
      assert(document.getElementById("status").textContent.includes("1 query updated"), "the status says so: " + document.getElementById("status").textContent);
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameFieldFromDialog_Expect_OtherTablesSameNamedFieldKept", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "renombrado",
        testing: false,
        tables: [
          {
            name: "employees",
            description: "",
            idField: null,
            nextId: 2,
            fields: [{ name: "name", description: null, type: "string" }],
            rows: [{ name: "Ana" }],
          },
          {
            name: "departments",
            description: "",
            idField: null,
            nextId: 2,
            fields: [{ name: "name", description: null, type: "string" }],
            rows: [{ name: "Sales" }],
          },
        ],
        queries: [
          { name: "q1", description: "", sql: "SELECT name FROM employees", assert: null },
          { name: "q2", description: "", sql: "SELECT name FROM departments", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.state.activeQuery = "q1";
      Ui.selectTable("employees");
      Ui.renderFields(Model.findTable(Store.project, "employees"));
      const input = document.querySelector("#table-fields input.field-name");
      input.value = "nombre";
      Ui.commitFieldName(input);
      assertEqual(Store.project.queries[0].sql, "SELECT nombre FROM employees", "the query of that table follows the rename");
      assertEqual(Store.project.queries[1].sql, "SELECT name FROM departments", "the query of the other table keeps its column");
      assertEqual(
        Model.findTable(Store.project, "employees").fields.map((field) => field.name),
        ["nombre"],
        "the field of the table is renamed",
      );
      assertEqual(
        Model.findTable(Store.project, "departments").fields.map((field) => field.name),
        ["name"],
        "the field of the other table is not",
      );
      assert(document.getElementById("status").textContent.includes("1 query updated"), "the status counts only that one: " + document.getElementById("status").textContent);
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_TableNameCollides_Expect_Suffix", () => {
      const project = { tables: [Model.createTable("employees", [])] };
      assertEqual(Model.uniqueTableName(project, "employees"), "employees_2", "suffix");
      assertEqual(Model.uniqueTableName(project, "otros"), "otros", "without collision");
    });

    SelfTests.add("When_MergeTables_Expect_UnionOfFieldsAndConcatenatedRows", () => {
      const first = {
        name: "first",
        description: "",
        idField: null,
        nextId: 1,
        fields: [
          { name: "id", description: null, type: "number" },
          { name: "name", description: "Name in the first table", type: "string" },
        ],
        rows: [{ id: 1, name: "Ana" }],
      };
      const second = {
        name: "second",
        description: "",
        idField: null,
        nextId: 1,
        fields: [
          { name: "name", description: "Name in the second table", type: "number" },
          { name: "age", description: null, type: "number" },
        ],
        rows: [{ name: "Luis", age: 30 }],
      };
      const merged = Model.mergeTables("merged", [first, second]);
      assertEqual(merged.fields.map((field) => field.name), ["id", "name", "age"], "union in order of first appearance");
      const name = merged.fields.find((field) => field.name === "name");
      assertEqual(name.description, "Name in the first table", "the definition comes from the first table that has the field");
      assertEqual(name.type, "string", "including its type");
      assertEqual(merged.rows, [{ id: 1, name: "Ana", age: null }, { id: null, name: "Luis", age: 30 }], "rows concatenated with null for missing fields");
      assertEqual(merged.idField, null, "the result has no auto-increment ID field");
      assertEqual(first.rows.length, 1, "the source tables are not changed");
    });

    SelfTests.add("When_TableFromResult_Expect_ColumnsRowsAndTypes", () => {
      const table = Model.tableFromResult(
        "result",
        ["a", "b", "a", ""],
        [[1, "x", 2, true], [3, null, 4, false]],
      );
      assertEqual(table.name, "result", "the name is kept");
      assertEqual(table.fields.map((field) => field.name), ["a", "b", "a_2", "c4"], "repeated and empty names are made unique");
      assertEqual(table.fields.map((field) => field.type), ["number", "string", "number", "boolean"], "types inferred from the values");
      assertEqual(
        table.rows,
        [{ a: 1, b: "x", a_2: 2, c4: true }, { a: 3, b: null, a_2: 4, c4: false }],
        "the rows keep the values by position",
      );
      assertEqual(table.idField, null, "it has no auto-increment ID field");
    });

    /* --- Cases T3: persistence ------------------------------------------ */

    SelfTests.add("When_SerializeThenParse_Expect_EqualProject", () => {
      const project = {
        name: "test",
        tables: [{
          name: "t",
          description: "desc",
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null }],
          rows: [{ a: 1 }],
        }],
        queries: [{
          name: "q",
          description: "d",
          sql: "SELECT * FROM t",
          assert: { columns: ["a"], rows: [[1]], rowCount: 1, ignoreOrder: false },
        }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const result = Persistence.parseProject(Persistence.serializeProject(project));
      assert(result.ok, "the project must be valid: " + JSON.stringify(result.errors));
      assertEqual(result.project, project, "round trip");
      assert(!Persistence.serializeProject(project).includes('"testing"'), "test mode is no longer written: it is worked out from the queries");
      assertEqual(Model.isTestProject(result.project), true, "and it is worked out from the assert of its query");
    });

    SelfTests.add("When_ScriptSerializedAndParsed_Expect_Kept", () => {
      const script = {
        name: "por_ciudad",
        description: "Counts the rows by city",
        code: "return tables[\"people\"].map((row) => row.city);",
      };
      const project = {
        name: "scripts",
        tables: [],
        queries: [],
        scripts: [script],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const text = Persistence.serializeProject(project);
      assert(text.includes('"scripts"'), "the script list is written");
      const result = Persistence.parseProject(text);
      assert(result.ok, "the project must be valid: " + JSON.stringify(result.errors));
      assertEqual(result.project.scripts, [script], "the script is kept value by value");
      assertEqual(Persistence.serializeProject(Persistence.parseProject(text).project), text, "the file does not change when it is written again");
    });

    SelfTests.add("When_QueryAndScriptWithKeywords_Expect_SerializedAndNormalised", () => {
      const project = {
        name: "keywords",
        tables: [],
        queries: [{ name: "q", description: "", sql: "SELECT 1", assert: null, keywords: ["uno", "Dos", "uno"] }],
        scripts: [{ name: "s", description: "", code: "return [];", keywords: ["js", " datos ", "JS"] }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const text = Persistence.serializeProject(project);
      assert(text.includes('"keywords"'), "the keywords are written");
      const result = Persistence.parseProject(text);
      assert(result.ok, "the project must be valid: " + JSON.stringify(result.errors));
      assertEqual(result.project.queries[0].keywords, ["uno", "Dos"], "the query keywords are trimmed and deduplicated");
      assertEqual(result.project.scripts[0].keywords, ["js", "datos"], "the script keywords are trimmed and deduplicated");
      assertEqual(
        Persistence.serializeProject(result.project),
        text,
        "the file does not change when it is written again",
      );
    });

    SelfTests.add("When_KeywordsIsNotAListOfTexts_Expect_LoadError", () => {
      const badQuery = Persistence.parseProject(JSON.stringify({
        format: Persistence.FORMAT,
        version: Persistence.VERSION,
        name: "keywords",
        tables: [],
        queries: [{ name: "q", description: "", sql: "SELECT 1", keywords: "uno" }],
      }));
      assert(!badQuery.ok, "a keywords value that is not a list is rejected");
      assert(
        badQuery.errors.some((error) => error.includes("keywords")),
        "the error names the keywords: " + JSON.stringify(badQuery.errors),
      );
      const badScript = Persistence.parseProject(JSON.stringify({
        format: Persistence.FORMAT,
        version: Persistence.VERSION,
        name: "keywords",
        tables: [],
        queries: [],
        scripts: [{ name: "s", description: "", code: "return [];", keywords: [1] }],
      }));
      assert(!badScript.ok, "a keyword that is not text is rejected");
      assert(
        badScript.errors.some((error) => error.includes("keywords")),
        "the error names the keywords: " + JSON.stringify(badScript.errors),
      );
    });

    SelfTests.add("When_ScriptWithLegacySource_Expect_SourceDropped", () => {
      const project = {
        name: "scripts",
        tables: [],
        queries: [],
        scripts: [{
          name: "old",
          description: "",
          code: "return [];",
          source: { kind: "table", name: "people" },
        }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const result = Persistence.parseProject(Persistence.serializeProject(project));
      assert(result.ok, "the project must be valid: " + JSON.stringify(result.errors));
      assertEqual(result.project.scripts[0].source, undefined, "the old source key is not kept");
      assert(!Persistence.serializeProject(result.project).includes('"source"'), "and it is not written again");
    });

    SelfTests.add("When_ScriptWithUnknownLegacySource_Expect_Ignored", () => {
      const result = Persistence.parseProject(JSON.stringify({
        format: Persistence.FORMAT,
        version: Persistence.VERSION,
        name: "scripts",
        tables: [],
        queries: [],
        scripts: [{ name: "bad", description: "", code: "return [];", source: { kind: "field", name: "x" } }],
      }));
      assertEqual(result.ok, true, "the old source is ignored, whatever it was");
      assertEqual(result.project.scripts[0].source, undefined, "no source is kept");
    });

    SelfTests.add("When_RenamingInScripts_Expect_LiteralRefsFollow", () => {
      const project = {
        tables: [{ name: "people" }],
        queries: [{ name: "adults", sql: "SELECT 1" }],
        scripts: [
          { name: "s", description: "", code: "return tables[\"people\"];" },
          { name: "q", description: "", code: "return queries[\"adults\"]();" },
          { name: "r", description: "", code: "return scripts[\"s\"]();" },
        ],
      };
      assertEqual(ProjectGraph.renameScriptRefs(project, "table", "people", "staff"), 1, "the table reference is updated");
      assertEqual(project.scripts[0].code, "return tables[\"staff\"];", "and points at the new table");
      assertEqual(project.scripts[1].code, "return queries[\"adults\"]();", "the query reference is left alone");
      assertEqual(ProjectGraph.renameScriptRefs(project, "query", "adults", "grown_ups"), 1, "the query reference is updated");
      assertEqual(project.scripts[1].code, "return queries[\"grown_ups\"]();", "and points at the new query");
      assertEqual(ProjectGraph.renameScriptRefs(project, "script", "s", "s2"), 1, "the script reference is updated");
      assertEqual(project.scripts[0].code, "return tables[\"staff\"];", "the table reference is untouched");
      assertEqual(project.scripts[2].code, "return scripts[\"s2\"]();", "and points at the new script");
      assertEqual(ProjectGraph.renameScriptRefs(project, "query", "gone", "other"), 0, "an unrelated name changes nothing");
    });

    SelfTests.add("When_QueryReadsScript_Expect_ResultRows", () => {
      const project = {
        name: "scripts-as-tables",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [
            { name: "id", description: null, type: "number" },
            { name: "name", description: null, type: "string" },
          ],
          rows: [{ id: 1, name: "a" }, { id: 2, name: "b" }],
        }],
        queries: [{ name: "q", description: "", sql: "SELECT name FROM s ORDER BY name", assert: null }],
        scripts: [{ name: "s", description: "", code: "return tables[\"t\"].filter((row) => row.id > 1);" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      assertEqual(
        ProjectGraph.sourcesOf(project, "query", "q"),
        [{ kind: "script", name: "s" }],
        "the graph sees the script as the source of the query",
      );
      assertEqual(
        ProjectGraph.dependentsOf(project, "script", "s"),
        [{ kind: "query", name: "q" }],
        "and the query as its dependent",
      );
      const outcome = SqlEngine.runSafe("SELECT name FROM s ORDER BY name", project);
      assert(outcome.ok, "a query can read a script as a table: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.columns, ["name"], "the columns come from the script result");
      assertEqual(outcome.result.rows, [["b"]], "and so do the rows");
    });

    SelfTests.add("When_ScriptReadsScriptAndQuery_Expect_ChainRuns", () => {
      const project = {
        name: "script-chain",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [{ id: 1 }, { id: 2 }, { id: 3 }],
        }],
        queries: [{ name: "q", description: "", sql: "SELECT id FROM t WHERE id > 1", assert: null }],
        scripts: [
          { name: "base", description: "", code: "return tables[\"t\"];" },
          { name: "from_query", description: "", code: "return queries[\"q\"]();" },
          { name: "derived", description: "", code: "return scripts[\"base\"]().filter((row) => row.id > 1);" },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const fromQuery = ScriptRunner.executeSync(project.scripts[1], project);
      assert(fromQuery.ok, "the script calls a saved query: " + (fromQuery.error && fromQuery.error.message));
      assertEqual(fromQuery.result.rows, [[2], [3]], "with the rows of the query");
      const derived = ScriptRunner.executeSync(project.scripts[2], project);
      assert(derived.ok, "the script calls another script: " + (derived.error && derived.error.message));
      assertEqual(derived.result.rows, [[2], [3]], "with the rows of the other script");
    });

    SelfTests.add("When_ScriptsReadEachOtherInACircle_Expect_ErrorWithChain", () => {
      const project = {
        name: "script-cycle",
        tables: [],
        queries: [],
        scripts: [
          { name: "a", description: "", code: "return scripts[\"b\"]();" },
          { name: "b", description: "", code: "return scripts[\"a\"]();" },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const outcome = ScriptRunner.executeSync(project.scripts[0], project);
      assert(!outcome.ok, "the circle is stopped");
      assert(outcome.error.message.includes("a → b → a") || outcome.error.message.includes("b → a → b"), "the chain is shown: " + outcome.error.message);
    });

    SelfTests.add("When_RenameScriptUsedByQueryAndScript_Expect_RefsFollow", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject({
        name: "rename-script",
        tables: [],
        queries: [{ name: "q", description: "", sql: "SELECT * FROM s", assert: null }],
        scripts: [
          { name: "s", description: "", code: "return [];" },
          { name: "other", description: "", code: "return scripts[\"s\"]();" },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        UiScripts.select("s");
        Store.dirty = false;
        const input = document.getElementById("script-name");
        input.value = "s2";
        input.dispatchEvent(new Event("change"));
        assertEqual(Store.project.queries[0].sql, "SELECT * FROM s2", "the query that reads it follows the new name");
        assertEqual(Store.project.scripts[1].code, "return scripts[\"s2\"]();", "and so does the other script");
      } finally {
        Store.replaceProject(before.project);
        Ui.state.activeScript = null;
        Ui.showView("vacio");
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_ScriptIsReadByQuery_Expect_ViewMarkAndLinkButtons", () => {
      const before = { project: Utils.cloneJson(Store.project), view: Ui.state.view, query: Ui.state.activeQuery, script: Ui.state.activeScript };
      Store.replaceProject({
        name: "script-view",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [{ id: 1 }],
        }],
        queries: [{ name: "q", description: "", sql: "SELECT id FROM s", assert: null }],
        scripts: [{ name: "s", description: "", code: "return tables[\"t\"];" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        UiScripts.select("s");
        const item = document.querySelector("#list-queries li[data-kind=\"script\"][data-name=\"s\"]");
        assertEqual(item.querySelector(".mark-view").textContent, "view", "the script carries the view mark");
        assertEqual(document.getElementById("btn-script-sources").hidden, false, "the data sources button shows");
        assertEqual(document.getElementById("btn-script-readers").hidden, false, "the dependents button shows");
        document.getElementById("btn-script-sources").click();
        assertEqual(
          getComputedStyle(document.getElementById("related-popup")).display,
          "flex",
          "the data sources list is visible from the script view",
        );
        assertEqual(
          [...document.querySelectorAll("#related-popup .related-pick")].map((button) => button.dataset.name).join("|"),
          "t",
          "the table source is listed",
        );
        UiDataLinks.hide();
        document.getElementById("btn-script-readers").click();
        assertEqual(
          [...document.querySelectorAll("#related-popup .related-pick")].map((button) => button.dataset.name).join("|"),
          "q",
          "the query that reads it is listed",
        );
        document.querySelector("#related-popup .related-pick").click();
        assertEqual(Ui.state.view, "query", "picking it opens the query");
      } finally {
        UiDataLinks.hide();
        Store.replaceProject(before.project);
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
      }
    });

    SelfTests.add("When_SearchKeywords_ExpectMatchingObjectsAndOpen", () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        view: Ui.state.view,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
        dirty: Store.dirty,
      };
      Store.replaceProject({
        name: "keyword-search",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [{ id: 1 }],
        }, {
          name: "personas",
          description: "Datos de clientes",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [{ id: 1 }],
        }],
        queries: [
          { name: "ventas_2026", description: "", sql: "SELECT id FROM t", keywords: ["ventas", "2026"] },
          { name: "stock", description: "Existencias del almacén", sql: "SELECT id FROM t", keywords: ["inventario"] },
        ],
        scripts: [
          { name: "informe", description: "", code: "return [];", keywords: ["ventas", "informe"] },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        Ui.renderAll();
        assert(
          document.getElementById("btn-keyword-search").closest("#header"),
          "the button that opens the keyword search lives in the top bar",
        );
        document.getElementById("btn-keyword-search").click();
        assertEqual(document.getElementById("dlg-keyword-search").open, true, "the search window opens");
        const input = document.getElementById("keyword-search-input");
        input.value = "ventas";
        input.dispatchEvent(new Event("input"));
        const rows = [...document.querySelectorAll("#keyword-search-results button[data-name]")];
        assertEqual(
          rows.map((row) => `${row.dataset.kind}:${row.dataset.name}`),
          ["script:informe", "query:ventas_2026"],
          "the query and the script with that keyword are listed",
        );
        document.querySelector("#keyword-search-results button[data-kind=\"query\"][data-name=\"ventas_2026\"]").click();
        assertEqual(document.getElementById("dlg-keyword-search").open, false, "picking a result closes the window");
        assertEqual(Ui.state.view, "query", "the query opens");
        assertEqual(Ui.state.activeQuery, "ventas_2026", "the chosen query is the active one");

        UiKeywordSearch.show();
        input.value = "informe";
        input.dispatchEvent(new Event("input"));
        const scriptRow = document.querySelector("#keyword-search-results button[data-kind=\"script\"][data-name=\"informe\"]");
        assert(scriptRow, "the script appears for its keyword");
        scriptRow.click();
        assertEqual(Ui.state.view, "script", "the script opens");
        assertEqual(Ui.state.activeScript, "informe", "the chosen script is the active one");

        UiKeywordSearch.show();
        input.value = "existencias";
        input.dispatchEvent(new Event("input"));
        const descriptionRow = document.querySelector("#keyword-search-results button[data-kind=\"query\"][data-name=\"stock\"]");
        assert(descriptionRow, "a query appears for a word of its description");

        UiKeywordSearch.show();
        input.value = "stock";
        input.dispatchEvent(new Event("input"));
        assert(
          document.querySelector("#keyword-search-results button[data-kind=\"query\"][data-name=\"stock\"]"),
          "a query appears for its name",
        );

        UiKeywordSearch.show();
        input.value = "clientes";
        input.dispatchEvent(new Event("input"));
        const tableRow = document.querySelector("#keyword-search-results button[data-kind=\"table\"][data-name=\"personas\"]");
        assert(tableRow, "a table appears for a word of its description");
        tableRow.click();
        assertEqual(Ui.state.view, "table", "the table opens");
        assertEqual(Ui.state.activeTable, "personas", "the chosen table is the active one");

        UiKeywordSearch.show();
        input.value = "no-existe";
        input.dispatchEvent(new Event("input"));
        assert(
          document.getElementById("keyword-search-results").textContent.includes("No table, query or script"),
          "an unknown keyword says that there are no results",
        );
      } finally {
        UiKeywordSearch.close();
        Store.replaceProject(before.project);
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_OpenDependencies_Expect_TreeBothWays", () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
        direction: UiDependencies.direction,
        root: UiDependencies.root,
        expanded: new Set(UiDependencies.expanded),
      };
      Store.replaceProject({
        name: "deps",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [{ id: 1 }],
        }],
        queries: [{ name: "q", description: "", sql: "SELECT id FROM t", assert: null }],
        scripts: [{ name: "s", description: "", code: "return queries[\"q\"]();" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        UiDependencies.root = { kind: "query", name: "q" };
        UiDependencies.direction = "sources";
        UiDependencies.expanded = new Set([UiDependencies.pathKey([UiDependencies.nodeKey("query", "q")])]);
        UiDependencies.show();
        assertEqual(document.getElementById("view-dependencies").hidden, false, "the dependency view is on screen");
        assert(document.getElementById("dependencies-tree").textContent.includes("q"), "the root query is in the tree");
        assert(document.getElementById("dependencies-tree").textContent.includes("t"), "and its table source");
        document.getElementById("btn-dep-dependents").click();
        assert(document.getElementById("dependencies-tree").textContent.includes("s"), "the dependent script shows in the other direction");
        const toggle = document.querySelector("#dependencies-tree button.dep-toggle");
        assertEqual(toggle !== null, true, "the nodes with dependencies can be unfolded");
      } finally {
        UiDependencies.direction = before.direction;
        UiDependencies.root = before.root;
        UiDependencies.expanded = before.expanded;
        Store.replaceProject(before.project);
        Ui.state.activeTable = before.table;
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
      }
    });

    SelfTests.add("When_ScriptResultIsArrayOfObjects_Expect_UnionOfColumns", () => {
      const normalized = UiScripts.normalizeResult([{ a: 1 }, { b: 2, a: 3 }]);
      assert(normalized.ok, "the result is valid");
      assertEqual(normalized.result.columns, ["a", "b"], "the columns are the union, in first-appearance order");
      assertEqual(normalized.result.rows, [[1, null], [3, 2]], "a missing key is null in its row");
    });

    SelfTests.add("When_ScriptResultIsArrayOfArrays_Expect_GeneratedColumns", () => {
      const normalized = UiScripts.normalizeResult([[1, 2], [3]]);
      assert(normalized.ok, "the result is valid");
      assertEqual(normalized.result.columns, ["c1", "c2"], "the columns are named by position");
      assertEqual(normalized.result.rows, [[1, 2], [3, null]], "the short row is completed with null");
    });

    SelfTests.add("When_ScriptResultIsObjectOrScalar_Expect_OneRow", () => {
      assertEqual(UiScripts.normalizeResult({ a: 1, b: "x" }).result, {
        columns: ["a", "b"],
        rows: [[1, "x"]],
      }, "an object is one row");
      assertEqual(UiScripts.normalizeResult(42).result, {
        columns: ["valor"],
        rows: [[42]],
      }, "a scalar is one cell");
      assertEqual(UiScripts.normalizeResult(undefined).ok, false, "no result is not a result");
    });

    SelfTests.add("When_ScriptResultHasNestedValues_Expect_JsonText", () => {
      const normalized = UiScripts.normalizeResult([{ a: { x: 1 }, b: [1, 2] }]);
      assertEqual(normalized.result.rows, [['{"x":1}', "[1,2]"]], "objects and arrays are written as JSON text in the cell");
    });

    SelfTests.add("When_SerializeProjectInChunks_Expect_SameText", () => {
      const project = {
        name: 'Ñandú "y" Cía.\n',
        tables: [{
          name: "t",
          description: null,
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null }, { name: "b", description: "d" }],
          rows: [{ a: 1, b: null }, { a: 'di "hola"\ny', b: true }, { a: 2.5, b: false }],
        }, {
          name: "empty",
          description: "",
          idField: null,
          nextId: 1,
          fields: [],
          rows: [],
        }],
        queries: [{
          name: "q",
          description: "",
          sql: "SELECT * FROM t",
          assert: { columns: ["a"], rows: [[1]], rowCount: 1, ignoreOrder: false },
        }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const expected = Persistence.serializeProject(Utils.cloneJson(project));
      const chunks = [...Persistence.serializeProjectChunks(Utils.cloneJson(project))];
      assertEqual(chunks.join(""), expected, "the chunks rebuild exactly the same text");
    });

    SelfTests.add("When_JsonBatchesVerySmall_Expect_SameTextInSeveralBatches", () => {
      const value = { a: [1, 2, 3], b: "x", c: { d: null } };
      const batches = [...jsonBatches(value, 8)];
      assert(batches.length > 1, "it must split into several batches");
      assertEqual(batches.join(""), JSON.stringify(value, null, 2), "and join back to the same text");
    });

    SelfTests.add("When_JsonStreamParserTinyChunks_Expect_SameValue", () => {
      const text = JSON.stringify({
        name: 'Ñandú "y"\n',
        list: [1, -2.5e3, true, false, null, 'a\\b"c', { nested: [] }, []],
        empty: {},
      }, null, 2);
      const parser = createJsonStreamParser();
      for (let index = 0; index < text.length; index += 3) {
        parser.write(text.slice(index, index + 3));
      }
      assertEqual(parser.finish(), JSON.parse(text), "the stream parser rebuilds the same value");
    });

    SelfTests.add("When_JsonStreamParserTruncated_Expect_Error", () => {
      const parser = createJsonStreamParser();
      parser.write('{"a": [1, 2');
      let failed = false;
      try {
        parser.finish();
      } catch (err) {
        failed = true;
      }
      assert(failed, "an incomplete JSON must fail");
    });

    SelfTests.add("When_ProjectFileName_Expect_Slug", () => {
      assertEqual(Persistence.projectFileName({ name: "My Project" }), "my_project.json", "slug of the name");
      assertEqual(Persistence.projectFileName({ name: "Ñandú y Cía." }), "nandu_y_cia.json", "accents cleaned");
      assertEqual(Persistence.projectFileName({ name: "" }), "project.json", "empty name → project.json");
    });

    SelfTests.add("When_LoadInvalidFormat_Expect_DetailedErrors", () => {
      const result = Persistence.parseProject('{"foo": 1}');
      assert(!result.ok, "a foreign file must be rejected");
      assert(result.errors.some((e) => e.includes("format")), "the error mentions format: " + JSON.stringify(result.errors));
      assert(result.errors.some((e) => e.includes("tables")), "the error mentions tables: " + JSON.stringify(result.errors));
    });

    SelfTests.add("When_LoadTableWithoutFields_Expect_ErrorWithTableName", () => {
      const text = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "x",
        tables: [{ name: "employees", rows: [] }],
        queries: [],
      });
      const result = Persistence.parseProject(text);
      assert(!result.ok, "must be rejected");
      assert(
        result.errors.some((e) => e.includes("employees") && e.includes("fields")),
        "the error includes table and reason: " + JSON.stringify(result.errors),
      );
    });

    /* --- Cases T3b: partial files (only tables or only queries/scripts) -- */

    /** Project used as the source of the partial files of these cases. */
    function partialDemoProject() {
      return {
        name: "Partial demo",
        folders: ["Sales"],
        tableFolders: ["People"],
        tables: [
          {
            name: "people",
            description: "People",
            idField: "id",
            nextId: 3,
            folder: "People",
            fields: [
              { name: "id", type: "number", description: null },
              { name: "name", type: "string", description: null },
            ],
            rows: [{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }],
          },
          {
            name: "rooms",
            description: "Rooms",
            idField: null,
            nextId: 1,
            fields: [{ name: "code", type: "string", description: null }],
            rows: [{ code: "A" }],
          },
        ],
        queries: [
          { name: "q1", description: "All people", sql: "SELECT * FROM people", folder: "Sales" },
          { name: "q2", description: "All rooms", sql: "SELECT * FROM rooms", folder: "Sales" },
        ],
        scripts: [{ name: "s1", description: "", code: "return [];", folder: "Sales" }],
        objectOrder: ["script:s1", "query:q2", "query:q1"],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_SaveTablesFile_Expect_OnlyTablesJson", () => {
      const project = partialDemoProject();
      const json = PartialProject.toJson(project, PartialProject.TABLES);
      assertEqual(json.format, "sibyljson", "it is a sibyljson JSON");
      assertEqual(json.kind, "tables", "it declares the tables kind");
      assertEqual(json.name, "Partial demo", "it remembers the project name");
      assertEqual(json.tables.map((table) => table.name), ["people", "rooms"], "it carries the tables");
      assertEqual(json.tableFolders, ["People"], "and their folders");
      assertEqual(json.queries, undefined, "it carries no queries");
      assertEqual(json.scripts, undefined, "it carries no scripts");
      assertEqual(json.settings, undefined, "it carries no settings");
      const text = PartialProject.serialize(project, PartialProject.TABLES);
      assert(text.includes('"kind": "tables"'), "the kind is written");
      assert(!text.includes('"queries"'), "the queries key is not written");
      assert(!text.includes('"scripts"'), "the scripts key is not written");
      const parsed = PartialProject.parse(text, PartialProject.TABLES);
      assert(parsed.ok, "the file is valid: " + JSON.stringify(parsed.errors));
      assertEqual(parsed.tables.map((table) => table.name), ["people", "rooms"], "the round trip keeps both tables");
      assertEqual(parsed.tables[0].folder, "People", "with their folder");
      assertEqual(parsed.tableFolders, ["People"], "and the folder list");
      assertEqual(parsed.queries, [], "with no queries");
      assertEqual(parsed.scripts, [], "and no scripts");
      assertEqual(
        PartialProject.fileName(project, PartialProject.TABLES),
        `partial_demo_${I18n.t("partial.tablesFileSuffix")}.json`,
        "the suggested name says it is the tables file",
      );
    });

    SelfTests.add("When_SaveObjectsFile_Expect_OnlyQueriesAndScriptsJson", () => {
      const project = partialDemoProject();
      const json = PartialProject.toJson(project, PartialProject.OBJECTS);
      assertEqual(json.kind, "objects", "it declares the queries and scripts kind");
      assertEqual(json.queries.map((query) => query.name), ["q1", "q2"], "it carries the queries");
      assertEqual(json.scripts.map((script) => script.name), ["s1"], "and the scripts");
      assertEqual(json.folders, ["Sales"], "with their shared folders");
      assertEqual(json.objectOrder, ["script:s1", "query:q2", "query:q1"], "and the mixed order");
      assertEqual(json.tables, undefined, "it carries no tables");
      assertEqual(json.settings, undefined, "it carries no settings");
      const text = PartialProject.serialize(project, PartialProject.OBJECTS);
      assert(text.includes('"kind": "objects"'), "the kind is written");
      assert(!text.includes('"tables"'), "the tables key is not written");
      const parsed = PartialProject.parse(text, PartialProject.OBJECTS);
      assert(parsed.ok, "the file is valid: " + JSON.stringify(parsed.errors));
      assertEqual(parsed.queries.map((query) => query.name), ["q1", "q2"], "the round trip keeps the queries");
      assertEqual(parsed.scripts.map((script) => script.name), ["s1"], "and the scripts");
      assertEqual(parsed.folders, ["Sales"], "and the folders");
      assertEqual(parsed.objectOrder, ["script:s1", "query:q2", "query:q1"], "and the order");
      assertEqual(parsed.tables, [], "with no tables");
      assertEqual(
        PartialProject.fileName(project, PartialProject.OBJECTS),
        `partial_demo_${I18n.t("partial.objectsFileSuffix")}.json`,
        "the suggested name says it is the queries file",
      );
    });

    SelfTests.add("When_SaveQueriesFile_Expect_OnlyQueriesJson", () => {
      const project = partialDemoProject();
      const json = PartialProject.toJson(project, PartialProject.QUERIES);
      assertEqual(json.kind, "objects", "it keeps the objects kind, so the existing loader reads it");
      assertEqual(json.queries.map((query) => query.name), ["q1", "q2"], "it carries the queries");
      assertEqual(json.scripts, undefined, "and no scripts");
      assertEqual(json.folders, ["Sales"], "with the folders the queries use");
      assertEqual(json.objectOrder, ["query:q2", "query:q1"], "and only the query entries of the mixed order");
      assertEqual(json.tables, undefined, "it carries no tables");
      assertEqual(json.settings, undefined, "and no settings");
      assertEqual(
        PartialProject.fileName(project, PartialProject.QUERIES),
        `partial_demo_${I18n.t("partial.queriesFileSuffix")}.json`,
        "the suggested name says it is the queries file",
      );
      const parsed = PartialProject.parse(
        PartialProject.serialize(project, PartialProject.QUERIES),
        PartialProject.OBJECTS,
      );
      assert(parsed.ok, "the objects loader reads it: " + JSON.stringify(parsed.errors));
      assertEqual(parsed.queries.map((query) => query.name), ["q1", "q2"], "the round trip keeps the queries");
      assertEqual(parsed.scripts, [], "with no scripts");
    });

    SelfTests.add("When_SaveScriptsFile_Expect_OnlyScriptsJson", () => {
      const project = partialDemoProject();
      const json = PartialProject.toJson(project, PartialProject.SCRIPTS);
      assertEqual(json.kind, "objects", "it keeps the objects kind, so the existing loader reads it");
      assertEqual(json.queries, undefined, "it carries no queries");
      assertEqual(json.scripts.map((script) => script.name), ["s1"], "only the scripts");
      assertEqual(json.folders, ["Sales"], "with the folders the scripts use");
      assertEqual(json.objectOrder, ["script:s1"], "and only the script entries of the mixed order");
      assertEqual(json.tables, undefined, "it carries no tables");
      assertEqual(
        PartialProject.fileName(project, PartialProject.SCRIPTS),
        `partial_demo_${I18n.t("partial.scriptsFileSuffix")}.json`,
        "the suggested name says it is the scripts file",
      );
      const parsed = PartialProject.parse(
        PartialProject.serialize(project, PartialProject.SCRIPTS),
        PartialProject.OBJECTS,
      );
      assert(parsed.ok, "the objects loader reads it: " + JSON.stringify(parsed.errors));
      assertEqual(parsed.queries, [], "with no queries");
      assertEqual(parsed.scripts.map((script) => script.name), ["s1"], "the round trip keeps the scripts");
    });

    SelfTests.add("When_SaveOneObjectHalf_Expect_OnlyItsFolders", () => {
      const project = {
        name: "halves",
        tables: [],
        queries: [{ name: "q1", description: "", sql: "SELECT 1", folder: "Consultas" }],
        scripts: [{ name: "s1", description: "", code: "return [];", folder: "Scripts" }],
        folders: ["Parent", "Consultas", "Scripts"],
        folderParents: { Consultas: "Parent" },
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const queries = PartialProject.toJson(project, PartialProject.QUERIES);
      assertEqual(queries.folders, ["Parent", "Consultas"], "the queries file keeps their folder and its parent");
      assertEqual(queries.folderParents, { Consultas: "Parent" }, "with the parent relationship");
      assertEqual(queries.objectOrder, ["query:q1"], "and only the query order");
      const scripts = PartialProject.toJson(project, PartialProject.SCRIPTS);
      assertEqual(scripts.folders, ["Scripts"], "the scripts file leaves the query-only folders out");
      assertEqual(scripts.folderParents, undefined, "and declares no parent");
      assertEqual(scripts.objectOrder, ["script:s1"], "with only the script order");
    });

    SelfTests.add("When_LoadQueriesFile_Expect_OnlyQueries", () => {
      const source = partialDemoProject();
      const text = PartialProject.serialize(source, PartialProject.QUERIES);
      const asQueries = PartialProject.parse(text, PartialProject.QUERIES);
      assert(asQueries.ok, "the queries file loads with its button: " + JSON.stringify(asQueries.errors));
      assertEqual(asQueries.queries.map((query) => query.name), ["q1", "q2"], "it carries the queries");
      assertEqual(asQueries.scripts, [], "and no scripts");
      const asObjects = PartialProject.parse(text, PartialProject.OBJECTS);
      assert(asObjects.ok, "the combined loader also reads it: " + JSON.stringify(asObjects.errors));
      assertEqual(asObjects.queries.map((query) => query.name), ["q1", "q2"], "with the same queries");
      assertEqual(asObjects.scripts, [], "and no scripts");
      const asScripts = PartialProject.parse(text, PartialProject.SCRIPTS);
      assertEqual(asScripts.ok, false, "the scripts button rejects a queries-only file");
      assert(
        asScripts.errors.includes(I18n.t("partial.notScriptsFile")),
        "and says that it has no scripts: " + JSON.stringify(asScripts.errors),
      );
    });

    SelfTests.add("When_LoadScriptsFile_Expect_OnlyScripts", () => {
      const source = partialDemoProject();
      const text = PartialProject.serialize(source, PartialProject.SCRIPTS);
      const asScripts = PartialProject.parse(text, PartialProject.SCRIPTS);
      assert(asScripts.ok, "the scripts file loads with its button: " + JSON.stringify(asScripts.errors));
      assertEqual(asScripts.queries, [], "it carries no queries");
      assertEqual(asScripts.scripts.map((script) => script.name), ["s1"], "only the scripts");
      const asObjects = PartialProject.parse(text, PartialProject.OBJECTS);
      assert(asObjects.ok, "the combined loader also reads it: " + JSON.stringify(asObjects.errors));
      assertEqual(asObjects.queries, [], "with no queries");
      assertEqual(asObjects.scripts.map((script) => script.name), ["s1"], "and the same scripts");
      const asQueries = PartialProject.parse(text, PartialProject.QUERIES);
      assertEqual(asQueries.ok, false, "the queries button rejects a scripts-only file");
      assert(
        asQueries.errors.includes(I18n.t("partial.notQueriesFile")),
        "and says that it has no queries: " + JSON.stringify(asQueries.errors),
      );
    });

    SelfTests.add("When_LoadOneObjectHalf_Expect_OnlyThatPartMerged", () => {
      const source = partialDemoProject();
      const target = {
        name: "target",
        tables: [],
        queries: [
          { name: "q1", description: "old", sql: "SELECT 1" },
          { name: "keep", description: "", sql: "SELECT 2" },
        ],
        scripts: [{ name: "s1", description: "old", code: "return 1;", folder: "Other" }],
        folders: ["Other"],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const queries = PartialProject.parse(
        PartialProject.serialize(source, PartialProject.QUERIES),
        PartialProject.QUERIES,
      );
      assert(queries.ok, "the queries file is valid: " + JSON.stringify(queries.errors));
      const queryResult = PartialProject.merge(target, queries, PartialProject.QUERIES);
      assertEqual(target.queries.map((query) => query.name), ["q1", "keep", "q2"], "the queries are replaced and added");
      assertEqual(target.queries[0].sql, "SELECT * FROM people", "the repeated query takes the file one");
      assertEqual(target.scripts.map((script) => script.name), ["s1"], "the scripts are left untouched");
      assertEqual(queryResult.added.map((item) => item.name), ["q2"], "the merge reports the added query");
      assertEqual(queryResult.replaced.map((item) => item.name), ["q1"], "and the replaced one");

      const scripts = PartialProject.parse(
        PartialProject.serialize(source, PartialProject.SCRIPTS),
        PartialProject.SCRIPTS,
      );
      assert(scripts.ok, "the scripts file is valid: " + JSON.stringify(scripts.errors));
      const scriptResult = PartialProject.merge(target, scripts, PartialProject.SCRIPTS);
      assertEqual(target.scripts.map((script) => script.name), ["s1"], "the script is replaced");
      assertEqual(target.scripts[0].code, "return [];", "with the code of the file");
      assertEqual(
        target.queries.map((query) => query.name),
        ["q1", "keep", "q2"],
        "the queries are left untouched",
      );
      assertEqual(scriptResult.added.map((item) => item.name), [], "no script is added");
      assertEqual(scriptResult.replaced.map((item) => item.name), ["s1"], "one script is replaced");
    });

    SelfTests.add("When_PartialFileInChunks_Expect_SameText", () => {
      const project = partialDemoProject();
      [PartialProject.TABLES, PartialProject.OBJECTS, PartialProject.QUERIES, PartialProject.SCRIPTS].forEach((kind) => {
        const text = PartialProject.serialize(project, kind);
        const chunks = [...PartialProject.serializeChunks(project, kind)].join("");
        assertEqual(chunks, text, "the chunks of a " + kind + " file join to its text");
      });
    });

    SelfTests.add("When_LoadTablesFile_Expect_SameNameReplacedAndNewAdded", () => {
      const partialSource = partialDemoProject();
      partialSource.tables = [
        partialSource.tables[0],
        {
          name: "cities",
          description: "Cities",
          idField: null,
          nextId: 1,
          folder: "Places",
          fields: [{ name: "name", type: "string", description: null }],
          rows: [{ name: "Madrid" }],
        },
      ];
      const target = {
        name: "Target",
        tables: [
          {
            name: "people",
            description: "old definition",
            idField: "id",
            nextId: 2,
            fields: [
              { name: "id", type: "number", description: null },
              { name: "name", type: "string", description: null },
            ],
            rows: [{ id: 9, name: "Old" }],
            folder: "Existing",
          },
          {
            name: "rooms",
            description: "kept",
            idField: null,
            nextId: 1,
            fields: [{ name: "code", type: "string", description: null }],
            rows: [{ code: "Z" }],
          },
        ],
        tableFolders: ["Existing"],
        queries: [],
        scripts: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const partialText = PartialProject.serialize(partialSource, PartialProject.TABLES);
      const parsed = PartialProject.parse(partialText, PartialProject.TABLES);
      assert(parsed.ok, "the tables file is valid: " + JSON.stringify(parsed.errors));
      assertEqual(PartialProject.conflictNames(target, parsed, PartialProject.TABLES), ["people"], "only «people» is repeated");
      const result = PartialProject.merge(target, parsed, PartialProject.TABLES);
      assertEqual(result.replaced.map((item) => item.name), ["people"], "the repeated table is replaced");
      assertEqual(result.added.map((item) => item.name), ["cities"], "the one that was not there is added");
      assertEqual(target.tables.map((table) => table.name), ["people", "rooms", "cities"], "replaced in place, without duplicating");
      assertEqual(target.tables[0].description, "People", "the repeated table is the one of the file");
      assertEqual(target.tables[0].rows, [{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }], "with its rows");
      assertEqual(target.tables[1].description, "kept", "the other table is untouched");
      assertEqual(target.tableFolders, ["Existing", "People", "Places"], "the folders are joined without repetitions");
    });

    SelfTests.add("When_LoadObjectsFile_Expect_SameNameReplacedAndNewAdded", () => {
      const partialSource = partialDemoProject();
      partialSource.folders = ["Sales", "New"];
      partialSource.queries = [
        { name: "q1", description: "new q1", sql: "SELECT 2", folder: "Sales" },
        { name: "q3", description: "new q3", sql: "SELECT 3", folder: "New" },
      ];
      partialSource.scripts = [
        { name: "s1", description: "", code: "return 1;", folder: "Sales" },
        { name: "s2", description: "", code: "return 2;", folder: "New" },
      ];
      partialSource.objectOrder = ["query:q3", "script:s2", "query:q1", "script:s1"];
      const target = {
        name: "Target",
        tables: [],
        folders: ["Existing"],
        queries: [
          { name: "q1", description: "old q1", sql: "SELECT 1", folder: "Existing" },
          { name: "q2", description: "old q2", sql: "SELECT 20", folder: "Existing" },
        ],
        scripts: [{ name: "s1", description: "", code: "return 0;", folder: "Existing" }],
        objectOrder: ["query:q1", "query:q2", "script:s1"],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const parsed = PartialProject.parse(
        PartialProject.serialize(partialSource, PartialProject.OBJECTS),
        PartialProject.OBJECTS,
      );
      assert(parsed.ok, "the queries file is valid: " + JSON.stringify(parsed.errors));
      assertEqual(
        PartialProject.conflictNames(target, parsed, PartialProject.OBJECTS),
        ["q1", "s1"],
        "only the query and the script with the same name are repeated",
      );
      const result = PartialProject.merge(target, parsed, PartialProject.OBJECTS);
      assertEqual(result.replaced.map((item) => item.name), ["q1", "s1"], "the repeated ones are replaced");
      assertEqual(result.added.map((item) => item.name), ["q3", "s2"], "the new ones are added");
      assertEqual(target.queries.map((query) => query.name), ["q1", "q2", "q3"], "the queries are kept and completed");
      assertEqual(target.queries[0].sql, "SELECT 2", "the repeated query is the one of the file");
      assertEqual(target.queries[1].sql, "SELECT 20", "the other query is untouched");
      assertEqual(target.scripts.map((script) => script.name), ["s1", "s2"], "same with the scripts");
      assertEqual(target.scripts[0].code, "return 1;", "the repeated script is the one of the file");
      assertEqual(target.folders, ["Existing", "Sales", "New"], "the shared folders are joined");
      assertEqual(target.scriptFolders, target.folders, "queries and scripts share the folder list");
      assertEqual(
        Model.objectsInOrder(target).map((entry) => Model.objectKey(entry.kind, entry.item.name)),
        ["query:q1", "query:q2", "script:s1", "query:q3", "script:s2"],
        "the order on screen is kept and the new objects follow it",
      );
    });

    SelfTests.add("When_LoadPartialFileOfAnotherKind_Expect_Rejected", () => {
      const project = partialDemoProject();
      const tablesText = PartialProject.serialize(project, PartialProject.TABLES);
      const objectsText = PartialProject.serialize(project, PartialProject.OBJECTS);
      const wrongTables = PartialProject.parse(objectsText, PartialProject.TABLES);
      assert(!wrongTables.ok, "a queries file cannot be loaded as tables");
      assert(
        wrongTables.errors.some((error) => error === I18n.t("partial.notTablesFile")),
        "the error says to use the other button: " + JSON.stringify(wrongTables.errors),
      );
      const wrongObjects = PartialProject.parse(tablesText, PartialProject.OBJECTS);
      assert(!wrongObjects.ok, "a tables file cannot be loaded as queries");
      assert(
        wrongObjects.errors.some((error) => error === I18n.t("partial.notObjectsFile")),
        "the error says to use the other button: " + JSON.stringify(wrongObjects.errors),
      );
      const invalidJson = PartialProject.parse("{ not json", PartialProject.TABLES);
      assert(!invalidJson.ok, "broken JSON is rejected");
      const unknownKind = PartialProject.parse(JSON.stringify({
        format: "sibyljson",
        version: 1,
        kind: "other",
        tables: [],
      }), PartialProject.TABLES);
      assert(!unknownKind.ok, "an unknown kind is rejected");
      assert(
        unknownKind.errors.some((error) => error === I18n.t("partial.unknownKind")),
        "and it says which kinds are accepted: " + JSON.stringify(unknownKind.errors),
      );
    });

    SelfTests.add("When_WholeProjectOpenedAsPartial_Expect_KindAsked", () => {
      const text = Persistence.serializeProject(partialDemoProject());
      const asTables = PartialProject.parse(text, PartialProject.TABLES);
      assert(asTables.ok, "a whole project is accepted as tables: " + JSON.stringify(asTables.errors));
      assertEqual(asTables.tables.map((table) => table.name), ["people", "rooms"], "with only its tables");
      assertEqual(asTables.queries, [], "and no queries");
      const asObjects = PartialProject.parse(text, PartialProject.OBJECTS);
      assert(asObjects.ok, "a whole project is accepted as queries: " + JSON.stringify(asObjects.errors));
      assertEqual(asObjects.queries.map((query) => query.name), ["q1", "q2"], "with its queries");
      assertEqual(asObjects.scripts.map((script) => script.name), ["s1"], "and its scripts");
      assertEqual(asObjects.tables, [], "and no tables");
    });

    SelfTests.add("When_LoadTables_Expect_ConfirmationNamesRepeatedTables", async () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
        fileMeta: UiProject.fileMeta,
      };
      try {
        const target = {
          name: "UI target",
          tables: [{
            name: "people",
            description: "old",
            idField: "id",
            nextId: 2,
            fields: [
              { name: "id", type: "number", description: null },
              { name: "name", type: "string", description: null },
            ],
            rows: [{ id: 9, name: "Old" }],
          }],
          queries: [],
          scripts: [],
          settings: Utils.cloneJson(DEFAULT_SETTINGS),
        };
        Store.replaceProject(target);
        Store.dirty = false;
        UiProject.showName();
        const parsed = PartialProject.parse(
          PartialProject.serialize(partialDemoProject(), PartialProject.TABLES),
          PartialProject.TABLES,
        );
        Dialogs.log = [];
        Dialogs.answer = true;
        const result = await UiPartialFiles.apply(parsed, PartialProject.TABLES, "tables-demo.json");
        const message = Dialogs.log[0] || "";
        assert(result !== null, "accepting the confirmation loads the file");
        assert(message.includes("tables-demo.json"), "the confirmation names the file: " + message);
        assert(message.includes("people"), "and the table that will be replaced: " + message);
        assertEqual(Store.dirty, true, "loading tables leaves changes to save");
        assertEqual(Store.project.tables.map((table) => table.name), ["people", "rooms"], "the table is replaced and the new one added");
        assertEqual(Store.project.tables[0].rows[0].name, "Ada", "with the rows of the file");
        assert(
          document.getElementById("status").textContent.includes("tables-demo.json"),
          "the status names the file: " + document.getElementById("status").textContent,
        );
        const beforeCancel = Utils.cloneJson(Store.project);
        Dialogs.answer = false;
        const cancelled = await UiPartialFiles.apply(parsed, PartialProject.TABLES, "another.json");
        assertEqual(cancelled, null, "cancelling changes nothing");
        assertEqual(Store.project, beforeCancel, "and the project stays as it was");
        assertEqual(document.getElementById("status").textContent, I18n.t("partial.cancelled"), "the status says it was cancelled");
      } finally {
        Dialogs.answer = before.answer;
        Dialogs.log = before.log;
        Store.replaceProject(before.project);
        UiProject.fileMeta = before.fileMeta;
        UiProject.showName();
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_LoadQueriesReplacesActiveQuery_Expect_EditorRefreshed", async () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
        view: Ui.state.view,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      try {
        Store.replaceProject({
          name: "UI queries",
          tables: [],
          queries: [{ name: "q1", description: "old", sql: "SELECT 1" }],
          scripts: [],
          folders: [],
          settings: Utils.cloneJson(DEFAULT_SETTINGS),
        });
        Store.dirty = false;
        Ui.renderAll();
        UiQueries.select("q1");
        assertEqual(document.getElementById("query-sql").value, "SELECT 1", "the editor opens with the query");
        const parsed = PartialProject.parse(JSON.stringify({
          format: "sibyljson",
          version: 1,
          kind: "objects",
          name: "Incoming",
          queries: [{ name: "q1", description: "new", sql: "SELECT 2" }],
        }), PartialProject.OBJECTS);
        assert(parsed.ok, "the queries file is valid: " + JSON.stringify(parsed.errors));
        Dialogs.answer = true;
        const result = await UiPartialFiles.apply(parsed, PartialProject.OBJECTS, "queries.json");
        assert(result !== null, "accepting the confirmation loads the file");
        assertEqual(Store.project.queries[0].sql, "SELECT 2", "the project keeps the loaded SQL");
        assertEqual(document.getElementById("query-sql").value, "SELECT 2", "and the editor paints it again");
        assertEqual(document.getElementById("query-name").value, "q1", "with the same name in the field");
      } finally {
        Dialogs.answer = before.answer;
        Dialogs.log = before.log;
        Store.replaceProject(before.project);
        UiProject.showName();
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_ProjectBar_Expect_NameAndWholeFilePath", () => {
      const before = { name: Store.project.name, meta: UiProject.fileMeta };
      try {
        Store.project.name = "Bar project";
        UiProject.fileMeta = { name: "p.json", path: "/home/rafa/projects/p.json" };
        UiProject.showName();
        assertEqual(document.getElementById("project-name").textContent, "Bar project", "the bar shows the project name");
        assertEqual(
          document.getElementById("project-file").textContent,
          "/home/rafa/projects/p.json",
          "and the whole path and file name",
        );
        assertEqual(
          document.getElementById("project-file").title,
          "/home/rafa/projects/p.json",
          "also in the tip, for when it is trimmed",
        );
        const header = document.getElementById("header");
        const bar = document.getElementById("file-bar");
        assertEqual(bar.previousElementSibling, header, "the bar goes right under the header");
        assertEqual(header.querySelector("#project-name"), null, "the header keeps only the buttons");
        assertEqual(bar.firstElementChild, document.getElementById("mark"), "the brand opens the project bar");
        assertEqual(header.contains(document.getElementById("mark")), false, "and it is no longer in the header");
        assertEqual(
          bar.querySelector("#project-name").previousElementSibling.textContent,
          I18n.t("project.label"),
          "the name keeps its label in front",
        );
        assertEqual(bar.contains(document.getElementById("project-dirty")), true, "the saved state lives in the project bar");
        assertEqual(bar.contains(document.getElementById("project-test")), true, "so does the test mode");
        assertEqual(header.contains(document.getElementById("project-dirty")), false, "and not in the header any more");
        assertEqual(header.contains(document.getElementById("project-test")), false, "neither the test mode");
        const nameStyle = getComputedStyle(document.getElementById("project-name"));
        const fileStyle = getComputedStyle(document.getElementById("project-file"));
        [nameStyle, fileStyle].forEach((style) => {
          assertEqual(style.maxWidth, "none", "the name and the path have no width limit");
          assertEqual(style.whiteSpace, "normal", "so they wrap instead of being cut");
          assert(style.textOverflow !== "ellipsis", "and they are not trimmed with an ellipsis");
        });
        UiProject.fileMeta = null;
        UiProject.showName();
        assertEqual(document.getElementById("project-file").textContent, I18n.t("project.noFile"), "without a file it says so");
        UiProject.fileMeta = { name: "solo.json", path: "solo.json" };
        UiProject.showName();
        assertEqual(document.getElementById("project-file").textContent, "solo.json", "with no path it shows the full name");
      } finally {
        Store.project.name = before.name;
        UiProject.fileMeta = before.meta;
        UiProject.showName();
      }
    });

    SelfTests.add("When_ProjectState_ExpectSavedOrUnsavedInProjectBar", () => {
      const before = { dirty: Store.dirty, meta: UiProject.fileMeta };
      try {
        const marker = document.getElementById("project-dirty");
        UiProject.fileMeta = { name: "p.json", path: "/home/rafa/p.json" };
        Store.dirty = false;
        UiProject.updateDirtyIndicator();
        assertEqual(marker.textContent, I18n.t("project.saved"), "a project saved to a file says so");
        assertEqual(marker.title, I18n.t("project.savedTip"), "with its explanation in the tip");
        assertEqual(marker.classList.contains("is-saved"), true, "and the saved style");
        assertEqual(marker.classList.contains("warning"), false, "without the warning style");
        Store.dirty = true;
        UiProject.updateDirtyIndicator();
        assertEqual(marker.textContent, I18n.t("project.unsavedChanges"), "a project with changes says it is pending");
        assertEqual(marker.title, I18n.t("project.unsavedChangesTip"), "with the tip to save it");
        assertEqual(marker.classList.contains("is-saved"), false, "without the saved style");
        assertEqual(marker.classList.contains("warning"), true, "and with the warning style");
        Store.dirty = false;
        UiProject.fileMeta = null;
        UiProject.updateDirtyIndicator();
        assertEqual(marker.textContent, I18n.t("project.notSaved"), "a new project with no file says it is not saved");
        assertEqual(marker.title, I18n.t("project.notSavedTip"), "with its explanation in the tip");
        assertEqual(marker.classList.contains("is-saved"), false, "without the saved style");
        assertEqual(marker.classList.contains("warning"), false, "and it is not painted as a warning");
      } finally {
        Store.dirty = before.dirty;
        UiProject.fileMeta = before.meta;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_PartialButtons_ExpectLoadAndSaveControls", () => {
      const header = document.getElementById("header");
      const filesWindow = document.getElementById("dlg-files-menu");
      [
        "btn-open", "btn-load-tables", "btn-load-queries", "btn-load-scripts", "btn-load-objects",
        "btn-save", "btn-save-como", "btn-save-tables", "btn-save-queries", "btn-save-scripts", "btn-save-objects",
      ].forEach((id) => {
        const button = document.getElementById(id);
        assert(button !== null, "the interface has the button «" + id + "»");
        assertEqual(filesWindow.contains(button), true, "it lives in the files window: " + id);
        assertEqual(header.contains(button), false, "and not in the header: " + id);
        assert(button.querySelector("svg.icon") !== null, "with its icon: " + id);
        assert(button.title.length > 0, "and a tip that explains it: " + id);
        assert(button.textContent.trim().length > 0, "and a visible label: " + id);
      });
      ["file-load-tables", "file-load-queries", "file-load-scripts", "file-load-objects"].forEach((id) => {
        const input = document.getElementById(id);
        assertEqual(input.type, "file", "the picker «" + id + "» is a file input");
        assertEqual(input.hidden, true, "and it stays hidden");
        assertEqual(filesWindow.contains(input), true, "the picker lives in the files window: " + id);
        assert(input.accept.includes(".json"), "it takes JSON files: " + input.accept);
      });
      const labels = {
        es: {
          "btn-open": "Abrir proyecto",
          "btn-load-tables": "Cargar tablas",
          "btn-load-queries": "Cargar consultas",
          "btn-load-scripts": "Cargar scripts",
          "btn-load-objects": "Cargar consultas y scripts",
          "btn-save": "Guardar proyecto",
          "btn-save-como": "Guardar proyecto como",
          "btn-save-tables": "Guardar tablas",
          "btn-save-queries": "Guardar consultas",
          "btn-save-scripts": "Guardar scripts",
          "btn-save-objects": "Guardar consultas y scripts",
        },
        en: {
          "btn-open": "Open project",
          "btn-load-tables": "Load tables",
          "btn-load-queries": "Load queries",
          "btn-load-scripts": "Load scripts",
          "btn-load-objects": "Load queries and scripts",
          "btn-save": "Save project",
          "btn-save-como": "Save project as",
          "btn-save-tables": "Save tables",
          "btn-save-queries": "Save queries",
          "btn-save-scripts": "Save scripts",
          "btn-save-objects": "Save queries and scripts",
        },
      };
      Object.keys(labels).forEach((code) => {
        SelfTests.inLanguage(code, () => {
          Object.keys(labels[code]).forEach((id) => {
            assertEqual(
              document.getElementById(id).textContent,
              labels[code][id],
              "the " + code + " label of «" + id + "»",
            );
          });
        });
      });
    });

    SelfTests.add("When_FilesWindowSaveButtons_Expect_EachSavesItsPart", () => {
      const beforePartial = UiPartialFiles.save;
      const beforeProject = UiProject.save;
      const calls = [];
      UiPartialFiles.save = (kind) => {
        calls.push(kind);
        return Promise.resolve(true);
      };
      UiProject.save = (as) => {
        calls.push(as ? "project-as" : "project");
      };
      try {
        [
          ["btn-save", "project"],
          ["btn-save-como", "project-as"],
          ["btn-save-tables", PartialProject.TABLES],
          ["btn-save-queries", PartialProject.QUERIES],
          ["btn-save-scripts", PartialProject.SCRIPTS],
          ["btn-save-objects", PartialProject.OBJECTS],
        ].forEach(([id, expected]) => {
          UiHeaderMenus.open("files");
          document.getElementById(id).click();
          assertEqual(calls.pop(), expected, "the button «" + id + "» saves what its label says");
        });
        assertEqual(calls, [], "every save button calls its action once");
      } finally {
        UiPartialFiles.save = beforePartial;
        UiProject.save = beforeProject;
        UiHeaderMenus.closeAll();
      }
    });

    SelfTests.add("When_FilesWindowLoadButtons_Expect_EachChoosesItsPart", () => {
      const before = UiPartialFiles.choose;
      const calls = [];
      UiPartialFiles.choose = (kind) => {
        calls.push(kind);
      };
      try {
        [
          ["btn-load-tables", PartialProject.TABLES],
          ["btn-load-queries", PartialProject.QUERIES],
          ["btn-load-scripts", PartialProject.SCRIPTS],
          ["btn-load-objects", PartialProject.OBJECTS],
        ].forEach(([id, expected]) => {
          UiHeaderMenus.open("files");
          document.getElementById(id).click();
          assertEqual(calls.pop(), expected, "the button «" + id + "» asks for its part");
        });
        assertEqual(calls, [], "every load button calls its picker once");
      } finally {
        UiPartialFiles.choose = before;
        UiHeaderMenus.closeAll();
      }
    });

    SelfTests.add("When_LoadQueriesOnlyFile_Expect_QueriesMerged", async () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
        view: Ui.state.view,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      try {
        Store.replaceProject({
          name: "UI queries only",
          tables: [],
          queries: [{ name: "q1", description: "old", sql: "SELECT 1" }],
          scripts: [{ name: "keep", description: "", code: "return [];" }],
          folders: [],
          settings: Utils.cloneJson(DEFAULT_SETTINGS),
        });
        Store.dirty = false;
        Ui.renderAll();
        const parsed = PartialProject.parse(
          PartialProject.serialize(partialDemoProject(), PartialProject.QUERIES),
          PartialProject.QUERIES,
        );
        assert(parsed.ok, "the queries-only file is valid: " + JSON.stringify(parsed.errors));
        Dialogs.log = [];
        Dialogs.answer = true;
        const result = await UiPartialFiles.apply(parsed, PartialProject.QUERIES, "queries-only.json");
        assert(result !== null, "accepting the confirmation loads the file");
        const message = Dialogs.log[0] || "";
        assert(message.includes("queries-only.json"), "the confirmation names the file: " + message);
        assert(message.includes("2 queries"), "and says that it loads only queries: " + message);
        assertEqual(Store.project.queries.map((query) => query.name), ["q1", "q2"], "the queries are merged");
        assertEqual(Store.project.scripts.map((script) => script.name), ["keep"], "the scripts are untouched");
        const status = document.getElementById("status").textContent;
        assert(status.includes("queries-only.json"), "the status names the file: " + status);
        assert(status.toLowerCase().includes("queries loaded"), "and says that queries were loaded: " + status);
      } finally {
        Dialogs.answer = before.answer;
        Dialogs.log = before.log;
        Store.replaceProject(before.project);
        UiProject.showName();
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_LoadQueriesOnlyWithCombinedButton_Expect_OnlyQueries", async () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
        view: Ui.state.view,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      try {
        Store.replaceProject({
          name: "UI combined queries",
          tables: [],
          queries: [{ name: "q1", description: "old", sql: "SELECT 1" }],
          scripts: [{ name: "keep", description: "", code: "return [];" }],
          folders: [],
          settings: Utils.cloneJson(DEFAULT_SETTINGS),
        });
        Store.dirty = false;
        Ui.renderAll();
        const parsed = PartialProject.parse(
          PartialProject.serialize(partialDemoProject(), PartialProject.QUERIES),
          PartialProject.OBJECTS,
        );
        assert(parsed.ok, "the combined loader accepts the queries-only file: " + JSON.stringify(parsed.errors));
        Dialogs.log = [];
        Dialogs.answer = true;
        const result = await UiPartialFiles.apply(parsed, PartialProject.OBJECTS, "queries-only.json");
        assert(result !== null, "accepting the confirmation loads the file");
        const message = Dialogs.log[0] || "";
        assert(message.includes("2 queries"), "the combined button says it loads only queries: " + message);
        assertEqual(Store.project.queries.map((query) => query.name), ["q1", "q2"], "the queries are merged");
        assertEqual(Store.project.scripts.map((script) => script.name), ["keep"], "the scripts are untouched");
        const status = document.getElementById("status").textContent;
        assert(status.toLowerCase().includes("queries loaded"), "the status says that queries were loaded: " + status);
      } finally {
        Dialogs.answer = before.answer;
        Dialogs.log = before.log;
        Store.replaceProject(before.project);
        UiProject.showName();
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_SaveWithoutContent_Expect_StatusAndNoFile", async () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      try {
        Store.replaceProject({
          name: "empty",
          tables: [],
          queries: [],
          scripts: [],
          settings: Utils.cloneJson(DEFAULT_SETTINGS),
        });
        Store.dirty = false;
        for (const [kind, key] of [
          [PartialProject.TABLES, "partial.nothingToSave"],
          [PartialProject.QUERIES, "partial.nothingQueriesToSave"],
          [PartialProject.SCRIPTS, "partial.nothingScriptsToSave"],
          [PartialProject.OBJECTS, "partial.nothingObjectsToSave"],
        ]) {
          const result = await UiPartialFiles.save(kind);
          assertEqual(result, false, "there is nothing to save as " + kind);
          assertEqual(
            document.getElementById("status").textContent,
            I18n.t(key),
            "the status says why the " + kind + " save did nothing",
          );
        }
      } finally {
        Store.replaceProject(before.project);
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_SaveOnlyPart_Expect_ExactFile", async () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        download: Utils.downloadChunks,
        picker: Object.getOwnPropertyDescriptor(window, "showSaveFilePicker"),
      };
      const saved = [];
      try {
        Store.replaceProject(Utils.cloneJson(partialDemoProject()));
        Store.dirty = false;
        Utils.downloadChunks = (name, chunks) => {
          saved.push({ name: name, text: chunks.join("") });
        };
        // The classic download path is used, so the test can read the file.
        window.showSaveFilePicker = () => {
          throw new Error("the test uses the download path");
        };

        assertEqual(await UiPartialFiles.save(PartialProject.QUERIES), true, "the queries save works");
        const queriesFile = saved.pop();
        assert(
          queriesFile.name.endsWith(`_${I18n.t("partial.queriesFileSuffix")}.json`),
          "the file name says it is the queries file: " + queriesFile.name,
        );
        const queries = JSON.parse(queriesFile.text);
        assertEqual(queries.queries.map((query) => query.name), ["q1", "q2"], "the file carries only the queries");
        assertEqual(queries.scripts, undefined, "and no scripts");

        assertEqual(await UiPartialFiles.save(PartialProject.SCRIPTS), true, "the scripts save works");
        const scriptsFile = saved.pop();
        assert(
          scriptsFile.name.endsWith(`_${I18n.t("partial.scriptsFileSuffix")}.json`),
          "the file name says it is the scripts file: " + scriptsFile.name,
        );
        const scripts = JSON.parse(scriptsFile.text);
        assertEqual(scripts.scripts.map((script) => script.name), ["s1"], "the file carries only the scripts");
        assertEqual(scripts.queries, undefined, "and no queries");
      } finally {
        Utils.downloadChunks = before.download;
        if (before.picker) {
          Object.defineProperty(window, "showSaveFilePicker", before.picker);
        } else {
          delete window.showSaveFilePicker;
        }
        Store.replaceProject(before.project);
        Store.dirty = before.dirty;
        UiProject.showName();
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_HeaderMenus_Expect_TwoWindowsWithTheGroupedActions", () => {
      const header = document.getElementById("header");
      const filesButton = document.getElementById("btn-files-menu");
      const testsButton = document.getElementById("btn-tests-menu");
      const filesWindow = document.getElementById("dlg-files-menu");
      const testsWindow = document.getElementById("dlg-tests-menu");
      assertEqual(header.children[0].id, "btn-new", "the header starts with «New project»");
      assertEqual(header.children[1].id, "btn-files-menu", "then «Files»");
      assertEqual(header.children[2].id, "btn-import", "then «Import data»");
      [filesButton, testsButton].forEach((button) => {
        assert(button !== null, "the header has the menu button");
        assertEqual(header.contains(button), true, "it sits in the header: " + button.id);
        assert(button.querySelector("svg.icon") !== null, "with its icon: " + button.id);
        assert(button.title.length > 0, "and a tip that explains it: " + button.id);
        assert(button.textContent.trim().length > 0, "and a visible label: " + button.id);
        assertEqual(button.getAttribute("aria-haspopup"), "dialog", "it announces a window: " + button.id);
        assertEqual(button.getAttribute("aria-expanded"), "false", "which starts closed: " + button.id);
      });
      assertEqual(filesButton.getAttribute("aria-controls"), "dlg-files-menu", "the files button points at its window");
      assertEqual(testsButton.getAttribute("aria-controls"), "dlg-tests-menu", "the tests button points at its window");
      assertEqual(filesWindow.open, false, "the files window starts closed");
      assertEqual(testsWindow.open, false, "the tests window starts closed");
      [
        "btn-open", "btn-load-tables", "btn-load-queries", "btn-load-scripts", "btn-load-objects",
        "btn-save", "btn-save-como", "btn-save-tables", "btn-save-queries", "btn-save-scripts", "btn-save-objects",
      ].forEach((id) => {
        const button = document.getElementById(id);
        assertEqual(filesWindow.contains(button), true, "the files window groups «" + id + "»");
        assertEqual(header.contains(button), false, "and the header no longer repeats it: " + id);
      });
      ["btn-tests", "btn-auto-test", "btn-sibyl-test"].forEach((id) => {
        const button = document.getElementById(id);
        assertEqual(testsWindow.contains(button), true, "the tests window groups «" + id + "»");
        assertEqual(header.contains(button), false, "and the header no longer repeats it: " + id);
      });
      filesButton.click();
      assertEqual(filesWindow.open, true, "the files button opens its window");
      assertEqual(filesButton.getAttribute("aria-expanded"), "true", "and announces it");
      assertEqual(document.activeElement, document.getElementById("btn-open"), "the keyboard starts on the first action");
      document.getElementById("btn-close-files-menu").click();
      assertEqual(filesWindow.open, false, "its close button closes it");
      assertEqual(filesButton.getAttribute("aria-expanded"), "false", "and the button goes back to closed");
      testsButton.click();
      assertEqual(testsWindow.open, true, "the tests button opens its window");
      assertEqual(testsButton.getAttribute("aria-expanded"), "true", "and announces it");
      assertEqual(document.activeElement.closest("#dlg-tests-menu"), testsWindow, "the keyboard starts inside the window");
      assert(document.activeElement.id !== "btn-close-tests-menu", "on the first action that applies, not on Close");
      testsWindow.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      assertEqual(testsWindow.open, false, "Escape closes it");
      assertEqual(testsButton.getAttribute("aria-expanded"), "false", "and the button goes back to closed");
      UiHeaderMenus.closeAll();
      SelfTests.inLanguage("es", () => {
        assertEqual(document.getElementById("btn-files-menu").textContent, "Ficheros", "the Spanish label of the files menu");
        assertEqual(document.getElementById("btn-tests-menu").textContent, "Ejemplos y pruebas", "and the one of the samples and tests menu");
        assertEqual(document.getElementById("dlg-files-menu-titulo").textContent, "Ficheros", "the Spanish title of the files window");
      });
      SelfTests.inLanguage("en", () => {
        assertEqual(document.getElementById("btn-files-menu").textContent, "Files", "the English label of the files menu");
        assertEqual(document.getElementById("btn-tests-menu").textContent, "Samples & tests", "and the one of the samples and tests menu");
      });
    });

    SelfTests.add("When_HeaderMenuAction_Expect_WindowClosesBeforeTheAction", () => {
      const beforeOpen = UiProject.open;
      const beforeRun = UiAutoTests.runWithBusy;
      let opened = 0;
      let ran = 0;
      UiProject.open = () => {
        opened += 1;
      };
      UiAutoTests.runWithBusy = () => {
        ran += 1;
      };
      try {
        const filesWindow = document.getElementById("dlg-files-menu");
        const testsWindow = document.getElementById("dlg-tests-menu");
        document.getElementById("btn-files-menu").click();
        assertEqual(filesWindow.open, true, "the files window is open");
        document.getElementById("btn-open").click();
        assertEqual(opened, 1, "the chosen action runs");
        assertEqual(filesWindow.open, false, "and the window is closed");
        document.getElementById("btn-tests-menu").click();
        assertEqual(testsWindow.open, true, "the tests window is open");
        document.getElementById("btn-auto-test").click();
        assertEqual(ran, 1, "the chosen action runs");
        assertEqual(testsWindow.open, false, "and the window is closed");
      } finally {
        UiProject.open = beforeOpen;
        UiAutoTests.runWithBusy = beforeRun;
        UiHeaderMenus.closeAll();
      }
    });

    SelfTests.add("When_SampleButtons_Expect_ThreeExamplesAndTheirFiles", () => {
      const testsWindow = document.getElementById("dlg-tests-menu");
      const cases = [
        { id: "btn-sample-education", domain: "education", es: "Educación", en: "Education" },
        { id: "btn-sample-enterprise", domain: "enterprise", es: "Empresa", en: "Enterprise" },
        { id: "btn-sample-health", domain: "health", es: "Salud", en: "Health" },
      ];
      cases.forEach(({ id, domain }) => {
        const button = document.getElementById(id);
        assert(button !== null, "the tests window has the button «" + id + "»");
        assertEqual(testsWindow.contains(button), true, "it lives in the tests window: " + id);
        assert(button.querySelector("svg.icon") !== null, "with its icon: " + id);
        assert(button.title.length > 0, "and a tip that explains it: " + id);
        const sample = UiSamples.sampleOf(domain);
        assert(sample !== null, "the page declares the example «" + domain + "»");
        assert(sample.file.endsWith(".json"), "with its file name: " + sample.file);
        assert(sample.path.startsWith("samples/"), "and its path under samples/: " + sample.path);
      });

      SelfTests.inLanguage("es", () => {
        cases.forEach(({ id, es }) => {
          assertEqual(document.getElementById(id).textContent, es, "the Spanish label of «" + id + "»");
        });
      });
      SelfTests.inLanguage("en", () => {
        cases.forEach(({ id, en }) => {
          assertEqual(document.getElementById(id).textContent, en, "the English label of «" + id + "»");
        });
      });

      const before = UiSamples.load;
      const calls = [];
      UiSamples.load = (domain) => {
        calls.push(domain);
        return Promise.resolve(true);
      };
      try {
        cases.forEach(({ id, domain }) => {
          UiHeaderMenus.open("tests");
          document.getElementById(id).click();
          assertEqual(calls.pop(), domain, "the button «" + id + "» loads its example");
          assertEqual(testsWindow.open, false, "and the tests window closes");
        });
        assertEqual(calls, [], "each example button calls its loader once");
      } finally {
        UiSamples.load = before;
        UiHeaderMenus.closeAll();
      }
    });

    SelfTests.add("When_SampleProjects_Expect_SixFilesUnderSamples", () => {
      const samples = UiSamples.all();
      assertEqual(samples.length, 6, "the two languages declare the three examples");
      const paths = new Set();
      ["es", "en"].forEach((language) => {
        UiSamples.DOMAINS.forEach((domain) => {
          const sample = UiSamples.sampleFor(language, domain);
          assert(sample !== null, `the sample ${language}/${domain} is declared`);
          assertEqual(sample.file.endsWith(".json"), true, `with its file name: ${sample.file}`);
          assertEqual(sample.path.startsWith("samples/"), true, `under samples/: ${sample.path}`);
          paths.add(sample.path);
        });
      });
      assertEqual(paths.size, 6, "with six different files");
      assertEqual(samples.length, paths.size, "and no repeated sample");
    });

    SelfTests.add("When_SampleTextRead_Expect_HttpCacheBypassed", async () => {
      const before = window.fetch;
      let request = null;
      try {
        window.fetch = async (path, options) => {
          request = { path: path, options: options };
          return { ok: true, status: 200, text: async () => "{\"format\":\"sibyljson\"}" };
        };
        const sample = { language: "es", domain: "education", file: "pruebas.json", path: "samples/es/educacion/pruebas.json" };
        const text = await UiSamples.textOf(sample);
        assertEqual(text, "{\"format\":\"sibyljson\"}", "the text of the response is returned");
        assertEqual(request.path, sample.path, "the sample path is requested");
        assertEqual(request.options && request.options.cache, "no-store", "the request bypasses the HTTP cache");
      } finally {
        window.fetch = before;
      }
    });

    SelfTests.add("When_ExampleOutcome_Expect_PassAndFailureDetail", () => {
      const sample = { language: "en", domain: "education", file: "mini.json", path: "samples/mini.json" };
      const project = {
        name: "Mini",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null, type: "number" }],
          rows: [{ a: 1 }],
        }],
        queries: [{
          name: "q",
          description: "",
          sql: "SELECT a FROM t",
          assert: { columns: ["a"], rows: [[1]], rowCount: null, ignoreOrder: false },
        }],
        scripts: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const pass = SelfTests.exampleOutcome(sample, Persistence.serializeProject(project));
      assertEqual(pass.ok, true, "a file whose tests pass is a passing case");
      assert(pass.detail.includes("mini.json"), "with its file name: " + pass.detail);
      assert(pass.detail.includes("1 passed"), "and the summary of its tests: " + pass.detail);

      project.queries[0].assert.rows = [[2]];
      const fail = SelfTests.exampleOutcome(sample, Persistence.serializeProject(project));
      assertEqual(fail.ok, false, "a file whose tests fail is a failing case");
      assert(fail.detail.includes("q"), "the detail names the failing query: " + fail.detail);

      const broken = SelfTests.exampleOutcome(sample, "{ not json");
      assertEqual(broken.ok, false, "a file that is not a project is a failing case");
      assert(broken.detail.includes("mini.json"), "and the detail names the file: " + broken.detail);
    });

    SelfTests.add("When_SampleWithoutHttp_Expect_UserChoosesTheFile", async () => {
      const before = {
        isHttp: UiSamples.isHttp,
        open: UiProject.open,
        textOf: UiSamples.textOf,
      };
      let opens = 0;
      let reads = 0;
      let openOptions = null;
      try {
        UiSamples.isHttp = () => false;
        UiProject.open = async (options) => {
          opens += 1;
          openOptions = options;
        };
        UiSamples.textOf = async () => {
          reads += 1;
          return "";
        };
        const loaded = await UiSamples.load("education");
        assertEqual(loaded, false, "the page does not load the example by itself");
        assertEqual(opens, 1, "the file window opens for the user");
        assertEqual(reads, 0, "and nothing is read over the network");
        assertEqual(Boolean(openOptions) && openOptions.runTests === false, true, "asking for the example without running its tests");
        const sample = UiSamples.sampleOf("education");
        const status = document.getElementById("status").textContent;
        assert(status.includes(sample.file), "the status names the file to choose: " + status);
      } finally {
        UiSamples.isHttp = before.isHttp;
        UiProject.open = before.open;
        UiSamples.textOf = before.textOf;
      }
    });

    SelfTests.add("When_OpenWithOptions_Expect_OptionsReachTheLoader", async () => {
      const before = {
        picker: window.showOpenFilePicker,
        openStream: UiProject.openStream,
        fileHandle: UiProject.fileHandle,
        pending: UiProject.pendingOpenOptions,
        dirty: Store.dirty,
      };
      const file = new File(['{"format":"sibyljson","version":2,"name":"x","tables":[],"queries":[]}'], "x.json", { type: "application/json" });
      let captured = null;
      try {
        Store.dirty = false;
        UiProject.openStream = async (chosen, name, options) => {
          captured = options;
          return true;
        };
        window.showOpenFilePicker = async () => [{ getFile: async () => file }];
        await UiProject.open({ runTests: false });
        assertEqual(captured && captured.runTests, false, "the system picker passes the options to the loader");
        UiProject.pendingOpenOptions = { runTests: false };
        await UiProject.openFile(file);
        assertEqual(captured && captured.runTests, false, "the classic picker passes them too");
      } finally {
        if (before.picker === undefined) {
          delete window.showOpenFilePicker;
        } else {
          window.showOpenFilePicker = before.picker;
        }
        UiProject.openStream = before.openStream;
        UiProject.fileHandle = before.fileHandle;
        UiProject.pendingOpenOptions = before.pending;
        Store.dirty = before.dirty;
      }
    });

    SelfTests.add("When_QuickStart_Expect_RedNoticeInLanguageAndHidesOnAction", () => {
      const status = document.getElementById("status");
      const select = document.getElementById("language-select");
      const before = {
        language: I18n.current,
        settingsLanguage: Settings.current.language,
        dirty: Store.dirty,
      };
      try {
        QuickStart.show();
        assertEqual(status.classList.contains("quick-start"), true, "the status bar shows the start-up notice");
        assert(status.textContent.includes("Samples & tests"), "in English it names the window: " + status.textContent);
        assert(status.textContent.includes("Education") && status.textContent.includes("Enterprise") && status.textContent.includes("Health"), "with its three examples: " + status.textContent);

        // Using the language selector is not an action that removes it.
        select.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        assertEqual(status.classList.contains("quick-start"), true, "using the language selector keeps the notice");
        assertEqual(status.textContent, QuickStart.text, "and does not change it");

        // Changing the language keeps it and translates it.
        select.value = "es";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        assertEqual(I18n.current, "es", "the language changes");
        assertEqual(status.classList.contains("quick-start"), true, "the notice survives the change of language");
        assert(status.textContent.includes("Ejemplos y pruebas"), "and it is written in Spanish: " + status.textContent);
        assert(status.textContent.includes("Educación") && status.textContent.includes("Empresa") && status.textContent.includes("Salud"), "with the Spanish examples: " + status.textContent);
        assertEqual(QuickStart.text, status.textContent, "the notice remembers its new text");

        const style = getComputedStyle(status);
        assertEqual(style.textAlign, "center", "the notice is centred");
        assertEqual(style.color, "rgb(204, 0, 0)", "and written in red");

        // Any other action removes it.
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
        assertEqual(status.classList.contains("quick-start"), false, "the first user action removes the notice");
        assertEqual(status.textContent, "", "and clears its text");
        assertEqual(QuickStart.text, null, "forgetting the text it had");
      } finally {
        Settings.current.language = before.settingsLanguage;
        Settings.apply();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
        QuickStart.hide();
      }
    });

    SelfTests.add("When_LoadSample_Expect_TestsOnlyOnButton", async () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
        answer: Dialogs.answer,
        textOf: UiSamples.textOf,
        isHttp: UiSamples.isHttp,
        fileHandle: UiProject.fileHandle,
        fileMeta: UiProject.fileMeta,
      };
      const sampleProject = {
        name: "Mini sample",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null, type: "number" }],
          rows: [{ a: 1 }],
        }],
        queries: [{
          name: "q",
          description: "",
          sql: "SELECT a FROM t",
          assert: { columns: ["a"], rows: [[1]], rowCount: null, ignoreOrder: false },
        }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      try {
        UiTests.close();
        UiTests.lastReport = null;
        document.getElementById("tests-table").textContent = "";
        Store.dirty = false;
        UiSamples.isHttp = () => true;
        UiSamples.textOf = async () => Persistence.serializeProject(sampleProject);
        const loaded = await UiSamples.load("education");
        assertEqual(loaded, true, "the sample loads");
        assertEqual(Store.project.name, "Mini sample", "with the project of the sample");
        assertEqual(Model.isTestProject(Store.project), true, "the project is in test mode");
        assertEqual(document.getElementById("dlg-tests").open, false, "the report does not open by itself");
        assertEqual(UiTests.lastReport, null, "the battery does not run by itself");
        assertEqual(document.getElementById("btn-tests").hidden, false, "the Tests action is available");
        const status = document.getElementById("status").textContent;
        assert(status.includes("Mini sample"), "the status names the loaded project: " + status);
        assert(status.includes("Samples & tests"), "and points at the window: " + status);

        document.getElementById("btn-tests").click();
        for (let i = 0; i < 100 && !document.getElementById("dlg-tests").open; i += 1) {
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        assertEqual(document.getElementById("dlg-tests").open, true, "the Tests button runs the battery");
        assert(UiTests.lastReport !== null, "and leaves a report");
      } finally {
        UiTests.close();
        UiTests.lastReport = null;
        document.getElementById("tests-table").textContent = "";
        UiSamples.textOf = before.textOf;
        UiSamples.isHttp = before.isHttp;
        Dialogs.answer = before.answer;
        Store.replaceProject(before.project);
        Store.dirty = before.dirty;
        UiProject.fileHandle = before.fileHandle;
        UiProject.fileMeta = before.fileMeta;
        UiProject.showName();
        Ui.state.activeTable = before.table;
        Ui.state.activeQuery = before.query;
        Ui.state.activeScript = before.script;
        Ui.showView(before.view);
        Ui.renderAll();
        UiProject.updateDirtyIndicator();
      }
    });

    /* --- Cases T4: import ----------------------------------------------- */

    SelfTests.add("When_CsvQuotedDelimiter_Expect_SingleField", () => {
      const result = Importer.parseCsv('a;"b;c";d', { delimiter: ";", header: false, infer: true });
      assert(result.ok, "valid CSV: " + JSON.stringify(result.errors));
      assertEqual(result.fields.map((f) => f.name), ["c1", "c2", "c3"], "fields generated");
      assertEqual(result.rows[0], ["a", "b;c", "d"], "delimiter inside quotes");
    });

    SelfTests.add("When_CsvEscapedQuotes_Expect_OriginalText", () => {
      const result = Importer.parseCsv('x;"di ""hola"""', { delimiter: ";", header: false, infer: true });
      assert(result.ok, "valid CSV: " + JSON.stringify(result.errors));
      assertEqual(result.rows[0][1], 'di "hola"', "escaped quotes");
    });

    SelfTests.add("When_CsvRowWithExtraColumn_Expect_ErrorWithLineNumber", () => {
      const result = Importer.parseCsv("a,b\n1,2\n3,4,5\n6,7", { delimiter: ",", header: true, infer: true });
      assert(!result.ok, "a row with too many columns must be rejected");
      assert(
        result.errors.some((e) => e.includes("Line 3") && e.includes("but found 3")),
        "error with line and count: " + JSON.stringify(result.errors),
      );
    });

    SelfTests.add("When_CsvInferTypesOff_Expect_AllStrings", () => {
      const result = Importer.parseCsv("a,b\n123,", { delimiter: ",", header: true, infer: false });
      assert(result.ok, "valid CSV: " + JSON.stringify(result.errors));
      assertEqual(result.rows[0], ["123", ""], "without inference everything is text");
    });

    SelfTests.add("When_CsvStreamParserOneCharChunks_Expect_SameRows", () => {
      const text = '\uFEFFa;b;c\r\n"1;x";"di ""hola"""\r\n\r\n"linea\nnueva";2;3\r\n\r\n';
      const expected = splitCsvRows(text, ";");
      const parser = createCsvStreamParser(";");
      const rows = [];
      for (let index = 0; index < text.length; index += 1) {
        parser.write(text[index], (row) => rows.push(row));
      }
      const result = parser.finish((row) => rows.push(row));
      assertEqual(result.errors, expected.errors, "the same quote errors");
      assertEqual(rows, expected.rows, "the same rows and line numbers");
    });

    SelfTests.add("When_CsvStreamParserUnclosedQuote_Expect_Error", () => {
      const parser = createCsvStreamParser(",");
      const rows = [];
      parser.write('a,b\n"sin cerrar', (row) => rows.push(row));
      const result = parser.finish((row) => rows.push(row));
      assertEqual(result.errors.length, 1, "an unclosed quote is reported");
      assertEqual(rows.length, 2, "the rows read so far are kept");
    });

    SelfTests.add("When_JsonNestedValue_Expect_ErrorWithPath", () => {
      const result = Importer.parseJsonTable('[{"a": 1, "direccion": {"calle": "x"}}]');
      assert(!result.ok, "nested objects must be rejected");
      assert(
        result.errors.some((e) => e.includes("direccion") && e.includes("object")),
        "error with field and position: " + JSON.stringify(result.errors),
      );
    });

    SelfTests.add("When_JsonMismatchedKeys_Expect_MissingAndExtraReport", () => {
      const result = Importer.parseJsonTable('[{"a": 1}, {"a": 2, "b": 3}]');
      assert(!result.ok, "differing keys must be rejected");
      assert(
        result.errors.some((e) => e.includes("object 2") && e.includes("b")),
        "error with object and leftover field: " + JSON.stringify(result.errors),
      );
    });

    SelfTests.add("When_AutoDetectSemicolon_Expect_Semicolon", () => {
      assertEqual(Importer.detectDelimiter("a;b;c\n1;2;3\n"), ";", "dot and comma detection");
      assertEqual(Importer.detectDelimiter("a,b,c\n1,2,3\n"), ",", "comma detection");
    });

    SelfTests.add("When_TableNameFromFile_Expect_SlugWithoutExtension", () => {
      assertEqual(Importer.tableNameFromFile("Sales 2026.csv"), "sales_2026", "name sanitised");
      assertEqual(Importer.tableNameFromFile("data.JSON"), "data", "extension in upper case");
    });

    SelfTests.add("When_ImportTextJson_Expect_TableCreated", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, '[{"a": 1, "b": "x"}, {"a": 2, "b": "y"}]', {
        fileName: "data pegados",
        baseName: "pasted",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables.map((t) => t.name), ["pasted"], "table created");
      assertEqual(project.tables[0].rows.length, 2, "two rows");
      assertEqual(report.format, "JSON", "format detected");
    });

    SelfTests.add("When_ImportTextCsv_Expect_TableCreated", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "a;b\n1;dos\n3;cuatro", {
        fileName: "data pegados",
        baseName: "Pasted 2026",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables.map((t) => t.name), ["pasted_2026"], "name sanitised");
      assertEqual(project.tables[0].rows[0], { a: 1, b: "dos" }, "types inferred");
      assertEqual(report.format, "CSV", "format detected");
    });

    SelfTests.add("When_ImportTextCollision_Expect_Suffix", () => {
      const project = { name: "t", tables: [Model.createTable("pasted", [])], queries: [] };
      const report = Importer.importText(project, "a\n1", {
        fileName: "data pegados",
        baseName: "pasted",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(report.table, "pasted_2", "suffix because of a collision");
    });

    SelfTests.add("When_ImportTextJson_Expect_CellValuesKept", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "[{\"name\": \"Grados A\"}, {\"name\": \"Grados D\"}]", {
        fileName: "data pegados",
        baseName: "grados",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(
        project.tables[0].rows,
        [{ name: "Grados A" }, { name: "Grados D" }],
        "JSON cells keep their values",
      );
    });

    SelfTests.add("When_CsvAutoOneColumnWithSpaces_Expect_SingleColumn", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "name\nGrados A\nGrados D", {
        fileName: "data pegados",
        baseName: "grados",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].fields.map((f) => f.name), ["name"], "a single field");
      assertEqual(
        project.tables[0].rows.map((row) => row.name),
        ["Grados A", "Grados D"],
        "spaces do not split the column",
      );
    });

    SelfTests.add("When_CsvAutoSpaceSeparated_Expect_ThreeColumns", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "a b c\nd e f", {
        fileName: "data pegados",
        baseName: "tres",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].fields.map((f) => f.name), ["a", "b", "c"], "space delimiter detected");
    });

    SelfTests.add("When_ImportCsvInferTypes_Expect_FieldTypesMetadata", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "n;t;b\n1;hola;true", {
        fileName: "types.csv",
        baseName: "types",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(
        project.tables[0].fields.map((f) => `${f.name}=${f.type}`),
        ["n=number", "t=string", "b=boolean"],
        "types inferred in the metadata of the field",
      );
    });

    SelfTests.add("When_ImportCsvWithoutInfer_Expect_StringFieldTypes", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "n;t;b\n1;hola;true", {
        fileName: "types.csv",
        baseName: "types",
        config: { delimiter: "auto", header: true, infer: false, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].fields.map((f) => f.type), ["string", "string", "string"], "without inferring everything stays text");
    });

    SelfTests.add("When_ImportJsonMixedTypes_Expect_WidestFieldType", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, '[{"a": 1, "b": null, "c": "x"}, {"a": "2", "b": null, "c": "y"}]', {
        fileName: "types",
        baseName: "types",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(
        project.tables[0].fields.map((f) => `${f.name}=${f.type}`),
        ["a=string", "b=string", "c=string"],
        "mixed column → widest type; without values → string by default",
      );
    });

    SelfTests.add("When_DecimalNumbers_Expect_NumberTypeAndOrder", () => {
      const project = { name: "t", tables: [], queries: [] };
      const report = Importer.importText(project, "p\n1.5\n10.25\n2.75", {
        fileName: "decs.csv",
        baseName: "decs",
        config: { delimiter: "auto", header: true, infer: true, skipInvalid: false },
        format: "auto",
      });
      assert(report.ok, "valid import: " + JSON.stringify(report.errors));
      assertEqual(project.tables[0].fields[0].type, "number", "decimals are numbers");
      const result = SqlEngine.runSafe("SELECT p FROM decs ORDER BY p", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), [1.5, 2.75, 10.25], "numeric order with decimals");
    });

    SelfTests.add("When_NumberFieldWithTextValues_Expect_NumericTreatment", () => {
      const table = Model.createTable("c", [{ name: "n", type: "number" }]);
      table.rows = [{ n: "31" }, { n: "5" }, { n: "100" }, { n: "hola" }];
      const project = { name: "t", tables: [table], queries: [] };
      const igual = SqlEngine.runSafe("SELECT n FROM c WHERE n = 31", project);
      assert(igual.ok, "valid query: " + (igual.error && igual.error.message));
      assertEqual(igual.result.rows.map((row) => row[0]), [31], "= 31 finds the text «31» (the output is a number already)");
      const types = SqlEngine.runSafe("SELECT n FROM c ORDER BY n", project);
      assert(types.ok, "valid query: " + (types.error && types.error.message));
      assertEqual(types.result.rows.map((row) => typeof row[0]), ["number", "number", "number", "string"], "«hola» stays text");
    });

    SelfTests.add("When_NumberFieldTextValues_Expect_SumAndCompare", () => {
      const table = Model.createTable("c", [{ name: "v", type: "number" }]);
      table.rows = [{ v: "2" }, { v: "3.5" }];
      const project = { name: "t", tables: [table], queries: [] };
      const result = SqlEngine.runSafe("SELECT SUM(v) AS s FROM c WHERE v > 3", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0], [3.5], "the conversion also applies in WHERE and SUM");
    });

    SelfTests.add("When_BooleanFieldWithTextValues_Expect_BooleanTreatment", () => {
      const table = Model.createTable("c", [{ name: "b", type: "boolean" }]);
      table.rows = [{ b: "true" }, { b: "false" }, { b: true }];
      const project = { name: "t", tables: [table], queries: [] };
      const ciertos = SqlEngine.runSafe("SELECT b FROM c WHERE b = true", project);
      assert(ciertos.ok, "valid query: " + (ciertos.error && ciertos.error.message));
      assertEqual(ciertos.result.rows.length, 2, "«true» and true are both true");
      const falsos = SqlEngine.runSafe("SELECT b FROM c WHERE b = false", project);
      assert(falsos.ok, "valid query: " + (falsos.error && falsos.error.message));
      assertEqual(falsos.result.rows.length, 1, "«false» is false");
    });

    SelfTests.add("When_StringFieldWithNumbers_Expect_ValuesUntouched", () => {
      const table = Model.createTable("c", [{ name: "v" }]);
      table.rows = [{ v: 12 }];
      const project = { name: "t", tables: [table], queries: [] };
      const withNumber = SqlEngine.runSafe("SELECT v FROM c WHERE v = 12", project);
      assert(withNumber.ok, "valid query: " + (withNumber.error && withNumber.error.message));
      assertEqual(withNumber.result.rows.length, 1, "a string field does not touch the numbers");
      const withText = SqlEngine.runSafe("SELECT v FROM c WHERE v = '12'", project);
      assert(withText.ok, "valid query: " + (withText.error && withText.error.message));
      assertEqual(withText.result.rows.length, 1, "the text «12» compares equal to the number 12, like any numeric text");
      assertEqual(typeof withText.result.rows[0][0], "number", "the stored value is still the number: the comparison does not convert it");
    });

    SelfTests.add("When_ParseProjectFieldType_Expect_ValidatedAndRespected", () => {
      const malo = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "p",
        tables: [{ name: "t", description: "", idField: null, nextId: 1, fields: [{ name: "a", description: null, type: "fecha" }], rows: [] }],
        queries: [],
      });
      const invalido = Persistence.parseProject(malo);
      assert(!invalido.ok && invalido.errors.some((e) => e.includes('"type"')), "type not supported: " + JSON.stringify(invalido.errors));
      const bueno = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "p",
        tables: [{ name: "t", description: "", idField: null, nextId: 1, fields: [{ name: "a", description: null, type: "string" }], rows: [{ a: 1 }] }],
        queries: [],
      });
      const valido = Persistence.parseProject(bueno);
      assert(valido.ok, "valid project: " + JSON.stringify(valido.errors));
      assertEqual(valido.project.tables[0].fields[0].type, "string", "the type of the file is respected (the data does not overwrite it)");
      const viejo = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "p",
        tables: [{ name: "t", description: "", idField: null, nextId: 1, fields: [{ name: "a", description: null }], rows: [] }],
        queries: [],
      });
      const antiguo = Persistence.parseProject(viejo);
      assert(antiguo.ok, "a project without type is still valid: " + JSON.stringify(antiguo.errors));
      assertEqual(antiguo.project.tables[0].fields[0].type, "string", "without values → string by default");
      const withNull = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "p",
        tables: [{ name: "t", description: "", idField: null, nextId: 1, fields: [{ name: "a", description: null, type: "null" }], rows: [{ a: true }] }],
        queries: [],
      });
      const legado = Persistence.parseProject(withNull);
      assert(legado.ok, 'the old type "null" is tolerated: ' + JSON.stringify(legado.errors));
      assertEqual(legado.project.tables[0].fields[0].type, "boolean", "and it is worked out again from the data");
    });

    SelfTests.add("When_FieldTypeManuallySet_Expect_SavedAndLoaded", () => {
      const table = Model.createTable("t", [{ name: "a", type: "string" }]);
      table.rows = [{ a: 1 }, { a: 2 }];
      const project = { name: "p", tables: [table], queries: [] };
      const result = Persistence.parseProject(Persistence.serializeProject(project));
      assert(result.ok, "valid project: " + JSON.stringify(result.errors));
      assertEqual(result.project.tables[0].fields[0].type, "string", "the chosen type survives the save and the load");
    });

    /* --- Cases T5: SQL lexer and parser --------------------------------- */

    SelfTests.add("When_TokenizeSelect_Expect_KeywordTokens", () => {
      const tokens = new SqlLexer("SELECT a, 2 FROM t").tokenize();
      const kinds = tokens.map((t) => `${t.type}:${t.value}`);
      assertEqual(kinds.slice(0, 6), [
        "keyword:SELECT",
        "identifier:a",
        "punct:,",
        "number:2",
        "keyword:FROM",
        "identifier:t",
      ], "token types");
    });

    SelfTests.add("When_MisspelledWhereAfterFrom_Expect_ErrorWithPositionAndSuggestion", () => {
      let error = null;
      try {
        new SqlParser("SELECT * FROM employees WERE age > 1").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlParseError, "it must throw SqlParseError");
      assert(error.message.includes("WERE"), "mentions the stray word: " + error.message);
      assert(error.hint.includes("WHERE"), "suggests WHERE: " + error.hint);
      assertEqual([error.line, error.col], [1, 25], "token position");
    });

    SelfTests.add("When_ColumnWithoutFrom_Expect_HelpfulError", () => {
      let error = null;
      try {
        SqlValidator.validate(new SqlParser("SELECT name").parse(), { name: "p", tables: [], queries: [] });
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it must throw SqlValidationError");
      assert(error.message.includes("name") && error.message.includes("FROM"), "explains that there is no FROM: " + error.message);
      assert(error.hint.includes("SELECT 1"), "suggests an expression without columns: " + error.hint);
    });

    SelfTests.add("When_UnterminatedString_Expect_ErrorWithLineCol", () => {
      let error = null;
      try {
        new SqlParser("SELECT 'abc FROM t").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlParseError, "it must throw SqlParseError");
      assertEqual([error.line, error.col], [1, 8], "position of the quote");
    });

    SelfTests.add("When_FullQuery_Expect_AstWithAllClauses", () => {
      const sql = [
        "SELECT DISTINCT e.name AS n, COUNT(*) AS total",
        "FROM employees AS e",
        "LEFT JOIN departments AS d ON e.department = d.name",
        "WHERE e.age >= 30 AND e.name LIKE 'A%'",
        "GROUP BY e.name",
        "HAVING COUNT(*) > 1",
        "ORDER BY total DESC NULLS LAST",
        "LIMIT 10 OFFSET 5",
      ].join("\n");
      const ast = new SqlParser(sql).parse();
      assert(ast.distinct === true, "distinct");
      assertEqual(ast.columns.map((col) => col.alias), ["n", "total"], "alias");
      assertEqual(ast.from, { table: "employees", alias: "e" }, "from");
      assertEqual(ast.joins.length, 1, "one join");
      assertEqual(ast.joins[0].kind, "left", "left join");
      assertEqual(ast.joins[0].table, "departments", "table of the join");
      assertEqual(ast.joins[0].alias, "d", "alias of the join");
      assertEqual(ast.joins[0].on, {
        type: "binary",
        op: "=",
        left: { type: "column", table: "e", name: "department" },
        right: { type: "column", table: "d", name: "name" },
      }, "ON condition");
      assertEqual(ast.where.type, "binary", "where");
      assertEqual(ast.where.op, "and", "AND operator");
      assertEqual(ast.groupBy.length, 1, "group by");
      assertEqual(ast.having.op, ">", "having");
      assertEqual(ast.orderBy[0].direction, "desc", "order desc");
      assertEqual(ast.orderBy[0].nulls, "last", "nulls last");
      assertEqual(ast.limit, 10, "limit");
      assertEqual(ast.offset, 5, "offset");
    });

    SelfTests.add("When_ParseGroupConcatOptions_Expect_AstWithDistinctTopOrderAndSeparator", () => {
      const ast = new SqlParser(
        "SELECT GROUP_CONCAT(DISTINCT last_name TOP 5 ORDER BY last_name ASC, age DESC SEPARATOR '; ') FROM employees",
      ).parse();
      const call = ast.columns[0].expr;
      assertEqual(call.type, "call", "a function call");
      assertEqual(call.name, "GROUP_CONCAT", "the function name");
      assert(call.distinct === true, "DISTINCT inside the call");
      assertEqual(call.args.length, 1, "one value expression");
      assertEqual(call.args[0].name, "last_name", "the concatenated column");
      assertEqual(call.top, 5, "TOP n");
      assertEqual(
        call.orderBy.map((item) => [item.expr.name, item.direction]),
        [["last_name", "asc"], ["age", "desc"]],
        "the ORDER BY of the call",
      );
      assertEqual(call.separator, "; ", "the separator");
      // The same options in another order are accepted too.
      const flexible = new SqlParser(
        "SELECT GROUP_CONCAT(name SEPARATOR '|' ORDER BY name DESC TOP 1) FROM employees",
      ).parse();
      const call2 = flexible.columns[0].expr;
      assertEqual([call2.top, call2.orderBy[0].direction, call2.separator], [1, "desc", "|"], "options in any order");
    });

    /* --- Cases T6: SQL validation --------------------------------------- */

    /** Sample project for the SQL engine tests. */
    function buildTestProject() {
      return {
        name: "tests",
        tables: [
          Model.createTable("employees", [{ name: "name" }, { name: "department" }, { name: "age" }]),
          Model.createTable("departments", [{ name: "name" }, { name: "manager" }]),
        ],
        queries: [],
      };
    }

    SelfTests.add("When_UnknownTable_Expect_Suggestion", () => {
      let error = null;
      try {
        SqlValidator.validate(new SqlParser("SELECT * FROM employee").parse(), buildTestProject());
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it must throw SqlValidationError");
      assert(error.message.includes("employee"), "mentions the table: " + error.message);
      assert(error.hint.includes("employees"), "suggests the right table: " + error.hint);
    });

    SelfTests.add("When_UnknownColumn_Expect_AvailableList", () => {
      let error = null;
      try {
        SqlValidator.validate(new SqlParser("SELECT names FROM employees").parse(), buildTestProject());
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it must throw SqlValidationError");
      assert(error.message.includes("Available columns"), "alternative list: " + error.message);
      assert(error.hint.includes("name"), "suggests the column: " + error.hint);
    });

    SelfTests.add("When_AmbiguousColumn_Expect_Error", () => {
      let error = null;
      try {
        const sql = "SELECT name FROM employees JOIN departments AS d ON employees.department = d.name";
        SqlValidator.validate(new SqlParser(sql).parse(), buildTestProject());
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it must throw SqlValidationError");
      assert(error.message.includes("ambiguous"), "explains the ambiguity: " + error.message);
      assert(error.hint.includes("employees.name"), "suggests a qualified name: " + error.hint);
    });

    SelfTests.add("When_AggregateInWhere_Expect_Error", () => {
      let error = null;
      try {
        SqlValidator.validate(new SqlParser("SELECT department FROM employees WHERE COUNT(*) > 1").parse(), buildTestProject());
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it must throw SqlValidationError");
      assert(error.message.includes("WHERE"), "mentions WHERE: " + error.message);
      assert(error.hint.includes("HAVING"), "suggests HAVING: " + error.hint);
    });

    SelfTests.add("When_NonGroupedColumn_Expect_Error", () => {
      let error = null;
      try {
        SqlValidator.validate(new SqlParser("SELECT name, COUNT(*) FROM employees").parse(), buildTestProject());
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it must throw SqlValidationError");
      assert(
        error.message.includes("name") && error.message.includes("GROUP BY"),
        "explains the grouping: " + error.message,
      );
    });

    SelfTests.add("When_StarWithGroupBy_Expect_GroupedFieldsOnly", () => {
      const project = buildSqlTestProject();
      const star = SqlEngine.runSafe("SELECT * FROM employees GROUP BY department", project);
      assert(!star.ok, "the star cannot hide columns that are not grouped");
      assert(star.error instanceof SqlValidationError, "it is a validation error: " + (star.error && star.error.name));
      assert(star.error.message.includes("name") && star.error.message.includes("GROUP BY"), "it names the first ungrouped field: " + star.error.message);
      const all = SqlEngine.runSafe("SELECT * FROM employees GROUP BY name, department, age, active", project);
      assert(all.ok, "every field grouped: " + (all.error && all.error.message));
      assertEqual(all.result.rows.length, 4, "one row per employee");
      const global = SqlEngine.runSafe("SELECT *, COUNT(*) FROM employees", project);
      assert(!global.ok, "the star also cannot hide columns from a global aggregate");
      assert(global.error.message.includes("GROUP BY"), "it explains the grouping: " + global.error.message);
    });

    SelfTests.add("When_ColumnOnlyInsideGroupExpression_Expect_Error", () => {
      const project = buildSqlTestProject();
      const partial = SqlEngine.runSafe("SELECT age, COUNT(*) FROM employees GROUP BY age + 1", project);
      assert(!partial.ok, "a column inside a grouping expression is not a grouping key by itself");
      assert(partial.error.message.includes("age") && partial.error.message.includes("GROUP BY"), "it names the column: " + partial.error.message);
      const same = SqlEngine.runSafe("SELECT age + 1 AS next, COUNT(*) AS n FROM employees GROUP BY age + 1", project);
      assert(same.ok, "the expression itself is a grouping key: " + (same.error && same.error.message));
      assertEqual(same.result.rows.length, 4, "one group per age");
      const direct = SqlEngine.runSafe("SELECT age + 1 AS next, COUNT(*) AS n FROM employees GROUP BY age", project);
      assert(direct.ok, "a function of a grouping column is valid: " + (direct.error && direct.error.message));
      const having = SqlEngine.runSafe("SELECT COUNT(*) FROM employees GROUP BY age + 1 HAVING name = 'Ana'", project);
      assert(!having.ok, "HAVING cannot read a column that is not grouped");
      assert(having.error.message.includes("name") && having.error.message.includes("GROUP BY"), "it names the column in HAVING: " + having.error.message);
      const order = SqlEngine.runSafe("SELECT COUNT(*) FROM employees GROUP BY age + 1 ORDER BY name", project);
      assert(!order.ok, "ORDER BY cannot read a column that is not grouped");
      assert(order.error.message.includes("name") && order.error.message.includes("GROUP BY"), "it names the column in ORDER BY: " + order.error.message);
    });

    SelfTests.add("When_CorrelatedSubqueryReadsUngroupedOuterColumn_Expect_Error", () => {
      const project = buildSqlTestProject();
      const bad = SqlEngine.runSafe("SELECT department, (SELECT name) AS n FROM employees GROUP BY department", project);
      assert(!bad.ok, "a subquery evaluated after grouping cannot read an ungrouped outer column");
      assert(bad.error.message.includes("name") && bad.error.message.includes("GROUP BY"), "it names the outer column: " + bad.error.message);
      const badHaving = SqlEngine.runSafe("SELECT department, COUNT(*) FROM employees GROUP BY department HAVING (SELECT name) IS NOT NULL", project);
      assert(!badHaving.ok, "the same rule applies in HAVING");
      const grouped = SqlEngine.runSafe("SELECT department, (SELECT department) AS d FROM employees GROUP BY department", project);
      assert(grouped.ok, "the grouped column is visible: " + (grouped.error && grouped.error.message));
      const correlated = SqlEngine.runSafe(
        "SELECT department, (SELECT COUNT(*) FROM employees AS e2 WHERE e2.department = employees.department) AS n FROM employees GROUP BY department",
        project,
      );
      assert(correlated.ok, "a correlated subquery can read a grouped column: " + (correlated.error && correlated.error.message));
      const beforeGrouping = SqlEngine.runSafe("SELECT department, COUNT(*) FROM employees WHERE EXISTS (SELECT 1 WHERE age > 40) GROUP BY department", project);
      assert(beforeGrouping.ok, "a subquery in WHERE runs before grouping and may read any column: " + (beforeGrouping.error && beforeGrouping.error.message));
      const nested = SqlEngine.runSafe(
        "SELECT e.department, COUNT(*) FROM employees AS e WHERE EXISTS (SELECT (SELECT e.name) FROM employees AS e2) GROUP BY e.department",
        project,
      );
      assert(nested.ok, "a nested subquery reached from WHERE keeps its rows: " + (nested.error && nested.error.message));
      const inAggregate = SqlEngine.runSafe("SELECT department, COUNT((SELECT name)) AS n FROM employees GROUP BY department", project);
      assert(inAggregate.ok, "inside an aggregate every row is still visible: " + (inAggregate.error && inAggregate.error.message));
    });

    SelfTests.add("When_HavingWithoutGroupBy_Expect_GlobalGroup", () => {
      const project = buildSqlTestProject();
      const bad = SqlEngine.runSafe("SELECT department FROM employees HAVING department IS NOT NULL", project);
      assert(!bad.ok, "HAVING that reads a column needs grouping");
      assert(bad.error.message.includes("department") && bad.error.message.includes("GROUP BY"), "it names the column: " + bad.error.message);
      const one = SqlEngine.runSafe("SELECT 1 AS one FROM employees HAVING 1 = 1", project);
      assert(one.ok, "HAVING without GROUP BY is valid: " + (one.error && one.error.message));
      assertEqual(one.result.rows, [[1]], "and it forms a single global group");
      const counted = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM employees HAVING COUNT(*) > 0", project);
      assert(counted.ok, "the aggregate still works: " + (counted.error && counted.error.message));
      assertEqual(counted.result.rows, [[4]], "COUNT over the global group");
    });

    SelfTests.add("When_StarWithGroupedValues_Expect_GroupedFieldsOnly", () => {
      const project = { name: "values", tables: [], queries: [] };
      const bad = SqlEngine.runSafe("SELECT * FROM (VALUES (1, 2), (3, 4)) AS v(a, b) GROUP BY a", project);
      assert(!bad.ok, "the star of a VALUES source follows the same grouping rule");
      assert(bad.error.message.includes("b") && bad.error.message.includes("GROUP BY"), "it names the ungrouped column: " + bad.error.message);
      const good = SqlEngine.runSafe("SELECT * FROM (VALUES (1, 2), (3, 4)) AS v(a, b) GROUP BY a, b", project);
      assert(good.ok, "all its columns grouped: " + (good.error && good.error.message));
      assertEqual(good.result.rows, [[1, 2], [3, 4]], "one row per VALUES row");
    });

    /* --- Cases T6b: subqueries ------------------------------------------ */

    /** Project for the subquery tests: the SQL data plus a query used as a
     *  table, so the subqueries can also read a view. */
    function buildSubqueryTestProject() {
      const project = buildSqlTestProject();
      project.queries = [{
        name: "sales staff",
        description: "People of the Sales department",
        sql: "SELECT name FROM employees WHERE department = 'Sales'",
        assert: null,
        folder: null,
      }];
      return project;
    }

    /** Runs a query and returns its result rows, with the name of the error
     *  when the query does not run. */
    function runSubquerySql(project, sql) {
      const outcome = SqlEngine.runSafe(sql, project);
      assert(outcome.ok, "valid query «" + sql + "»: " + (outcome.error && outcome.error.message));
      return outcome.result.rows.map((row) => row[0]);
    }

    SelfTests.add("When_InSubquery_Expect_MatchingRows", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT name FROM employees WHERE department IN (SELECT name FROM departments) ORDER BY name"),
        ["Ana", "Luis", "Marta"],
        "IN with a subquery",
      );
    });

    SelfTests.add("When_NotInSubquery_Expect_ThreeValuedLogic", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT name FROM employees WHERE department NOT IN (SELECT name FROM departments) ORDER BY name"),
        [],
        "NULL NOT IN (…) is unknown, so that row is left out",
      );
    });

    SelfTests.add("When_CompareAnySubquery_Expect_OneValueIsEnough", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT name FROM employees WHERE age > ANY (SELECT age FROM employees WHERE department = 'Sales') ORDER BY name"),
        ["Ana", "Luis", "Pep"],
        "> ANY is true when the comparison holds for at least one value",
      );
    });

    SelfTests.add("When_CompareAllSubquery_Expect_EveryValueNeeded", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT name FROM employees WHERE age > ALL (SELECT age FROM employees WHERE department = 'Sales') ORDER BY name"),
        ["Luis", "Pep"],
        "> ALL is true only when the comparison holds for every value",
      );
    });

    SelfTests.add("When_ExistsCorrelated_Expect_OuterRowMatch", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT e.name FROM employees AS e WHERE EXISTS (SELECT 1 FROM departments AS d WHERE d.name = e.department) ORDER BY e.name"),
        ["Ana", "Luis", "Marta"],
        "EXISTS reads the outer row (correlated subquery)",
      );
    });

    SelfTests.add("When_NotExistsCorrelated_Expect_MissingOuterRow", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT e.name FROM employees AS e WHERE NOT EXISTS (SELECT 1 FROM departments AS d WHERE d.name = e.department) ORDER BY e.name"),
        ["Pep"],
        "NOT EXISTS keeps the rows with no match",
      );
    });

    SelfTests.add("When_ScalarSubquery_Expect_SingleValue", () => {
      const project = buildSubqueryTestProject();
      const outcome = SqlEngine.runSafe("SELECT name, (SELECT COUNT(*) FROM departments) AS n FROM employees ORDER BY name", project);
      assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows, [["Ana", 2], ["Luis", 2], ["Marta", 2], ["Pep", 2]], "a scalar subquery gives one value per row");
    });

    SelfTests.add("When_UncorrelatedSubquery_Expect_RunOnce", () => {
      const project = buildSubqueryTestProject();
      let scans = 0;
      const counter = Model.createTable("counter", [{ name: "n" }]);
      const rows = [{ n: 1 }, { n: 2 }];
      Object.defineProperty(counter, "rows", {
        get() {
          scans += 1;
          return rows;
        },
      });
      project.tables.push(counter);
      const outcome = SqlEngine.runSafe(
        "SELECT e.name, (SELECT COUNT(*) FROM counter) AS n FROM employees AS e",
        project,
      );
      assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows.length, 4, "one row per employee");
      assertEqual(scans, 1, "the uncorrelated subquery is read once, not once per row");
    });

    SelfTests.add("When_CorrelatedSubquery_Expect_RunPerRow", () => {
      const project = buildSubqueryTestProject();
      let scans = 0;
      const refs = Model.createTable("refs", [{ name: "k" }]);
      const rows = [{ k: "Sales" }, { k: "IT" }];
      Object.defineProperty(refs, "rows", {
        get() {
          scans += 1;
          return rows;
        },
      });
      project.tables.push(refs);
      const outcome = SqlEngine.runSafe(
        "SELECT e.name, (SELECT COUNT(*) FROM refs AS r WHERE r.k = e.department) AS n FROM employees AS e",
        project,
      );
      assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows.length, 4, "one row per employee");
      assertEqual(scans, 4, "a correlated subquery runs once per outer row");
    });

    SelfTests.add("When_PushedFilterSubqueryCorrelatedToJoin_Expect_OuterRowKept", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(
          project,
          "SELECT e.name FROM employees AS e JOIN departments AS d ON d.name = e.department WHERE e.age = (SELECT MAX(e2.age) FROM employees AS e2 WHERE e2.department = d.name) ORDER BY e.name",
        ),
        ["Ana", "Luis"],
        "a filter that reads a column of the first table and a subquery correlated with the joined table waits for the join",
      );
    });

    SelfTests.add("When_PushedFilterSubqueryCorrelatedThroughNested_Expect_OuterRowKept", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(
          project,
          "SELECT e.name FROM employees AS e JOIN departments AS d ON d.name = e.department WHERE e.age = (SELECT MAX(e2.age) FROM employees AS e2 WHERE EXISTS (SELECT 1 FROM departments AS d3 WHERE d3.name = d.name AND d3.manager = e2.name)) ORDER BY e.name",
        ),
        ["Ana", "Luis"],
        "the correlation of a nested subquery with the joined table also travels up and blocks the push",
      );
    });

    SelfTests.add("When_PushedInSubqueryCorrelatedToJoin_Expect_OuterRowKept", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(
          project,
          "SELECT e.name FROM employees AS e JOIN departments AS d ON d.name = e.department WHERE e.name IN (SELECT d2.manager FROM departments AS d2 WHERE d2.name = d.name) ORDER BY e.name",
        ),
        ["Ana", "Luis"],
        "IN with a subquery correlated with the joined table also waits for the join",
      );
    });

    SelfTests.add("When_PushedNotExistsCorrelatedToJoin_Expect_InvalidRowsDropped", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(
          project,
          "SELECT e.name FROM employees AS e JOIN departments AS d ON d.name = e.department WHERE e.name = 'Marta' OR NOT EXISTS (SELECT 1 FROM departments AS d2 WHERE d2.name = d.name AND d2.manager = e.name) ORDER BY e.name",
        ),
        ["Marta"],
        "NOT EXISTS correlated with the joined table is not evaluated before the join, so it does not let every row through",
      );
    });

    SelfTests.add("When_PushedFilterSubqueryReadsOnlyFirstSource_Expect_StillWorks", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(
          project,
          "SELECT e.name FROM employees AS e JOIN departments AS d ON d.name = e.department WHERE e.age = (SELECT MAX(e2.age) FROM employees AS e2 WHERE e2.department = e.department) ORDER BY e.name",
        ),
        ["Ana", "Luis"],
        "a subquery correlated only with the first table can still be evaluated above its scan",
      );
    });

    SelfTests.add("When_JoinOnSubqueryCorrelatedToRight_Expect_RowsPaired", () => {
      const project = buildSubqueryTestProject();
      const outcome = SqlEngine.runSafe(
        "SELECT e.name, d.name FROM employees AS e LEFT JOIN departments AS d ON d.name = (SELECT d2.name FROM departments AS d2 WHERE d2.name = d.name AND d2.manager = e.name) ORDER BY e.name, d.name",
        project,
      );
      assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
      assertEqual(
        outcome.result.rows,
        [["Ana", "Sales"], ["Luis", "IT"], ["Marta", null], ["Pep", null]],
        "a subquery of an ON runs with the merged row, not as a constant of one side",
      );
    });

    SelfTests.add("When_ViewUsedSeveralTimes_Expect_MaterializedOnce", () => {
      const project = buildSubqueryTestProject();
      const original = SqlViews.materialize;
      let calls = 0;
      SqlViews.materialize = function materializeCounting(...args) {
        const name = String(args[0].name).toLowerCase();
        const state = args[2];
        if (name === "sales staff" && !(state && state.cache.has(name))) {
          calls += 1;
        }
        return original.apply(this, args);
      };
      try {
        const outcome = SqlEngine.runSafe(
          "SELECT v.name, (SELECT COUNT(*) FROM [sales staff]) AS a, (SELECT COUNT(*) FROM [sales staff] AS w) AS b FROM [sales staff] AS v ORDER BY v.name",
          project,
        );
        assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
        assertEqual(outcome.result.rows[0], ["Ana", 2, 2], "the view gives its values everywhere");
        assertEqual(calls, 1, "the view is materialised once for the whole query");
      } finally {
        SqlViews.materialize = original;
      }
    });

    SelfTests.add("When_ScalarSubqueryWithManyRows_Expect_Error", () => {
      const project = buildSubqueryTestProject();
      const outcome = SqlEngine.runSafe("SELECT name FROM employees WHERE age = (SELECT age FROM employees)", project);
      assert(!outcome.ok, "a scalar subquery with several rows must fail");
      assert(outcome.error instanceof SqlRuntimeError, "it is a runtime error: " + outcome.error.name);
    });

    SelfTests.add("When_DerivedTableInFrom_Expect_TableLikeResult", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT t.name FROM (SELECT name, age FROM employees WHERE age > 30) AS t ORDER BY t.name"),
        ["Ana", "Luis", "Pep"],
        "a subquery of the FROM is read as a table (derived table)",
      );
    });

    SelfTests.add("When_SubqueryReadsView_Expect_ViewValues", () => {
      const project = buildSubqueryTestProject();
      assertEqual(
        runSubquerySql(project, "SELECT name FROM employees WHERE name IN (SELECT name FROM [sales staff]) ORDER BY name"),
        ["Ana", "Marta"],
        "a subquery can read a query used as a table",
      );
    });

    SelfTests.add("When_ViewWithSubquery_Expect_ReadableAsTable", () => {
      const project = buildSubqueryTestProject();
      project.queries.push({
        name: "staffed departments",
        description: "",
        sql: "SELECT d.name FROM departments AS d WHERE EXISTS (SELECT 1 FROM employees AS e WHERE e.department = d.name)",
        assert: null,
        folder: null,
      });
      assertEqual(
        runSubquerySql(project, "SELECT name FROM [staffed departments] ORDER BY name"),
        ["IT", "Sales"],
        "a query whose SQL uses a subquery still works as a view",
      );
    });

    /* --- Cases T7: planner and executor --------------------------------- */

    /** Sample project with data for the SQL execution tests. */
    function buildSqlTestProject() {
      const employees = Model.createTable("employees", [
        { name: "name", type: "string" },
        { name: "department", type: "string" },
        { name: "age", type: "number" },
        { name: "active", type: "boolean" },
      ]);
      employees.rows = [
        { name: "Ana", department: "Sales", age: 31, active: true },
        { name: "Luis", department: "IT", age: 45, active: false },
        { name: "Marta", department: "Sales", age: 28, active: true },
        { name: "Pep", department: null, age: 50, active: true },
      ];
      const departments = Model.createTable("departments", [
        { name: "name", type: "string" },
        { name: "manager", type: "string" },
      ]);
      departments.rows = [
        { name: "Sales", manager: "Ana" },
        { name: "IT", manager: "Luis" },
      ];
      return { name: "sql", tables: [employees, departments], queries: [] };
    }

    SelfTests.add("When_WhereThreeValuedLogic_Expect_NullRowsFiltered", () => {
      const uno = SqlEngine.runSafe("SELECT name FROM employees WHERE department = 'Sales'", buildSqlTestProject());
      assert(uno.ok, "valid query: " + (uno.error && uno.error.message));
      assertEqual(uno.result.columns, ["name"], "header");
      assertEqual(uno.result.rows.map((row) => row[0]), ["Ana", "Marta"], "Sales only");
      const dos = SqlEngine.runSafe("SELECT name FROM employees WHERE department <> 'Sales'", buildSqlTestProject());
      assert(dos.ok, "valid query: " + (dos.error && dos.error.message));
      assertEqual(dos.result.rows.map((row) => row[0]), ["Luis"], "NULL does not satisfy <>");
    });

    SelfTests.add("When_QuotedNumericTextComparedToNumber_Expect_Match", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe("SELECT name FROM employees WHERE age = '31'", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows.map((row) => row[0]),
        ["Ana"],
        "a numeric text and a number are compared by value, as with < and >",
      );
      const reverse = SqlEngine.runSafe("SELECT '31' = age AS same FROM employees WHERE name = 'Ana'", project);
      assert(reverse.ok, "valid query: " + (reverse.error && reverse.error.message));
      assertEqual(reverse.result.rows, [[true]], "the coercion works in both directions");
    });

    SelfTests.add("When_EqualityAndOrderingCoerceNumericText_Expect_SameVerdict", () => {
      const project = { name: "types", tables: [], queries: [] };
      const result = SqlEngine.runSafe(
        "SELECT '10' = 10 AS eq, '10' <> 10 AS neq, '10' <= 10 AS le, '10' >= 10 AS ge, "
          + "'10' < 10 AS lt, '10' > 10 AS gt, '010' = 10 AS zeros, ' 10 ' = 10 AS spaces, "
          + "'1e3' = 1000 AS scientific, ' 10 ' + 1 = 11 AS arithmetic",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows[0],
        [true, false, true, true, false, false, true, true, false, true],
        "= and <> use the same numeric coercion as <, <=, > and >=",
      );
    });

    SelfTests.add("When_InCaseAndNullifUseComparisonEquality_Expect_Consistent", () => {
      const project = { name: "types", tables: [], queries: [] };
      const result = SqlEngine.runSafe(
        "SELECT 10 IN ('10', '20') AS in_number, '10' IN (10) AS in_text, "
          + "CASE 10 WHEN '10' THEN 'yes' ELSE 'no' END AS simple_case, "
          + "NULLIF('10', 10) IS NULL AS nullif, 10 BETWEEN '10' AND '20' AS between_ok",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows[0],
        [true, true, "yes", true, true],
        "IN, CASE, NULLIF and BETWEEN share the equality of =",
      );
    });

    SelfTests.add("When_MixedTypesCompared_Expect_TypeOrderAndNoEquality", () => {
      const project = { name: "types", tables: [], queries: [] };
      const result = SqlEngine.runSafe(
        "SELECT true = 1 AS boolean_number, 'true' = true AS text_boolean, "
          + "false < 0 AS boolean_before_number, 'abc' > 10 AS text_after_number, "
          + "true < false AS false_first, 'A' = 'a' AS case_sensitive",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows[0],
        [false, false, true, true, false, false],
        "booleans, numbers and texts only mix through the numeric-text rule",
      );
    });

    SelfTests.add("When_GroupingAndDistinctUseComparisonKeys_Expect_NumericTextMerged", () => {
      const table = Model.createTable("c", [{ name: "v" }]);
      table.rows = [{ v: 10 }, { v: "10" }, { v: "010" }, { v: null }, { v: "x" }];
      const other = Model.createTable("d", [{ name: "w" }]);
      other.rows = [{ w: "10" }];
      const project = { name: "types", tables: [table, other], queries: [] };
      const distinct = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM (SELECT DISTINCT v FROM c) AS d", project);
      assert(distinct.ok, "valid query: " + (distinct.error && distinct.error.message));
      assertEqual(distinct.result.rows, [[3]], "10, '10' and '010' are one DISTINCT value; null and 'x' are others");
      const union = SqlEngine.runSafe("SELECT 10 AS v UNION SELECT '10'", project);
      assert(union.ok, "valid query: " + (union.error && union.error.message));
      assertEqual(union.result.rows, [[10]], "UNION also merges a number and an equal numeric text");
      const join = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM c JOIN d ON c.v = d.w", project);
      assert(join.ok, "valid query: " + (join.error && join.error.message));
      assertEqual(join.result.rows, [[3]], "the hash join matches 10, '10' and '010' with '10', as the = operator does");
    });

    SelfTests.add("When_TextCollationIsBinary_Expect_CaseAccentAndNyaSensitive", () => {
      const project = { name: "types", tables: [], queries: [] };
      const comparisons = SqlEngine.runSafe(
        "SELECT 'Ana' = 'ana' AS case_equal, 'García' = 'Garcia' AS accent_equal, "
          + "'Ibañez' = 'Ibanez' AS enye_equal, 'A' < 'a' AS upper_first, "
          + "'z' < 'ñ' AS enye_after_z, 'n' < 'ñ' AS enye_after_n, 'ñ' < 'o' AS enye_before_o",
        project,
      );
      assert(comparisons.ok, "valid query: " + (comparisons.error && comparisons.error.message));
      assertEqual(
        comparisons.result.rows[0],
        [false, false, false, true, true, true, false],
        "text is case- and accent-sensitive, and ñ is a different code point after z",
      );
      const table = Model.createTable("letters", [{ name: "v" }]);
      table.rows = ["z", "ñ", "n", "á", "A", "a", "o", "b"].map((v) => ({ v }));
      const ordered = SqlEngine.runSafe("SELECT v FROM letters ORDER BY v", { name: "types", tables: [table], queries: [] });
      assert(ordered.ok, "valid query: " + (ordered.error && ordered.error.message));
      assertEqual(
        ordered.result.rows.map((row) => row[0]),
        ["A", "a", "b", "n", "o", "z", "á", "ñ"],
        "binary order by Unicode code point",
      );
    });

    SelfTests.add("When_LikeUsesBinaryCollation_Expect_CaseAndAccentSensitive", () => {
      const table = Model.createTable("names", [{ name: "v" }]);
      table.rows = ["Ana", "ana", "Aña", "Ána", "Ane"].map((v) => ({ v }));
      const project = { name: "types", tables: [table], queries: [] };
      const names = (sql) => {
        const result = SqlEngine.runSafe(sql, project);
        assert(result.ok, "valid query: " + (result.error && result.error.message));
        return result.result.rows.map((row) => row[0]);
      };
      assertEqual(names("SELECT v FROM names WHERE v LIKE 'A%' ORDER BY v"), ["Ana", "Ane", "Aña"], "LIKE is case-sensitive");
      assertEqual(names("SELECT v FROM names WHERE v LIKE 'a%' ORDER BY v"), ["ana"], "a lower-case pattern only finds lower case");
      assertEqual(names("SELECT v FROM names WHERE v LIKE '_na' ORDER BY v"), ["Ana", "ana", "Ána"], "underscore matches one character");
      assertEqual(names("SELECT v FROM names WHERE v LIKE '%ña' ORDER BY v"), ["Aña"], "ñ is matched as itself, not as n");
      assertEqual(names("SELECT v FROM names WHERE v LIKE '%Á%' ORDER BY v"), ["Ána"], "accents are significant");
      assertEqual(
        names("SELECT v FROM names WHERE LOWER(v) LIKE 'a%' ORDER BY v"),
        ["Ana", "Ane", "Aña", "ana"],
        "LOWER gives the explicit case-insensitive match",
      );
    });

    SelfTests.add("When_LeftJoinNoMatch_Expect_NullRightColumns", () => {
      const sql = "SELECT employees.name AS n, d.manager AS j FROM employees LEFT JOIN departments AS d ON employees.department = d.name";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 4, "one row per employee");
      assertEqual(result.result.rows[3], ["Pep", null], "without a match → null");
    });

    /* --- Cases T7b: RIGHT JOIN ------------------------------------------ */

    /** Sample project for the RIGHT JOIN tests: the SQL one plus a department
     *  with no employees, so the right side has a row that finds no pair. */
    function buildRightJoinTestProject() {
      const project = buildSqlTestProject();
      project.tables.find((table) => table.name === "departments").rows.push({ name: "HR", manager: "Eva" });
      return project;
    }

    /** Small project for the comma + RIGHT JOIN tests: `a` and `b` are crossed
     *  with commas and `c`/`d` have rows that find no pair in the JOIN. */
    function buildCommaRightJoinTestProject() {
      const make = (name, rows) => {
        const table = Model.createTable(name, [{ name: "k", type: "number" }, { name: "val", type: "string" }]);
        table.rows = rows.map(([k, val]) => ({ k, val }));
        return table;
      };
      return {
        name: "comma-right",
        tables: [
          make("a", [[1, "a1"], [2, "a2"]]),
          make("b", [[1, "b1"]]),
          make("c", [[1, "c1"], [9, "c9"]]),
          make("d", [[1, "d1"], [7, "d7"]]),
        ],
        queries: [],
      };
    }

    SelfTests.add("When_RightJoinParsed_Expect_RightKindInBothForms", () => {
      const plain = new SqlParser("SELECT * FROM a RIGHT JOIN b ON a.id = b.id").parse();
      assertEqual(plain.joins[0].kind, "right", "RIGHT JOIN");
      const outer = new SqlParser("SELECT * FROM a RIGHT OUTER JOIN b ON a.id = b.id").parse();
      assertEqual(outer.joins[0].kind, "right", "RIGHT OUTER JOIN");
      const mixed = new SqlParser(
        "SELECT * FROM a LEFT JOIN b ON a.id = b.id RIGHT JOIN c ON c.id = b.id",
      ).parse();
      assertEqual(mixed.joins.map((join) => join.kind), ["left", "right"], "the order written is kept");
    });

    SelfTests.add("When_RightJoin_Expect_AllRightRowsAndNullLeftColumns", () => {
      const sql = "SELECT d.name AS department, e.name AS employee "
        + "FROM employees AS e RIGHT JOIN departments AS d ON e.department = d.name "
        + "ORDER BY d.name, e.name";
      const result = SqlEngine.runSafe(sql, buildRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["HR", null], ["IT", "Luis"], ["Sales", "Ana"], ["Sales", "Marta"]],
        "every department appears; HR has no employee and its columns are null",
      );
      assert(
        result.result.steps.some((step) => step.label.includes("RIGHT JOIN")),
        "the plan names the RIGHT JOIN: " + JSON.stringify(result.result.steps.map((step) => step.label)),
      );
      assert(
        result.result.steps.some((step) => step.label.includes("hash")),
        "an equality ON uses the hash join: " + JSON.stringify(result.result.steps.map((step) => step.label)),
      );
    });

    SelfTests.add("When_RightJoinIsolated_Expect_SameAsLeftJoinSwapped", () => {
      const right = SqlEngine.runSafe(
        "SELECT d.name AS department, e.name AS employee "
          + "FROM employees AS e RIGHT OUTER JOIN departments AS d ON e.department = d.name "
          + "ORDER BY d.name, e.name",
        buildRightJoinTestProject(),
      );
      const left = SqlEngine.runSafe(
        "SELECT d.name AS department, e.name AS employee "
          + "FROM departments AS d LEFT JOIN employees AS e ON e.department = d.name "
          + "ORDER BY d.name, e.name",
        buildRightJoinTestProject(),
      );
      assert(right.ok, "valid RIGHT query: " + (right.error && right.error.message));
      assert(left.ok, "valid LEFT query: " + (left.error && left.error.message));
      assertEqual(right.result.rows, left.result.rows, "RIGHT JOIN = LEFT JOIN with the tables swapped");
    });

    SelfTests.add("When_RightJoinWithoutPair_Expect_AntiJoinFindsTheOrphans", () => {
      const sql = "SELECT d.name AS department FROM employees AS e "
        + "RIGHT JOIN departments AS d ON e.department = d.name "
        + "WHERE e.name IS NULL ORDER BY d.name";
      const result = SqlEngine.runSafe(sql, buildRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["HR"]], "the department with no employees");
    });

    SelfTests.add("When_RightJoinNonEqui_Expect_NestedLoopKeepsRightRows", () => {
      const sql = "SELECT d.name AS department, e.name AS employee "
        + "FROM employees AS e RIGHT JOIN departments AS d "
        + "ON e.department <> d.name AND e.active "
        + "ORDER BY d.name, e.name";
      const result = SqlEngine.runSafe(sql, buildRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["HR", "Ana"], ["HR", "Marta"], ["IT", "Ana"], ["IT", "Marta"], ["Sales", null]],
        "Sales finds no active employee with another department and is null-extended",
      );
      assert(
        result.result.steps.some((step) => step.label.includes("bucle")),
        "a condition with no equality uses the nested loop: " + JSON.stringify(result.result.steps.map((step) => step.label)),
      );
    });

    SelfTests.add("When_RightJoinWithLeftOnlyCondition_Expect_RightRowsNullExtended", () => {
      const sql = "SELECT d.name AS department, e.name AS employee "
        + "FROM employees AS e RIGHT JOIN departments AS d ON e.age > 100 "
        + "ORDER BY d.name";
      const result = SqlEngine.runSafe(sql, buildRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["HR", null], ["IT", null], ["Sales", null]],
        "when no employee satisfies the ON, every department is kept with null employee columns",
      );
      assert(
        result.result.steps.some((step) => step.label.includes("bucle")),
        "the condition does not use the left equality: " + JSON.stringify(result.result.steps.map((step) => step.label)),
      );
    });

    SelfTests.add("When_RightJoinAggregated_Expect_CountStarAndCountColumnDiffer", () => {
      const sql = "SELECT COUNT(*) AS rows, COUNT(e.name) AS matched "
        + "FROM employees AS e RIGHT JOIN departments AS d ON e.department = d.name";
      const result = SqlEngine.runSafe(sql, buildRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[4, 3]], "COUNT(*) counts every row; COUNT(column) ignores the nulls");
    });

    SelfTests.add("When_RightJoinAfterAnotherJoin_Expect_EveryLeftAliasNulled", () => {
      const a = Model.createTable("a", [{ name: "id", type: "number" }]);
      a.rows = [{ id: 1 }, { id: 2 }];
      const b = Model.createTable("b", [{ name: "id", type: "number" }]);
      b.rows = [{ id: 1 }, { id: 3 }];
      const c = Model.createTable("c", [{ name: "id", type: "number" }]);
      c.rows = [{ id: 1 }, { id: 2 }];
      const project = { name: "right", tables: [a, b, c], queries: [] };
      const sql = "SELECT a.id AS a, b.id AS b, c.id AS c "
        + "FROM a INNER JOIN b ON b.id = a.id RIGHT JOIN c ON c.id = a.id "
        + "ORDER BY c.id, a.id";
      const result = SqlEngine.runSafe(sql, project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [[1, 1, 1], [null, null, 2]],
        "the right row with no pair nulls the columns of both tables of the left input",
      );
    });

    SelfTests.add("When_RightJoinWithNullKeys_Expect_NullNeverMatches", () => {
      const left = Model.createTable("l", [{ name: "k", type: "number" }]);
      left.rows = [{ k: 1 }, { k: 1 }, { k: 2 }, { k: null }];
      const right = Model.createTable("r", [{ name: "k", type: "number" }]);
      right.rows = [{ k: 1 }, { k: null }, { k: 3 }];
      const sql = "SELECT l.k AS lk, r.k AS rk FROM l RIGHT JOIN r ON l.k = r.k "
        + "ORDER BY r.k NULLS LAST, l.k";
      const result = SqlEngine.runSafe(sql, { name: "right", tables: [left, right], queries: [] });
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [[1, 1], [1, 1], [null, 3], [null, null]],
        "each matching right row repeats the left rows; null right keys are kept and match nothing",
      );
    });

    SelfTests.add("When_CommaJoinBeforeRightJoin_Expect_CommaTablesKeepTheirRows", () => {
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv "
        + "FROM a, b RIGHT JOIN c ON b.k = c.k ORDER BY cv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", "b1", "c1"], ["a2", "b1", "c1"], ["a1", null, "c9"], ["a2", null, "c9"]],
        "JOIN binds more tightly than the comma: c9 keeps every row of a and only b is null",
      );
      assert(
        result.result.steps.some((step) => step.label.includes("RIGHT JOIN")),
        "the plan still names the RIGHT JOIN: " + JSON.stringify(result.result.steps.map((step) => step.label)),
      );
    });

    SelfTests.add("When_TwoCommaJoinsBeforeRightJoin_Expect_AllCommaRowsKept", () => {
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv, d.val AS dv "
        + "FROM a, b, c RIGHT JOIN d ON c.k = d.k ORDER BY dv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", "b1", "c1", "d1"], ["a2", "b1", "c1", "d1"],
          ["a1", "b1", null, "d7"], ["a2", "b1", null, "d7"]],
        "both comma tables are crossed after the RIGHT JOIN; only c is null for d7",
      );
    });

    SelfTests.add("When_CommaThenJoinChainRightJoin_Expect_CommaRowsKept", () => {
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv, d.val AS dv "
        + "FROM a, b INNER JOIN c ON b.k = c.k RIGHT JOIN d ON c.k = d.k ORDER BY dv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", "b1", "c1", "d1"], ["a2", "b1", "c1", "d1"],
          ["a1", null, null, "d7"], ["a2", null, null, "d7"]],
        "the whole JOIN chain runs before the comma source; d7 nulls b and c but not a",
      );
    });

    SelfTests.add("When_CommaJoinBeforeRightJoinAntiJoin_Expect_CommaRowsKept", () => {
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv "
        + "FROM a, b RIGHT JOIN c ON b.k = c.k WHERE b.k IS NULL ORDER BY cv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", null, "c9"], ["a2", null, "c9"]],
        "the anti-join keeps one row per comma table row, not a single all-null row",
      );
    });

    SelfTests.add("When_CommaJoinBeforeRightJoinWhereEquality_Expect_FilterAfterJoin", () => {
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv "
        + "FROM a, b RIGHT JOIN c ON b.k = c.k WHERE a.k = b.k ORDER BY cv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", "b1", "c1"]],
        "the WHERE equality runs after the RIGHT JOIN, so the null-extended c9 row is discarded",
      );
    });

    SelfTests.add("When_CommaJoinBeforeRightJoinAggregated_Expect_CountsIncludeCommaRows", () => {
      const sql = "SELECT c.val AS cv, COUNT(*) AS n "
        + "FROM a, b RIGHT JOIN c ON b.k = c.k GROUP BY c.val HAVING COUNT(*) >= 2 ORDER BY cv";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["c1", 2], ["c9", 2]],
        "the aggregate counts the preserved rows of a; HAVING only filters the finished groups",
      );
    });

    SelfTests.add("When_RightJoinOnCommaSource_Expect_PreviousPlanStillRuns", () => {
      // An ON that names a table of a comma join is an extension of this
      // dialect (standard SQL does not allow it): it keeps the previous
      // left-to-right plan so existing queries do not stop working.
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv "
        + "FROM a, b RIGHT JOIN c ON a.k = c.k ORDER BY cv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", "b1", "c1"], [null, null, "c9"]],
        "the extension keeps the old left-to-right plan",
      );
    });

    SelfTests.add("When_RightJoinOnCommaSourceWithWhere_Expect_FilterAfterJoin", () => {
      const sql = "SELECT a.val AS av, b.val AS bv, c.val AS cv "
        + "FROM a, b RIGHT JOIN c ON a.k = c.k WHERE a.k = b.k ORDER BY cv, av";
      const result = SqlEngine.runSafe(sql, buildCommaRightJoinTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["a1", "b1", "c1"]],
        "even in the extension the WHERE is checked after the null-extension",
      );
    });

    SelfTests.add("When_GroupByAggregates_Expect_CorrectCounts", () => {
      const sql = "SELECT department, COUNT(*) AS n, SUM(age) AS total FROM employees GROUP BY department";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 3, "three groups, NULL included");
      assertEqual(result.result.rows[0], ["Sales", 2, 59], "group Sales");
      assertEqual(result.result.rows[2], [null, 1, 50], "group NULL");
    });

    SelfTests.add("When_AggregatesDistinct_Expect_UniqueValues", () => {
      const table = Model.createTable("n", [{ name: "v" }]);
      table.rows = [{ v: 2 }, { v: 2 }, { v: 3 }, { v: null }];
      const project = { name: "t", tables: [table], queries: [] };
      const sql = "SELECT SUM(v) AS s, SUM(DISTINCT v) AS sd, AVG(DISTINCT v) AS ad, COUNT(DISTINCT v) AS cd FROM n";
      const result = SqlEngine.runSafe(sql, project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0], [7, 5, 2.5, 2], "DISTINCT removes duplicates and the NULLs are ignored");
    });

    SelfTests.add("When_GroupConcat_Expect_ValuesJoinedWithoutTrailingSeparator", () => {
      const project = buildSqlTestProject();
      const plain = SqlEngine.runSafe("SELECT GROUP_CONCAT(name) AS names FROM employees", project);
      assert(plain.ok, "valid query: " + (plain.error && plain.error.message));
      assertEqual(plain.result.rows, [["Ana, Luis, Marta, Pep"]], "the default separator is «, » and it is not added after the last value");
      const custom = SqlEngine.runSafe("SELECT GROUP_CONCAT(name SEPARATOR '; ') AS names FROM employees", project);
      assert(custom.ok, "valid query: " + (custom.error && custom.error.message));
      assertEqual(custom.result.rows, [["Ana; Luis; Marta; Pep"]], "a custom separator goes only between values");
      const noSeparator = SqlEngine.runSafe("SELECT GROUP_CONCAT(name SEPARATOR '') AS names FROM employees", project);
      assert(noSeparator.ok, "valid query: " + (noSeparator.error && noSeparator.error.message));
      assertEqual(noSeparator.result.rows, [["AnaLuisMartaPep"]], "the empty separator joins the values directly");
    });

    SelfTests.add("When_GroupConcatWithGroupBy_Expect_OneTextPerGroup", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT department, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS names FROM employees GROUP BY department ORDER BY department",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [[null, "Pep"], ["IT", "Luis"], ["Sales", "Ana, Marta"]],
        "one concatenation per group, with the NULL group first in the ORDER BY",
      );
    });

    SelfTests.add("When_GroupConcatDistinctTopAndOrder_Expect_OptionsAppliedInOrder", () => {
      const project = buildSqlTestProject();
      const distinct = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(DISTINCT department ORDER BY department ASC SEPARATOR '; ') AS deps FROM employees",
        project,
      );
      assert(distinct.ok, "valid query: " + (distinct.error && distinct.error.message));
      assertEqual(distinct.result.rows, [["IT; Sales"]], "DISTINCT removes the repeated Sales and the NULL");
      const top = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(DISTINCT department TOP 1 ORDER BY department ASC SEPARATOR '; ') AS deps FROM employees",
        project,
      );
      assert(top.ok, "valid query: " + (top.error && top.error.message));
      assertEqual(top.result.rows, [["IT"]], "TOP keeps the first value after DISTINCT and ORDER BY");
      const combo = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(DISTINCT name TOP 2 ORDER BY name DESC SEPARATOR '/') AS names FROM employees",
        project,
      );
      assert(combo.ok, "valid query: " + (combo.error && combo.error.message));
      assertEqual(combo.result.rows, [["Pep/Marta"]], "DISTINCT, ORDER BY DESC and TOP together");
    });

    SelfTests.add("When_GroupConcatOrderBy_Expect_ValuesSortedByAnyExpression", () => {
      const project = buildSqlTestProject();
      const byAge = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(name ORDER BY age DESC SEPARATOR ', ') AS names FROM employees",
        project,
      );
      assert(byAge.ok, "valid query: " + (byAge.error && byAge.error.message));
      assertEqual(byAge.result.rows, [["Pep, Luis, Ana, Marta"]], "sorting by a column that is not concatenated");
      const several = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(name ORDER BY department ASC NULLS LAST, name DESC SEPARATOR ', ') AS names FROM employees",
        project,
      );
      assert(several.ok, "valid query: " + (several.error && several.error.message));
      assertEqual(several.result.rows, [["Luis, Marta, Ana, Pep"]], "several keys and NULLS LAST inside the call");
      const desc = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(name ORDER BY department DESC SEPARATOR ', ') AS names FROM employees",
        project,
      );
      assert(desc.ok, "valid query: " + (desc.error && desc.error.message));
      assertEqual(desc.result.rows, [["Ana, Marta, Luis, Pep"]], "without NULLS, DESC puts the nulls at the end");
    });

    SelfTests.add("When_GroupConcatTopAndEmpty_Expect_InputOrderAndNull", () => {
      const project = buildSqlTestProject();
      const top = SqlEngine.runSafe("SELECT GROUP_CONCAT(name TOP 2) AS names FROM employees", project);
      assert(top.ok, "valid query: " + (top.error && top.error.message));
      assertEqual(top.result.rows, [["Ana, Luis"]], "without ORDER BY, TOP keeps the order of the rows");
      const zero = SqlEngine.runSafe("SELECT GROUP_CONCAT(name TOP 0) AS names FROM employees", project);
      assert(zero.ok, "valid query: " + (zero.error && zero.error.message));
      assertEqual(zero.result.rows, [[null]], "TOP 0 leaves no value and the result is NULL");
    });

    SelfTests.add("When_GroupConcatNulls_Expect_IgnoredAndNullWhenNothingLeft", () => {
      const project = buildSqlTestProject();
      const ignored = SqlEngine.runSafe("SELECT GROUP_CONCAT(department) AS deps FROM employees", project);
      assert(ignored.ok, "valid query: " + (ignored.error && ignored.error.message));
      assertEqual(ignored.result.rows, [["Sales, IT, Sales"]], "the NULL department is ignored");
      const onlyNull = SqlEngine.runSafe("SELECT GROUP_CONCAT(department) AS deps FROM employees WHERE name = 'Pep'", project);
      assert(onlyNull.ok, "valid query: " + (onlyNull.error && onlyNull.error.message));
      assertEqual(onlyNull.result.rows, [[null]], "a group with only nulls gives NULL");
      const noRows = SqlEngine.runSafe("SELECT GROUP_CONCAT(name) AS names FROM employees WHERE 1 = 0", project);
      assert(noRows.ok, "valid query: " + (noRows.error && noRows.error.message));
      assertEqual(noRows.result.rows, [[null]], "an empty group gives NULL, like the other aggregates");
    });

    SelfTests.add("When_GroupConcatNumbersAndBooleans_Expect_TextConversion", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(age ORDER BY age DESC SEPARATOR '/') AS ages, "
          + "GROUP_CONCAT(active ORDER BY name SEPARATOR '/') AS flags FROM employees",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["50/45/31/28", "true/false/true/true"]], "numbers and booleans are converted to text");
    });

    SelfTests.add("When_GroupConcatWithCase_Expect_ComputedValuesConcatenated", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(CASE WHEN age >= 40 THEN name ELSE 'joven' END ORDER BY name SEPARATOR '|') AS names FROM employees",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["joven|Luis|joven|Pep"]], "the expression is evaluated once per row before concatenating");
    });

    SelfTests.add("When_GroupConcatWithCorrelatedOrderBy_Expect_SubqueryValueUsed", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(name ORDER BY (SELECT e2.age FROM employees AS e2 WHERE e2.name = employees.name) DESC SEPARATOR ', ') AS names FROM employees",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["Pep, Luis, Ana, Marta"]], "a subquery of the inner ORDER BY is correlated with the outer row");
    });

    SelfTests.add("When_GroupConcatInHavingAndOrderBy_Expect_FilterAndSort", () => {
      const project = buildSqlTestProject();
      const having = SqlEngine.runSafe(
        "SELECT department, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS names FROM employees "
          + "GROUP BY department HAVING GROUP_CONCAT(name) LIKE '%a%' ORDER BY department",
        project,
      );
      assert(having.ok, "valid query: " + (having.error && having.error.message));
      assertEqual(having.result.rows, [["Sales", "Ana, Marta"]], "HAVING can filter with GROUP_CONCAT");
      const ordered = SqlEngine.runSafe(
        "SELECT department, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS names FROM employees "
          + "GROUP BY department ORDER BY GROUP_CONCAT(name)",
        project,
      );
      assert(ordered.ok, "valid query: " + (ordered.error && ordered.error.message));
      assertEqual(
        ordered.result.rows,
        [["Sales", "Ana, Marta"], ["IT", "Luis"], [null, "Pep"]],
        "ORDER BY of the query can sort by the concatenated text",
      );
    });

    SelfTests.add("When_GroupConcatHeader_Expect_OptionsInTheDefaultLabel", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.run(
        "SELECT GROUP_CONCAT(DISTINCT name TOP 2 ORDER BY name DESC SEPARATOR '; ') FROM employees",
        project,
      );
      assertEqual(
        result.columns,
        ["GROUP_CONCAT(DISTINCT name TOP 2 ORDER BY name DESC SEPARATOR '; ')"],
        "the header keeps the options so the result is self-explanatory",
      );
    });

    SelfTests.add("When_GroupConcatMisused_Expect_ValidationErrors", () => {
      const project = buildSqlTestProject();
      const where = SqlEngine.runSafe("SELECT name FROM employees WHERE GROUP_CONCAT(name) IS NOT NULL", project);
      assert(!where.ok, "GROUP_CONCAT cannot appear in WHERE");
      assert(where.error instanceof SqlValidationError, "it is a validation error: " + (where.error && where.error.name));
      assert(where.error.message.includes("GROUP_CONCAT") && where.error.message.includes("WHERE"), "it names the function and the clause: " + where.error.message);
      const nested = SqlEngine.runSafe("SELECT GROUP_CONCAT(GROUP_CONCAT(name)) FROM employees", project);
      assert(!nested.ok, "aggregates cannot be nested");
      assert(nested.error.message.includes("nested"), "it explains the nesting: " + nested.error.message);
      const nestedOrder = SqlEngine.runSafe("SELECT GROUP_CONCAT(name ORDER BY COUNT(*)) FROM employees", project);
      assert(!nestedOrder.ok, "the inner ORDER BY cannot hold another aggregate");
      assert(nestedOrder.error.message.includes("nested"), "it explains the nesting of ORDER BY: " + nestedOrder.error.message);
      const unknown = SqlEngine.runSafe("SELECT GROUP_CONCAT(name ORDER BY unknown) FROM employees", project);
      assert(!unknown.ok, "columns of the inner ORDER BY are validated");
      assert(unknown.error.message.includes("unknown"), "it names the unknown column: " + unknown.error.message);
      const star = SqlEngine.runSafe("SELECT GROUP_CONCAT(*) FROM employees", project);
      assert(!star.ok, "the asterisk is not a valid argument");
      assert(star.error.message.includes("COUNT"), "it points at COUNT as the only asterisk user: " + star.error.message);
    });

    SelfTests.add("When_GroupConcatMalformed_Expect_ParseErrors", () => {
      const project = buildSqlTestProject();
      const cases = [
        ["SELECT GROUP_CONCAT() FROM employees", "expression"],
        ["SELECT GROUP_CONCAT(name, age) FROM employees", ")"],
        ["SELECT GROUP_CONCAT(name SEPARATOR 5) FROM employees", "separator"],
        ["SELECT GROUP_CONCAT(name TOP age) FROM employees", "TOP"],
      ];
      cases.forEach(([sql, fragment]) => {
        const outcome = SqlEngine.runSafe(sql, project);
        assert(!outcome.ok, "it must fail: " + sql);
        assert(outcome.error instanceof SqlParseError, "it is a parse error: " + (outcome.error && outcome.error.name));
        assert(
          outcome.error.message.toLowerCase().includes(fragment.toLowerCase()),
          "the error mentions «" + fragment + "»: " + outcome.error.message,
        );
      });
    });

    SelfTests.add("When_Having_Expect_FilteredGroups", () => {
      const sql = "SELECT department, COUNT(*) AS n FROM employees GROUP BY department HAVING COUNT(*) > 1";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["Sales", 2]], "only groups with more than one row");
    });

    SelfTests.add("When_OrderByNulls_Expect_FirstAsc", () => {
      const result = SqlEngine.runSafe("SELECT name, department FROM employees ORDER BY department", buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0][0], "Pep", "the NULLs go first in ASC");
      assertEqual(result.result.rows[1][0], "Luis", "then IT");
    });

    SelfTests.add("When_OrderByNullsWithDirection_Expect_ExplicitPlacement", () => {
      const table = Model.createTable("c", [{ name: "n" }]);
      table.rows = [{ n: 5 }, { n: null }, { n: 9 }];
      const project = { name: "t", tables: [table], queries: [] };
      const orden = (sql) => {
        const result = SqlEngine.runSafe(sql, project);
        assert(result.ok, "valid query: " + (result.error && result.error.message));
        return result.result.rows.map((row) => row[0]);
      };
      assertEqual(orden("SELECT n FROM c ORDER BY n DESC NULLS LAST"), [9, 5, null], "DESC NULLS LAST: null at the end");
      assertEqual(orden("SELECT n FROM c ORDER BY n DESC NULLS FIRST"), [null, 9, 5], "DESC NULLS FIRST: null at the beginning");
      assertEqual(orden("SELECT n FROM c ORDER BY n ASC NULLS LAST"), [5, 9, null], "ASC NULLS LAST: null at the end");
      assertEqual(orden("SELECT n FROM c ORDER BY n DESC"), [9, 5, null], "DESC without NULLS: null at the end (by default)");
      assertEqual(orden("SELECT n FROM c ORDER BY n"), [null, 5, 9], "ASC without NULLS: null at the beginning (by default)");
      assertEqual(orden("SELECT n FROM c ORDER BY n ASC"), [null, 5, 9], "explicit ASC: null at the beginning");
    });

    SelfTests.add("When_OrderByNumericText_Expect_NumericOrder", () => {
      const table = Model.createTable("c", [{ name: "n" }]);
      table.rows = [{ n: "31" }, { n: "5" }, { n: "100" }, { n: "2" }, { n: "20" }];
      const project = { name: "t", tables: [table], queries: [] };
      const result = SqlEngine.runSafe("SELECT n FROM c ORDER BY n", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["2", "5", "20", "31", "100"], "numeric text in numeric order");
    });

    SelfTests.add("When_OrderByMixedNumbersAndText_Expect_NumericOrder", () => {
      const table = Model.createTable("c", [{ name: "n" }]);
      table.rows = [{ n: 2 }, { n: "100" }, { n: 31 }, { n: "20" }, { n: 5 }];
      const project = { name: "t", tables: [table], queries: [] };
      const result = SqlEngine.runSafe("SELECT n FROM c ORDER BY n", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), [2, 5, "20", 31, "100"], "number/text mix sorted by value");
    });

    SelfTests.add("When_NumericTextComparedToNumber_Expect_NumericResult", () => {
      const table = Model.createTable("c", [{ name: "n" }]);
      table.rows = [{ n: "31" }, { n: "5" }, { n: "100" }, { n: "2" }, { n: "20" }];
      const project = { name: "t", tables: [table], queries: [] };
      const result = SqlEngine.runSafe("SELECT n FROM c WHERE n > 31 ORDER BY n", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["100"], "numeric text is compared as a number");
    });

    SelfTests.add("When_LimitOffset_Expect_Slice", () => {
      const sql = "SELECT name FROM employees ORDER BY age ASC LIMIT 2 OFFSET 1";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["Ana", "Luis"], "right slice");
    });

    SelfTests.add("When_Distinct_Expect_UniqueRows", () => {
      const result = SqlEngine.runSafe("SELECT DISTINCT department FROM employees", buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 3, "three distinct values");
      assertEqual(result.result.rows[2][0], null, "NULL is a distinct value");
    });

    SelfTests.add("When_Union_Expect_RepeatedRowsDropped", () => {
      const sql = "SELECT department FROM employees UNION SELECT department FROM employees";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["department"], "the columns of the first SELECT");
      assertEqual(result.result.rows.map((row) => row[0]), ["Sales", "IT", null], "each row once, in the order it appears");
      assert(result.result.steps.some((step) => step.label.includes("UNION")), "the plan shows the union: " + JSON.stringify(result.result.steps.map((s) => s.label)));
    });

    SelfTests.add("When_UnionAll_Expect_RepeatedRowsKept", () => {
      const sql = "SELECT department FROM employees UNION ALL SELECT department FROM employees";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 8, "both sides, repeats included");
      assert(result.result.steps.some((step) => step.label.includes("UNION ALL")), "the plan says ALL: " + JSON.stringify(result.result.steps.map((s) => s.label)));
    });

    SelfTests.add("When_UnionWithOrderByLimit_Expect_WholeResultSortedAndCut", () => {
      const sql = "SELECT name AS n FROM employees WHERE age < 40 UNION SELECT name FROM departments ORDER BY n LIMIT 3";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["Ana", "IT", "Marta"], "the ORDER BY and LIMIT of the union sort and cut the whole result");
    });

    SelfTests.add("When_UnionSidesDifferentColumns_Expect_Error", () => {
      const sql = "SELECT name, age FROM employees UNION SELECT name FROM departments";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(!result.ok, "the query is rejected");
      assert(result.error.message.includes("UNION"), "the error names the union: " + result.error.message);
    });

    SelfTests.add("When_UnionOrderByColumnNotInResult_Expect_Error", () => {
      const sql = "SELECT name FROM employees UNION SELECT name FROM departments ORDER BY age";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(!result.ok, "ORDER BY can only name a column of the result");
      assert(result.error.message.includes("ORDER BY"), "the error explains it: " + result.error.message);
    });

    SelfTests.add("When_UnionInDerivedTable_Expect_CombinedRows", () => {
      const sql = "SELECT COUNT(*) AS n FROM (SELECT name FROM employees UNION SELECT name FROM departments) AS t";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[6]], "four employees plus two departments, none repeated");
    });

    SelfTests.add("When_UnionQueryReadAsTable_Expect_CombinedRows", () => {
      const project = buildSqlTestProject();
      project.queries = [{ name: "all_names", sql: "SELECT name FROM employees UNION SELECT name FROM departments" }];
      const result = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM all_names", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[6]], "a union also works as a query read as a table");
    });

    SelfTests.add("When_UnionSecondSelect_Expect_TablesFoundForRenaming", () => {
      const project = buildSqlTestProject();
      project.queries = [{ name: "combined", sql: "SELECT name FROM employees UNION SELECT name FROM departments" }];
      assertEqual(SqlRename.queriesUsingTable(project, "departments"), ["combined"], "the tables of the second SELECT are found");
    });

    /* --- Set operations: INTERSECT and EXCEPT (with their ALL variants) --- */

    SelfTests.add("When_Intersect_Expect_CommonRowsOnce", () => {
      const result = SqlEngine.runSafe(
        "SELECT department FROM employees INTERSECT SELECT name FROM departments",
        buildSqlTestProject(),
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["department"], "the columns of the left SELECT");
      assertEqual(result.result.rows.map((row) => row[0]), ["Sales", "IT"], "the rows of the left that also appear on the right, once each");
      assert(
        result.result.steps.some((step) => step.label.includes("INTERSECT")),
        "the plan shows the intersection: " + JSON.stringify(result.result.steps.map((s) => s.label)),
      );
    });

    SelfTests.add("When_IntersectAll_Expect_MinMultiplicity", () => {
      const result = SqlEngine.runSafe(
        "SELECT department FROM employees INTERSECT ALL SELECT department FROM employees",
        buildSqlTestProject(),
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["Sales", "IT", "Sales", null], "each row min(left, right) times, in left order");
      assert(
        result.result.steps.some((step) => step.label.includes("INTERSECT ALL")),
        "the plan says ALL: " + JSON.stringify(result.result.steps.map((s) => s.label)),
      );

      const distinct = SqlEngine.runSafe(
        "SELECT department FROM employees INTERSECT DISTINCT SELECT department FROM employees",
        buildSqlTestProject(),
      );
      assert(distinct.ok, "INTERSECT DISTINCT runs: " + (distinct.error && distinct.error.message));
      assertEqual(distinct.result.rows.map((row) => row[0]), ["Sales", "IT", null], "DISTINCT is the same as the default");
    });

    SelfTests.add("When_Except_Expect_LeftRowsNotOnRight", () => {
      const result = SqlEngine.runSafe(
        "SELECT department FROM employees EXCEPT SELECT name FROM departments",
        buildSqlTestProject(),
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[null]], "only the left row that has no equal on the right (NULL included)");
      assert(
        result.result.steps.some((step) => step.label.includes("EXCEPT")),
        "the plan shows the difference: " + JSON.stringify(result.result.steps.map((s) => s.label)),
      );
    });

    SelfTests.add("When_ExceptAll_Expect_MultiplicitySubtracted", () => {
      const result = SqlEngine.runSafe(
        "SELECT department FROM employees EXCEPT ALL SELECT name FROM departments",
        buildSqlTestProject(),
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["Sales", null], "left count minus right count: Sales twice minus once");
      assert(
        result.result.steps.some((step) => step.label.includes("EXCEPT ALL")),
        "the plan says ALL: " + JSON.stringify(result.result.steps.map((s) => s.label)),
      );
    });

    SelfTests.add("When_SetOperationPrecedence_Expect_IntersectBeforeUnion", () => {
      const result = SqlEngine.runSafe(
        "SELECT name AS v FROM employees UNION SELECT name FROM departments INTERSECT SELECT 'IT'",
        buildSqlTestProject(),
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows.map((row) => row[0]),
        ["Ana", "Luis", "Marta", "Pep", "IT"],
        "INTERSECT binds tighter: it is A UNION (B INTERSECT C), not (A UNION B) INTERSECT C",
      );

      const chained = SqlEngine.runSafe(
        "SELECT department AS d FROM employees INTERSECT SELECT name FROM departments EXCEPT SELECT 'Sales' ORDER BY d",
        buildSqlTestProject(),
      );
      assert(chained.ok, "the chain runs: " + (chained.error && chained.error.message));
      assertEqual(chained.result.rows, [["IT"]], "UNION and EXCEPT share one level and associate from the left");
    });

    SelfTests.add("When_SetOperationComparesRows_Expect_NullsAndNumericTextMatch", () => {
      const project = { name: "p", tables: [], queries: [] };
      const nulls = SqlEngine.runSafe("SELECT NULL AS v INTERSECT SELECT NULL AS v", project);
      assert(nulls.ok, "NULLs can be intersected: " + (nulls.error && nulls.error.message));
      assertEqual(nulls.result.rows, [[null]], "for a set operation NULL is equal to NULL");

      const empty = SqlEngine.runSafe("SELECT NULL AS v EXCEPT SELECT NULL AS v", project);
      assert(empty.ok, "NULLs can be subtracted: " + (empty.error && empty.error.message));
      assertEqual(empty.result.rows, [], "NULL also matches the NULL of the right side here");

      const numeric = SqlEngine.runSafe("SELECT 10 AS v INTERSECT SELECT '10'", project);
      assert(numeric.ok, "numeric text runs: " + (numeric.error && numeric.error.message));
      assertEqual(numeric.result.rows, [[10]], "10 and '10' are the same row, as with = and UNION; the left value is returned");
    });

    SelfTests.add("When_SetOperationWithValues_Expect_BothSidesCombine", () => {
      const project = { name: "p", tables: [], queries: [] };
      const intersect = SqlEngine.runSafe("VALUES (1), (2) INTERSECT VALUES (2), (3) ORDER BY 1", project);
      assert(intersect.ok, "VALUES can be intersected: " + (intersect.error && intersect.error.message));
      assertEqual(intersect.result.rows, [[2]], "only the value of both VALUES lists survives");

      const except = SqlEngine.runSafe("VALUES (1), (2) EXCEPT VALUES (2) ORDER BY 1", project);
      assert(except.ok, "VALUES can be subtracted: " + (except.error && except.error.message));
      assertEqual(except.result.rows, [[1]], "the value that is only on the left survives");

      const all = SqlEngine.runSafe("VALUES (1), (1), (2) INTERSECT ALL VALUES (1), (1), (1) ORDER BY 1", project);
      assert(all.ok, "VALUES with INTERSECT ALL runs: " + (all.error && all.error.message));
      assertEqual(all.result.rows, [[1], [1]], "all keeps the minimum multiplicity: two ones");
    });

    SelfTests.add("When_SetOperationSidesDifferentColumns_Expect_ErrorNamingOperator", () => {
      const intersect = SqlEngine.runSafe(
        "SELECT name, age FROM employees INTERSECT SELECT name FROM departments",
        buildSqlTestProject(),
      );
      assert(!intersect.ok, "INTERSECT rejects sides with a different number of columns");
      assert(intersect.error.message.includes("INTERSECT"), "the error names INTERSECT: " + intersect.error.message);

      const except = SqlEngine.runSafe(
        "SELECT name, age FROM employees EXCEPT SELECT name FROM departments",
        buildSqlTestProject(),
      );
      assert(!except.ok, "EXCEPT rejects sides with a different number of columns");
      assert(except.error.message.includes("EXCEPT"), "the error names EXCEPT: " + except.error.message);
    });

    SelfTests.add("When_SetOperationOrderByNotInResult_Expect_Error", () => {
      const result = SqlEngine.runSafe(
        "SELECT name FROM employees EXCEPT SELECT name FROM departments ORDER BY age",
        buildSqlTestProject(),
      );
      assert(!result.ok, "ORDER BY can only name a column of the set result");
      assert(result.error.message.includes("ORDER BY"), "the error explains it: " + result.error.message);
      assert(result.error.message.includes("EXCEPT"), "and names the operator: " + result.error.message);
    });

    SelfTests.add("When_SetOperationWithOrderByLimit_Expect_WholeResultSortedAndCut", () => {
      const result = SqlEngine.runSafe(
        "SELECT department AS d FROM employees INTERSECT SELECT name FROM departments ORDER BY d DESC LIMIT 1",
        buildSqlTestProject(),
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["Sales"]], "ORDER BY and LIMIT apply to the whole set result");
    });

    SelfTests.add("When_SetOperationInDerivedTableAndView_Expect_Works", () => {
      const derived = SqlEngine.runSafe(
        "SELECT COUNT(*) AS n FROM (SELECT department FROM employees EXCEPT SELECT name FROM departments) AS t",
        buildSqlTestProject(),
      );
      assert(derived.ok, "a set operation works as a derived table: " + (derived.error && derived.error.message));
      assertEqual(derived.result.rows, [[1]], "the NULL department survives the difference");

      const project = buildSqlTestProject();
      project.queries = [{
        name: "only_employees",
        sql: "SELECT department FROM employees EXCEPT SELECT name FROM departments",
      }];
      const view = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM only_employees", project);
      assert(view.ok, "and as a query read as a table: " + (view.error && view.error.message));
      assertEqual(view.result.rows, [[1]], "a set operation also works as a view");
    });

    SelfTests.add("When_SetOperationSecondSelect_Expect_TablesFoundForRenaming", () => {
      const project = buildSqlTestProject();
      project.queries = [{
        name: "difference",
        sql: "SELECT name FROM employees EXCEPT SELECT name FROM departments",
      }];
      assertEqual(SqlRename.queriesUsingTable(project, "departments"), ["difference"], "the tables after EXCEPT are found for renaming");
    });

    SelfTests.add("When_DivisionByZero_Expect_Null", () => {
      const result = SqlEngine.runSafe("SELECT name, age / 0 AS r FROM employees LIMIT 1", buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0][1], null, "division by zero → NULL");
    });

    SelfTests.add("When_LikePercentUnderscore_Expect_Match", () => {
      const porciento = SqlEngine.runSafe("SELECT name FROM employees WHERE name LIKE 'A%'", buildSqlTestProject());
      assert(porciento.ok, "valid query: " + (porciento.error && porciento.error.message));
      assertEqual(porciento.result.rows.map((row) => row[0]), ["Ana"], "LIKE uses the same binary collation as =");
      const minusculas = SqlEngine.runSafe("SELECT name FROM employees WHERE name LIKE 'a%'", buildSqlTestProject());
      assert(minusculas.ok, "valid query: " + (minusculas.error && minusculas.error.message));
      assertEqual(minusculas.result.rows.length, 0, "a lower-case pattern does not find «Ana»: LIKE is case-sensitive");
      const dash = SqlEngine.runSafe("SELECT name FROM employees WHERE name LIKE '_na'", buildSqlTestProject());
      assert(dash.ok, "valid query: " + (dash.error && dash.error.message));
      assertEqual(dash.result.rows.map((row) => row[0]), ["Ana"], "underscore = one character");
    });

    SelfTests.add("When_BetweenAndIn_Expect_Match", () => {
      const rango = SqlEngine.runSafe("SELECT name FROM employees WHERE age BETWEEN 28 AND 45", buildSqlTestProject());
      assert(rango.ok, "valid query: " + (rango.error && rango.error.message));
      assertEqual(rango.result.rows.map((row) => row[0]), ["Ana", "Luis", "Marta"], "BETWEEN inclusive");
      const list = SqlEngine.runSafe("SELECT name FROM employees WHERE department IN ('IT')", buildSqlTestProject());
      assert(list.ok, "valid query: " + (list.error && list.error.message));
      assertEqual(list.result.rows.map((row) => row[0]), ["Luis"], "IN with a list");
    });

    SelfTests.add("When_DoubleQuotedText_Expect_StringLiteral", () => {
      const dobles = SqlEngine.runSafe("SELECT name FROM employees WHERE department = \"Sales\"", buildSqlTestProject());
      assert(dobles.ok, "valid query: " + (dobles.error && dobles.error.message));
      assertEqual(dobles.result.rows.map((row) => row[0]), ["Ana", "Marta"], "double quotes = text");
      const escapada = SqlEngine.runSafe("SELECT \"a\"\"b\" AS t FROM employees LIMIT 1", buildSqlTestProject());
      assert(escapada.ok, "valid query: " + (escapada.error && escapada.error.message));
      assertEqual(escapada.result.rows[0][0], 'a"b', "escaped double quote doubling it");
      const brackets = SqlEngine.runSafe("SELECT [name] FROM employees LIMIT 1", buildSqlTestProject());
      assert(brackets.ok, "valid query: " + (brackets.error && brackets.error.message));
      assertEqual(brackets.result.rows[0][0], "Ana", "an identifier in brackets still works");
    });

    SelfTests.add("When_ScalarFunctions_Expect_Results", () => {
      const sql = "SELECT UPPER(name) AS u, LENGTH(name) AS l, ROUND(age / 3.0, 1) AS r FROM employees LIMIT 1";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0], ["ANA", 3, 10.3], "UPPER, LENGTH and ROUND");
    });

    SelfTests.add("When_ConcatFunction_Expect_TextJoined", () => {
      const sql = "SELECT CONCAT(name, ' ', department) AS t FROM employees LIMIT 1";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0][0], "Ana Sales", "CONCAT joins texts");
      const nulo = SqlEngine.runSafe("SELECT CONCAT(name, NULL) AS t FROM employees LIMIT 1", buildSqlTestProject());
      assert(nulo.ok, "valid query: " + (nulo.error && nulo.error.message));
      assertEqual(nulo.result.rows[0][0], null, "null if any argument is null");
    });

    SelfTests.add("When_RegexprReplaceFunction_Expect_GlobalReplacementWithGroups", () => {
      const project = buildSqlTestProject();
      const sql = "SELECT REGEXPR_REPLACE(name, '[aeiou]', '_', 'gi') AS vowels, "
        + "REGEXPR_REPLACE('García, Ana', '([^,]+), (.+)', '$2 $1') AS reordered, "
        + "REGEXPR_REPLACE('A-01 / B-02', '[A-Z]-([0-9]+)', 'code-$1') AS codes "
        + "FROM employees LIMIT 1";
      const result = SqlEngine.runSafe(sql, project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0], ["_n_", "Ana García", "code-01 / code-02"], "groups, flags and every match replaced");
      const nulo = SqlEngine.runSafe("SELECT REGEXPR_REPLACE(name, NULL, 'x') AS r FROM employees LIMIT 1", project);
      assert(nulo.ok, "valid query: " + (nulo.error && nulo.error.message));
      assertEqual(nulo.result.rows[0][0], null, "null when an argument is null");
      const malo = SqlEngine.runSafe("SELECT REGEXPR_REPLACE(name, '[', 'x') AS r FROM employees LIMIT 1", project);
      assert(!malo.ok, "an invalid regular expression is an error");
    });

    SelfTests.add("When_RegexprInstrFunction_Expect_FirstMatchPosition", () => {
      const project = buildSqlTestProject();
      const sql = "SELECT REGEXPR_INSTR('abc123def', '[0-9]+') AS digits, "
        + "REGEXPR_INSTR('hola', '[0-9]+') AS no_match, "
        + "REGEXPR_INSTR('404 Not Found', '^[0-9]+') AS at_start, "
        + "REGEXPR_INSTR('xxABCyy', 'abc', 'i') AS with_flag, "
        + "REGEXPR_INSTR('xxABCyy', 'abc') AS without_flag "
        + "FROM employees LIMIT 1";
      const result = SqlEngine.runSafe(sql, project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0], [4, 0, 1, 3, 0], "1-based position, 0 without a match and the flags");
      const alias = SqlEngine.runSafe("SELECT REGEXP_INSTR('abc123def', '[0-9]+') AS p FROM employees LIMIT 1", project);
      assert(alias.ok, "valid query: " + (alias.error && alias.error.message));
      assertEqual(alias.result.rows[0][0], 4, "the REGEXP_INSTR name is accepted too");
      const nullText = SqlEngine.runSafe("SELECT REGEXPR_INSTR(NULL, '[0-9]+') AS p FROM employees LIMIT 1", project);
      assert(nullText.ok, "valid query: " + (nullText.error && nullText.error.message));
      assertEqual(nullText.result.rows[0][0], null, "null text → null");
      const nullPattern = SqlEngine.runSafe("SELECT REGEXPR_INSTR('abc', NULL) AS p FROM employees LIMIT 1", project);
      assert(nullPattern.ok, "valid query: " + (nullPattern.error && nullPattern.error.message));
      assertEqual(nullPattern.result.rows[0][0], null, "null pattern → null");
      const nullFlags = SqlEngine.runSafe("SELECT REGEXPR_INSTR('abc123', '[0-9]+', NULL) AS p FROM employees LIMIT 1", project);
      assert(nullFlags.ok, "valid query: " + (nullFlags.error && nullFlags.error.message));
      assertEqual(nullFlags.result.rows[0][0], 4, "null flags mean no flags");
      const invalid = SqlEngine.runSafe("SELECT REGEXPR_INSTR('abc', '[') AS p FROM employees LIMIT 1", project);
      assert(!invalid.ok, "an invalid regular expression is an error");
      const inCase = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 1 THEN REGEXPR_INSTR('abc123', '[0-9]+') ELSE 0 END AS p FROM employees LIMIT 1",
        project,
      );
      assert(inCase.ok, "valid query: " + (inCase.error && inCase.error.message));
      assertEqual(inCase.result.rows[0][0], 4, "the function type is numeric inside CASE");
    });

    /* --- Cases T7b: CASE and IF ----------------------------------------- */

    SelfTests.add("When_SearchedCase_Expect_FirstTrueBranchAndElse", () => {
      const sql = "SELECT name, CASE WHEN age < 30 THEN 'young' WHEN age BETWEEN 30 AND 45 THEN 'mid' ELSE 'senior' END AS band FROM employees ORDER BY name";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["Ana", "mid"], ["Luis", "mid"], ["Marta", "young"], ["Pep", "senior"]],
        "the first true WHEN wins; overlapping ranges keep their order",
      );
    });

    SelfTests.add("When_CasePriceBoundaries_Expect_MediumAt20And50AndNullElse", () => {
      const products = Model.createTable("products", [
        { name: "id", type: "number" },
        { name: "price", type: "number" },
      ]);
      products.rows = [
        { id: 1, price: 19.99 },
        { id: 2, price: 20 },
        { id: 3, price: 50 },
        { id: 4, price: 50.01 },
        { id: 5, price: null },
      ];
      const project = { name: "t", tables: [products], queries: [] };
      const result = SqlEngine.runSafe(
        "SELECT id, CASE WHEN price < 20 THEN 'Low Cost' WHEN price BETWEEN 20 AND 50 THEN 'Medium Cost' ELSE 'High Cost' END AS category FROM products ORDER BY id",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [[1, "Low Cost"], [2, "Medium Cost"], [3, "Medium Cost"], [4, "High Cost"], [5, "High Cost"]],
        "the boundary belongs to BETWEEN and a NULL condition falls to ELSE",
      );
      const withNull = SqlEngine.runSafe(
        "SELECT id, CASE WHEN price IS NULL THEN 'Unknown' WHEN price < 20 THEN 'Low Cost' WHEN price BETWEEN 20 AND 50 THEN 'Medium Cost' ELSE 'High Cost' END AS category FROM products ORDER BY id",
        project,
      );
      assert(withNull.ok, "valid query: " + (withNull.error && withNull.error.message));
      assertEqual(
        withNull.result.rows,
        [[1, "Low Cost"], [2, "Medium Cost"], [3, "Medium Cost"], [4, "High Cost"], [5, "Unknown"]],
        "an IS NULL branch classifies the missing price apart",
      );
    });

    SelfTests.add("When_CaseNullCondition_Expect_NotTrue", () => {
      const project = buildSqlTestProject();
      const sql = "SELECT name, CASE WHEN department IS NULL THEN 'none' WHEN department = 'Sales' THEN 'sales' ELSE 'other' END AS grp FROM employees ORDER BY name";
      const result = SqlEngine.runSafe(sql, project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["Ana", "sales"], ["Luis", "other"], ["Marta", "sales"], ["Pep", "none"]],
        "the IS NULL branch catches the missing department",
      );
      const fallback = SqlEngine.runSafe(
        "SELECT CASE WHEN department = 'Sales' THEN 'sales' ELSE 'other' END AS grp FROM employees WHERE name = 'Pep'",
        project,
      );
      assert(fallback.ok, "valid query: " + (fallback.error && fallback.error.message));
      assertEqual(fallback.result.rows, [["other"]], "a NULL WHEN condition is not true and falls to ELSE");
    });

    SelfTests.add("When_SimpleCase_Expect_EqualityAndNullNeverMatches", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT name, CASE department WHEN 'Sales' THEN 1 WHEN 'IT' THEN 2 ELSE 9 END AS grp FROM employees ORDER BY name",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["Ana", 1], ["Luis", 2], ["Marta", 1], ["Pep", 9]],
        "the simple form compares with = and NULL falls to ELSE",
      );
      const nulls = SqlEngine.runSafe(
        "SELECT name, CASE department WHEN NULL THEN 'matched' ELSE 'not matched' END AS r FROM employees WHERE name = 'Pep'",
        project,
      );
      assert(nulls.ok, "valid query: " + (nulls.error && nulls.error.message));
      assertEqual(nulls.result.rows, [["Pep", "not matched"]], "NULL never matches in the simple form");
    });

    SelfTests.add("When_CaseChosenBranchOnly_Expect_ShortCircuit", () => {
      const project = buildSqlTestProject();
      const laterWhen = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 1 THEN 'ok' WHEN REGEXPR_REPLACE('x', '[', 'y') = 'x' THEN 'bad' ELSE 'no' END AS v FROM employees LIMIT 1",
        project,
      );
      assert(laterWhen.ok, "valid query: " + (laterWhen.error && laterWhen.error.message));
      assertEqual(laterWhen.result.rows, [["ok"]], "the WHEN branches after the first true one are not evaluated");
      const otherThen = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 0 THEN REGEXPR_REPLACE('x', '[', 'y') ELSE 'safe' END AS v FROM employees LIMIT 1",
        project,
      );
      assert(otherThen.ok, "valid query: " + (otherThen.error && otherThen.error.message));
      assertEqual(otherThen.result.rows, [["safe"]], "the THEN branches that are not chosen are not evaluated");
      const otherIf = SqlEngine.runSafe(
        "SELECT IF(1 = 1, 'ok', REGEXPR_REPLACE('x', '[', 'y')) AS v FROM employees LIMIT 1",
        project,
      );
      assert(otherIf.ok, "valid query: " + (otherIf.error && otherIf.error.message));
      assertEqual(otherIf.result.rows, [["ok"]], "IF also evaluates only the chosen branch");
      const noElse = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 0 THEN 'x' END AS v FROM employees LIMIT 1",
        project,
      );
      assert(noElse.ok, "valid query: " + (noElse.error && noElse.error.message));
      assertEqual(noElse.result.rows, [[null]], "without a true branch and without ELSE the result is NULL");
    });

    SelfTests.add("When_IfFunction_Expect_CaseEquivalent", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT name, IF(age > 40, 'old', 'young') AS kind FROM employees ORDER BY name",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["Ana", "young"], ["Luis", "old"], ["Marta", "young"], ["Pep", "old"]],
        "IF(cond, x, y) behaves as CASE WHEN cond THEN x ELSE y END",
      );
      const nulo = SqlEngine.runSafe("SELECT IF(NULL, 'x', 'y') AS v FROM employees LIMIT 1", project);
      assert(nulo.ok, "valid query: " + (nulo.error && nulo.error.message));
      assertEqual(nulo.result.rows, [["y"]], "a NULL condition is not true, so IF chooses its ELSE");
    });

    SelfTests.add("When_CaseInAnyExpression_Expect_WorksEverywhere", () => {
      const project = buildSqlTestProject();
      const dentroDeFuncion = SqlEngine.runSafe(
        "SELECT LENGTH(CASE WHEN age > 40 THEN CONCAT(name, '!') ELSE name END) AS n FROM employees ORDER BY n",
        project,
      );
      assert(dentroDeFuncion.ok, "valid query: " + (dentroDeFuncion.error && dentroDeFuncion.error.message));
      assertEqual(dentroDeFuncion.result.rows, [[3], [4], [5], [5]], "CASE inside LENGTH and CONCAT");
      const enWhere = SqlEngine.runSafe(
        "SELECT name FROM employees WHERE CASE WHEN active THEN 'yes' ELSE 'no' END = 'yes' ORDER BY name",
        project,
      );
      assert(enWhere.ok, "valid query: " + (enWhere.error && enWhere.error.message));
      assertEqual(enWhere.result.rows.map((row) => row[0]), ["Ana", "Marta", "Pep"], "CASE in WHERE");
      const enOrder = SqlEngine.runSafe(
        "SELECT name FROM employees ORDER BY CASE WHEN department IS NULL THEN 0 ELSE 1 END, name",
        project,
      );
      assert(enOrder.ok, "valid query: " + (enOrder.error && enOrder.error.message));
      assertEqual(enOrder.result.rows.map((row) => row[0]), ["Pep", "Ana", "Luis", "Marta"], "CASE in ORDER BY");
      const enGroup = SqlEngine.runSafe(
        "SELECT CASE WHEN age >= 40 THEN 'senior' ELSE 'junior' END AS band, COUNT(*) AS n FROM employees GROUP BY CASE WHEN age >= 40 THEN 'senior' ELSE 'junior' END ORDER BY band",
        project,
      );
      assert(enGroup.ok, "valid query: " + (enGroup.error && enGroup.error.message));
      assertEqual(enGroup.result.rows, [["junior", 2], ["senior", 2]], "CASE in GROUP BY");
      const anidada = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 1 THEN CASE WHEN 2 = 2 THEN 'both' ELSE 'inner' END ELSE 'outer' END AS v FROM employees LIMIT 1",
        project,
      );
      assert(anidada.ok, "valid query: " + (anidada.error && anidada.error.message));
      assertEqual(anidada.result.rows, [["both"]], "CASE nested inside another CASE");
    });

    SelfTests.add("When_CaseNumericBranches_Expect_NumberType", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT name, CASE WHEN age >= 40 THEN age ELSE 0 END AS v FROM employees ORDER BY name",
        project,
      );
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["Ana", 0], ["Luis", 45], ["Marta", 0], ["Pep", 50]],
        "a number column and a number literal share the number type",
      );
      const table = Model.createTable("c", [{ name: "n" }]);
      table.rows = [{ n: 1 }, { n: 2 }, { n: 3 }];
      const untyped = { name: "t", tables: [table], queries: [] };
      const total = SqlEngine.runSafe(
        "SELECT SUM(CASE WHEN n > 1 THEN n ELSE 0 END) AS total FROM c",
        untyped,
      );
      assert(total.ok, "valid query: " + (total.error && total.error.message));
      assertEqual(total.result.rows, [[5]], "a field declared as string still follows its number values");
    });

    SelfTests.add("When_CaseBranchesDifferentTypes_Expect_ValidationError", () => {
      const project = buildSqlTestProject();
      const caso = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 1 THEN 1 ELSE 'x' END AS v FROM employees LIMIT 1",
        project,
      );
      assert(!caso.ok, "a CASE with number and text branches must fail");
      assert(caso.error instanceof SqlValidationError, "it is an analysis error: " + caso.error.name);
      assert(caso.error.message.includes("CASE"), "the message names CASE: " + caso.error.message);
      assert(caso.error.message.includes("number") && caso.error.message.includes("string"), "it lists the types: " + caso.error.message);
      const ifMal = SqlEngine.runSafe("SELECT IF(1 = 1, 1, 'x') AS v FROM employees LIMIT 1", project);
      assert(!ifMal.ok, "an IF with number and text branches must fail");
      assert(ifMal.error instanceof SqlValidationError, "it is an analysis error: " + ifMal.error.name);
      assert(ifMal.error.message.includes("IF"), "the message names IF: " + ifMal.error.message);
      const conNull = SqlEngine.runSafe(
        "SELECT CASE WHEN 1 = 1 THEN NULL ELSE 1 END AS v FROM employees LIMIT 1",
        project,
      );
      assert(conNull.ok, "NULL fits the common type: " + (conNull.error && conNull.error.message));
      assertEqual(conNull.result.rows, [[null]], "NULL is allowed in a branch");
    });

    SelfTests.add("When_CaseParsed_Expect_BranchesInTheAst", () => {
      const searched = new SqlParser("SELECT CASE WHEN age > 30 THEN 'x' ELSE 'y' END AS c FROM employees").parse();
      assertEqual(searched.columns[0].expr.type, "case", "searched CASE node");
      assertEqual(searched.columns[0].expr.operand, null, "the searched form has no operand");
      assertEqual(searched.columns[0].expr.whens.length, 1, "one WHEN branch");
      assertEqual(searched.columns[0].expr.else.value, "y", "the ELSE expression");
      const simple = new SqlParser("SELECT CASE department WHEN 'Sales' THEN 1 ELSE 2 END AS c FROM employees").parse();
      assertEqual(simple.columns[0].expr.operand, { type: "column", table: null, name: "department" }, "the simple form keeps the operand");
      assertEqual(simple.columns[0].expr.whens[0].when.value, "Sales", "the candidate of the WHEN");
    });

    SelfTests.add("When_EquiJoin_Expect_HashJoinUsed", () => {
      const sql = "SELECT e.name FROM employees AS e JOIN departments AS d ON e.department = d.name";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 3, "three employees with a department");
      assert(result.result.steps.some((step) => step.label.includes("hash")), "it uses a hash join: " + JSON.stringify(result.result.steps.map((s) => s.label)));
    });

    SelfTests.add("When_NonEquiJoin_Expect_NestedLoopUsed", () => {
      const sql = "SELECT e.name FROM employees AS e JOIN departments AS d ON e.age > 30";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 6, "filtered product");
      assert(result.result.steps.some((step) => step.label.includes("bucle")), "it uses a nested loop: " + JSON.stringify(result.result.steps.map((s) => s.label)));
    });

    SelfTests.add("When_CommaJoin_Expect_WhereEqualsActAsJoin", () => {
      const sql = "SELECT e.name, d.manager FROM employees AS e, departments AS d WHERE e.department = d.name ORDER BY e.name";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["Ana", "Ana"], ["Luis", "Luis"], ["Marta", "Ana"]], "the equality of the WHERE joins the tables");
    });

    SelfTests.add("When_CommaJoinEquality_Expect_HashJoinUsed", () => {
      const sql = "SELECT e.name, d.manager FROM employees AS e, departments AS d WHERE e.department = d.name";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assert(result.result.steps.some((step) => step.label.includes("hash")), "it absorbs the equality and uses a hash: " + JSON.stringify(result.result.steps.map((s) => s.label)));
    });

    SelfTests.add("When_CommaJoinWithoutAliases_Expect_TableNamesWork", () => {
      const sql = "SELECT employees.name FROM employees, departments WHERE employees.department = departments.name";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.length, 3, "three matches");
    });

    SelfTests.add("When_CommaJoinWithoutCondition_Expect_CartesianProduct", () => {
      const sql = "SELECT COUNT(*) AS n FROM employees AS e, departments AS d";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows[0], [8], "Cartesian product 4 × 2");
    });

    SelfTests.add("When_PlanText_Expect_RowCounts", () => {
      const sql = "SELECT department, COUNT(*) AS n FROM employees WHERE active = true GROUP BY department ORDER BY n DESC LIMIT 5";
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      const steps = result.result.steps;
      assert(steps.length >= 4, "several steps: " + JSON.stringify(steps.map((s) => s.label)));
      assertEqual(steps[0].rows, 4, "scanned rows");
      assert(steps[0].label.includes("Scan"), "first step: " + steps[0].label);
      assert(steps.some((step) => step.label.includes("filter")), "there is a filter step");
      assert(steps.some((step) => step.label.includes("Grouping")), "there is a grouping step");
      assert(steps.every((step) => typeof step.ms === "number" && step.ms >= 0), "times per step");
      assert(typeof result.result.ms === "number" && result.result.ms >= 0, "total time");
    });

    /* --- Cases N: project name and close warning ------------------------ */

    SelfTests.add("When_ProjectNameInProjectBar_Expect_TextOnly", () => {
      const header = document.getElementById("project-name");
      assertEqual(header.tagName, "SPAN", "in the project bar the name is just text");
      assertEqual(header.children.length, 0, "without controls inside");
      assertEqual(header.previousElementSibling.textContent, "Project:", "the «Project:» label goes in front");
    });

    SelfTests.add("When_SetProjectName_Expect_ProjectBarShowsItAndMarksDirty", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      UiProject.setName("Annual report");
      assertEqual(Store.project.name, "Annual report", "project name");
      assertEqual(document.getElementById("project-name").textContent, "Annual report", "the project bar shows it");
      assertEqual(Store.dirty, true, "it is pending save");
      UiProject.setName("   ");
      assertEqual(document.getElementById("project-name").textContent, "Untitled", "no name → “Untitled”");
      Store.replaceProject(antes.project);
      UiProject.showName();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_NewProject_Expect_SettingsAskNameWithDefault", async () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer };
      Dialogs.answer = true;
      await UiProject.newProject();
      const dialogo = document.getElementById("dlg-settings");
      const field = document.getElementById("aj-name-project");
      assertEqual(dialogo.open, true, "opening the project opens the settings");
      assertEqual(field.value, "Untitled", "the field proposes “Untitled”");
      assertEqual(Store.project.name, "Untitled", "the new project is called «Untitled»");
      Settings.close();
      assertEqual(dialogo.open, false, "it can be closed with the default name");
      assertEqual(document.getElementById("project-name").textContent, "Untitled", "the project bar shows it");
      document.getElementById("btn-settings").click();
      field.value = "  Mi project  ";
      Settings.applyFromDialog();
      assertEqual(Store.project.name, "Mi project", "name changed (no spaces)");
      assertEqual(document.getElementById("project-name").textContent, "Mi project", "the project bar shows it");
      field.value = "   ";
      Settings.applyFromDialog();
      assertEqual(Store.project.name, "Untitled", "an empty name goes back to «Untitled»");
      assertEqual(dialogo.open, true, "applying does not close the window");
      Settings.close();
      Dialogs.answer = antes.answer;
      Store.replaceProject(antes.project);
      UiProject.showName();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OpenSettings_Expect_NameFieldFilledAndClosable", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Settings.open();
      assertEqual(document.getElementById("aj-name-project").value, Store.project.name, "the field shows the current name");
      Settings.close();
      assertEqual(document.getElementById("dlg-settings").open, false, "it closes with “Close”");
      Store.replaceProject(antes.project);
      UiProject.showName();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OpenWithUnsavedChanges_Expect_WarningAndCancel", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
        openFilePicker: window.showOpenFilePicker,
      };
      Dialogs.log = [];
      let respuesta = false;
      Dialogs.answer = respuesta;
      // The system picker is cancelled: that way the flow opens no native dialogues.
      window.showOpenFilePicker = async () => {
        const err = new Error("cancelado");
        err.name = "AbortError";
        throw err;
      };
      const nameAntes = Store.project.name;
      Store.dirty = true;
      await UiProject.open();
      assertEqual(Dialogs.log.length, 1, "it warns before opening another project");
      assert(Dialogs.log[0].includes("unsaved changes"), "the warning talks about unsaved changes: " + Dialogs.log[0]);
      assert(Dialogs.log[0].includes("will be lost"), "the warning says they will be lost: " + Dialogs.log[0]);
      assertEqual(Store.project.name, nameAntes, "nothing is lost when cancelling");
      assertEqual(document.getElementById("file-open").value, "", "the classic picker is not opened");
      respuesta = true;
      Dialogs.answer = respuesta;
      await UiProject.open();
      assertEqual(Dialogs.log.length, 2, "if accepted, the opening flow goes on");
      Store.dirty = false;
      await UiProject.open();
      assertEqual(Dialogs.log.length, 2, "no question when there are no changes");
      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      // The system picker is put back: leaving the stub behind would break the
      // «Open JSON» button (it would always cancel) after the battery.
      if (antes.openFilePicker === undefined) {
        delete window.showOpenFilePicker;
      } else {
        window.showOpenFilePicker = antes.openFilePicker;
      }
      Store.replaceProject(antes.project);
      UiProject.showName();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DirtyProject_Expect_WarnOnClose", () => {
      const antes = Store.dirty;
      Store.dirty = true;
      assertEqual(UiProject.shouldWarnOnClose(), true, "with unsaved changes it warns");
      Store.dirty = false;
      assertEqual(UiProject.shouldWarnOnClose(), false, "without changes it does not warn");
      Store.dirty = antes;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases P: PIVOT queries (version 2) ---------------------------- */

    /** Sales project used by the PIVOT tests. The rows are the same reference
     *  data as the documentation examples. */
    function buildPivotTestProject() {
      const sales = Model.createTable("sales", [
        { name: "id" }, { name: "region" }, { name: "city" },
        { name: "fiscal_year" }, { name: "customer_id" },
        { name: "orders" }, { name: "revenue" },
      ]);
      sales.rows = [
        { id: 1, region: "America", city: "Lima", fiscal_year: 2023, customer_id: "C1", orders: 12, revenue: 50 },
        { id: 2, region: "America", city: "Lima", fiscal_year: 2023, customer_id: "C2", orders: 9, revenue: 30 },
        { id: 3, region: "America", city: "Lima", fiscal_year: 2024, customer_id: "C1", orders: 10, revenue: 40 },
        { id: 4, region: "America", city: "Lima", fiscal_year: 2024, customer_id: "C2", orders: 11, revenue: 50 },
        { id: 5, region: "America", city: "Bogotá", fiscal_year: 2023, customer_id: "C1", orders: 6, revenue: 60 },
        { id: 6, region: "America", city: "Bogotá", fiscal_year: 2024, customer_id: "C3", orders: 14, revenue: 70 },
        { id: 7, region: "Europe", city: "Valencia", fiscal_year: 2023, customer_id: "C1", orders: 15, revenue: 70 },
        { id: 8, region: "Europe", city: "Valencia", fiscal_year: 2023, customer_id: "C2", orders: 10, revenue: 50 },
        { id: 9, region: "Europe", city: "Valencia", fiscal_year: 2024, customer_id: "C1", orders: 12, revenue: 90 },
        { id: 10, region: "Europe", city: "Valencia", fiscal_year: 2024, customer_id: "C2", orders: 9, revenue: 60 },
        { id: 11, region: "Europe", city: "Madrid", fiscal_year: 2023, customer_id: "C3", orders: 20, revenue: 100 },
        { id: 12, region: "Europe", city: "Madrid", fiscal_year: 2024, customer_id: "C3", orders: 13, revenue: 130 },
        { id: 13, region: "Europe", city: null, fiscal_year: 2023, customer_id: "C1", orders: 9, revenue: 20 },
        { id: 14, region: null, city: null, fiscal_year: 2023, customer_id: null, orders: 10, revenue: 15 },
        { id: 15, region: null, city: null, fiscal_year: 2024, customer_id: null, orders: 12, revenue: 10 },
        { id: 16, region: "Europe", city: "Madrid", fiscal_year: 2024, customer_id: "C1", orders: 4, revenue: 25 },
        { id: 17, region: "America", city: "Bogotá", fiscal_year: 2024, customer_id: "C2", orders: 10, revenue: null },
      ];
      return { name: "pivot", tables: [sales], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
    }

    /** Runs a PIVOT query and returns its result or fails the test with the
     *  engine message. */
    function pivotRun(sql, project, selections) {
      const outcome = SqlEngine.runSafe(sql, project || buildPivotTestProject(), null, selections);
      assert(outcome.ok, "the PIVOT query runs: " + (outcome.error && outcome.error.message));
      return outcome.result;
    }

    SelfTests.add("When_PivotCanonical_Expect_FromFirstAndTotals", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        WHERE region IS NOT NULL
        ROWS    region
        COLUMNS fiscal_year
        VALUES  SUM(revenue) AS ingresos
        TOTALS  ON ROWS GRAND
                ON COLUMNS GRAND;
      `);
      assertEqual(result.columns, ["region", "2023", "2024", I18n.t("pivot.total.grand")], "headers");
      assertEqual(result.rows, [
        ["America", 140, 160, 300],
        ["Europe", 240, 305, 545],
        [I18n.t("pivot.total.grand"), 380, 465, 845],
      ], "the global WHERE removes the null region from cells, members and totals");
    });

    SelfTests.add("When_PivotKeepFiltersColumnMembers_Expect_FewerColumns", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region
        COLUMNS fiscal_year KEEP SUM(revenue) > 400
        VALUES  SUM(revenue) AS ingresos
        TOTALS  ON ROWS GRAND;
      `);
      assertEqual(result.columns, ["region", "2024", I18n.t("pivot.total.grand")], "only 2024 passes KEEP");
      assertEqual(result.rows, [
        ["America", 160, 160],
        ["Europe", 305, 305],
        [I18n.t("pivot.null"), 10, 10],
        [I18n.t("pivot.total.grand"), 475, 475],
      ], "KEEP chooses members; it does not change the cells");
    });

    SelfTests.add("When_PivotKeepAggregateWithMeasureAlias_Expect_NoNestedAggregate", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region
                KEEP SUM(revenue) > 100
        COLUMNS fiscal_year
        VALUES  SUM(revenue) AS revenue;
      `);
      assertEqual(result.rows, [
        ["America", 140, 160],
        ["Europe", 240, 305],
      ], "KEEP SUM(revenue) is an aggregate of the column, not of the measure alias revenue");
    });

    SelfTests.add("When_PivotLimitOthers_Expect_SyntheticMemberAtTheEnd", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    city
                ORDER BY SUM(revenue) DESC
                LIMIT 2 OTHERS AS 'Otros'
        COLUMNS fiscal_year
        VALUES  SUM(revenue) AS ingresos
        TOTALS  ON ROWS GRAND;
      `);
      assertEqual(result.rows, [
        ["Valencia", 120, 150, 270],
        ["Madrid", 100, 155, 255],
        ["Otros", 175, 170, 345],
        [I18n.t("pivot.total.grand"), 395, 475, 870],
      ], "the two best cities and the OTHERS member, computed from the source");
    });

    SelfTests.add("When_PivotMultipleMeasures_Expect_MeasureColumns", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region
        COLUMNS fiscal_year, MEASURES
        VALUES  SUM(revenue) AS ingresos,
                COUNT(DISTINCT customer_id) AS clientes;
      `);
      assertEqual(result.columns, [
        "region", "2023 · ingresos", "2023 · clientes", "2024 · ingresos", "2024 · clientes",
      ], "one column per column member and measure");
      assertEqual(result.rows, [
        ["America", 140, 2, 160, 3],
        ["Europe", 240, 3, 305, 3],
        [I18n.t("pivot.null"), 15, 0, 10, 0],
      ], "MEASURES is a pseudo-dimension inside COLUMNS");
    });

    SelfTests.add("When_PivotMeasuresOnRowsAndPercent_Expect_MeasureRows", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region, MEASURES
        COLUMNS fiscal_year
        VALUES  SUM(revenue) AS ingresos,
                SUM(revenue) SHOW PCT_OF_ROW_TOTAL AS pct
        TOTALS  ON ROWS GRAND
                ON COLUMNS GRAND;
      `);
      assertEqual(result.columns, [
        "region", I18n.t("pivot.measureColumn"), "2023", "2024", I18n.t("pivot.total.grand"),
      ], "headers with the measure column");
      assertEqual(result.rows, [
        ["America", "ingresos", 140, 160, 300],
        ["America", "pct", 0.4667, 0.5333, 1],
        ["Europe", "ingresos", 240, 305, 545],
        ["Europe", "pct", 0.4404, 0.5596, 1],
        [I18n.t("pivot.null"), "ingresos", 15, 10, 25],
        [I18n.t("pivot.null"), "pct", 0.6, 0.4, 1],
        [I18n.t("pivot.total.grand"), "ingresos", 395, 475, 870],
        [I18n.t("pivot.total.grand"), "pct", 0.454, 0.546, 1],
      ], "percentages by row, also in the total row");
    });

    SelfTests.add("When_PivotHierarchicalColumns_Expect_SubtotalColumns", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        WHERE customer_id IN ('C1', 'C2')
        ROWS    region
        COLUMNS fiscal_year, customer_id
        VALUES  SUM(revenue) AS ingresos
        TOTALS  ON COLUMNS SUBTOTAL BY fiscal_year GRAND;
      `);
      assertEqual(result.columns, [
        "region", "2023 · C1", "2023 · C2", `2023 ${I18n.t("pivot.total.subtotal")}`,
        "2024 · C1", "2024 · C2", `2024 ${I18n.t("pivot.total.subtotal")}`,
        I18n.t("pivot.total.grand"),
      ], "two column levels and their subtotal");
      assertEqual(result.rows, [
        ["America", 110, 30, 140, 40, 50, 90, 230],
        ["Europe", 90, 50, 140, 115, 60, 175, 315],
        [I18n.t("pivot.total.grand"), 200, 80, 280, 155, 110, 265, 545],
      ], "column subtotals and grand total");
    });

    SelfTests.add("When_PivotKeepAndWithinParent_Expect_VisibleLeaves", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region, city
                KEEP SUM(revenue) > 50
                ORDER BY SUM(revenue) DESC
                LIMIT 2 WITHIN PARENT OTHERS AS 'Otras'
        COLUMNS fiscal_year
        VALUES  SUM(revenue) AS ingresos;
      `);
      assertEqual(result.rows, [
        ["Europe", "Valencia", 120, 150],
        ["Europe", "Madrid", 100, 155],
        ["America", "Lima", 80, 90],
        ["America", "Bogotá", 60, 70],
      ], "KEEP first, then LIMIT inside each parent; no OTHERS is needed when nothing is left");
    });

    SelfTests.add("When_PivotComputeFromVisible_Expect_HiddenOutOfTotal", () => {
      const visible = pivotRun(`
        PIVOT FROM sales
        ROWS    region NULLS HIDE
        COLUMNS fiscal_year
        VALUES  COUNT(*) AS n
        TOTALS  ON ROWS GRAND;
      `);
      assertEqual(visible.rows[visible.rows.length - 1], [I18n.t("pivot.total.grand"), 7, 8, 15], "VISIBLE is the default: hidden members do not add");
      const source = pivotRun(`
        PIVOT FROM sales
        ROWS    region NULLS HIDE
        COLUMNS fiscal_year
        VALUES  COUNT(*) AS n
        TOTALS  ON ROWS GRAND COMPUTE FROM SOURCE;
      `);
      assertEqual(source.rows[source.rows.length - 1], [I18n.t("pivot.total.grand"), 8, 9, 17], "SOURCE adds the hidden members");
    });

    SelfTests.add("When_PivotUsedAsView_Expect_ReadableAsTable", () => {
      const project = buildPivotTestProject();
      project.queries = [
        {
          name: "pivot",
          sql: `PIVOT FROM sales
WHERE region IS NOT NULL
ROWS region
COLUMNS fiscal_year
VALUES SUM(revenue) AS ingresos
TOTALS ON ROWS GRAND;
`,
          assert: null,
        },
        { name: "view", sql: "SELECT COUNT(*) AS n FROM pivot", assert: null },
      ];
      const result = pivotRun("SELECT n FROM view", project);
      assertEqual(result.rows, [[3]], "the PIVOT result can be read as a table (two regions and the grand total)");
    });

    SelfTests.add("When_PivotColumnsSafe_Expect_Headers", () => {
      const outcome = SqlEngine.columnsSafe(
        "PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES SUM(revenue) TOTALS ON ROWS GRAND ON COLUMNS GRAND",
        buildPivotTestProject(),
      );
      assert(outcome.ok, "columnsSafe works: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.columns, ["region", "2023", "2024", I18n.t("pivot.total.grand")], "headers without running the layout");
    });

    SelfTests.add("When_PivotDerivedMeasureAndFilter_Expect_RatiosAndConditionalCounts", () => {
      const table = Model.createTable("pairs", [{ name: "a" }, { name: "b" }, { name: "v" }]);
      table.rows = [
        { a: "x", b: "p", v: 1 }, { a: "x", b: "q", v: 2 },
        { a: "y", b: "p", v: 3 }, { a: "y", b: "q", v: 4 },
      ];
      const project = { name: "pairs", tables: [table], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const result = pivotRun(`
        PIVOT FROM pairs
        ROWS    a
        COLUMNS b
        VALUES  SUM(v) / COUNT(*) AS avg,
                COUNT(*) FILTER (WHERE v > 1) AS big
        TOTALS  ON ROWS GRAND COMPUTE FROM SOURCE;
      `, project);
      assertEqual(result.rows, [
        ["x", 1, 0, 2, 1, 1.5, 1],
        ["y", 3, 1, 4, 1, 3.5, 2],
        [I18n.t("pivot.total.grand"), 2, 1, 3, 2, 2.5, 3],
      ], "a derived measure is a ratio of aggregates also in the totals; FILTER counts conditionally");
    });

    SelfTests.add("When_PivotDefaultFill_Expect_NoDataAndNullResult", () => {
      const table = Model.createTable("pairs", [{ name: "a" }, { name: "b" }, { name: "v" }]);
      table.rows = [
        { a: "x", b: "p", v: 1 }, { a: "y", b: "p", v: 3 },
        { a: "y", b: "q", v: 4 }, { a: "z", b: "q", v: null },
      ];
      const project = { name: "pairs", tables: [table], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const result = pivotRun(
        "PIVOT FROM pairs ROWS a COLUMNS b VALUES SUM(v) AS s DEFAULT FILL NO_DATA 'nd' NULL_RESULT 'nr'",
        project,
      );
      assertEqual(result.rows, [
        ["x", 1, "nd"],
        ["y", 3, 4],
        ["z", "nd", "nr"],
      ], "NO_DATA fills an intersection with no rows and NULL_RESULT a null aggregate");
    });

    SelfTests.add("When_PivotUnsupportedAggregate_Expect_ValidationError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES FOO(revenue) AS x").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it is a validation error: " + error);
      assert(error.message.includes("FOO"), "it names the unsupported aggregate: " + error.message);
    });

    SelfTests.add("When_PivotConcatCountAndSum_Expect_TextMeasuresAndTotals", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region
        COLUMNS fiscal_year
        VALUES  CONCAT('existen ', COUNT(*), ' elementos de ', SUM(revenue), ' tipos') AS frase
        TOTALS  ON ROWS GRAND
                ON COLUMNS GRAND;
      `);
      assertEqual(result.columns, ["region", "2023", "2024", I18n.t("pivot.total.grand")], "headers");
      assertEqual(result.rows, [
        ["America", "existen 3 elementos de 140 tipos", "existen 4 elementos de 160 tipos", "existen 7 elementos de 300 tipos"],
        ["Europe", "existen 4 elementos de 240 tipos", "existen 4 elementos de 305 tipos", "existen 8 elementos de 545 tipos"],
        [
          I18n.t("pivot.null"),
          "existen 1 elementos de 15 tipos",
          "existen 1 elementos de 10 tipos",
          "existen 2 elementos de 25 tipos",
        ],
        [
          I18n.t("pivot.total.grand"),
          "existen 8 elementos de 395 tipos",
          "existen 9 elementos de 475 tipos",
          "existen 17 elementos de 870 tipos",
        ],
      ], "CONCAT composes one text per cell with COUNT and SUM, and the totals are recomputed as aggregates");
    });

    SelfTests.add("When_PivotConcatNullResult_Expect_NullAndFill", () => {
      const table = Model.createTable("pairs", [{ name: "a" }, { name: "b" }, { name: "v" }]);
      table.rows = [
        { a: "x", b: "p", v: 1 }, { a: "x", b: "q", v: null }, { a: "y", b: "p", v: 3 },
      ];
      const project = { name: "pairs", tables: [table], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const result = pivotRun(`
        PIVOT FROM pairs
        ROWS    a
        COLUMNS b
        VALUES  CONCAT('n=', COUNT(*), CONCAT(' / s=', SUM(v))) AS frase
        DEFAULT FILL NO_DATA 'sin datos' NULL_RESULT 'nulo';
      `, project);
      assertEqual(result.rows, [
        ["x", "n=1 / s=1", "nulo"],
        ["y", "n=1 / s=3", "sin datos"],
      ], "a null argument makes CONCAT null; FILL distinguishes a null aggregate from an empty cell");
    });

    SelfTests.add("When_PivotConcatArity_Expect_ValidationError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES CONCAT() AS x").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "it is a validation error: " + error);
      assert(error.message.includes("CONCAT"), "it names CONCAT: " + error.message);
      const tooMany = new PivotParser(
        "PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES CONCAT('1','2','3','4','5','6','7','8','9','10') AS x",
      );
      let second = null;
      try {
        tooMany.parse();
      } catch (err) {
        second = err;
      }
      assert(second instanceof SqlValidationError, "more than nine arguments are rejected: " + second);
      assert(second.message.includes("CONCAT"), "and the message names CONCAT: " + second.message);
    });

    SelfTests.add("When_PivotConcatInOrderAndKeep_Expect_TextComposition", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        WHERE region IS NOT NULL
        ROWS    region
                KEEP CONCAT('', COUNT(*)) <> ''
                ORDER BY CONCAT('', COUNT(*)) DESC
        COLUMNS fiscal_year
        VALUES  CONCAT('existen ', COUNT(*), ' elementos de ', SUM(revenue), ' tipos') AS frase;
      `);
      assertEqual(result.rows.map((row) => row[0]), ["Europe", "America"], "CONCAT is also a measure expression in KEEP and ORDER BY");
      assert(result.rows[0][1].startsWith("existen "), "the cells keep the composed text: " + result.rows[0][1]);
    });

    SelfTests.add("When_PivotParameter_Expect_AnalysedAndRun", () => {
      const project = buildPivotTestProject();
      const sql = "PIVOT FROM sales WHERE orders > {{ 8..10 }} ROWS city COLUMNS fiscal_year VALUES SUM(revenue) AS ingresos";
      const analysis = SqlParams.analyze(sql, project);
      assert(analysis.ok, "the parameter is analysed");
      assertEqual(analysis.params.length, 1, "one parameter");
      assertEqual(analysis.params[0].kind, "range", "it is a range");
      const result = pivotRun(sql, project);
      assert(result.rows.length > 0, "the query runs with the first option of the parameter");
    });

    SelfTests.add("When_PivotHasSeveralParameters_Expect_EachSelectionInItsPlace", () => {
      const project = buildPivotTestProject();
      const twoAxes = "PIVOT FROM sales ROWS fiscal_year + {{ 0..0 | R }} COLUMNS fiscal_year KEEP fiscal_year = {{ 2023..2024 | C }} VALUES SUM(revenue) AS total";
      const moved = SqlEngine.runSafe(twoAxes, project, null, [0, 1]);
      assert(moved.ok, "the PIVOT with two parameters runs: " + (moved.error && moved.error.message));
      assertEqual(moved.result.columns, ["fiscal_year + 0", "2024"], "the column axis uses its own selection");
      assertEqual(moved.result.rows, [["2023", null], ["2024", 475]], "the cells use the same selections");

      project.queries.push({
        name: "years_for_pivot",
        description: "",
        sql: "SELECT DISTINCT fiscal_year FROM sales ORDER BY fiscal_year",
      });
      const inSql = "PIVOT FROM sales WHERE fiscal_year IN {{ years_for_pivot | Year }} ROWS region COLUMNS city VALUES SUM(revenue) AS total";
      const analysis = SqlParams.analyze(inSql, project);
      assertEqual(analysis.params[0].listContext, true, "an IN parameter is a list");
      assertEqual(analysis.params[0].options.length, 3, "the list offers All and the two years");
      const only2023 = SqlEngine.runSafe(inSql, project, null, [1]);
      assert(only2023.ok, "the IN PIVOT runs: " + (only2023.error && only2023.error.message));
      assertEqual(only2023.result.rows, [
        ["America", 60, 80, null, null, null],
        ["Europe", null, null, 100, 120, 20],
        [I18n.t("pivot.null"), null, null, null, null, 15],
      ], "the chosen value of the list is the one that runs");
    });

    SelfTests.add("When_PivotTotalsAll_Expect_SubtotalsAtEveryLevel", () => {
      const result = pivotRun(`
        PIVOT FROM sales
        ROWS    region, city
        COLUMNS fiscal_year
        VALUES  SUM(revenue) AS ingresos
        TOTALS  ALL;
      `);
      assertEqual(result.rows, [
        ["America", "Bogotá", 60, 70, 130],
        ["America", "Lima", 80, 90, 170],
        [`America ${I18n.t("pivot.total.subtotal")}`, "", 140, 160, 300],
        ["Europe", "Madrid", 100, 155, 255],
        ["Europe", "Valencia", 120, 150, 270],
        ["Europe", I18n.t("pivot.null"), 20, null, 20],
        [`Europe ${I18n.t("pivot.total.subtotal")}`, "", 240, 305, 545],
        [I18n.t("pivot.null"), I18n.t("pivot.null"), 15, 10, 25],
        [`${I18n.t("pivot.null")} ${I18n.t("pivot.total.subtotal")}`, "", 15, 10, 25],
        [I18n.t("pivot.total.grand"), "", 395, 475, 870],
      ], "TOTALS ALL adds the subtotal of every level and the grand total");
    });

    SelfTests.add("When_PivotEmptySource_Expect_HeadersAndGrandTotalOnly", () => {
      const empty = Model.createTable("empty", [{ name: "region" }, { name: "fiscal_year" }, { name: "revenue" }]);
      const project = { name: "empty", tables: [empty], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const result = pivotRun(
        "PIVOT FROM empty ROWS region COLUMNS fiscal_year VALUES SUM(revenue) AS ingresos TOTALS ON ROWS GRAND ON COLUMNS GRAND",
        project,
      );
      assertEqual(result.columns, ["region", I18n.t("pivot.total.grand")], "headers are still known");
      assertEqual(result.rows, [[I18n.t("pivot.total.grand"), null]], "only the grand total row remains");
    });

    SelfTests.add("When_PivotWithoutFrom_Expect_ParseError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT (SELECT region) BY (SELECT fiscal_year) FROM sales VALUES SUM(revenue) AS ingresos").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlParseError, "it is a parse error: " + error);
      assert(error.message.includes("FROM"), "it explains that PIVOT starts with FROM: " + error.message);
    });

    SelfTests.add("When_PivotTotalsWithoutSpecification_Expect_ParseError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES SUM(revenue) TOTALS").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlParseError, "an empty TOTALS is a parse error: " + error);
      assert(error.message.includes("ALL"), "it asks for ALL or ON ROWS/COLUMNS: " + error.message);
    });

    SelfTests.add("When_PivotFilterWithoutExpression_Expect_ParseError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES COUNT(*) FILTER (WHERE) AS n").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlParseError, "FILTER (WHERE) without an expression is a parse error: " + error);
    });

    SelfTests.add("When_GroupConcatRepeatedOrderBy_Expect_ParseError", () => {
      const outcome = SqlEngine.runSafe(
        "SELECT GROUP_CONCAT(name ORDER BY name ASC ORDER BY name DESC) AS names FROM employees",
        buildSqlTestProject(),
      );
      assert(!outcome.ok, "only one ORDER BY option is accepted inside GROUP_CONCAT");
      assert(outcome.error instanceof SqlParseError, "it is a parse error: " + (outcome.error && outcome.error.name));
    });

    SelfTests.add("When_CountDistinctStar_Expect_ValidationError", () => {
      const outcome = SqlEngine.runSafe("SELECT COUNT(DISTINCT *) AS total FROM employees", buildSqlTestProject());
      assert(!outcome.ok, "DISTINCT cannot be combined with * in a SQL aggregate");
      assert(outcome.error instanceof SqlValidationError, "it is a validation error: " + (outcome.error && outcome.error.name));
      assert(outcome.error.message.includes("DISTINCT"), "the message names DISTINCT: " + outcome.error.message);
    });

    SelfTests.add("When_PivotLimitWithoutOrder_Expect_ValidationError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT FROM sales ROWS region LIMIT 2 COLUMNS fiscal_year VALUES SUM(revenue)").parse();
      } catch (err) {
        error = err;
      }
      assert(!error, "the syntax itself is valid: " + error);
      const outcome = SqlEngine.runSafe(
        "PIVOT FROM sales ROWS region LIMIT 2 COLUMNS fiscal_year VALUES SUM(revenue)",
        buildPivotTestProject(),
      );
      assert(!outcome.ok, "but LIMIT needs ORDER BY or RANKED BY");
      assert(outcome.error.message.includes("RANKED"), "the message explains the criterion: " + outcome.error.message);
    });

    SelfTests.add("When_PivotShowOnAverage_Expect_ValidationError", () => {
      const outcome = SqlEngine.runSafe(
        "PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES AVG(revenue) SHOW PCT_OF_ROW_TOTAL AS pct",
        buildPivotTestProject(),
      );
      assert(!outcome.ok, "SHOW is not valid for AVG");
      assert(outcome.error.message.includes("SHOW"), "the message names SHOW: " + outcome.error.message);
    });

    SelfTests.add("When_PivotMaxMembers_Expect_ValidationError", () => {
      const project = buildPivotTestProject();
      project.settings.pivotMaxMembers = 1;
      const outcome = SqlEngine.runSafe(
        "PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES SUM(revenue)",
        project,
      );
      assert(!outcome.ok, "the member limit aborts the query");
      assert(outcome.error.message.includes("limit"), "the message explains the limit: " + outcome.error.message);
    });

    SelfTests.add("When_PivotFillPrecedence_Expect_MeasureOverDefault", () => {
      const table = Model.createTable("pairs", [{ name: "a" }, { name: "b" }, { name: "v" }]);
      table.rows = [
        { a: "x", b: "p", v: 1 }, { a: "y", b: "p", v: 3 },
        { a: "y", b: "q", v: null },
      ];
      const project = { name: "pairs", tables: [table], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const result = pivotRun(
        "PIVOT FROM pairs ROWS a COLUMNS b VALUES SUM(v) AS s FILL -1 DEFAULT FILL NO_DATA 0",
        project,
      );
      assertEqual(result.rows, [["x", 1, -1], ["y", 3, -1]], "the measure FILL wins over DEFAULT FILL for both cases");
    });

    SelfTests.add("When_PivotTableNamedValues_Expect_ItIsASource", () => {
      const table = Model.createTable("values", [{ name: "a" }, { name: "b" }, { name: "v" }]);
      table.rows = [{ a: "x", b: 1, v: 2 }];
      const project = { name: "values", tables: [table], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const result = pivotRun("PIVOT FROM values ROWS a COLUMNS b VALUES SUM(v)", project);
      assertEqual(result.rows, [["x", 2]], "a table called values is read as a normal source");
    });

    SelfTests.add("When_PivotLimitParameter_Expect_ChosenLimit", () => {
      const result = pivotRun(
        "PIVOT FROM sales ROWS city ORDER BY city LIMIT {{ 1..3 }} COLUMNS fiscal_year VALUES SUM(revenue)",
        buildPivotTestProject(),
        [0],
      );
      assertEqual(result.rows, [["Bogotá", 60, 70]], "the chosen value of the range limits the axis");
    });

    SelfTests.add("When_PivotReservedAlias_Expect_ParseError", () => {
      let error = null;
      try {
        new PivotParser("PIVOT FROM sales ROWS region AS rows COLUMNS fiscal_year VALUES SUM(revenue)").parse();
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlParseError, "it is a parse error: " + error);
      assert(error.message.includes("brackets"), "it asks for [rows]: " + error.message);
    });

    function buildPivotCaseProject() {
      const sales = Model.createTable("sales", [
        { name: "region" }, { name: "year" }, { name: "revenue" },
      ]);
      sales.rows = [
        { region: "North", year: 2024, revenue: 10 },
        { region: "South", year: 2024, revenue: 20 },
        { region: "East", year: 2023, revenue: 30 },
      ];
      return {
        name: "pivot-case",
        tables: [sales],
        queries: [],
        scripts: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_PivotOrderByCaseOnRows_Expect_OrderedMembers", () => {
      const result = pivotRun(
        "PIVOT FROM sales ROWS region "
          + "ORDER BY CASE WHEN region = 'East' THEN 0 ELSE 1 END, region ASC "
          + "COLUMNS year VALUES SUM(revenue) AS total",
        buildPivotCaseProject(),
      );
      assertEqual(result.rows.map((row) => row[0]), ["East", "North", "South"],
        "the searched CASE decides the order and region breaks the tie");
    });

    SelfTests.add("When_PivotOrderByCaseOnColumns_Expect_OrderedColumns", () => {
      const result = pivotRun(
        "PIVOT FROM sales ROWS region COLUMNS year "
          + "ORDER BY CASE year WHEN 2024 THEN 0 ELSE 1 END, year ASC "
          + "VALUES SUM(revenue) AS total",
        buildPivotCaseProject(),
      );
      assertEqual(result.columns, ["region", "2024", "2023"],
        "the simple CASE on the column axis puts 2024 first and keeps the fallback order");
    });

    SelfTests.add("When_PivotOrderByCaseWithAggregateAndAlias_Expect_Order", () => {
      const project = buildPivotCaseProject();
      const byAggregate = pivotRun(
        "PIVOT FROM sales ROWS region "
          + "ORDER BY CASE WHEN SUM(revenue) >= 20 THEN 0 ELSE 1 END, region ASC "
          + "COLUMNS year VALUES SUM(revenue) AS total",
        project,
      );
      assertEqual(byAggregate.rows.map((row) => row[0]), ["East", "South", "North"],
        "the CASE can use an aggregate over the member rows");
      const byAlias = pivotRun(
        "PIVOT FROM sales ROWS region "
          + "ORDER BY CASE WHEN total >= 20 THEN 0 ELSE 1 END, region ASC "
          + "COLUMNS year VALUES SUM(revenue) AS total",
        project,
      );
      assertEqual(byAlias.rows.map((row) => row[0]), ["East", "South", "North"],
        "the CASE can also use a measure alias");
    });

    SelfTests.add("When_PivotRankedByCase_Expect_LimitUsesTheCase", () => {
      const result = pivotRun(
        "PIVOT FROM sales ROWS region ORDER BY region LIMIT 2 "
          + "RANKED BY CASE WHEN SUM(revenue) >= 20 THEN 0 ELSE 1 END, region ASC "
          + "COLUMNS year VALUES SUM(revenue) AS total",
        buildPivotCaseProject(),
      );
      assertEqual(result.rows.map((row) => row[0]), ["East", "South"],
        "RANKED BY also accepts CASE expressions");
    });

    SelfTests.add("When_PivotRenamed_Expect_FromAndExpressionsRewritten", () => {
      const sql = "PIVOT FROM sales WHERE region IS NOT NULL ROWS region NULLS AS '(sin región)' ORDER BY region COLUMNS fiscal_year VALUES SUM(revenue) AS ingresos TOTALS ON ROWS GRAND";
      const renamedTable = SqlRename.renameTable(sql, "sales", "ventas");
      assert(renamedTable.includes("FROM ventas"), "the FROM is rewritten: " + renamedTable);
      const renamedColumn = SqlRename.renameColumn(sql, "region", "zona");
      assert(renamedColumn.includes("ROWS zona"), "the dimension is rewritten: " + renamedColumn);
      assert(renamedColumn.includes("WHERE zona IS NOT NULL"), "the WHERE is rewritten");
      assert(renamedColumn.includes("'(sin región)'"), "the label string is not touched");
    });

    SelfTests.add("When_PivotStaticColumns_Expect_RowHeaders", () => {
      const outcome = PivotEngine.staticColumns(
        "PIVOT FROM sales ROWS region AS r, MEASURES COLUMNS fiscal_year VALUES SUM(revenue) AS a, COUNT(*) AS b",
      );
      assert(outcome.ok, "staticColumns succeeds: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.columns, ["r", I18n.t("pivot.measureColumn")], "the row headers and the measure column");
    });

    /* --- Cases T7c: queries used as tables (views) ---------------------- */

    /** SQL project with chained queries: `sales_department` summarises the
     *  «employees» table, `sales_young` reads `sales_department` and
     *  `age_summary` groups with aliases. */
    function buildSqlViewProject() {
      const project = buildSqlTestProject();
      project.queries.push({
        name: "sales_department",
        description: "employees de Sales",
        sql: "SELECT name, age FROM employees WHERE department = 'Sales'",
      });
      project.queries.push({
        name: "summary_edades",
        description: "totales por departamento",
        sql: "SELECT department, COUNT(*) AS n, SUM(age) AS total FROM employees GROUP BY department",
      });
      project.queries.push({
        name: "sales_young",
        description: "una query que lee otra",
        sql: "SELECT name FROM sales_department WHERE age < 31",
      });
      return project;
    }

    SelfTests.add("When_QueryUsedAsTable_Expect_ItsRows", () => {
      const result = SqlEngine.runSafe("SELECT name FROM sales_department", buildSqlViewProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["name"], "the columns of the query SELECT");
      assertEqual(result.result.rows.map((row) => row[0]), ["Ana", "Marta"], "the rows of the query");
      assert(
        result.result.steps[0].label.includes("query “sales_department”"),
        "the plan announces the source: " + result.result.steps[0].label,
      );
    });

    SelfTests.add("When_ViewWithAliasAndJoin_Expect_WorksLikeTable", () => {
      const sql = "SELECT v.name AS employee, d.manager AS manager FROM sales_department AS v JOIN departments AS d ON d.manager = v.name";
      const result = SqlEngine.runSafe(sql, buildSqlViewProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["employee", "manager"], "alias of the columns");
      assertEqual(result.result.rows, [["Ana", "Ana"]], "join of a view with a table");
    });

    SelfTests.add("When_ViewWithAggregates_Expect_TypedColumns", () => {
      const project = buildSqlViewProject();
      const columns = SqlEngine.columnsSafe("SELECT * FROM summary_edades", project);
      assert(columns.ok, "columns of the view: " + (columns.error && columns.error.message));
      assertEqual(columns.columns, ["department", "n", "total"], "the output aliases are the columns");
      const result = SqlEngine.runSafe("SELECT n, total FROM summary_edades WHERE n > 1 ORDER BY total DESC", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[2, 59]], "the numbers are still numbers");
    });

    SelfTests.add("When_ViewReadsAnotherView_Expect_NestedRows", () => {
      const result = SqlEngine.runSafe("SELECT name FROM sales_young", buildSqlViewProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["Marta"], "query inside query");
    });

    SelfTests.add("When_SameViewUsedTwice_Expect_IndependentSources", () => {
      const sql = "SELECT uno.name, dos.age FROM sales_department AS uno, sales_department AS dos WHERE uno.name = dos.name";
      const result = SqlEngine.runSafe(sql, buildSqlViewProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [["Ana", 31], ["Marta", 28]], "the same query as two sources");
    });

    SelfTests.add("When_ViewNameWithSpaces_Expect_BracketsWork", () => {
      const project = buildSqlTestProject();
      project.queries.push({
        name: "sales de department",
        description: "",
        sql: "SELECT name FROM employees WHERE department = 'Sales'",
      });
      const result = SqlEngine.runSafe("SELECT name FROM [sales de department]", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows.map((row) => row[0]), ["Ana", "Marta"], "name with spaces");
    });

    SelfTests.add("When_TableAndQueryShareName_Expect_TableWins", () => {
      const project = buildSqlTestProject();
      project.queries.push({ name: "departments", description: "homónima", sql: "SELECT name FROM employees" });
      const result = SqlEngine.runSafe("SELECT * FROM departments", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["name", "manager"], "the columns of the table");
      assertEqual(result.result.rows.length, 2, "the rows of the table, not the ones of the query");
    });

    SelfTests.add("When_ViewsReferencedInCircle_Expect_ClearError", () => {
      const project = buildSqlTestProject();
      project.queries.push({ name: "a", description: "", sql: "SELECT name FROM b" });
      project.queries.push({ name: "b", description: "", sql: "SELECT name FROM a" });
      project.queries.push({ name: "si_misma", description: "", sql: "SELECT name FROM si_misma" });
      const circulo = SqlEngine.runSafe("SELECT * FROM a", project);
      assert(!circulo.ok, "the circle cannot be run");
      assert(circulo.error instanceof SqlValidationError, "it is a validation error: " + circulo.error);
      assert(circulo.error.message.includes("circle"), "it talks about the circle: " + circulo.error.message);
      assert(circulo.error.message.includes("a → b → a"), "it shows the chain: " + circulo.error.message);
      const sola = SqlEngine.runSafe("SELECT * FROM si_misma", project);
      assert(!sola.ok, "the self-reference neither");
      assert(sola.error.message.includes("circle"), "it also warns: " + sola.error.message);
      assert(sola.error.message.includes("si_misma → si_misma"), "with the chain: " + sola.error.message);
    });

    SelfTests.add("When_ViewWithBrokenSql_Expect_ErrorSaysWhichQuery", () => {
      const project = buildSqlTestProject();
      project.queries.push({ name: "rota", description: "", sql: "SELECT * FROM no_existe" });
      const result = SqlEngine.runSafe("SELECT * FROM rota", project);
      assert(!result.ok, "a broken view is not run");
      assert(result.error.message.includes("“rota”"), "it says which query: " + result.error.message);
      assert(result.error.message.includes("used as a table"), "it explains the context: " + result.error.message);
      assert(result.error.message.includes("no_existe"), "it keeps the reason: " + result.error.message);
    });

    SelfTests.add("When_QueriesReadEachOther_Expect_UsageBothWays", () => {
      const project = buildSqlViewProject();
      const usage = SqlViews.usage(project);
      assertEqual(usage.lee.get("sales_young"), ["sales_department"], "which query reads it as a table");
      assertEqual(usage.leen.get("sales_department"), ["sales_young"], "and who reads it");
      assertEqual(usage.lee.get("sales_department"), [], "the tables of the FROM do not count as views");
      assertEqual(usage.leen.get("summary_edades"), [], "a query nobody reads has no readers");
      assertEqual(Model.projectStats(project).views, 1, "the dashboard counts the queries used as tables");
      const withTable = buildSqlViewProject();
      withTable.tables.push({
        name: "sales_young",
        description: "",
        idField: null,
        nextId: 1,
        fields: [{ name: "name", description: null, type: "string" }],
        rows: [],
      });
      withTable.queries.push({ name: "q", description: "", sql: "SELECT name FROM sales_young", assert: null });
      assertEqual(SqlViews.usage(withTable).lee.get("q"), [], "if the name is also a table, it reads the table");
      assertEqual(Model.projectStats(withTable).views, 1, "and that query does not count as a view");
      const rota = buildSqlTestProject();
      rota.queries.push({ name: "rara", description: "", sql: "SELECT * FROM 'without close", assert: null });
      assertEqual(SqlViews.usage(rota).lee.get("rara"), [], "an SQL that cannot be parsed does not break the analysis");
    });

    SelfTests.add("When_UnknownSourceWithQueries_Expect_QueriesOffered", () => {
      let error = null;
      try {
        SqlValidator.validate(new SqlParser("SELECT * FROM sales_departments").parse(), buildSqlViewProject());
      } catch (err) {
        error = err;
      }
      assert(error instanceof SqlValidationError, "validation error: " + error);
      assert(error.message.includes("Any query or script in the project"), "it warns that queries and scripts work too: " + error.message);
      assert(!error.message.includes("sales_young"), "it does not list every query: " + error.message);
      assert(error.hint.includes("sales_department"), "it suggests the similar query: " + error.hint);
    });

    SelfTests.add("When_QueryUsedAsTableIsRenamed_Expect_DependentsUpdated", () => {
      const project = buildSqlViewProject();
      assertEqual(SqlRename.queriesUsingTable(project, "sales_department"), ["sales_young"], "who reads it as a table");
      const changed = SqlRename.renameTableInProject(project, "sales_department", "sales_2026");
      assertEqual(changed, 1, "one query rewritten");
      const dependiente = project.queries.find((query) => query.name === "sales_young");
      assertEqual(dependiente.sql, "SELECT name FROM sales_2026 WHERE age < 31", "the FROM follows the new name");
      assertEqual(SqlRename.queriesUsingTable(project, "sales_department").length, 0, "nobody cites it any more");
    });


    /* --- Cases T6e: dashboard with the project figures ------------------ */

    /** Minimal project with known figures: 3 tables, 4 fields and 4 rows,
     *  2 foreign keys (one of them a self-reference), 2 queries and only one
     *  with an asserted result. */
    function projectDeFigures() {
      return {
        name: "figures",
        tables: [
          {
            name: "campuses",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "id_campus", description: null, type: "number" }],
            rows: [{ id_campus: 1 }, { id_campus: 2 }],
          },
          {
            name: "classrooms",
            description: "",
            idField: null,
            nextId: 1,
            fields: [
              { name: "id_classroom", description: null, type: "number" },
              {
                name: "id_campus",
                description: null,
                type: "number",
                references: { table: "campuses", field: "id_campus" },
              },
            ],
            rows: [{ id_classroom: 1, id_campus: 1 }, { id_classroom: 2, id_campus: null }],
          },
          {
            name: "campus",
            description: "",
            idField: null,
            nextId: 1,
            fields: [
              {
                name: "id_campus",
                description: null,
                type: "number",
                references: { table: "campus", field: "id_campus" },
              },
            ],
            rows: [],
          },
        ],
        queries: [
          {
            name: "campuses",
            description: "",
            sql: "SELECT * FROM campuses",
            assert: { columns: ["id_campus"], rows: [[1]], rowCount: 2, ignoreOrder: false },
          },
          { name: "classrooms", description: "", sql: "SELECT * FROM classrooms", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    /** Project with parameterised queries and scripts and with PIVOT queries,
     *  for the dashboard cases. */
    function projectDeParametrosYPivot() {
      const project = projectDeFigures();
      project.queries = [
        { name: "plain", description: "", sql: "SELECT * FROM campuses", assert: null },
        { name: "params", description: "", sql: "SELECT * FROM campuses WHERE id_campus IN {{ 1..3 }}", assert: null },
        { name: "literal", description: "", sql: "SELECT '{{ not a parameter }}' FROM campuses", assert: null },
        {
          name: "pivot",
          description: "",
          sql: "PIVOT FROM classrooms ROWS id_campus COLUMNS id_classroom VALUES COUNT(*) AS total",
          assert: null,
        },
        {
          name: "pivot_params",
          description: "",
          sql: "PIVOT FROM classrooms WHERE id_campus IN {{ 1..3 }} ROWS id_campus COLUMNS id_classroom VALUES COUNT(*) AS total",
          assert: null,
        },
      ];
      project.scripts = [
        {
          name: "params",
          description: "",
          code: "return tables[\"campuses\"].filter((row) => row.id_campus === {{ 1..3 }});",
          assert: null,
        },
        {
          name: "literal",
          description: "",
          code: "const note = \"{{ not a parameter }}\";\nreturn tables[\"campuses\"];",
          assert: null,
        },
        { name: "plain", description: "", code: "return tables[\"campuses\"];", assert: null },
      ];
      return project;
    }

    SelfTests.add("When_ProjectStatsOfKnownProject_Expect_ExactTotals", () => {
      const figures = Model.projectStats(projectDeFigures());
      assertEqual(figures.tables, 3, "tables");
      assertEqual(figures.rows, 4, "rows in every table");
      assertEqual(figures.fields, 4, "fields in every table");
      assertEqual(figures.references, 2, "foreign keys");
      assertEqual(figures.queries, 2, "queries");
      assertEqual(figures.queriesWithTest, 1, "queries with an asserted result");
      assertEqual(figures.scripts, 0, "scripts");
      assertEqual(figures.scriptsWithTest, 0, "scripts with an asserted result");
      assertEqual(figures.parameterizedQueries, 0, "no query carries parameters");
      assertEqual(figures.parameterizedScripts, 0, "no script carries parameters");
      assertEqual(figures.parameterized, 0, "no parameterised statement");
      assertEqual(figures.pivotQueries, 0, "no PIVOT query");
      assertEqual(figures.relatedPairs, 2, "related pairs: campuses–classrooms and the self-reference campus–campus");
      assertEqual(figures.views, 0, "queries used as tables: here every FROM name is a table one");
      assertEqual(figures.dependencies, 2, "each query reads one table");
      assertEqual(figures.testCoverage, 50, "one of the two queries carries an assert");
      assertEqual(
        Model.projectStats({ tables: [], queries: [] }),
        {
          tables: 0,
          rows: 0,
          fields: 0,
          cells: 0,
          folders: 0,
          emptyFolders: 0,
          emptyTables: 0,
          isolatedTables: 0,
          references: 0,
          queries: 0,
          queriesWithTest: 0,
          scripts: 0,
          scriptsWithTest: 0,
          parameterized: 0,
          parameterizedQueries: 0,
          parameterizedScripts: 0,
          pivotQueries: 0,
          relatedPairs: 0,
          views: 0,
          dependencies: 0,
          objectsWithoutTest: 0,
          objectsWithoutUse: 0,
          maxDependencyDepth: 0,
          averageRows: 0,
          averageFields: 0,
          largestTable: null,
          widestTable: null,
          emptyFields: 0,
          emptyCells: 0,
          orphanReferences: 0,
          qualityLimited: false,
          testCoverage: 0,
        },
        "an empty project has no figure",
      );
    });

    SelfTests.add("When_ProjectStats_ExpectParameterizedAndPivotCounts", () => {
      const project = projectDeParametrosYPivot();
      const figures = Model.projectStats(project);
      assertEqual(figures.parameterizedQueries, 2, "the query with a parameter and the PIVOT with a parameter");
      assertEqual(figures.parameterizedScripts, 1, "only the script whose placeholder is outside a text");
      assertEqual(figures.parameterized, 3, "the card adds queries and scripts");
      assertEqual(figures.pivotQueries, 2, "the two PIVOT statements");
    });

    SelfTests.add("When_ProjectHasScripts_Expect_DashboardCountsThem", () => {
      const project = projectDeFigures();
      project.scripts = [{
        name: "resumen",
        description: "",
        folder: "",
        code: "return tables[\"campuses\"];",
        assert: { columns: ["id_campus"], rows: [[1], [2]] },
      }];
      const figures = Model.projectStats(project);
      assertEqual(figures.scripts, 1, "the dashboard counts the scripts");
      assertEqual(figures.scriptsWithTest, 1, "and the scripts with an asserted result");
      assertEqual(figures.dependencies, 3, "the two queries and the script add one source each");
      assertEqual(figures.testCoverage, 66.7, "two of the three testable objects carry an assert");
      assertEqual(figures.views, 0, "a script that reads a table is not a view");
    });

    SelfTests.add("When_ChangeProject_Expect_DashboardCardsUpdate", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        table: Ui.state.activeTable,
        view: Ui.state.view,
        dirty: Store.dirty,
      };
      const figure = (key) => document.querySelector(`#view-vacio .dashboard [data-data="${key}"]`).textContent;

      Store.replaceProject(projectDeFigures());
      Ui.renderAll();
      assertEqual(figure("tables"), "3", "the cards count the tables");
      assertEqual(figure("rows"), "4", "the rows of every table");
      assertEqual(figure("fields"), "4", "the fields of every table");
      assertEqual(figure("references"), "2", "the foreign keys");
      assertEqual(figure("queries"), "2", "the queries");
      assertEqual(figure("queriesWithTest"), "1", "the queries with an asserted result");
      assertEqual(figure("scripts"), "0", "the scripts");
      assertEqual(figure("scriptsWithTest"), "0", "the scripts with an asserted result");
      assertEqual(figure("parameterized"), "0", "the parameterised statements");
      assertEqual(figure("pivotQueries"), "0", "the PIVOT queries");
      assertEqual(figure("relatedPairs"), "2", "the related pairs of tables");
      assertEqual(figure("views"), "0", "the queries used as tables");
      assertEqual(figure("dependencies"), "2", "the links between queries and their sources");
      assertEqual(figure("testCoverage"), "50%", "one of the two testable objects carries an assert");
      assertEqual(
        document.querySelectorAll("#dashboard-top-tables li").length,
        3,
        "the panel lists one row per table",
      );
      assertEqual(
        document.querySelectorAll("#dashboard-field-types li").length,
        3,
        "the panel lists the three field types",
      );
      assertEqual(
        document.getElementById("dashboard-test-note").textContent.includes("1"),
        true,
        "the coverage note counts the tested object",
      );
      assertEqual(
        document.querySelectorAll("#dashboard-params li").length,
        3,
        "the parameters and PIVOT panel lists its three figures",
      );

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
      const reales = Model.projectStats(Store.project);
      assertEqual(figure("tables"), String(reales.tables), "going back, the dashboard shows the figures of the open project again");
      assertEqual(figure("rows"), String(reales.rows), "and the rows too");
      const bienvenida = () => document.getElementById("view-vacio").textContent;
      SelfTests.inLanguage("es", () => assert(bienvenida().includes("visor"), "the welcome page explains the viewer"));
      SelfTests.inLanguage("en", () => assert(bienvenida().includes("viewer"), "and in English it says viewer"));
    });

    SelfTests.add("When_DashboardWithParamsAndPivot_ExpectCardsAndPanel", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        table: Ui.state.activeTable,
        view: Ui.state.view,
        dirty: Store.dirty,
      };
      try {
        Store.replaceProject(projectDeParametrosYPivot());
        Ui.renderAll();
        const figure = (key) => document.querySelector(`#view-vacio .dashboard [data-data="${key}"]`).textContent;
        assertEqual(figure("parameterized"), "3", "the card adds the two queries and the script with parameters");
        assertEqual(figure("pivotQueries"), "2", "the card counts the two PIVOT queries");
        const metrics = [...document.querySelectorAll("#dashboard-params li")].map((item) => [
          item.querySelector(".metric-name").textContent,
          item.querySelector(".metric-value").textContent,
        ]);
        assertEqual(metrics, [
          [I18n.t("dashboard.parameterizedQueries"), "2"],
          [I18n.t("dashboard.parameterizedScripts"), "1"],
          [I18n.t("dashboard.pivotQueries"), "2"],
        ], "the panel breaks the figures down by kind");
      } finally {
        Store.replaceProject(antes.project);
        Ui.state.activeTable = antes.table;
        Ui.showView(antes.view);
        UiProject.showName();
        Ui.renderAll();
        Store.dirty = antes.dirty;
        UiProject.updateDirtyIndicator();
      }
    });

    SelfTests.add("When_WideWindow_Expect_DashboardTakesTheWholeWidth", () => {
      const antes = { view: Ui.state.view, minWidth: document.body.style.minWidth };
      try {
        // The battery measures over a 1680 px page; a much wider one tells
        // whether the dashboard is capped or fills the view.
        document.body.style.minWidth = "3000px";
        Ui.showView("vacio");
        const view = document.getElementById("view-vacio");
        const dashboard = view.querySelector(".dashboard");
        const detail = view.querySelector(".dashboard-detail");
        const style = getComputedStyle(view);
        const available = view.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        assert(available > 1400, "the page is wide enough to tell a capped dashboard: " + available);
        assert(
          Math.abs(dashboard.getBoundingClientRect().width - available) <= 1,
          "the dashboard takes the whole width of the view: " + dashboard.getBoundingClientRect().width + " of " + available,
        );
        assert(
          Math.abs(detail.getBoundingClientRect().width - available) <= 1,
          "and so do the detail panels: " + detail.getBoundingClientRect().width + " of " + available,
        );
      } finally {
        document.body.style.minWidth = antes.minWidth;
        Ui.showView(antes.view);
      }
    });

    /* --- Cases T7b: test mode (assert and report) ----------------------- */

    SelfTests.add("When_ParseProjectWithAssert_Expect_Loaded", () => {
      const text = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "tests",
        testing: true,
        tables: [{ name: "t", fields: [{ name: "a", type: "number" }], rows: [{ a: 1 }, { a: 2 }] }],
        queries: [{
          name: "q",
          description: "",
          sql: "SELECT a FROM t ORDER BY a",
          assert: { columns: ["a"], rows: [[1], [2]], rowCount: 2 },
        }],
      });
      const result = Persistence.parseProject(text);
      assert(result.ok, "the file must be valid: " + JSON.stringify(result.errors));
      assert(!("testing" in result.project), "the old testing property does not reach the project");
      assertEqual(Model.isTestProject(result.project), true, "the project is a test one because of its asserted query");
      assertEqual(result.project.queries[0].assert.columns, ["a"], "asserted columns");
      assertEqual(result.project.queries[0].assert.rows, [[1], [2]], "asserted rows");
      assertEqual(result.project.queries[0].assert.rowCount, 2, "asserted rowCount");
      assertEqual(result.project.queries[0].assert.ignoreOrder, false, "ignoreOrder by default");
      assert(!Persistence.serializeProject(result.project).includes('"testing"'), "and it is not written when saving either");
    });

    SelfTests.add("When_ParseProjectWithoutAsserts_Expect_NotTestProject", () => {
      const text = '{"format":"sibyljson","version":1,"name":"p","tables":[],"queries":[{"name":"q","sql":"SELECT a FROM t"}]}';
      const result = Persistence.parseProject(text);
      assert(result.ok, "valid project: " + JSON.stringify(result.errors));
      assertEqual(result.project.queries[0].assert, null, "without assert → null");
      assertEqual(Model.isTestProject(result.project), false, "without asserted queries the project is not a test one");
    });

    SelfTests.add("When_ParseProjectWithOldTestingFlag_Expect_Ignored", () => {
      const withFlag = '{"format":"sibyljson","version":1,"name":"p","testing":true,"tables":[],"queries":[]}';
      const result = Persistence.parseProject(withFlag);
      assert(result.ok, "the old property does not make the file invalid: " + JSON.stringify(result.errors));
      assertEqual(Model.isTestProject(result.project), false, "and it is not enough to put the project in test mode");
      const malTipada = '{"format":"sibyljson","version":1,"name":"p","testing":"sí","tables":[],"queries":[]}';
      assert(Persistence.parseProject(malTipada).ok, "even badly typed, it is ignored without making the project invalid");
    });

    SelfTests.add("When_ParseAssertWithoutExpectedResult_Expect_Error", () => {
      const text = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "p",
        tables: [],
        testing: true,
        queries: [{ name: "q", sql: "SELECT a FROM t", assert: { ignoreOrder: true } }],
      });
      const result = Persistence.parseProject(text);
      assert(!result.ok, "an assert without an expected result must be rejected");
      assert(
        result.errors.some((e) => e.includes("assert") && e.includes("rows")),
        "the error explains what is missing: " + JSON.stringify(result.errors),
      );
    });

    SelfTests.add("When_CompareResultWithAssert_Expect_VerdictPerCase", () => {
      const cuadra = ProjectTests.compare(
        { columns: ["a"], rows: [[1], [2]], rowCount: 2, ignoreOrder: false },
        { columns: ["a"], rows: [[1], [2]] },
      );
      assertEqual(cuadra.ok, true, "it matches: " + JSON.stringify(cuadra.differences));
      const otroOrden = ProjectTests.compare(
        { columns: null, rows: [[2], [1]], rowCount: null, ignoreOrder: false },
        { columns: ["a"], rows: [[1], [2]] },
      );
      assertEqual(otroOrden.ok, false, "without ignoreOrder, another order fails");
      const withoutOrden = ProjectTests.compare(
        { columns: null, rows: [[2], [1]], rowCount: null, ignoreOrder: true },
        { columns: ["a"], rows: [[1], [2]] },
      );
      assertEqual(withoutOrden.ok, true, "with ignoreOrder the order does not matter: " + JSON.stringify(withoutOrden.differences));
      const columns = ProjectTests.compare(
        { columns: ["b"], rows: null, rowCount: null, ignoreOrder: false },
        { columns: ["a"], rows: [] },
      );
      assertEqual(columns.ok, false, "different columns fail");
      assert(columns.differences[0].includes("Columns"), "the detail talks about columns: " + columns.differences[0]);
      const cuenta = ProjectTests.compare(
        { columns: null, rows: null, rowCount: 3, ignoreOrder: false },
        { columns: ["a"], rows: [[1]] },
      );
      assertEqual(cuenta.ok, false, "a different rowCount fails");
      assert(cuenta.differences[0].includes("3"), "the detail says how many were expected: " + cuenta.differences[0]);
      const repetidas = ProjectTests.compare(
        { columns: null, rows: [[1], [1], [2]], rowCount: null, ignoreOrder: true },
        { columns: ["a"], rows: [[1], [2], [2]] },
      );
      assertEqual(repetidas.ok, false, "repeated rows count in the unordered comparison");
    });

    SelfTests.add("When_CompareWithNullsAndTypes_Expect_StrictEquality", () => {
      assertEqual(ProjectTests.sameValue(null, null), true, "null with null");
      assertEqual(ProjectTests.sameValue(null, "x"), false, "null with text");
      assertEqual(ProjectTests.sameValue(1, true), false, "a number and a boolean are not the same");
      assertEqual(ProjectTests.sameValue("1", 1), false, "text and number are not the same");
      const cuadra = ProjectTests.compare(
        { columns: null, rows: [[null, true, 2.5]], rowCount: null, ignoreOrder: false },
        { columns: ["a", "b", "c"], rows: [[null, true, 2.5]] },
      );
      assertEqual(cuadra.ok, true, "null, boolean and decimal match: " + JSON.stringify(cuadra.differences));
    });

    SelfTests.add("When_RunProjectTests_Expect_ReportPerQuery", () => {
      const project = {
        name: "report",
        testing: true,
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null, type: "number" }],
          rows: [{ a: 1 }, { a: 2 }],
        }],
        queries: [
          { name: "bien", description: "", sql: "SELECT a FROM t ORDER BY a", assert: { columns: ["a"], rows: [[1], [2]], rowCount: 2, ignoreOrder: false } },
          { name: "mal", description: "", sql: "SELECT a FROM t ORDER BY a", assert: { columns: ["a"], rows: [[1], [3]], rowCount: null, ignoreOrder: false } },
          { name: "without-assert", description: "", sql: "SELECT a FROM t", assert: null },
          { name: "rota", description: "", sql: "SELECT * FROM no_existe", assert: { columns: null, rows: [], rowCount: 0, ignoreOrder: false } },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      const report = ProjectTests.run(project);
      assertEqual(
        { total: report.total, passed: report.passed, failed: report.failed, skipped: report.skipped },
        { total: 4, passed: 1, failed: 2, skipped: 1 },
        "count of the report",
      );
      assertEqual(report.results.map((item) => item.status), ["ok", "fail", "skip", "fail"], "status of each query");
      assert(report.results[1].differences[0].includes("Row 2"), "the detail points at the row: " + report.results[1].differences[0]);
      assert(report.results[3].differences[0].includes("SQL error"), "an invalid SQL is reported as an error: " + report.results[3].differences[0]);
      assert(ProjectTests.summaryLine(report).includes(I18n.t("projectTests.casesCount", { count: 4 })), "the summary counts the cases: " + ProjectTests.summaryLine(report));
      assert(ProjectTests.detailText(report).includes("without-assert"), "the full report lists every query");
      assert(ProjectTests.failureText(report).includes("mal"), "the failure detail lists the failing ones");
      assert(!ProjectTests.failureText(report).includes("bien"), "and not the passing ones");
    });

    SelfTests.add("When_UiTestsRun_Expect_ReportDialog", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject({
        name: "tests-ui",
        testing: true,
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null, type: "number" }],
          rows: [{ a: 1 }],
        }],
        queries: [{ name: "q", description: "", sql: "SELECT a FROM t", assert: { columns: ["a"], rows: [[1]], rowCount: 1, ignoreOrder: false } }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      const dialogo = document.getElementById("dlg-tests");
      assertEqual(dialogo.open, false, "the report is closed at start");
      const report = UiTests.run();
      assertEqual(report.failed, 0, "no failures: " + JSON.stringify(report.results[0].differences));
      assertEqual(dialogo.open, true, "the report opens when run");
      assert(document.getElementById("tests-summary").textContent.includes("1 passed"), "the summary shows the counts");
      assert(document.getElementById("tests-mode").textContent.includes("test mode"), "it announces test mode");
      assertEqual(document.querySelectorAll("#tests-table tbody tr").length, 1, "one row per query");
      assert(document.getElementById("tests-detail").textContent.includes("No differences"), "with no failures, the detail says so");
      document.getElementById("btn-close-tests").click();
      assertEqual(dialogo.open, false, "it closes with “Close”");
      Store.replaceProject(antes.project);
      UiTests.lastReport = null;
      document.getElementById("tests-table").textContent = "";
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T6c: internal self-tests («Self-tests» button) ----------- */

    /** Synthetic report with one failure, to test the formatting and the
     *  painting. Careful: a case must NOT call SelfTests.run() nor press
     *  #btn-auto-test, because it would run the battery again in a loop. */
    function buildAutoTestReport() {
      return {
        total: 3,
        passed: 2,
        failed: 1,
        results: [
          { name: "When_AlgoPasa_Expect_Passed", ok: true, detail: "" },
          { name: "When_OtroPasa_Expect_Passed", ok: true, detail: "" },
          { name: "When_AlgoFalla_Expect_Passed", ok: false, detail: "se esperaba 1, se recibió 2" },
        ],
      };
    }

    SelfTests.add("When_AutoTestReport_Expect_SummaryCountsAndFailures", () => {
      const report = buildAutoTestReport();
      assert(SelfTests.summaryLine(report).includes("3 self-tests"), "the summary counts the cases: " + SelfTests.summaryLine(report));
      assert(SelfTests.summaryLine(report).includes("2 passed"), "the summary counts the passes");
      assert(SelfTests.summaryLine(report).includes("1 failed"), "the summary counts the failures");
      assert(SelfTests.statusLabel(true).includes("passed"), "label of a passing case");
      assert(SelfTests.statusLabel(false).includes("failed"), "label of a failing case");
      const fallos = SelfTests.failureText(report);
      assert(fallos.includes("When_AlgoFalla_Expect_Passed"), "the detail lists the failing case: " + fallos);
      assert(fallos.includes("se esperaba 1, se recibió 2"), "the detail carries the reason of the failure");
      assert(!fallos.includes("When_AlgoPasa_Expect_Passed"), "and it does not list the passing ones");
      const completo = SelfTests.detailText(report);
      assert(completo.includes("When_AlgoPasa_Expect_Passed"), "the full report lists every case");
      assert(completo.includes("[FAIL]"), "the full report marks the failure: " + completo);
      const limpio = {
        total: 2,
        passed: 2,
        failed: 0,
        results: [
          { name: "When_A_Expect_B", ok: true, detail: "" },
          { name: "When_C_Expect_D", ok: true, detail: "" },
        ],
      };
      assert(SelfTests.failureText(limpio).includes("No failures"), "with no failures, the detail says so: " + SelfTests.failureText(limpio));
    });

    SelfTests.add("When_AutoTestDialog_Expect_RenderAndClose", () => {
      // Re-running the battery may find the window open with an earlier
      // report: the case must not take that for granted.
      const antes = UiAutoTests.lastReport;
      const boton = document.getElementById("btn-auto-test");
      assert(boton !== null, "the header has the “Self-tests” button");
      assertEqual(boton.previousElementSibling.id, "btn-tests", "it sits next to the “Tests” button");
      const dialogo = document.getElementById("dlg-auto-test");
      const report = buildAutoTestReport();
      UiAutoTests.show(report);
      assertEqual(dialogo.open, true, "the report opens");
      assert(document.getElementById("auto-test-summary").textContent.includes("1 failed"), "the header summarises the report");
      const rows = document.querySelectorAll("#auto-test-table tbody tr");
      assertEqual(rows.length, 3, "one row per case");
      assertEqual(rows[0].querySelectorAll("td")[2].className, "test-ok", "passing cases are marked in green");
      assertEqual(rows[2].querySelectorAll("td")[2].className, "test-fail", "the failure is marked in red");
      assertEqual(rows[2].querySelectorAll("td")[2].textContent, SelfTests.statusLabel(false), "the row carries the status label");
      assert(document.getElementById("auto-test-detail").textContent.includes("When_AlgoFalla_Expect_Passed"), "the detail lists the failure");
      assertEqual(UiAutoTests.lastReport, report, "the report is kept for copying");
      document.getElementById("btn-close-auto-test").click();
      assertEqual(dialogo.open, false, "it closes with “Close”");
      UiAutoTests.lastReport = antes;
      UiAutoTests.clear();
    });

    /* --- Cases T6d: Sibyl test suite («Sibyl tests» button) ------------ */

    SelfTests.add("When_SibylTestReport_Expect_SummaryAndFailures", () => {
      const report = UiSibylTests.reportFrom([
        { name: "When_A_Expect_B", category: "Core", ok: true },
        { name: "When_C_Expect_D", category: "Core", ok: false, error: new Error("boom") },
      ]);
      assertEqual(report.total, 2, "the total counts both cases");
      assertEqual(report.passed, 1, "one passes");
      assertEqual(report.failed, 1, "one fails");
      assert(UiSibylTests.summaryText(report).includes("1 failed"), "the summary counts the failure: " + UiSibylTests.summaryText(report));
      assert(UiSibylTests.failureText(report).includes("When_C_Expect_D"), "the detail lists the failing case");
      assert(UiSibylTests.failureText(report).includes("boom"), "the detail carries the error");
      assert(!UiSibylTests.failureText(report).includes("When_A_Expect_B"), "and it does not list the passing one");
      const clean = UiSibylTests.reportFrom([{ name: "When_A_Expect_B", category: "Core", ok: true }]);
      assert(UiSibylTests.failureText(clean).includes("No failures"), "with no failures it says so: " + UiSibylTests.failureText(clean));
      const full = UiSibylTests.detailText(report);
      assert(full.includes("When_A_Expect_B") && full.includes("[failed]"), "the full report lists every case: " + full);
    });

    SelfTests.add("When_SibylTestDialog_Expect_RenderAndClose", () => {
      const before = UiSibylTests.lastReport;
      const button = document.getElementById("btn-sibyl-test");
      assert(button !== null, "the header has the “Sibyl tests” button");
      assertEqual(button.previousElementSibling.id, "btn-auto-test", "it sits next to the “Self-tests” button");
      const dialog = document.getElementById("dlg-sibyl-test");
      const report = UiSibylTests.reportFrom([
        { name: "When_A_Expect_B", category: "Core", ok: true },
        { name: "When_C_Expect_D", category: "Pipeline", ok: false, error: new Error("boom") },
      ]);
      UiSibylTests.show(report);
      assertEqual(dialog.open, true, "the report opens");
      assert(document.getElementById("sibyl-test-summary").textContent.includes("1 failed"), "the header summarises the report");
      const rows = document.querySelectorAll("#sibyl-test-table tbody tr");
      assertEqual(rows.length, 2, "one row per case");
      assertEqual(rows[0].querySelectorAll("td")[3].className, "test-ok", "passing cases are marked in green");
      assertEqual(rows[1].querySelectorAll("td")[3].className, "test-fail", "the failure is marked in red");
      assertEqual(rows[1].querySelectorAll("td")[2].textContent, "Pipeline", "the row carries the category");
      assert(document.getElementById("sibyl-test-detail").textContent.includes("When_C_Expect_D"), "the detail lists the failure");
      assert(document.getElementById("sibyl-test-detail").textContent.includes("boom"), "the detail carries the error");
      assertEqual(UiSibylTests.lastReport, report, "the report is kept for copying");
      document.getElementById("btn-close-sibyl-test").click();
      assertEqual(dialog.open, false, "it closes with “Close”");
      UiSibylTests.lastReport = before;
    });

    SelfTests.add("When_SibylTestSuiteRuns_Expect_AllPass", async () => {
      assert(UiSibylTests.available(), "sibyl.test.js is embedded in sibyljson");
      const results = await globalThis.SibylTests.run();
      const failed = results.filter((item) => !item.ok);
      assertEqual(failed.length, 0, "every Sibyl test passes: " + failed.map((item) => item.name).join(", "));
      assert(results.length > 0, "the suite has cases");
    });

    SelfTests.add("When_AutoTestsWithProject_Expect_WarnAndDiscard", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
      };
      const proyecto = {
        name: "con-proyecto",
        testing: false,
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "a", description: null, type: "number" }],
          rows: [{ a: 1 }],
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };

      // An empty project runs the battery with no question.
      Store.replaceProject({ name: "vacio", testing: false, tables: [], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) });
      Store.dirty = false;
      assertEqual(await UiAutoTests.prepareForRun(), true, "with no project it goes straight to the battery");

      // A project with unsaved changes: it warns that they will be lost and,
      // when cancelled, keeps the project.
      Dialogs.log = [];
      Dialogs.answer = false;
      Store.replaceProject(proyecto);
      Store.dirty = true;
      assertEqual(await UiAutoTests.prepareForRun(), false, "cancelling does not prepare the run");
      assertEqual(Dialogs.log[0], I18n.t("selfTests.projectLoadedUnsaved"), "and it warns that the unsaved changes will be lost");
      assertEqual(Store.project.tables.length, 1, "the project is kept when cancelling");
      assertEqual(document.getElementById("status").textContent, I18n.t("selfTests.runCancelled"), "the status says it was cancelled");

      // Accepted: the project is closed (empty) and marked clean.
      Dialogs.answer = true;
      assertEqual(await UiAutoTests.prepareForRun(), true, "accepting prepares the run");
      assertEqual(Store.project.tables.length, 0, "the project is closed");
      assertEqual(Store.project.queries.length, 0, "without queries");
      assertEqual(Store.dirty, false, "and with no unsaved changes");

      // A clean project (no unsaved changes): the warning does not talk about losing changes.
      Store.replaceProject(proyecto);
      Store.dirty = false;
      Dialogs.log = [];
      Dialogs.answer = false;
      assertEqual(await UiAutoTests.prepareForRun(), false, "a clean project also asks before closing");
      assertEqual(Dialogs.log[0], I18n.t("selfTests.projectLoaded"), "without mentioning unsaved changes");

      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OpenTestingProject_Expect_AutoReport", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const text = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "auto",
        testing: true,
        tables: [{ name: "t", fields: [{ name: "a", type: "number" }], rows: [{ a: 7 }] }],
        queries: [{ name: "q", sql: "SELECT a FROM t", assert: { rows: [[7]] } }],
      });
      Store.dirty = false;
      const cargado = UiProject.openText(text, "auto.json");
      assertEqual(cargado, true, "the test project loads");
      assertEqual(Model.isTestProject(Store.project), true, "the project is a test one because of its asserted query");
      assertEqual(document.getElementById("dlg-tests").open, true, "the report opens on its own when loading");
      assert(document.getElementById("status").textContent.includes("1 passed"), "the status summarises the report: " + document.getElementById("status").textContent);
      document.getElementById("btn-close-tests").click();
      Store.replaceProject(antes.project);
      UiTests.lastReport = null;
      document.getElementById("tests-table").textContent = "";
      Store.dirty = antes.dirty;
      // The project is the previous one again: its name and the lists must be
      // repainted, or the top bar keeps the test name.
      UiProject.showName();
      Ui.renderAll();
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T7d: the «Tests» button follows test mode ---------------- */

    /** Loads a minimal project with an asserted query (test) or without it.
     *  Test mode of the project is deduced from its queries. */
    function openMiniProject(withAssert) {
      const cuerpo = {
        format: "sibyljson",
        version: 1,
        name: "mini",
        tables: [{ name: "t", fields: [{ name: "a", type: "number" }], rows: [{ a: 1 }] }],
        queries: [withAssert
          ? { name: "q", sql: "SELECT a FROM t", assert: { columns: ["a"], rows: [[1]], rowCount: 1, ignoreOrder: false } }
          : { name: "q", sql: "SELECT a FROM t" }],
      };
      UiProject.openText(JSON.stringify(cuerpo), "mini.json");
      return document.getElementById("btn-tests");
    }

    /** Puts the project and the view back as they were before the case. */
    function restoreMiniProject(antes) {
      UiTests.close();
      UiTests.lastReport = null;
      document.getElementById("tests-table").textContent = "";
      Store.replaceProject(antes.project);
      Store.dirty = antes.dirty;
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query || null;
      UiProject.showName();
      Ui.showView(antes.view);
      Ui.renderAll();
      UiProject.updateDirtyIndicator();
    }

    /* --- Cases T7e: turning a query into a test ------------------------- */

    /** Project with `grandes` (filters classrooms), `resumen` (reads it as a
     *  table) and `ajena` (does not use it). Rename and delete cases share it. */
    function queryViewProject() {
      return buildConvertProject([
        { name: "big", description: "", sql: "SELECT code, capacity FROM classrooms WHERE capacity > 50" },
        { name: "summary", description: "", sql: "SELECT code FROM big" },
        { name: "foreign", description: "", sql: "SELECT code FROM classrooms" },
      ]);
    }

    /** Minimal project with a table of classrooms and the given queries. */
    function buildConvertProject(queries) {
      return {
        name: "convertir",
        testing: false,
        tables: [{
          name: "classrooms",
          description: "",
          idField: null,
          nextId: 1,
          fields: [
            { name: "code", description: null, type: "string" },
            { name: "capacity", description: null, type: "number" },
          ],
          rows: [{ code: "K-101", capacity: 60 }, { code: "K-102", capacity: 45 }],
        }],
        queries,
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_ConvertQueryToTest_Expect_AssertSavedAndProjectInTestMode", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "big", description: "", sql: "SELECT code, capacity FROM classrooms WHERE capacity >= 50" },
      ]));
      UiQueries.select("big");
      UiQueries.saveAsTest();

      const query = Store.project.queries[0];
      assert(query.assert, "the query keeps its asserted result");
      assertEqual(query.assert.columns, ["code", "capacity"], "the assert saves the columns of the result");
      assertEqual(query.assert.rows, [["K-101", 60]], "and the rows, value by value");
      assertEqual(query.assert.rowCount, null, "without rowCount when the result brings rows");
      assertEqual(query.assert.ignoreOrder, false, "and without ignoring the order");
      assertEqual(Model.isTestProject(Store.project), true, "the project goes into test mode because of that query");
      assertEqual(document.getElementById("btn-tests").hidden, false, "the «Tests» button shows up");
      assertEqual(document.getElementById("project-test").textContent, "test mode", "the indicator of the project bar says so");
      const mark = document.querySelector("#list-queries li .mark-test");
      assert(mark !== null, "the query carries its mark in the sidebar");
      assertEqual(mark.textContent, "test", "and the mark says “test”");
      assertEqual(ProjectTests.runQuery(query, Store.project).status, "ok", "the query is checked on its own against its new assert");

      // The file stores the assert in the same shape as the education project.
      const text = Persistence.serializeProject(Store.project);
      const saved = JSON.parse(text).queries[0].assert;
      assertEqual(Object.keys(saved), ["columns", "rows"], "the assert is written without the default values");
      assertEqual(saved.rows, [["K-101", 60]], "with the rows of the result");

      restoreMiniProject(antes);
    });

    SelfTests.add("When_ConvertQueryWithAssert_Expect_ConfirmBeforeReplacing", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
      };
      Store.replaceProject(buildConvertProject([
        {
          name: "all",
          description: "",
          sql: "SELECT code FROM classrooms",
          assert: { columns: ["code"], rows: [["OTRA"]], rowCount: null, ignoreOrder: false },
        },
      ]));
      UiQueries.select("all");
      const query = Store.project.queries[0];
      Dialogs.answer = false;
      await UiQueries.saveAsTest();
      assertEqual(query.assert.rows, [["OTRA"]], "if it is cancelled, the previous assert stays as it was");
      assertEqual(Model.isTestProject(Store.project), true, "and the project stays in test mode");

      Dialogs.answer = true;
      await UiQueries.saveAsTest();
      Dialogs.answer = antes.answer;
      assertEqual(query.assert.rows, [["K-101"], ["K-102"]], "if it is confirmed, the current result is saved");
      assertEqual(Model.isTestProject(Store.project), true, "and the project is left as a test one");

      restoreMiniProject(antes);
    });

    SelfTests.add("When_ProjectWithoutTestMode_Expect_WithoutTestMarks", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "without", description: "", sql: "SELECT code FROM classrooms" },
        { name: "otra", description: "", sql: "SELECT code FROM classrooms" },
      ]));
      Ui.renderAll();
      assertEqual(document.getElementById("project-test").textContent, "no tests", "without any asserted query, the project bar says so");
      assertEqual(document.getElementById("btn-tests").hidden, true, "and the “Tests” button stays hidden");
      assertEqual(
        [...document.querySelectorAll("#list-queries li .mark-test")].map((item) => item.textContent),
        ["no test", "no test"],
        "every query carries its mark depending on whether it has an assert",
      );
      Store.project.queries[0].assert = { columns: ["code"], rows: [["K-101"], ["K-102"]], rowCount: null, ignoreOrder: false };
      Ui.renderAll();
      assertEqual(document.getElementById("project-test").textContent, "test mode", "one query checking something is enough");
      assertEqual(document.getElementById("btn-tests").hidden, false, "and the “Tests” button shows up");
      assertEqual(
        [...document.querySelectorAll("#list-queries li .mark-test")].map((item) => item.textContent),
        ["test", "no test"],
        "the marks tell the test queries from the others",
      );

      restoreMiniProject(antes);
    });

    SelfTests.add("When_SerializeAssert_Expect_CompactForm", () => {
      const project = buildConvertProject([
        {
          name: "q",
          description: "",
          sql: "SELECT code FROM classrooms",
          assert: { columns: ["code"], rows: [], rowCount: 0, ignoreOrder: true },
        },
      ]);
      const text = Persistence.serializeProject(project);
      const saved = JSON.parse(text).queries[0].assert;
      assertEqual(
        Object.keys(saved),
        ["columns", "rows", "rowCount", "ignoreOrder"],
        "the key order of the file: rowCount and ignoreOrder only when they are used",
      );
      assertEqual(saved.rowCount, 0, "an explicit rowCount is written with its value");
      assertEqual(saved.ignoreOrder, true, "and an ignoreOrder true too");
      const vuelta = Persistence.parseProject(text);
      assert(vuelta.ok, "the project loads again: " + JSON.stringify(vuelta.errors));
      assertEqual(
        vuelta.project.queries[0].assert,
        { columns: ["code"], rows: [], rowCount: 0, ignoreOrder: true },
        "the assert is kept whole, with its default values when read back",
      );
    });

    SelfTests.add("When_RemoveLastQueryTest_Expect_ProjectWithoutTests", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
      };
      Store.replaceProject(buildConvertProject([
        {
          name: "with",
          description: "",
          sql: "SELECT code FROM classrooms",
          assert: { columns: ["code"], rows: [["K-101"], ["K-102"]], rowCount: null, ignoreOrder: false },
        },
      ]));
      UiQueries.select("with");
      Ui.renderAll();
      assertEqual(document.getElementById("project-test").textContent, "test mode", "the project starts in test mode");
      const boton = document.getElementById("btn-quitar-test");
      assertEqual(boton.disabled, false, "with an assert, “Remove test” is available");

      Dialogs.answer = false;
      await UiQueries.removeTest();
      assert(Store.project.queries[0].assert, "if cancelled, the asserted result stays");
      assertEqual(Model.isTestProject(Store.project), true, "and the project is still a test project");

      Dialogs.answer = true;
      await UiQueries.removeTest();
      Dialogs.answer = antes.answer;
      const query = Store.project.queries[0];
      assertEqual(query.assert, undefined, "on confirm, the query is left without an assert");
      assertEqual(boton.disabled, true, "and “Remove test” is disabled again");
      assertEqual(Model.isTestProject(Store.project), false, "with no tests left, the project is no longer a test project");
      assertEqual(document.getElementById("project-test").textContent, "no tests", "and the project bar says so");
      assertEqual(document.getElementById("btn-tests").hidden, true, "the «Tests» button disappears");
      assertEqual(ProjectTests.runQuery(query, Store.project).status, "skip", "the query goes to «unchecked»");
      assertEqual(document.querySelector("#list-queries li .mark-test").textContent, "no test", "and its sidebar mark says so");
      const text = Persistence.serializeProject(Store.project);
      assertEqual(JSON.parse(text).queries[0].assert, undefined, "the file writes no assert: " + text);

      restoreMiniProject(antes);
    });

    SelfTests.add("When_RemoveOneOfTwoQueryTests_Expect_ProjectStillInTestMode", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
      };
      const assertClassrooms = { columns: ["code"], rows: [["K-101"], ["K-102"]], rowCount: null, ignoreOrder: false };
      Store.replaceProject(buildConvertProject([
        { name: "uno", description: "", sql: "SELECT code FROM classrooms", assert: Utils.cloneJson(assertClassrooms) },
        { name: "dos", description: "", sql: "SELECT code FROM classrooms", assert: Utils.cloneJson(assertClassrooms) },
      ]));
      UiQueries.select("uno");
      Dialogs.answer = true;
      await UiQueries.removeTest();
      Dialogs.answer = antes.answer;
      assertEqual(Store.project.queries[0].assert, undefined, "the chosen query is left without an assert");
      assertEqual(Model.isTestProject(Store.project), true, "but the project stays in test mode because of the other one");
      assertEqual(document.getElementById("project-test").textContent, "test mode", "and the project bar keeps it");
      assertEqual(document.getElementById("btn-tests").hidden, false, "the «Tests» button is still in the bar");

      restoreMiniProject(antes);
    });

    SelfTests.add("When_QueryWithoutAssert_Expect_QuitarTestDisabled", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "without", description: "", sql: "SELECT code FROM classrooms" },
      ]));
      UiQueries.select("without");
      const boton = document.getElementById("btn-quitar-test");
      assertEqual(boton.disabled, true, "without an asserted result, «Remove test» is disabled");
      UiQueries.saveAsTest();
      assertEqual(boton.disabled, false, "after turning it into a test, it is enabled");
      UiQueries.select("without");
      assertEqual(boton.disabled, false, "and it is still enabled when the query is opened again");

      restoreMiniProject(antes);
    });

    /* --- Cases T14: parameters of queries and scripts ------------------- */

    /** Project of whole numbers used by the cases of the parameters: a table,
     *  a query and a script that offer values to the parameterised ones. */
    function buildParamProject() {
      const numbers = Model.createTable("numeros", [{ name: "n" }, { name: "label" }]);
      numbers.rows = [
        { n: 1, label: "uno" },
        { n: 2, label: "dos" },
        { n: 3, label: "tres" },
      ];
      return {
        name: "parametros",
        tables: [numbers],
        queries: [
          { name: "mayores", description: "", sql: "SELECT n FROM numeros WHERE n >= 2 ORDER BY n" },
          { name: "con_parametro", description: "", sql: "SELECT n FROM numeros WHERE n IN {{ 1..3 }} ORDER BY n" },
          { name: "con_etiqueta", description: "", sql: "SELECT n FROM numeros WHERE n = {{ 1..3 | Número }} ORDER BY n" },
          { name: "dos_parametros", description: "", sql: "SELECT n FROM numeros WHERE n BETWEEN {{ 1..2 | Mínimo }} AND {{ 2..3 | Máximo }} ORDER BY n" },
          { name: "lee_parametro", description: "", sql: "SELECT n FROM [con_parametro] ORDER BY n" },
          { name: "filtrada", description: "Lee el parámetro de otra consulta", sql: "SELECT n FROM numeros WHERE n IN {{ mayores }} ORDER BY n" },
        ],
        scripts: [
          { name: "pares", description: "", code: "return tables[\"numeros\"].filter((fila) => fila.n >= 2).map((fila) => ({ n: fila.n }));" },
          { name: "script_parametro", description: "", code: "const limite = {{ 1..3 }};\nreturn tables[\"numeros\"].filter((fila) => fila.n === limite);" },
          { name: "script_etiqueta", description: "", code: "const limite = {{ 1..3 | Etiqueta }};\nreturn tables[\"numeros\"].filter((fila) => fila.n === limite);" },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    /** Runs a query with the given chosen values (null: the defaults). */
    function runParamSql(sql, selections) {
      const outcome = SqlEngine.runSafe(sql, buildParamProject(), null, selections);
      assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
      return outcome.result.rows.map((row) => row[0]);
    }

    SelfTests.add("When_RangeParameter_Expect_FirstValueByDefault", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n = {{ 1..3 }}", null), [1], "the first value of the range");
    });

    SelfTests.add("When_RangeParameterWithSelection_Expect_ChosenValue", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n = {{ 1..3 }}", [2]), [3], "the chosen value");
    });

    SelfTests.add("When_ParameterWithLabel_Expect_LabelInHeader", () => {
      const sql = "SELECT n FROM numeros WHERE n = {{ 1..3 | Distancia }}";
      const analysis = SqlParams.analyze(sql, buildParamProject());
      assert(analysis.ok, "the SQL is read");
      assertEqual(analysis.params.length, 1, "one parameter");
      assertEqual(analysis.params[0].label, "Distancia", "the label is kept apart from the source");
      assertEqual(analysis.params[0].header, "Distancia", "the label heads the drop-down");
      assertEqual(runParamSql(sql, [1]), [2], "the labelled range works with a chosen value");
    });

    SelfTests.add("When_SubqueryParameterWithLabel_Expect_LabelAndSql", () => {
      const sql = "SELECT n FROM numeros WHERE n IN {{ SELECT n FROM numeros WHERE n >= 2 | Elige un número }}";
      const analysis = SqlParams.analyze(sql, buildParamProject());
      assert(analysis.ok, "the SQL is read");
      assertEqual(analysis.params[0].header, "Elige un número", "the label heads the drop-down");
      assertEqual(analysis.params[0].options.length, 3, "«All» and the two values of the SELECT");
      assertEqual(runParamSql(sql, null), [2, 3], "the SELECT before the bar is the source");
    });

    SelfTests.add("When_SubqueryParameterHasConcat_Expect_BarSplitOnlyAtSingleBar", () => {
      const sql = "SELECT n FROM numeros WHERE n IN {{ SELECT n FROM numeros WHERE label || '' = 'uno' | Etiqueta }}";
      const analysis = SqlParams.analyze(sql, buildParamProject());
      assert(analysis.ok, "the SQL is read");
      assertEqual(analysis.params[0].header, "Etiqueta", "the label is found after the SELECT");
      assertEqual(runParamSql(sql, null), [1], "the || of the SQL is not the separator");
      const inString = SqlParams.analyze(
        "SELECT n FROM numeros WHERE n IN {{ SELECT n FROM numeros WHERE label = 'u|no' | Etiqueta }}",
        buildParamProject(),
      );
      assertEqual(inString.params[0].header, "Etiqueta", "a bar inside a string is not the separator");
    });

    SelfTests.add("When_ScriptParameterWithLabel_Expect_LabelInHeader", () => {
      const project = buildParamProject();
      const script = {
        name: "etiquetado",
        description: "",
        code: "const limite = {{ 1..3 | Límite }};\nreturn tables[\"numeros\"].filter((fila) => fila.n === limite);",
      };
      project.scripts.push(script);
      const analysis = SqlParams.analyzeCode(script.code, project);
      assertEqual(analysis.params[0].header, "Límite", "the label heads the drop-down of the script");
      const outcome = ScriptRunner.executeSync(script, project, null, [1]);
      assert(outcome.ok, "the labelled script runs: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows.map((row) => row[0]), [2], "the chosen value is used");
    });

    SelfTests.add("When_TwoParameters_Expect_EachValueIndependent", () => {
      const sql = "SELECT n FROM numeros WHERE n BETWEEN {{ 1..2 | Mínimo }} AND {{ 2..3 | Máximo }} ORDER BY n";
      const analysis = SqlParams.analyze(sql, buildParamProject());
      assertEqual(
        analysis.params.map((param) => param.header),
        ["Mínimo", "Máximo"],
        "each parameter has its own label",
      );
      assertEqual(runParamSql(sql, null), [1, 2], "each one takes its default");
      assertEqual(runParamSql(sql, [1, 1]), [2, 3], "the two chosen values are used");
      assertEqual(runParamSql(sql, [1, 0]), [2], "only the second parameter changes the result");
    });

    SelfTests.add("When_RangeParameterInList_Expect_OneValueByDefault", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n IN {{ 1..3 }}", null), [1], "one value of the list");
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n IN {{ 1..3 }}", [1]), [2], "the chosen value");
    });

    SelfTests.add("When_ReferenceParameterInList_Expect_EveryValueByDefault", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n IN {{ mayores }}", null), [2, 3], "every value of the query, at once");
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n IN {{ mayores }}", [1]), [2], "one chosen value");
    });

    SelfTests.add("When_NotInReferenceParameter_Expect_RestOfRows", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n NOT IN {{ mayores }}", null), [1], "the values the query does not return");
    });

    SelfTests.add("When_ScalarSubqueryParameter_Expect_Value", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n = {{ SELECT n FROM numeros WHERE label = 'dos' }}", null), [2], "the value of the SELECT");
    });

    SelfTests.add("When_ScriptIsParameterSource_Expect_Values", () => {
      assertEqual(runParamSql("SELECT n FROM numeros WHERE n IN {{ pares }}", null), [2, 3], "the rows of the script");
    });

    SelfTests.add("When_ScriptParameter_Expect_ValueAndSelection", () => {
      const project = buildParamProject();
      const script = Model.findScript(project, "script_parametro");
      const byDefault = ScriptRunner.executeSync(script, project);
      assert(byDefault.ok, "the script runs: " + (byDefault.error && byDefault.error.message));
      assertEqual(byDefault.result.rows.map((row) => row[0]), [1], "the first value of the range");
      const chosen = ScriptRunner.executeSync(script, project, null, [2]);
      assert(chosen.ok, "the script runs with a chosen value: " + (chosen.error && chosen.error.message));
      assertEqual(chosen.result.rows.map((row) => row[0]), [3], "the chosen value");
    });

    SelfTests.add("When_ParameterInHaving_Expect_FilteredGroups", () => {
      const sql = "SELECT label, COUNT(*) AS c FROM numeros GROUP BY label HAVING COUNT(*) >= {{ 1..3 }} ORDER BY label";
      const outcome = SqlEngine.runSafe(sql, buildParamProject());
      assert(outcome.ok, "valid query: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows.length, 3, "with 1 every group passes");
      const strict = SqlEngine.runSafe(sql, buildParamProject(), null, [1]);
      assert(strict.ok, "valid query with a chosen value: " + (strict.error && strict.error.message));
      assertEqual(strict.result.rows.length, 0, "with 2 no group passes");
    });

    SelfTests.add("When_ParameterisedQueryReadAsTable_Expect_DefaultValue", () => {
      const outcome = SqlEngine.runSafe("SELECT n FROM [con_parametro] ORDER BY n", buildParamProject());
      assert(outcome.ok, "the query that reads another one runs: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows.map((row) => row[0]), [1], "the reading query uses the default value");
    });

    SelfTests.add("When_UnknownParameterSource_Expect_Error", () => {
      const outcome = SqlEngine.runSafe("SELECT n FROM numeros WHERE n IN {{ no_existe }}", buildParamProject());
      assert(!outcome.ok, "an unknown source is an error");
      assert(outcome.error.message.includes("no_existe"), "the message names the source: " + outcome.error.message);
    });

    SelfTests.add("When_TooBigRangeParameter_Expect_Error", () => {
      const outcome = SqlEngine.runSafe("SELECT n FROM numeros WHERE n IN {{ 1..5000 }}", buildParamProject());
      assert(!outcome.ok, "a range the drop-down cannot offer is an error");
      assert(outcome.error.message.includes("5000"), "the message explains it: " + outcome.error.message);
    });

    SelfTests.add("When_RenameInsideParameter_Expect_SqlRewritten", () => {
      const renamed = SqlRename.renameTable(
        "SELECT n FROM numeros WHERE n IN {{ SELECT n FROM numeros WHERE n > 1 }}",
        "numeros",
        "cifras",
      );
      assertEqual(
        renamed,
        "SELECT n FROM cifras WHERE n IN {{ SELECT n FROM cifras WHERE n > 1 }}",
        "the table of the SELECT written in the parameter follows the rename",
      );
      const referenced = SqlRename.renameTable(
        "SELECT n FROM numeros WHERE n IN {{ mayores }}",
        "mayores",
        "otros",
      );
      assert(referenced.includes("{{ otros }}"), "the name of the parameter follows the rename: " + referenced);
      const labelled = SqlRename.renameTable(
        "SELECT n FROM numeros WHERE n IN {{ mayores | Consulta }}",
        "mayores",
        "otros",
      );
      assert(labelled.includes("{{ otros | Consulta }}"), "the label is kept: " + labelled);
    });

    SelfTests.add("When_ParameterReadsQuery_Expect_Dependency", () => {
      const project = buildParamProject();
      const graph = ProjectGraph.build(project);
      const sources = ProjectGraph.sourcesIn(graph, "query", "filtrada").map((ref) => `${ref.kind}:${ref.name}`);
      assert(sources.includes("query:mayores"), "the query named in the parameter is a dependency: " + sources.join(", "));
      assert(sources.includes("table:numeros"), "and so is the table it reads: " + sources.join(", "));
    });

    SelfTests.add("When_ParameterReferencesItself_Expect_CircularError", () => {
      const project = buildParamProject();
      project.queries.push({ name: "circulo", description: "", sql: "SELECT n FROM numeros WHERE n IN {{ circulo }}" });
      const outcome = SqlEngine.runSafe("SELECT n FROM numeros WHERE n IN {{ circulo }}", project);
      assert(!outcome.ok, "a parameter that reads itself is an error");
      assert(outcome.error.message.toLowerCase().includes("circle") || outcome.error.message.toLowerCase().includes("círculo"), "the message explains the circle: " + outcome.error.message);
    });

    SelfTests.add("When_ScriptParameterReferencesItself_Expect_CircleError", () => {
      const project = buildParamProject();
      const script = { name: "circular", description: "", code: "return {{ circular }};" };
      project.scripts.push(script);
      const outcome = ScriptRunner.executeSync(script, project);
      assert(!outcome.ok, "a script parameter that reads the script itself is an error");
      assert(outcome.error.message.toLowerCase().includes("circle") || outcome.error.message.toLowerCase().includes("círculo"), "the message explains the circle: " + outcome.error.message);
    });

    SelfTests.add("When_ParameterisedQueryAsTest_Expect_AssertChecked", () => {
      const project = buildParamProject();
      const query = project.queries.find((candidate) => candidate.name === "con_parametro");
      const outcome = SqlEngine.runSafe(query.sql, project);
      assert(outcome.ok, "the query runs: " + (outcome.error && outcome.error.message));
      query.assert = Persistence.assertFromResult(outcome.result);
      const item = ProjectTests.runQuery(query, project);
      assertEqual(item.status, "ok", "the assert of the default value fits");
    });

    SelfTests.add("When_QueryWithParameters_Expect_DropdownBarAfterRun", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      Store.replaceProject(buildParamProject());
      UiQueries.select("con_parametro");
      const bar = document.getElementById("query-params");
      const paginacion = document.getElementById("query-paginacion");
      const resultados = document.getElementById("query-result");
      assert(bar.hidden, "the bar is not shown before running the query");
      assert(paginacion.nextElementSibling === bar, "it goes after the bar of pagination");
      assert(bar.nextElementSibling === resultados, "and right above the results");
      const byDefault = UiQueries.execute();
      assertEqual(byDefault.result.rows.map((row) => row[0]), [1], "the default value is used");
      assert(!bar.hidden, "the bar is shown when the query runs");
      const head = bar.querySelector(".param-head");
      assert(head !== null, "the drop-down carries a header");
      assertEqual(head.textContent, "n", "the header names the field of the predicate");
      const select = bar.querySelector("select[data-param]");
      assert(select !== null, "with a drop-down for the parameter");
      assertEqual([...select.options].map((option) => option.textContent), ["1", "2", "3"], "the values of the range");
      assertEqual(select.value, "0", "the first value is the default one");
      select.value = "2";
      select.dispatchEvent(new Event("change", { bubbles: true }));
      assertEqual(UiQueries.lastResult.rows.map((row) => row[0]), [3], "changing the value runs the query again");
      UiQueries.select("con_etiqueta");
      UiQueries.execute();
      assertEqual(
        bar.querySelector(".param-head").textContent,
        "Número",
        "the label of the parameter heads the drop-down",
      );
      UiQueries.select("dos_parametros");
      UiQueries.execute();
      const selects = bar.querySelectorAll("select[data-param]");
      assertEqual(selects.length, 2, "one drop-down per parameter");
      assertEqual(
        [...bar.querySelectorAll(".param-head")].map((header) => header.textContent),
        ["Mínimo", "Máximo"],
        "each drop-down keeps its label",
      );
      selects[1].value = "1";
      selects[1].dispatchEvent(new Event("change", { bubbles: true }));
      assertEqual(UiQueries.lastResult.rows.map((row) => row[0]), [1, 2, 3], "changing one parameter recalculates with the other");
      UiQueries.select("mayores");
      assert(bar.hidden, "a query without parameters hides the bar");
      restoreMiniProject(antes);
      Ui.state.activeScript = antes.script || null;
    });

    SelfTests.add("When_ScriptWithParameters_Expect_DropdownBarAfterRun", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      Store.replaceProject(buildParamProject());
      UiScripts.select("script_parametro");
      const bar = document.getElementById("script-params");
      const paginacion = document.getElementById("script-paginacion");
      const resultados = document.getElementById("script-result");
      assert(bar.hidden, "the bar is not shown before running the script");
      assert(paginacion.nextElementSibling === bar, "it goes after the bar of pagination");
      assert(bar.nextElementSibling === resultados, "and right above the results");
      UiScripts.renderParams();
      assert(!bar.hidden, "the bar is painted for the open script");
      const head = bar.querySelector(".param-head");
      assert(head !== null, "the drop-down carries a header");
      assertEqual(head.textContent, I18n.t("params.parameter", { n: 1 }), "a script numbers its parameters in the header");
      const select = bar.querySelector("select[data-param]");
      assert(select !== null, "with a drop-down for the parameter");
      assertEqual([...select.options].map((option) => option.textContent), ["1", "2", "3"], "the values of the range");
      UiScripts.select("script_etiqueta");
      UiScripts.renderParams();
      assertEqual(
        bar.querySelector(".param-head").textContent,
        "Etiqueta",
        "the label of the parameter heads the drop-down of the script",
      );
      UiScripts.select("pares");
      assert(bar.hidden, "a script without parameters hides the bar");
      restoreMiniProject(antes);
      Ui.state.activeScript = antes.script || null;
    });

    /* --- Cases T8: sidebar tips with the fields ------------------------- */

    SelfTests.add("When_QueryColumnsRequested_Expect_ResultColumnNames", () => {
      const project = buildConvertProject([]);
      const withAlias = SqlEngine.columnsSafe("SELECT code AS c, capacity FROM classrooms", project);
      assertEqual(withAlias.ok, true, "the query can be parsed");
      assertEqual(withAlias.columns, ["c", "capacity"], "the alias wins in the name of the column");
      const estrella = SqlEngine.columnsSafe("SELECT * FROM classrooms", project);
      assertEqual(estrella.ok, true, "the asterisk can be parsed as well");
      assertEqual(estrella.columns, ["code", "capacity"], "and it opens on the fields of the table");
      const rota = SqlEngine.columnsSafe("SELECT * FROM no_existe", project);
      assertEqual(rota.ok, false, "a query that cannot be parsed returns no columns");
      assert(rota.error.message.includes("no_existe"), "and it explains why: " + rota.error.message);
    });

    SelfTests.add("When_PointAtSidebarTable_Expect_FieldsInTooltip", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      const project = buildConvertProject([]);
      project.tables[0].description = "Classrooms del campus";
      Store.replaceProject(project);
      Ui.renderSidebarTables();
      const pista = () => document.querySelector("#list-tables li[data-name=\"classrooms\"]").title;
      assertEqual(pista(), "Classrooms del campus\nFields (2): code, capacity", "the hint carries the description and the fields");
      Store.project.tables[0].description = "";
      Ui.renderSidebarTables();
      assertEqual(pista(), "Fields (2): code, capacity", "without a description, the hint is the list of fields");
      restoreMiniProject(antes);
    });

    SelfTests.add("When_PointAtSidebarTableWithForeignKeys_Expect_ArrowsInTooltip", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(projectDeFigures());
      Ui.renderSidebarTables();
      const pista = (name) => document.querySelector(`#list-tables li[data-name="${name}"]`).title;
      assertEqual(
        pista("classrooms"),
        "Fields (2): id_classroom, id_campus → campuses.id_campus\nIs source of (1): query “classrooms”",
        "the field that is a foreign key carries the arrow towards its pair, and the dependents are named",
      );
      assertEqual(
        pista("campuses"),
        "Fields (1): id_campus ← classrooms.id_campus\nIs source of (1): query “campuses”",
        "the field another table points at carries it with the arrow the other way round",
      );
      assertEqual(
        pista("campus"),
        "Fields (1): id_campus → campus.id_campus",
        "a self-reference is not repeated backwards",
      );
      restoreMiniProject(antes);
    });

    SelfTests.add("When_PointAtSidebarQuery_Expect_ResultColumnsInTooltip", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        {
          name: "big",
          description: "Classrooms with 50 seats or more",
          sql: "SELECT code AS classroom, capacity FROM classrooms",
        },
        { name: "rota", description: "", sql: "SELECT * FROM no_existe" },
      ]));
      Ui.renderSidebarQueries();
      const pista = (name) => document.querySelector(`#list-queries li[data-name="${name}"]`).title;
      assertEqual(
        pista("big"),
        "Classrooms with 50 seats or more\nResult fields (2): classroom, capacity\nData sources (1): table “classrooms”",
        "the hint says the columns the SELECT returns and its data sources",
      );
      // The tip is memoised: changing the project must show up in it.
      const consulta = Store.project.queries.find((item) => item.name === "big");
      consulta.sql = "SELECT capacity FROM classrooms";
      Ui.renderSidebarQueries();
      assertEqual(pista("big"), "Classrooms with 50 seats or more\nResult fields (1): capacity\nData sources (1): table “classrooms”",
        "the memo does not hide a change in the SQL");
      consulta.sql = "SELECT code AS classroom, capacity FROM classrooms";
      Ui.renderSidebarQueries();
      assertEqual(pista("big"), "Classrooms with 50 seats or more\nResult fields (2): classroom, capacity\nData sources (1): table “classrooms”",
        "and going back gives the previous tip again");
      assert(
        pista("rota").startsWith("Result fields: cannot be calculated"),
        "and it warns when the query cannot be parsed: " + pista("rota"),
      );
      assert(pista("rota").includes("no_existe"), "with the reason of the error: " + pista("rota"));
      restoreMiniProject(antes);
    });

    SelfTests.add("When_PointAtSidebarPivot_Expect_RowFieldsWithoutRunning", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      const project = buildPivotTestProject();
      project.queries = [
        {
          name: "pivot",
          description: "Pivot of the sales",
          sql: "PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES SUM(revenue) AS ingresos TOTALS ON ROWS GRAND ON COLUMNS GRAND",
        },
        { name: "reader", description: "Reads the pivot", sql: "SELECT region FROM pivot" },
        { name: "far", description: "Reads the reader", sql: "SELECT region FROM reader" },
      ];
      Store.replaceProject(project);
      const originalRun = PivotEngine.run;
      let runs = 0;
      PivotEngine.run = function (...args) {
        runs += 1;
        return originalRun.apply(this, args);
      };
      try {
        Ui.renderSidebarQueries();
        const pista = (name) => document.querySelector(`#list-queries li[data-name="${name}"]`).title;
        assert(pista("pivot").includes(I18n.t("ui.resultFieldsPivot")), "the tip names the row fields: " + pista("pivot"));
        assert(pista("pivot").includes("region"), "and shows the row dimension");
        assert(pista("pivot").includes(I18n.t("ui.resultFieldsPivotHint")), "and explains that the columns need the data: " + pista("pivot"));
        assert(pista("reader").includes(I18n.t("ui.resultFieldsReadsPivot")), "a query that reads a PIVOT is not evaluated either: " + pista("reader"));
        assert(pista("far").includes(I18n.t("ui.resultFieldsReadsPivot")), "nor a query that reads another one that reads a PIVOT: " + pista("far"));
        assertEqual(runs, 0, "painting the tips runs no PIVOT");
      } finally {
        PivotEngine.run = originalRun;
        restoreMiniProject(antes);
      }
    });

    SelfTests.add("When_UnfoldPivotInInsertPicker_Expect_ColumnsOnDemand", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      const project = buildPivotTestProject();
      project.queries = [{
        name: "pivot",
        description: "",
        sql: "PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES SUM(revenue) AS ingresos TOTALS ON ROWS GRAND ON COLUMNS GRAND",
      }];
      Store.replaceProject(project);
      UiQueryInsert.unfolded.clear();
      UiQueryInsert.columns.clear();
      const originalRun = PivotEngine.run;
      let runs = 0;
      PivotEngine.run = function (...args) {
        runs += 1;
        return originalRun.apply(this, args);
      };
      try {
        const fields = UiQueryInsert.fieldsOf("query", project.queries[0]);
        assertEqual(fields.error, "", "the insert picker can read the fields");
        assert(fields.fields.length > 2, "it lists the row and column fields: " + fields.fields.map((field) => field.name).join(", "));
        assertEqual(runs, 1, "the picker reads them on demand, once");
      } finally {
        PivotEngine.run = originalRun;
        UiQueryInsert.unfolded.clear();
        UiQueryInsert.columns.clear();
        restoreMiniProject(antes);
      }
    });

    /* --- Cases T9: name and description bar ----------------------------- */

    SelfTests.add("When_OpenTableView_Expect_LongerNameInput", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([]));
      Ui.selectTable("classrooms");
      assertEqual(document.getElementById("view-table").hidden, false, "the table view is open");
      const name = document.getElementById("table-name");
      const ratio = name.offsetWidth / name.parentElement.offsetWidth;
      assert(ratio > 0.7, "the name takes most of the line: " + ratio);
      assert(ratio < 1, "leaving room for the copy button and the folder: " + ratio);
      restoreMiniProject(antes);
    });

    SelfTests.add("When_OpenQueryView_Expect_NameAndDescriptionOnSeparateLines", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "big", description: "Classrooms de 50 seats o más", sql: "SELECT code FROM classrooms" },
      ]));
      UiQueries.select("big");
      const name = document.getElementById("query-name");
      const description = document.getElementById("query-description");
      const rowName = name.parentElement;
      const rowDescription = description.parentElement;
      const nameEnLaRow = name.offsetWidth / rowName.offsetWidth;
      assert(nameEnLaRow > 0.7, "the name takes most of the line: " + nameEnLaRow);
      assert(nameEnLaRow < 1, "leaving room for the copy button and the folder: " + nameEnLaRow);
      assert(rowDescription !== rowName, "the description goes on its own line");
      assert(rowDescription.offsetTop > rowName.offsetTop, "and below the name one");
      const descriptionEnLaRow = description.offsetWidth / rowDescription.offsetWidth;
      assert(descriptionEnLaRow > 0.7, "and it takes the width of the line: " + descriptionEnLaRow);
      restoreMiniProject(antes);
    });

    SelfTests.add("When_OpenQueryDescriptionPreview_Expect_FullEditableText", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "big", description: "Primera línea\nSegunda línea\n\nOtro párrafo", sql: "SELECT code FROM classrooms" },
      ]));
      UiQueries.select("big");
      document.getElementById("btn-query-description-view").click();
      const dialog = document.getElementById("dlg-description");
      const field = document.getElementById("dlg-description-text");
      assertEqual(dialog.open, true, "the description window opens");
      assertEqual(
        document.getElementById("dlg-description-name").textContent,
        `· ${I18n.t("ui.refQuery", { name: "big" })}`,
        "the header names the open query",
      );
      assertEqual(field.tagName, "TEXTAREA", "the description can be edited");
      assertEqual(
        field.value,
        "Primera línea\nSegunda línea\n\nOtro párrafo",
        "the whole description is shown, with its paragraphs and line breaks",
      );
      assertEqual(UiDescriptionPreview.text, "Primera línea\nSegunda línea\n\nOtro párrafo", "Copy takes the whole description");
      assertEqual(document.getElementById("btn-copy-description").disabled, false, "Copy is enabled");
      assertEqual(document.getElementById("btn-save-description").disabled, true, "Save starts disabled");
      dialog.close();
      restoreMiniProject(antes);
    });

    SelfTests.add("When_OpenDescriptionPreviewWithoutText_Expect_EmptyEditor", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "vacia", description: "", sql: "SELECT 1 AS one" },
      ]));
      UiQueries.select("vacia");
      document.getElementById("btn-query-description-view").click();
      const dialog = document.getElementById("dlg-description");
      const field = document.getElementById("dlg-description-text");
      assertEqual(dialog.open, true, "the description window still opens");
      assertEqual(field.value, "", "the editor starts empty");
      assertEqual(
        field.placeholder,
        I18n.t("descriptionPreview.placeholderQuery"),
        "it invites to write a description",
      );
      assertEqual(document.getElementById("btn-copy-description").disabled, true, "Copy is disabled without text");
      assertEqual(document.getElementById("btn-save-description").disabled, true, "Save is disabled without changes");
      dialog.close();
      restoreMiniProject(antes);
    });

    SelfTests.add("When_EditDescriptionPreview_Expect_SavedInProject", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "big", description: "Antes", sql: "SELECT code FROM classrooms" },
      ]));
      UiQueries.select("big");
      document.getElementById("btn-query-description-view").click();
      const field = document.getElementById("dlg-description-text");
      const save = document.getElementById("btn-save-description");
      field.value = "Después\n\nSegunda línea";
      field.dispatchEvent(new Event("input", { bubbles: true }));
      assertEqual(save.disabled, false, "Save turns on when the text changes");
      save.click();
      assertEqual(
        Store.project.queries[0].description,
        "Después\n\nSegunda línea",
        "the description is saved in the project",
      );
      assertEqual(Store.dirty, true, "the project is marked as modified");
      assert(
        document.getElementById("query-description").value.includes("Después"),
        "the description box of the editor follows the new text",
      );
      assertEqual(save.disabled, true, "Save turns off after saving");
      assertEqual(UiDescriptionPreview.text, "Después\n\nSegunda línea", "Copy now takes the saved text");
      document.getElementById("dlg-description").close();
      restoreMiniProject(antes);
    });

    SelfTests.add("When_OpenScriptDescriptionPreview_Expect_ScriptDescription", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      const project = buildConvertProject([]);
      project.scripts = [{ name: "resumen", description: "Primera línea\n\nSegundo párrafo", code: "return [];" }];
      Store.replaceProject(project);
      UiScripts.select("resumen");
      document.getElementById("btn-script-description-view").click();
      const dialog = document.getElementById("dlg-description");
      const field = document.getElementById("dlg-description-text");
      assertEqual(dialog.open, true, "the description window opens on the script view");
      assertEqual(
        document.getElementById("dlg-description-name").textContent,
        `· ${I18n.t("ui.refScript", { name: "resumen" })}`,
        "the header names the open script",
      );
      assertEqual(
        field.value,
        "Primera línea\n\nSegundo párrafo",
        "the paragraphs of the script description are kept in the editor",
      );
      assertEqual(document.getElementById("btn-copy-description").disabled, false, "Copy is enabled");
      dialog.close();
      restoreMiniProject(antes);
      Ui.state.activeScript = antes.script || null;
    });

    SelfTests.add("When_RenameQueryUsedAsTable_Expect_DependentsRewritten", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "big", description: "", sql: "SELECT code, capacity FROM classrooms WHERE capacity > 50" },
        { name: "summary", description: "", sql: "SELECT code FROM big" },
      ]));
      UiQueries.select("big");
      document.getElementById("query-name").value = "classrooms_big";
      UiQueries.renameFromInput();
      assertEqual(Store.project.queries[0].name, "classrooms_big", "the renamed query");
      assertEqual(Store.project.queries[1].sql, "SELECT code FROM classrooms_big", "the one that reads it follows the new name");
      assert(
        document.getElementById("status").textContent.includes("1 query updated"),
        "the status says so: " + document.getElementById("status").textContent,
      );
      const executed = SqlEngine.runSafe(Store.project.queries[1].sql, Store.project);
      assert(executed.ok, "and it is still run: " + (executed.error && executed.error.message));
      assertEqual(executed.result.rows, [["K-101"]], "with the result of the query used as a table");
      restoreMiniProject(antes);
      UiQueries.refreshEditor();
    });

    SelfTests.add("When_ExecuteQueryReadingAnother_Expect_RowsInTheGrid", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "big", description: "", sql: "SELECT code, capacity FROM classrooms WHERE capacity > 50" },
        { name: "summary", description: "", sql: "SELECT code, capacity FROM big ORDER BY code" },
      ]));
      UiQueries.select("summary");
      UiQueries.execute();
      const cabeceras = Array.from(document.querySelectorAll("#query-result thead th")).map((th) => th.textContent);
      assertEqual(cabeceras, ["code", "capacity"], "the columns of the query read as a table");
      const rows = Array.from(document.querySelectorAll("#query-result tbody tr"));
      assertEqual(rows.length, 1, "and its rows");
      assertEqual(Array.from(rows[0].querySelectorAll("td")).map((td) => td.textContent), ["K-101", "60"], "with the data of the view");
      assertEqual(document.getElementById("query-error").hidden, true, "without errors on screen");
      assert(
        document.getElementById("query-plan").textContent.includes("query “big”"),
        "the plan announces the source: " + document.getElementById("query-plan").textContent,
      );
      restoreMiniProject(antes);
      UiQueries.refreshEditor();
    });

    SelfTests.add("When_ExecuteUnionQuery_Expect_BothRowsAndUnionInPlan", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "union_codes", description: "", sql: "SELECT code FROM classrooms UNION SELECT code FROM classrooms" },
      ]));
      UiQueries.select("union_codes");
      UiQueries.execute();
      const cabeceras = Array.from(document.querySelectorAll("#query-result thead th")).map((th) => th.textContent);
      assertEqual(cabeceras, ["code"], "the columns of the union");
      const filas = Array.from(document.querySelectorAll("#query-result tbody tr"));
      assertEqual(filas.length, 2, "the repeated row comes out once");
      assertEqual(document.getElementById("query-error").hidden, true, "without errors on screen");
      assert(
        document.getElementById("query-plan").textContent.includes("UNION"),
        "the plan shows the union: " + document.getElementById("query-plan").textContent,
      );
      restoreMiniProject(antes);
      UiQueries.refreshEditor();
    });

    SelfTests.add("When_ExecuteIntersectQuery_Expect_CommonRowsAndPlan", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildConvertProject([
        { name: "common_codes", description: "", sql: "SELECT code FROM classrooms INTERSECT SELECT code FROM classrooms" },
      ]));
      UiQueries.select("common_codes");
      UiQueries.execute();
      const cabeceras = Array.from(document.querySelectorAll("#query-result thead th")).map((th) => th.textContent);
      assertEqual(cabeceras, ["code"], "the columns of the intersection");
      const filas = Array.from(document.querySelectorAll("#query-result tbody tr"));
      assertEqual(filas.length, 2, "both codes, once each");
      assertEqual(document.getElementById("query-error").hidden, true, "without errors on screen");
      assert(
        document.getElementById("query-plan").textContent.includes("INTERSECT"),
        "the plan shows the intersection: " + document.getElementById("query-plan").textContent,
      );
      restoreMiniProject(antes);
      UiQueries.refreshEditor();
    });

    SelfTests.add("When_ProjectHasViews_Expect_MarksTooltipSummaryAndCard", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(queryViewProject());
      Ui.renderAll();
      const item = (name) => document.querySelector(`#list-queries li[data-name="${name}"]`);
      assertEqual(item("big").querySelector(".mark-view").textContent, "view", "“view” mark on the one read as a table");
      assertEqual(item("summary").querySelector(".mark-view"), null, "the others carry no mark");
      assert(item("big").title.includes("Is source of (1): query “summary”"), "the hint says who reads it: " + item("big").title);
      assert(item("summary").title.includes("Data sources (1): query “big”"), "and what it reads: " + item("summary").title);
      assertEqual(
        document.querySelector("#view-vacio .dashboard [data-data=\"views\"]").textContent,
        "1",
        "the dashboard counts the queries used as tables",
      );
      UiSummary.show("queries");
      const row = (name) => document.querySelector(`#table-summary-queries tbody tr[data-query="${name}"]`);
      assertEqual(row("big").children[3].textContent, "sources: table “classrooms”\nis source of: query “summary”", "the summary says its sources and who reads it");
      assertEqual(row("summary").children[3].textContent, "sources: query “big”", "and which query it reads");
      assertEqual(row("foreign").children[3].textContent, "sources: table “classrooms”", "a query with a table source says so");
      restoreMiniProject(antes);
      UiQueries.refreshEditor();
    });

    SelfTests.add("When_DeleteQueryUsedAsTable_Expect_WarningWithNames", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
      };
      Store.replaceProject(queryViewProject());
      UiQueries.select("big");
      Dialogs.log = [];
      Dialogs.answer = false;
      await UiQueries.remove();
      assertEqual(Dialogs.log.length, 1, "deleting asks for confirmation");
      assert(Dialogs.log[0].includes("«summary»"), "the warning names the query that reads it as a table: " + Dialogs.log[0]);
      assert(!Dialogs.log[0].includes("«foreign»"), "and not the ones that do not use it: " + Dialogs.log[0]);
      assertEqual(Store.project.queries.length, 3, "cancelling deletes nothing");
      Dialogs.answer = true;
      await UiQueries.remove();
      assertEqual(Store.project.queries.map((query) => query.name), ["summary", "foreign"], "accepting deletes the query");
      assert(
        document.getElementById("status").textContent.includes("«summary»"),
        "the status records the orphan: " + document.getElementById("status").textContent,
      );
      // With a table of the same name (whatever the case) the name is resolved
      // by the table, so no query depends on the one being deleted.
      Store.replaceProject(queryViewProject());
      UiQueries.select("big");
      Store.project.tables[0].name = "Big";
      Dialogs.log = [];
      Dialogs.answer = false;
      await UiQueries.remove();
      assertEqual(Dialogs.log.length, 1, "it asks for confirmation again");
      assert(!Dialogs.log[0].includes("«summary»"), "without a warning if there is a table with that name: " + Dialogs.log[0]);
      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      restoreMiniProject(antes);
      UiQueries.refreshEditor();
    });

    /* --- Cases T6b: project summary and left column --------------------- */

    SelfTests.add("When_OpenProjectWithoutAsserts_Expect_TestsButtonHidden", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
      };
      assertEqual(openMiniProject(false).hidden, true, "a project with no asserted queries does not show the “Tests” button");
      const boton = openMiniProject(true);
      assertEqual(boton.hidden, false, "with an asserted query the button is back in the header");
      assertEqual(document.getElementById("dlg-tests").open, true, "and the report is still opened on its own when loading");
      restoreMiniProject(antes);
    });

    SelfTests.add("When_RenderAll_Expect_TestsButtonFollowsAsserts", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
      };
      const boton = document.getElementById("btn-tests");
      Store.replaceProject(buildConvertProject([
        { name: "without", description: "", sql: "SELECT code FROM classrooms" },
      ]));
      Ui.renderAll();
      assertEqual(boton.hidden, true, "a repaint without asserted queries hides the button");
      Store.project.queries[0].assert = { columns: ["code"], rows: [["K-101"], ["K-102"]], rowCount: null, ignoreOrder: false };
      Ui.renderAll();
      assertEqual(boton.hidden, false, "and with a query that checks something it shows it again");
      restoreMiniProject(antes);
    });

    /* --- Cases T6b: project summary and left column --------------------- */

    /** Minimal project with two tables and three queries for the summaries. */
    function buildSummaryProject() {
      return {
        name: "summary",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "Campus",
            idField: "id_campus",
            nextId: 5,
            fields: [
              { name: "id_campus", description: null, type: "number" },
              { name: "name", description: null, type: "string" },
            ],
            rows: [{ id_campus: 1, name: "Norte" }, { id_campus: 2, name: "Sur" }],
          },
          {
            name: "classrooms",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "code", description: null, type: "string" }],
            rows: [],
          },
        ],
        queries: [
          {
            name: "q-list",
            description: "All",
            sql: "SELECT name\nFROM campuses",
            assert: { columns: ["name"], rows: [["Norte"], ["Sur"]], rowCount: null, ignoreOrder: false },
          },
          {
            name: "q-vacia",
            description: "",
            sql: "SELECT code FROM classrooms WHERE code = 'X'",
            assert: { columns: ["code"], rowCount: 0 },
          },
          { name: "q-without-assert", description: "", sql: "SELECT 1 FROM campuses", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_ShowTablesSummary_Expect_PropertiesPerTable", () => {
      const antes = { project: Utils.cloneJson(Store.project), view: Ui.state.view, table: Ui.state.activeTable };
      Store.replaceProject(buildSummaryProject());
      UiSummary.show("tables");
      const cabeceras = [...document.querySelectorAll("#table-summary-tables thead th")].map((th) => th.textContent);
      const rows = [...document.querySelectorAll("#table-summary-tables tbody tr")];
      assertEqual(Ui.state.view, "tables", "the table summary view opens");
      assertEqual(cabeceras, ["Table", "Description", "Folder", "Rows", "ID field", "Fields"], "headers of the table summary");
      assertEqual(rows.length, 2, "one row per table");
      assertEqual(
        [...rows[0].children].map((td) => td.textContent),
        ["campuses", "Campus", "—", "2 row(s)", "id_campus (next: 5)", "id_campus: number\nname: string"],
        "properties of the campuses table, with one field per line",
      );
      assertEqual(
        getComputedStyle(rows[0].children[5]).whiteSpace,
        "pre-line",
        "the line breaks of the fields are seen on screen",
      );
      assertEqual(
        [...rows[1].children].map((td) => td.textContent),
        ["classrooms", "—", "—", "0 row(s)", "—", "code: string"],
        "properties of the classrooms table, without description or ID field",
      );
      assert(document.getElementById("summary-tables-info").textContent.includes("2 table(s)"), "the header counts the tables");
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_ShowQueriesSummary_Expect_PropertiesPerQuery", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        view: Ui.state.view,
        table: Ui.state.activeTable,
        report: UiTests.lastReport,
      };
      Store.replaceProject(buildSummaryProject());
      UiTests.lastReport = { results: [{ name: "q-list", status: "ok", rows: 2, differences: [] }] };
      UiSummary.show("queries");
      const cabeceras = [...document.querySelectorAll("#table-summary-queries thead th")].map((th) => th.textContent);
      const rows = [...document.querySelectorAll("#table-summary-queries tbody tr")];
      assertEqual(Ui.state.view, "queries", "the query summary view opens");
      assertEqual(cabeceras, ["Query", "Description", "Folder", "Views", "Assert", "Tests", "SQL"], "headers of the query summary");
      assertEqual(
        [...rows[0].children].map((td) => td.textContent),
        ["q-list", "All", "—", "sources: table “campuses”", "1 column(s) · 2 row(s)", "✔ passed · 2 row(s)", "SELECT name FROM campuses"],
        "properties of the first query, with the result of the tests",
      );
      assertEqual(rows[0].children[2].textContent, "—", "a query without folder leaves the column empty");
      assertEqual(rows[0].children[3].textContent, "sources: table “campuses”", "the query shows its data sources");
      assertEqual(rows[0].children[3].className.includes("views"), true, "the column carries its class to respect the line breaks");
      assertEqual(rows[1].children[4].textContent, "1 column(s) · rowCount 0", "assert only by number of rows");
      assertEqual(rows[1].children[5].textContent, "—", "without a report, the Tests column is left empty");
      assertEqual(rows[2].children[4].textContent, "no", "a query without an assert says so");
      assert(document.getElementById("summary-queries-info").textContent.includes("3 query(s)"), "the header counts the queries");
      UiTests.lastReport = antes.report;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_ClickSummaryRow_Expect_OpensItem", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject(buildSummaryProject());
      UiSummary.show("tables");
      document.querySelector("#table-summary-tables tbody tr").click();
      assertEqual(Ui.state.activeTable, "campuses", "the row opens that table");
      assertEqual(Ui.state.view, "table", "and it switches to the table view");
      UiSummary.show("queries");
      document.querySelector("#table-summary-queries tbody tr").click();
      assertEqual(Ui.state.activeQuery, "q-list", "the row opens that query");
      assertEqual(Ui.state.view, "query", "and it switches to the query view");
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_ClickSidebarTitles_Expect_SummaryViews", () => {
      const antes = { view: Ui.state.view };
      document.getElementById("btn-summary-tables").click();
      assertEqual(Ui.state.view, "tables", "the «Tables» title opens its summary");
      assertEqual(document.getElementById("view-tables").hidden, false, "the table view is visible");
      assertEqual(document.getElementById("view-queries").hidden, true, "and the query one, hidden");
      document.getElementById("btn-summary-queries").click();
      assertEqual(Ui.state.view, "queries", "the «Queries» title opens its own");
      assertEqual(document.getElementById("view-tables").hidden, true, "the two views alternate");
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_SetSidebarWidth_Expect_ClampedBetweenMinAndMax", () => {
      const antes = UiSidebar.ancho;
      const handle = document.getElementById("separador-sidebar");
      assertEqual(UiSidebar.setWidth(50), UiSidebar.MIN, "below the minimum it is clamped to the minimum");
      assertEqual(UiSidebar.setWidth(9999), UiSidebar.MAX, "above the maximum it is clamped to the maximum");
      assertEqual(UiSidebar.setWidth(300), 300, "inside the range it is respected");
      assertEqual(document.getElementById("sidebar").style.width, "300px", "the width is applied to the left column");
      assertEqual(handle.getAttribute("aria-valuenow"), "300", "the handle announces the width");
      assertEqual(handle.getAttribute("aria-valuemin"), "140", "and the minimum");
      assertEqual(handle.getAttribute("aria-valuemax"), String(UiSidebar.MAX), "and the maximum");
      UiSidebar.onKeydown({ key: "ArrowRight", preventDefault() {} });
      assertEqual(UiSidebar.ancho, 316, "the right arrow widens it");
      UiSidebar.onKeydown({ key: "ArrowLeft", preventDefault() {} });
      assertEqual(UiSidebar.ancho, 300, "and the left one narrows it");
      UiSidebar.onKeydown({ key: "Home", preventDefault() {} });
      assertEqual(UiSidebar.ancho, 140, "Home goes to the minimum");
      UiSidebar.onKeydown({ key: "End", preventDefault() {} });
      assertEqual(UiSidebar.ancho, UiSidebar.MAX, "End goes to the maximum");
      assertEqual(UiSidebar.setWidth(antes), antes, "and it can go back to the starting width");
    });

    SelfTests.add("When_DragSidebarSeparator_Expect_WidthFollowsPointer", () => {
      const antes = UiSidebar.ancho;
      const handle = document.getElementById("separador-sidebar");
      UiSidebar.setWidth(200);
      handle.dispatchEvent(new PointerEvent("pointerdown", { clientX: 200, pointerId: 1, bubbles: true }));
      assertEqual(handle.classList.contains("arrastrando"), true, "the drag starts");
      handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 260, pointerId: 1, bubbles: true }));
      assertEqual(UiSidebar.ancho, 260, "the width follows the pointer (200 + 60)");
      handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 100, pointerId: 1, bubbles: true }));
      assertEqual(UiSidebar.ancho, 140, "below the minimum too, clamped");
      handle.dispatchEvent(new PointerEvent("pointerup", { clientX: 100, pointerId: 1, bubbles: true }));
      assertEqual(handle.classList.contains("arrastrando"), false, "the drag ends on release");
      assertEqual(document.getElementById("status").textContent.includes("140 px"), true, "the status reports the width: " + document.getElementById("status").textContent);
      handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 400, pointerId: 1, bubbles: true }));
      assertEqual(UiSidebar.ancho, 140, "without a drag in progress, moving the pointer changes nothing");
      assertEqual(UiSidebar.setWidth(antes), antes, "the starting width is restored");
    });

    SelfTests.add("When_AppStarts_Expect_SidebarWidensUpToHalfTheWindow", () => {
      assertEqual(UiSidebar.maxWidth(1600), 800, "the maximum is half of a 1600 px window");
      assertEqual(UiSidebar.maxWidth(200), UiSidebar.MIN, "and never goes below the minimum");
      assertEqual(UiSidebar.MAX, UiSidebar.maxWidth(window.innerWidth), "the live maximum follows the window");
      assertEqual(UiSidebar.DEFAULT, 480, "the column still starts at 480 px");
      const handle = document.getElementById("separador-sidebar");
      assertEqual(handle.getAttribute("aria-valuemax"), String(UiSidebar.MAX), "the handle announces that maximum");
      assertEqual(handle.getAttribute("aria-valuemin"), "140", "and the minimum is left as it was");
    });

    SelfTests.add("When_OpenEditor_Expect_VerticalAreaByDefault", () => {
      ["query", "script"].forEach((view) => {
        const elements = UiSplit.VIEWS[view];
        assertEqual(UiSplit.state[view].mode, "vertical", `the ${view} editor starts above its result`);
        assertEqual(document.getElementById(elements.split).dataset.split, "vertical", `the ${view} area is stacked`);
        const button = document.getElementById(elements.button);
        assertEqual(button.getAttribute("aria-pressed"), "false", `the ${view} button announces the vertical arrangement`);
        assertEqual(
          document.getElementById(`${elements.button}-label`).textContent,
          I18n.t("split.editorAbove"),
          `the ${view} label says where the text box is`,
        );
        assertEqual(
          getComputedStyle(button.querySelector(".split-icon-vertical")).visibility,
          "visible",
          `the ${view} button draws the stacked arrangement`,
        );
        assertEqual(
          getComputedStyle(button.querySelector(".split-icon-horizontal")).visibility,
          "hidden",
          `and not the side-by-side one`,
        );
        assertEqual(
          getComputedStyle(document.getElementById(elements.handle)).display,
          "none",
          `the ${view} separator is not shown while the panes are stacked`,
        );
      });
    });

    SelfTests.add("When_ToggleEditorArea_Expect_SideBySideWithMovableSeparator", () => {
      const before = { ...UiSplit.state.query };
      try {
        document.getElementById("btn-query-split").click();
        assertEqual(UiSplit.state.query.mode, "horizontal", "the button puts the text box to the left");
        assertEqual(document.getElementById("query-split").dataset.split, "horizontal", "the query area goes side by side");
        const button = document.getElementById("btn-query-split");
        assertEqual(button.getAttribute("aria-pressed"), "true", "the button announces the horizontal arrangement");
        assertEqual(document.getElementById("btn-query-split-label").textContent, I18n.t("split.editorLeft"), "and its label too");
        assertEqual(getComputedStyle(button.querySelector(".split-icon-horizontal")).visibility, "visible", "the icon draws the side-by-side arrangement");
        assertEqual(getComputedStyle(button.querySelector(".split-icon-vertical")).visibility, "hidden", "and not the stacked one");
        const handle = document.getElementById("query-splitter");
        assertEqual(getComputedStyle(handle).display, "block", "the separator is shown");
        assertEqual(getComputedStyle(handle).cursor, "col-resize", "and it invites dragging");
        assertEqual(UiSplit.setWidth("query", 320), 320, "a width inside the range is kept");
        assertEqual(document.getElementById("query-split").style.getPropertyValue("--split-editor"), "320px", "and applied to the editor");
        assertEqual(handle.getAttribute("aria-valuenow"), "320", "the separator announces the width");
        document.getElementById("btn-query-split").click();
        assertEqual(UiSplit.state.query.mode, "vertical", "a second click stacks them again");
        assertEqual(getComputedStyle(handle).display, "none", "and the separator disappears");
        assertEqual(getComputedStyle(button.querySelector(".split-icon-vertical")).visibility, "visible", "the icon goes back to the stacked arrangement");
      } finally {
        Object.assign(UiSplit.state.query, before);
        UiSplit.apply("query");
      }
    });

    SelfTests.add("When_DragEditorSeparator_Expect_WidthFollowsPointer", () => {
      const before = { ...UiSplit.state.query };
      const handle = document.getElementById("query-splitter");
      try {
        UiSplit.toggle("query");
        UiSplit.setWidth("query", 400);
        handle.dispatchEvent(new PointerEvent("pointerdown", { clientX: 400, pointerId: 1, bubbles: true }));
        assertEqual(handle.classList.contains("arrastrando"), true, "the drag starts");
        handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 460, pointerId: 1, bubbles: true }));
        assertEqual(UiSplit.state.query.width, 460, "the width follows the pointer (400 + 60)");
        handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 0, pointerId: 1, bubbles: true }));
        assertEqual(UiSplit.state.query.width, UiSplit.MIN, "below the minimum it is clamped");
        handle.dispatchEvent(new PointerEvent("pointerup", { clientX: 0, pointerId: 1, bubbles: true }));
        assertEqual(handle.classList.contains("arrastrando"), false, "the drag ends on release");
        assert(
          document.getElementById("status").textContent.includes(`${UiSplit.MIN} px`),
          "the status reports the width: " + document.getElementById("status").textContent,
        );
        handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 500, pointerId: 1, bubbles: true }));
        assertEqual(UiSplit.state.query.width, UiSplit.MIN, "without a drag in progress, moving the pointer changes nothing");
      } finally {
        Object.assign(UiSplit.state.query, before);
        UiSplit.apply("query");
      }
    });

    SelfTests.add("When_MoveEditorSeparatorWithKeys_Expect_WidthChanges", () => {
      const before = { ...UiSplit.state.script };
      const handle = document.getElementById("script-splitter");
      try {
        UiSplit.setWidth("script", 400);
        UiSplit.onKeydown("script", { key: "ArrowRight", preventDefault() {} });
        assertEqual(UiSplit.state.script.width, 424, "the right arrow widens the editor");
        UiSplit.onKeydown("script", { key: "ArrowLeft", preventDefault() {} });
        assertEqual(UiSplit.state.script.width, 400, "and the left one narrows it");
        UiSplit.onKeydown("script", { key: "Home", preventDefault() {} });
        assertEqual(UiSplit.state.script.width, UiSplit.MIN, "Home goes to the minimum");
        UiSplit.onKeydown("script", { key: "End", preventDefault() {} });
        assertEqual(UiSplit.state.script.width, UiSplit.maxWidth("script"), "End goes to the maximum");
        assertEqual(handle.getAttribute("aria-valuemin"), String(UiSplit.MIN), "the separator announces the minimum");
        assertEqual(handle.getAttribute("aria-valuemax"), String(UiSplit.maxWidth("script")), "and the maximum");
      } finally {
        Object.assign(UiSplit.state.script, before);
        UiSplit.apply("script");
      }
    });

    /* --- Cases T6c: search and replace in the table --------------------- */

    /** Minimal table with names and notes for the search cases. */
    function buildSearchTable() {
      const table = Model.createTable("search", [{ name: "name" }, { name: "city" }, { name: "nota" }]);
      table.rows.push({ name: "Ana", city: "Santander", nota: "ana y Ana" });
      table.rows.push({ name: "ana belén", city: "Valladolid", nota: null });
      return table;
    }

    /** Minimal project with the search table for the interface cases. */
    function buildSearchProject() {
      return {
        name: "search",
        testing: false,
        tables: [buildSearchTable()],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_EscapeRegExp_Expect_LiteralText", () => {
      assertEqual(Utils.escapeRegExp("a.b*c"), "a\\.b\\*c", "dot and asterisk escaped");
      assertEqual(Utils.escapeRegExp("1+1 (total)"), "1\\+1 \\(total\\)", "regular expression signs");
      assertEqual(Utils.escapeRegExp("normal"), "normal", "plain text does not change");
    });

    SelfTests.add("When_SearchWithStar_Expect_AnySequence", () => {
      const regex = Search.compile("a*z");
      assert(regex !== null, "the pattern compiles");
      assertEqual(Search.count("abcz", regex), 1, "the wildcard covers any sequence");
      assertEqual(Search.count("az", regex), 1, "and none as well");
      assertEqual(Search.count("Abcz", regex), 1, "without matching case");
      assertEqual(Search.count("abz abz", regex), 2, "several matches per value");
      assertEqual(Search.compile(""), null, "the empty pattern does not search");
      assertEqual(Search.count("Abcz", Search.compile("a*c", { matchCase: true })), 0, "with upper case and «match case», it does not match");
    });

    SelfTests.add("When_SearchWithQuestionMark_Expect_OneCharacter", () => {
      const regex = Search.compile("a?z");
      assertEqual(Search.count("axz", regex), 1, "«?» is fine for one character");
      assertEqual(Search.count("az", regex), 0, "and only for one: it cannot be missing");
      assertEqual(Search.count("axxz", regex), 0, "nor be left over");
      assertEqual(Search.count("a.z", regex), 1, "the rest of the pattern is searched as it is");
      assertEqual(Search.count("abz abz", Search.compile("+?z")), 0, "the regular expression signs go literally");
      assertEqual(
        Search.segments("ana", "?n?"),
        [{ text: "ana", match: true }],
        "the single character wildcards are highlighted too",
      );
    });

    SelfTests.add("When_SearchInTable_Expect_CellsWithCount", () => {
      const table = buildSearchTable();
      assertEqual(
        Search.find(table, "ana").map((cell) => [cell.index, cell.field, cell.count]),
        [[0, "name", 1], [1, "name", 1], [0, "nota", 2]],
        "one row per cell with matches, per field and per row",
      );
      assertEqual(Search.find(table, "z").length, 0, "without matches there are no rows");
      assertEqual(Search.find(table, "").length, 0, "the empty pattern returns nothing");
    });

    SelfTests.add("When_SearchInColumn_Expect_OnlyThatColumn", () => {
      const table = buildSearchTable();
      assertEqual(
        Search.find(table, "ana", "nota").map((cell) => [cell.index, cell.field, cell.count]),
        [[0, "nota", 2]],
        "only the chosen column",
      );
      assertEqual(Search.targetFields(table, "no_existe").length, 0, "a column that does not exist searches in nothing");
      assertEqual(Search.targetFields(table, "").length, 3, "without a column every field is searched");
    });

    SelfTests.add("When_SearchSegments_Expect_MarkedMatches", () => {
      assertEqual(
        Search.segments("Ana y ana", "ana"),
        [{ text: "Ana", match: true }, { text: " y ", match: false }, { text: "ana", match: true }],
        "alternating stretches of text and match",
      );
      assertEqual(Search.segments("hola", ""), [{ text: "hola", match: false }], "without a pattern, one single stretch");
      assertEqual(Search.segments("abc", "*"), [{ text: "abc", match: true }], "the bare wildcard covers the whole value");
    });

    SelfTests.add("When_ReplaceInTable_Expect_AllOccurrences", () => {
      const table = buildSearchTable();
      const result = Search.replace(table, "ana", "Eva");
      assertEqual(result.count, 4, "four replacements");
      assertEqual(result.cells.length, 3, "in three cells");
      assertEqual(result.rows, [0, 1], "rows affected");
      assertEqual(result.fields, ["name", "nota"], "fields affected");
      assertEqual(table.rows[0].name, "Eva", "the whole value is replaced");
      assertEqual(table.rows[0].nota, "Eva y Eva", "every occurrence of the cell");
      assertEqual(table.rows[1].name, "Eva belén", "the rest of the text is kept");
      assertEqual(table.rows[1].city, "Valladolid", "what does not match is not touched");
    });

    SelfTests.add("When_ReplaceInColumn_Expect_OtherColumnsUntouched", () => {
      const table = buildSearchTable();
      const result = Search.replace(table, "ana", "Eva", "name");
      assertEqual(result.count, 2, "one replacement by name");
      assertEqual(result.fields, ["name"], "only the chosen column is touched");
      assertEqual(table.rows[0].name, "Eva", "the name changes");
      assertEqual(table.rows[0].nota, "ana y Ana", "the grade stays as it was");
    });

    SelfTests.add("When_ReplaceValues_Expect_InferredTypes", () => {
      const table = Model.createTable("codigos", [{ name: "code" }]);
      table.rows.push({ code: 1234 });
      table.rows.push({ code: "A-1234" });
      Search.replace(table, "23", "99");
      assertEqual(table.rows[0].code, 1994, "the number is still a number");
      assertEqual(table.rows[1].code, "A-1994", "the text is still text");
    });

    SelfTests.add("When_ReplaceWithEmpty_Expect_CellCleared", () => {
      const table = Model.createTable("texts", [{ name: "text" }]);
      table.rows.push({ text: "abc" });
      table.rows.push({ text: "xabc" });
      const result = Search.replace(table, "a*c", "");
      assertEqual(result.count, 2, "two replacements");
      assertEqual(table.rows[0].text, null, "the cell left empty becomes null");
      assertEqual(table.rows[1].text, "x", "only what was found disappears");
    });

    SelfTests.add("When_ReplaceIdField_Expect_Skipped", () => {
      const table = Model.createTable("personas", [{ name: "name" }]);
      Model.createIdField(table, "id");
      Model.addRow(table, { name: "1 y 1" });
      const result = Search.replace(table, "1", "9");
      assertEqual(table.rows[0].id, 1, "the auto-numbered ID does not change");
      assertEqual(table.rows[0].name, "9 y 9", "the other fields do");
      assertEqual(result.fields, ["name"], "only the text field is touched");
      assertEqual(Search.writableFields(table, "id"), [], "the ID field cannot be replaced");
      assertEqual(Search.targetFields(table, "id").length, 1, "but it can be searched in");
    });

    SelfTests.add("When_OpenReplaceDialog_Expect_MatchesListedAndReplaced", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        row: Ui.state.selectedRow,
        answer: Dialogs.answer,
      };
      Store.replaceProject(buildSearchProject());
      Ui.selectTable("search");
      document.getElementById("btn-replace").click();
      const dialogo = document.getElementById("dlg-search");
      assertEqual(dialogo.open, true, "the «Replace…» button opens the window");
      // The window remembers the column chosen last time and other cases
      // leave another one set: here the behaviour with all of them is checked.
      document.getElementById("search-column").value = "";
      assertEqual(document.getElementById("search-replacement-row").hidden, false, "with the replacement field in view");
      assertEqual(
        [...document.getElementById("search-column").options].map((option) => option.value),
        ["", "name", "city", "nota"],
        "the selector offers all the columns",
      );
      document.getElementById("search-patron").value = "ana";
      UiSearch.refresh();
      const rows = [...document.querySelectorAll("#search-results tbody tr")];
      assertEqual(rows.length, 3, "one row per cell with matches");
      assertEqual(
        document.getElementById("search-summary").textContent,
        "4 match(es) in 3 cell(s) · 2 row(s) · 2 field(s)",
        "the summary counts matches, cells, rows and fields",
      );
      assertEqual(
        [...rows[0].children].map((td) => td.textContent),
        ["1", "name", "Ana", "1"],
        "the first match with its row, field, value and count",
      );
      assertEqual(rows[2].children[2].querySelectorAll("mark").length, 2, "the matches are highlighted");
      assertEqual(rows[2].children[2].title, "ana y Ana", "the whole value stays in the title");

      document.getElementById("search-replacement").value = "Eva";
      Dialogs.answer = true;
      await UiSearch.replaceAll();
      Dialogs.answer = antes.answer;
      const table = Model.findTable(Store.project, "search");
      assertEqual(table.rows[0].name, "Eva", "the match is replaced");
      assertEqual(table.rows[0].nota, "Eva y Eva", "every one of the cell");
      assertEqual(table.rows[1].name, "Eva belén", "keeping the rest of the text");
      assertEqual(Store.dirty, true, "the project is left pending save");
      assertEqual(document.getElementById("search-summary").textContent, "No matches.", "there is none left");
      UiSearch.close();
      assertEqual(dialogo.open, false, "the window closes");
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.selectedRow = antes.row;
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_CancelReplace_Expect_DataUntouched", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        answer: Dialogs.answer,
      };
      Store.replaceProject(buildSearchProject());
      Ui.selectTable("search");
      document.getElementById("btn-replace").click();
      document.getElementById("search-patron").value = "ana";
      document.getElementById("search-replacement").value = "Eva";
      Dialogs.answer = false;
      await UiSearch.replaceAll();
      Dialogs.answer = antes.answer;
      assertEqual(Model.findTable(Store.project, "search").rows[0].name, "Ana", "cancelling changes nothing");
      assertEqual(Store.dirty, antes.dirty, "and the project stays as it was, without new changes");
      document.getElementById("search-column").value = "nota";
      document.getElementById("search-patron").value = "";
      UiSearch.refresh();
      assertEqual(
        document.querySelector("#search-results tbody td").textContent,
        "Type some text to search (use * for any sequence and ? for one character).",
        "without a pattern, the window asks for a text",
      );
      UiSearch.close();
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_ReplaceWithOnlyIdMatches_Expect_Refused", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        view: Ui.state.view,
        table: Ui.state.activeTable,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
      };
      const table = Model.createTable("with_id", [{ name: "name" }]);
      Model.createIdField(table, "id");
      Model.addRow(table, { name: "1 y 1" });
      Store.replaceProject({
        name: "with_id",
        testing: false,
        tables: [table],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("with_id");
      document.getElementById("btn-replace").click();
      document.getElementById("search-patron").value = "1";
      document.getElementById("search-replacement").value = "9";

      // With every column, the matches of the ID field do not count.
      Dialogs.log = [];
      Dialogs.answer = false;
      await UiSearch.replaceAll();
      const message = Dialogs.log[0] || "";
      assert(message.includes("2 match(es) in 1 cell(s)"), "the ID is left out of the count: " + message);

      // Choosing the ID column leaves nothing to replace and it says so.
      document.getElementById("search-column").value = "id";
      UiSearch.refresh();
      await UiSearch.replaceAll();
      assertEqual(
        document.getElementById("status").textContent,
        "“id” is the auto-increment ID field: it is not replaced.",
        "the warning about the ID field",
      );
      assertEqual(Model.findTable(Store.project, "with_id").rows[0].id, 1, "the ID stays the same");
      UiSearch.close();
      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    SelfTests.add("When_ClickSearchMatch_Expect_CellFocused", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        view: Ui.state.view,
        table: Ui.state.activeTable,
        row: Ui.state.selectedRow,
        pagina: Ui.state.page,
      };
      Store.replaceProject(buildSearchProject());
      Ui.selectTable("search");
      document.getElementById("btn-search").click();
      assertEqual(document.getElementById("search-replacement-row").hidden, true, "in search mode there is no replacement field");
      document.getElementById("search-column").value = "city";
      document.getElementById("search-patron").value = "valladolid";
      UiSearch.refresh();
      assertEqual(
        document.getElementById("search-summary").textContent,
        "1 match(es) in 1 cell(s) · 1 row(s) · 1 field(s)",
        "the summary of a search in a single column",
      );
      document.querySelector("#search-results tbody tr").click();
      assertEqual(document.getElementById("dlg-search").open, false, "choosing a match closes the window");
      assertEqual(Ui.state.selectedRow, 1, "that row is selected");
      const input = document.querySelector("#table-grid tbody tr[data-index=\"1\"] input[data-field=\"city\"]");
      assertEqual(document.activeElement, input, "and the focus goes to the cell found");
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.selectedRow = antes.row;
      Ui.state.page = antes.pagina;
      Ui.showView(antes.view);
      Ui.renderAll();
    });

    /* --- Cases T5: ID fields and foreign keys --------------------------- */

    SelfTests.add("When_MarkFieldAsId_Expect_IdFieldAndNextId", () => {
      const table = Model.createTable("t", [{ name: "code" }, { name: "seats", type: "number" }]);
      Model.addRow(table, { code: "K-101", seats: 60 });
      Model.setIdField(table, "seats");
      assertEqual(table.idField, "seats", "the marked field becomes the ID");
      assertEqual(table.nextId, 61, "the counter follows the largest of the values");
      Model.addRow(table, { code: "K-102" });
      assertEqual(table.rows[1].seats, 61, "the new row gets the next ID");
      Model.setIdField(table, null);
      assertEqual(table.idField, null, "the ID field can be unticked");
    });

    SelfTests.add("When_FieldReferenceRoundTrip_Expect_PersistedInFields", () => {
      const table = Model.createTable("buildings", [{ name: "id_building", type: "number" }, { name: "id_campus", type: "number" }]);
      table.fields[1].references = { table: "campuses", field: "id_campus" };
      const project = { name: "p", testing: false, tables: [table], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const text = Persistence.serializeProject(project);
      assert(text.includes('"references"'), "the foreign key is written in the JSON: " + text);
      const result = Persistence.parseProject(text);
      assert(result.ok, "the project loads again: " + JSON.stringify(result.errors));
      assertEqual(result.project.tables[0].fields[1].references, { table: "campuses", field: "id_campus" }, "the reference is kept");
      assert(!("references" in result.project.tables[0].fields[0]), "the field without a foreign key carries no references key");
    });

    SelfTests.add("When_InvalidFieldReferences_Expect_Error", () => {
      const text = JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "x",
        tables: [{ name: "t", fields: [{ name: "a", references: { table: 1, field: "b" } }], rows: [] }],
        queries: [],
      });
      const result = Persistence.parseProject(text);
      assert(!result.ok, "a badly formed reference must be rejected");
      assert(result.errors.some((e) => e.includes("references")), "the error mentions references: " + JSON.stringify(result.errors));
    });

    SelfTests.add("When_RenameReferencedFieldOrTable_Expect_ReferencesAligned", () => {
      const campuses = Model.createTable("campuses", [{ name: "id_campus", type: "number" }]);
      const buildings = Model.createTable("buildings", [{ name: "id_building", type: "number" }, { name: "id_campus", type: "number" }]);
      buildings.fields[1].references = { table: "campuses", field: "id_campus" };
      const project = { name: "p", tables: [campuses, buildings], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      assertEqual(Model.renameFieldReferences(project, "campuses", "id_campus", "id_campus"), 1, "a foreign key follows the field");
      assertEqual(buildings.fields[1].references, { table: "campuses", field: "id_campus" }, "the referenced field is updated");
      assertEqual(Model.renameTableReferences(project, "campuses", "campus"), 1, "and to the renamed table");
      assertEqual(buildings.fields[1].references, { table: "campus", field: "id_campus" }, "the referenced table is updated");
      assertEqual(Model.fieldsReferencing(project, "campus", "id_campus"), [{ table: "buildings", field: "id_campus" }], "the foreign key is found");
      assertEqual(Model.clearReferencesToTable(project, "campus"), 1, "deleting the target table removes the references");
      assert(!("references" in buildings.fields[1]), "the field is left without a foreign key");
    });

    SelfTests.add("When_MarkIdAndForeignKeyInDialog_Expect_MetadataSaved", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "fk",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "",
            idField: "id_campus",
            nextId: 5,
            fields: [{ name: "id_campus", description: null, type: "number" }, { name: "name", description: null, type: "string" }],
            rows: [{ id_campus: 1, name: "Norte" }, { id_campus: 2, name: "Sur" }],
          },
          {
            name: "buildings",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "id_building", description: null, type: "number" }, { name: "id_campus", description: null, type: "number" }],
            rows: [],
          },
        ],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("buildings");
      Ui.renderFields(Model.findTable(Store.project, "buildings"));

      // The ID field is ticked with the checkbox of its row.
      const idChecks = document.querySelectorAll("#table-fields input.field-id");
      assertEqual(idChecks.length, 2, "one ID checkbox per field");
      idChecks[0].click();
      const buildings = Model.findTable(Store.project, "buildings");
      assertEqual(buildings.idField, "id_building", "the checkbox sets idField");
      assertEqual(buildings.nextId, 1, "and leaves the count ready");
      assertEqual(document.querySelectorAll("#table-fields input.field-id")[0].checked, true, "the checkbox is marked");

      // The foreign key unfolds the table and field combos.
      document.querySelectorAll("#table-fields input.field-fk")[1].click();
      assertEqual(buildings.fields[1].references, { table: "campuses", field: "id_campus" }, "by default it points at the other table and at its ID field");
      assertEqual(document.querySelectorAll("#table-fields select.field-fk-table").length, 1, "the table combo shows up");
      const fieldCombo = document.querySelector("#table-fields select.field-fk-field");
      assertEqual(fieldCombo.options.length, 2, "the field combo depends on the chosen table");
      fieldCombo.value = "name";
      fieldCombo.dispatchEvent(new Event("change", { bubbles: true }));
      assertEqual(buildings.fields[1].references.field, "name", "the dependent combo sets the related field");

      // Only one checkbox: ticking the previous row unticks the other one.
      document.querySelectorAll("#table-fields input.field-id")[1].click();
      assertEqual(buildings.idField, "id_campus", "there can be only one ID field");
      assertEqual(document.querySelectorAll("#table-fields input.field-id")[0].checked, false, "the previous checkbox is unticked");

      // It is stored inside fields when serialising; when unticked, it is deleted.
      assert(Persistence.serializeProject(Store.project).includes('"references"'), "the foreign key travels in the JSON");
      document.querySelectorAll("#table-fields input.field-fk")[1].click();
      assert(!("references" in buildings.fields[1]), "unticking removes the reference");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenderFields_Expect_IncomingForeignKeysReadOnly", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "fk-inversa",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "",
            idField: "id_campus",
            nextId: 1,
            fields: [{ name: "id_campus", description: null, type: "number" }, { name: "name", description: null, type: "string" }],
            rows: [],
          },
          {
            name: "buildings",
            description: "",
            idField: "id_building",
            nextId: 1,
            fields: [
              { name: "id_building", description: null, type: "number" },
              { name: "id_campus", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [],
          },
          {
            name: "classrooms",
            description: "",
            idField: "id_classroom",
            nextId: 1,
            fields: [
              { name: "id_classroom", description: null, type: "number" },
              { name: "id_campus", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [],
          },
        ],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("campuses");
      Ui.renderFields(Model.findTable(Store.project, "campuses"));
      const headers = [...document.querySelectorAll("#table-fields thead th")].map((th) => th.textContent);
      assert(headers.includes("Is foreign key"), "the column of the inverse relation exists: " + headers.join(" | "));
      const first = document.querySelector("#table-fields tbody tr td.col-fk-inversa");
      assertEqual([...first.children].map((div) => div.textContent), ["buildings.id_campus", "classrooms.id_campus"], "every field that references it goes on its own line");
      assertEqual(first.querySelectorAll("input, select").length, 0, "the inverse relation is read-only");
      assertEqual(document.querySelectorAll("#table-fields tbody tr")[1].querySelector("td.col-fk-inversa").textContent, "—", "a field with no references shows a dash");

      // The table itself is offered as a target (self-referencing relationships).
      Ui.selectTable("buildings");
      Ui.renderFields(Model.findTable(Store.project, "buildings"));
      document.querySelectorAll("#table-fields input.field-fk")[0].click();
      const combo = document.querySelector("#table-fields select.field-fk-table");
      assertEqual([...combo.options].map((option) => option.value), ["campuses", "classrooms", "buildings"], "the target combo lists the other tables and, at the end, its own");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OpenStructureJson_Expect_MetadataAndReferences", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "structure",
        testing: false,
        tables: [
          {
            name: "sedes",
            description: "Campus de la universidad.",
            idField: "id_sede",
            nextId: 5,
            fields: [
              { name: "id_sede", description: "Identificador", type: "number" },
              { name: "nombre", description: "Nombre del campus", type: "string" },
              { name: "id_edificio", description: "Edificio al que pertenece", type: "number", references: { table: "edificios", field: "id_edificio" } },
            ],
            rows: [{ id_sede: 1, nombre: "Norte", id_edificio: 1 }],
          },
        ],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("sedes");
      const table = Model.findTable(Store.project, "sedes");

      // The JSON keeps the metadata and the foreign reference, and leaves the rows out.
      const structure = JSON.parse(Ui.structureJson(table));
      assertEqual(structure.name, "sedes", "the name is written");
      assertEqual(structure.description, "Campus de la universidad.", "the description is written");
      assertEqual(structure.idField, "id_sede", "the ID field is written");
      assertEqual(structure.nextId, 5, "the counter is written");
      assertEqual(structure.fields.length, 3, "every field is written");
      assertEqual(structure.fields[2].references, { table: "edificios", field: "id_edificio" }, "the foreign key reference is included");
      assert(!("rows" in structure), "the rows are left out");

      // The button opens the window and fills the box with the same JSON.
      document.getElementById("btn-structure").click();
      const dialog = document.getElementById("dlg-structure");
      assertEqual(dialog.open, true, "the structure window opens");
      assertEqual(document.getElementById("structure-json-text").value, Ui.structureJson(table), "the box shows the structure");
      assertEqual(document.getElementById("structure-fields-text").value, Ui.structureFields(table), "the box shows the field list");
      assertEqual(Ui.structureFields(table), "id_sede,\nnombre,\nid_edificio", "the fields go one per line separated by commas");
      assertEqual(Ui.structureFields({ fields: [{ name: "order" }, { name: "Fecha nacimiento" }] }), "[order],\n[Fecha nacimiento]", "names that need brackets are quoted for the SQL");
      assertEqual(document.getElementById("dlg-structure-table").textContent, I18n.t("ui.tableTitle", { tableName: "sedes" }), "the title names the table");
      document.getElementById("btn-close-structure").click();
      assertEqual(dialog.open, false, "it closes with the button");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_MoveCursorInQueryOrScript_Expect_PositionInStatusBar", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      Store.replaceProject({
        name: "cursor",
        testing: false,
        tables: [],
        queries: [{ name: "q", description: "", sql: "SELECT 1\nFROM t", assert: null }],
        scripts: [{ name: "s", description: "", code: "const a = 1;\nconst b = 2;" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.renderAll();

      // A query: line 2, column 6 (just after «FROM »).
      UiQueries.select("q");
      const query = document.getElementById("query-sql");
      const queryOffset = query.value.indexOf("FROM t") + "FROM ".length;
      query.setSelectionRange(queryOffset, queryOffset);
      query.dispatchEvent(new Event("select"));
      assertEqual(
        document.getElementById("cursor-position").textContent,
        I18n.t("status.position", { line: 2, column: 6 }),
        "the position of the query is shown",
      );
      assertEqual(document.getElementById("cursor-position").hidden, false, "and it is visible");

      // A script: line 2, column 7 (just after «const »).
      UiScripts.select("s");
      const script = document.getElementById("script-code");
      const scriptOffset = script.value.indexOf("const b") + "const ".length;
      script.setSelectionRange(scriptOffset, scriptOffset);
      script.dispatchEvent(new Event("select"));
      assertEqual(
        document.getElementById("cursor-position").textContent,
        I18n.t("status.position", { line: 2, column: 7 }),
        "the position of the script is shown",
      );

      // Any other view hides it.
      Ui.showView("vacio");
      assertEqual(document.getElementById("cursor-position").hidden, true, "it hides outside a query or a script");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.state.activeScript = antes.script;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OpenRelationsMatrix_Expect_TablesAcrossWithKeysAndQueries", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
      };
      const query = (name, sql) => ({
        name,
        description: "",
        sql: sql || "SELECT e.id_building FROM buildings AS e INNER JOIN campuses AS s ON e.id_campus = s.id_campus",
        assert: null,
      });
      Store.replaceProject({
        name: "relations",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "",
            idField: "id_campus",
            nextId: 1,
            fields: [
              { name: "id_campus", description: null, type: "number" },
              { name: "campus_padre", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [{ id_campus: 1, campus_padre: null }, { id_campus: 2, campus_padre: 1 }],
          },
          {
            name: "buildings",
            description: "",
            idField: "id_building",
            nextId: 1,
            fields: [
              { name: "id_building", description: null, type: "number" },
              { name: "id_campus", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [{ id_building: 1, id_campus: 1 }, { id_building: 2, id_campus: 1 }, { id_building: 3, id_campus: 2 }],
          },
          {
            name: "classrooms",
            description: "",
            idField: "id_classroom",
            nextId: 1,
            fields: [
              { name: "id_classroom", description: null, type: "number" },
              { name: "id_building", description: null, type: "number", references: { table: "buildings", field: "id_building" } },
            ],
            rows: [{ id_classroom: 1, id_building: 1 }, { id_classroom: 2, id_building: 9 }],
          },
        ],
        queries: [query("q"), query("q2"), query("q3"), query("q4"), query("q5", "SELECT a.id_classroom FROM classrooms AS a, campuses AS s")],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      UiRelations.show();
      assertEqual(document.getElementById("view-relations").hidden, false, "the matrix view is visible");
      assertEqual(document.getElementById("view-tables").hidden, true, "and the others, hidden");

      const grid = document.getElementById("table-relations");
      assertEqual(
        [...grid.querySelectorAll("thead th")].map((th) => th.textContent),
        ["source ↓ / target →", "campuses", "buildings", "classrooms"],
        "the tables are the rows and the columns",
      );
      assertEqual(grid.querySelectorAll("tbody tr").length, 3, "one row per table");

      const cell = (row, column) => grid.querySelector(`td.cell[data-row="${row}"][data-column="${column}"]`);
      const buildingsCampuses = cell("buildings", "campuses");
      assertEqual([...buildingsCampuses.querySelectorAll("div.rel")].map((d) => d.textContent), ["id_campus → id_campus"], "the foreign key goes in the child → parent cell");
      assert(buildingsCampuses.classList.contains("with-relation"), "the cell with a foreign key is highlighted");
      assertEqual(buildingsCampuses.querySelector("div.figures").textContent, "0|0|3|0|2|1|1", "the seven figures of the crossing go inside the cell, counting the rows of that crossing");
      assertEqual([...buildingsCampuses.querySelectorAll("button.figure")].map((b) => b.textContent), ["3", "2", "1", "1"], "only the figures greater than 0 are links");
      assertEqual(buildingsCampuses.querySelector("button.figure").title, "3 rows of “buildings” with a row in “campuses”, through foreign key id_campus → id_campus. Click it to generate and run the query that returns those rows.", "the hint names the tables of the crossing");
      assertEqual(buildingsCampuses.querySelector("div.queries").textContent, "4 queries", "of the queries only the number is shown");
      assert(buildingsCampuses.querySelector("div.queries").title.includes("q4"), "the names stay in the hint of the cell");

      assertEqual(cell("campuses", "buildings").textContent, "·", "the pair is counted only once: the «is a foreign key of» cell is left empty");
      assertEqual(cell("campuses", "classrooms").textContent, "1 query", "without a foreign key, the count goes in the cell of the first table");
      assertEqual(cell("classrooms", "campuses").textContent, "·", "and it is not repeated in the symmetric cell");
      assertEqual(cell("campuses", "buildings").querySelector("div.figures"), null, "the figures come out only in the origin → target cell");
      assertEqual(cell("classrooms", "campuses").querySelector("div.figures"), null, "and not in the symmetric cell of the same crossing");

      assertEqual([...cell("campuses", "campuses").querySelectorAll("div.rel")].map((d) => d.textContent), ["campus_padre → id_campus"], "the foreign keys of the table itself come out on the diagonal");
      assertEqual(cell("campuses", "campuses").querySelector("div.figures").textContent, "1|0|1|1|1|1|0", "and the diagonal carries its own figures");
      assertEqual(cell("classrooms", "classrooms").textContent, "·", "a table without foreign keys of its own is left empty on the diagonal");
      assertEqual(document.getElementById("relations-info").textContent, "3 table(s) · 3 foreign key(s) · 5 query(s)", "the summary counts tables, foreign keys and queries");
      assertEqual(cell("classrooms", "buildings").querySelector("div.figures").textContent, "0|1|1|2|1|1|0", "every crossing carries its own figures");
      assert(document.getElementById("relations-leyenda-figures").textContent.includes("column’s table with more than one"), "with the legend of the figures below the matrix");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ClickViewRelations_Expect_DialogMatrixWithoutQueries", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "recordatorio",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "",
            idField: "id_campus",
            nextId: 1,
            fields: [{ name: "id_campus", description: null, type: "number" }],
            rows: [{ id_campus: 1 }, { id_campus: 2 }],
          },
          {
            name: "buildings",
            description: "",
            idField: "id_building",
            nextId: 1,
            fields: [
              { name: "id_building", description: null, type: "number" },
              { name: "id_campus", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [{ id_building: 1, id_campus: 1 }, { id_building: 2, id_campus: null }],
          },
        ],
        queries: [{
          name: "q",
          description: "",
          sql: "SELECT e.id_building FROM buildings AS e INNER JOIN campuses AS s ON e.id_campus = s.id_campus",
          assert: null,
        }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      document.getElementById("btn-ver-relations").click();
      const dialog = document.getElementById("dlg-relations");
      assertEqual(dialog.open, true, "the button opens the pop-up window");
      const grid = document.getElementById("table-relations-dlg");
      assertEqual(
        [...grid.querySelectorAll("thead th")].map((th) => th.textContent),
        ["source ↓ / target →", "campuses", "buildings"],
        "the matrix of the reminder carries the tables in rows and columns",
      );
      const cruce = grid.querySelector("td.cell[data-row=\"buildings\"][data-column=\"campuses\"]");
      assertEqual([...cruce.querySelectorAll("div.rel")].map((d) => d.textContent), ["id_campus → id_campus"], "with the foreign key in the child → parent cell");
      assertEqual(cruce.querySelector("div.figures").textContent, "1|0|1|1|1|1|0", "the seven figures of the crossing go inside the cell of the reminder");
      assertEqual(grid.querySelectorAll("button.figure").length, 0, "the reminder leaves the figures without links");
      assertEqual(grid.querySelectorAll("div.queries").length, 0, "without information about queries in any cell");
      assertEqual(document.getElementById("dlg-relations-info").textContent, "2 table(s) · 1 foreign key(s)", "the summary only talks about tables and foreign keys");
      // Read it again inside every language: switching re-translates the dialog.
      const recordatorio = () => document.getElementById("dlg-relations-recordatorio").textContent;
      SelfTests.inLanguage("es", () => {
        assert(recordatorio().includes("Un origen tiene 0 o 1 destinos relacionados."), "the reminder reminds you of the origin side: " + recordatorio());
        assert(recordatorio().includes("Un destino tiene 0, 1 o varios orígenes relacionados."), "and the target side: " + recordatorio());
      });
      SelfTests.inLanguage("en", () => {
        assert(recordatorio().includes("An origin has 0 or 1 related targets."), "and the same in English: " + recordatorio());
        assert(recordatorio().includes("A target has 0, 1 or several related origins."), "also the target side: " + recordatorio());
      });
      assertEqual(grid.querySelector("td.cell[data-row=\"campuses\"][data-column=\"buildings\"]").querySelector("div.figures"), null, "the symmetric cell is left without figures");
      assert(document.getElementById("dlg-relations-leyenda-figures").textContent.includes("whose key is null"), "with the legend of the figures below the matrix");
      document.getElementById("btn-close-relations").click();
      assertEqual(dialog.open, false, "«Close» closes the window");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_VisitPlaces_Expect_HistoryBarWithLinks", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
        history: UiHistory.entries.slice(),
      };
      UiHistory.entries = [];
      Store.replaceProject({
        name: "historial",
        testing: false,
        tables: [{
          name: "t1",
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [],
        }],
        queries: [{ name: "q1", description: "", sql: "SELECT * FROM t1", assert: null }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });

      const texts = () => [...document.querySelectorAll("#history-list li button")].map((b) => b.textContent);
      const label = (key, params) => I18n.t(key, params);

      Ui.showView("vacio");
      Ui.selectTable("t1");
      UiQueries.select("q1");
      Ui.showView("import");
      assertEqual(
        texts(),
        [label("history.view.vacio"), label("history.table", { name: "t1" }), label("history.query", { name: "q1" }), label("history.view.import")],
        "every visited place is kept in the bar, in visit order",
      );

      // Revisiting a place does not duplicate it: it moves to the end.
      Ui.selectTable("t1");
      assertEqual(
        texts(),
        [label("history.view.vacio"), label("history.query", { name: "q1" }), label("history.view.import"), label("history.table", { name: "t1" })],
        "revisiting a place moves it to the end",
      );
      assertEqual(document.querySelectorAll("#history-list li.current").length, 1, "the place on screen is highlighted");

      // Clicking a past place goes back to it without adding a new entry.
      const home = [...document.querySelectorAll("#history-list li button")].find((b) => b.textContent === label("history.view.vacio"));
      home.click();
      assertEqual(Ui.state.view, "vacio", "the link opens the visited place");
      assertEqual(UiHistory.entries.filter((entry) => entry.view === "vacio").length, 1, "without duplicating it");
      assertEqual(UiHistory.entries[UiHistory.entries.length - 1].view, "vacio", "and it becomes the most recent place");

      // Going back to the table restores the table view and its selection.
      const tableLink = [...document.querySelectorAll("#history-list li button")].find((b) => b.textContent === label("history.table", { name: "t1" }));
      tableLink.click();
      assertEqual(Ui.state.view, "table", "the table is opened again");
      assertEqual(Ui.state.activeTable, "t1", "with its table selected");

      // The links to something that no longer exists are dropped.
      Store.project.tables = [];
      Store.project.queries = [];
      UiHistory.render();
      assertEqual(texts(), [label("history.view.import"), label("history.view.vacio")], "the dead links of the deleted table and query are dropped, keeping the generic places");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      UiHistory.entries = antes.history.filter((place) => UiHistory.exists(place));
      UiHistory.render();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_VisitMoreThanTenPlaces_Expect_OnlyLastTenLinks", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
        history: UiHistory.entries.slice(),
      };
      UiHistory.entries = [];
      Store.replaceProject({
        name: "historial-largo",
        testing: false,
        tables: Array.from({ length: 11 }, (_, i) => ({
          name: `t${i + 1}`,
          description: "",
          idField: null,
          nextId: 1,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [],
        })),
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });

      for (let i = 1; i <= 11; i += 1) {
        Ui.selectTable(`t${i}`);
      }

      const texts = [...document.querySelectorAll("#history-list li button")].map((b) => b.textContent);
      assertEqual(texts.length, 10, "the bar only shows the 10 last visits");
      assertEqual(
        texts,
        Array.from({ length: 10 }, (_, i) => I18n.t("history.table", { name: `t${i + 2}` })),
        "the oldest visits fall out of the bar and the 10 last ones stay in visit order",
      );
      assertEqual(UiHistory.entries.length, 10, "the history keeps no more than 10 places");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      UiHistory.entries = antes.history.filter((place) => UiHistory.exists(place));
      UiHistory.render();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ClickFigure_Expect_GeneratedQueryWithThoseRows", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
        query: Ui.state.activeQuery,
      };
      const query = (name) => ({ name, description: "", sql: "SELECT 1 FROM x", assert: null });
      Store.replaceProject({
        name: "figures",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "",
            idField: "id_campus",
            nextId: 1,
            fields: [{ name: "id_campus", description: null, type: "number" }],
            rows: [{ id_campus: 1 }, { id_campus: 2 }],
          },
          {
            name: "buildings",
            description: "",
            idField: "id_building",
            nextId: 1,
            fields: [
              { name: "id_building", description: null, type: "number" },
              { name: "id_campus", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [
              { id_building: 1, id_campus: 1 },
              { id_building: 2, id_campus: 1 },
              { id_building: 3, id_campus: 9 },
            ],
          },
        ],
        queries: [query("q")],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      UiRelations.show();
      const cell = document.querySelector("#table-relations td.cell[data-row=\"buildings\"][data-column=\"campuses\"]");
      assertEqual(cell.querySelector("div.figures").textContent, "0|1|2|1|1|0|1", "the figures of the test crossing");
      const enlaces = [...cell.querySelectorAll("button.figure")];
      assertEqual(enlaces.map((b) => b.textContent), ["1", "2", "1", "1", "1"], "every figure greater than 0 is a link");
      assertEqual(
        enlaces.map((b) => b.title.split(", through foreign key ")[0]),
        [
          "1 row of “buildings” whose key does not match any row of “campuses”",
          "2 rows of “buildings” with a row in “campuses”",
          "1 row of “campuses” with none from “buildings”",
          "1 row of “campuses” with some from “buildings”",
          "1 row of “campuses” with more than one from “buildings”",
        ],
        "every link explains its figure with the names of the two tables",
      );

      enlaces[1].click();
      const generadas = Store.project.queries.filter((item) => item.name.startsWith("buildings→campuses"));
      assertEqual(generadas.length, 1, "the link creates a new query");
      assertEqual(generadas[0].name, "buildings→campuses · rows of buildings with a target", "with a name that says which figure it proves");
      assertEqual(generadas[0].sql, "SELECT o.* FROM buildings AS o INNER JOIN campuses AS d ON o.id_campus = d.id_campus", "and the SQL that returns the rows counted");
      assertEqual(Ui.state.activeQuery, generadas[0].name, "the query is left selected in the editor");
      assertEqual(document.getElementById("view-query").hidden, false, "jumping to the query view");
      assertEqual(document.getElementById("query-sql").value, generadas[0].sql, "with its SQL in the editor");
      assertEqual(document.querySelectorAll("#query-result tbody tr").length, 2, "and run: you see the 2 rows that prove the figure");

      UiRelations.show();
      document.querySelectorAll("#table-relations td.cell[data-row=\"buildings\"][data-column=\"campuses\"] button.figure")[1].click();
      assertEqual(Store.project.queries.filter((item) => item.name.startsWith("buildings→campuses")).length, 1, "pressing the same figure again reuses the query, without duplicating it");

      UiRelations.show();
      const last = [...document.querySelectorAll("#table-relations td.cell[data-row=\"buildings\"][data-column=\"campuses\"] button.figure")].pop();
      last.click();
      const several = Store.project.queries.find((item) => item.name === "buildings→campuses · rows of campuses with more than 1 source");
      assert(several, "the figure of targets with more than one origin generates its query too");
      assertEqual(several.sql, "SELECT d.id_campus, COUNT(*) AS origins FROM campuses AS d INNER JOIN buildings AS o ON o.id_campus = d.id_campus GROUP BY d.id_campus HAVING COUNT(*) > 1", "grouping by the target field and filtering with HAVING");
      assertEqual(document.querySelectorAll("#query-result tbody tr").length, 1, "and it returns the target that goes over 1 origin");

      UiRelations.show();
      assertEqual(document.getElementById("relations-info").textContent, "2 table(s) · 1 foreign key(s) · 3 query(s)", "the generated queries add up to the ones of the project");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ViewTable_Expect_RelatedRowTipAndOriginLinks", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        table: Ui.state.activeTable,
        view: Ui.state.view,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject({
        name: "relacionadas",
        testing: false,
        tables: [
          {
            name: "campuses",
            description: "",
            idField: "id_campus",
            nextId: 1,
            fields: [
              { name: "id_campus", description: null, type: "number" },
              { name: "city", description: null, type: "string" },
            ],
            rows: [{ id_campus: 1, city: "Barcelona" }, { id_campus: 2, city: "Girona" }],
          },
          {
            name: "buildings",
            description: "",
            idField: "id_building",
            nextId: 1,
            fields: [
              { name: "id_building", description: null, type: "number" },
              { name: "id_campus", description: null, type: "number", references: { table: "campuses", field: "id_campus" } },
            ],
            rows: [
              { id_building: 1, id_campus: 1 },
              { id_building: 2, id_campus: 1 },
              { id_building: 3, id_campus: 9 },
            ],
          },
        ],
        queries: [{ name: "q", description: "", sql: "SELECT 1 FROM x", assert: null }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });

      // The target table: one column per foreign key that points at it.
      Ui.selectTable("campuses");
      const grid = document.getElementById("table-grid");
      assertEqual(
        [...grid.querySelectorAll("thead th")].map((th) => th.textContent),
        ["#", "id_campus", "city", "← buildings.id_campus", "⋯"],
        "the target table adds one column per foreign key pointing at it",
      );
      const cell = (index) => grid.querySelector(`tbody tr[data-index="${index}"] td.cell-origins`);
      assertEqual(cell(0).querySelector("button.link-origins").textContent, "2", "the number of related rows is itself the link");
      assertEqual(cell(1).textContent, "0", "a row without origins is left at 0");
      assertEqual(cell(1).querySelector("button.link-origins"), null, "and without a link");

      cell(0).querySelector("button.link-origins").click();
      const generada = Store.project.queries.find((query) => query.name.startsWith("buildings→campuses"));
      assert(generada, "the link generates a query");
      assertEqual(generada.sql, "SELECT o.* FROM buildings AS o WHERE o.id_campus = 1", "with the rows of the other table that point at that row");
      assertEqual(document.getElementById("query-sql").value, generada.sql, "that opens in the editor");
      assertEqual(document.querySelectorAll("#query-result tbody tr").length, 2, "and it is run: the 2 rows that point at campus 1");

      // The source table: the cell tip shows the related record.
      Ui.selectTable("buildings");
      const pista = (index) => document.querySelector(`#table-grid tbody tr[data-index="${index}"] input[data-field="id_campus"]`).title;
      assert(pista(0).includes("Foreign key “id_campus” → “campuses”.id_campus."), "the hint of the origin cell says which the foreign key is: " + pista(0));
      assert(pista(0).includes("Related row of “campuses”: id_campus = 1 · city = Barcelona"), "and it shows the related record: " + pista(0));
      assert(pista(2).includes("There is no row in “campuses” with id_campus = 9."), "and it warns when the value finds no row: " + pista(2));

      const linkRow = (index) => document.querySelector(`#table-grid tbody tr[data-index="${index}"] td button.link-relation`);
      assert(linkRow(0), "the cell of the related record carries its link");
      assertEqual(linkRow(2), null, "and it does not carry it when the value finds no row");

      linkRow(0).click();
      const relacionada = Store.project.queries.find((query) => query.name.endsWith("row of campuses with id_campus = 1"));
      assert(relacionada, "the link generates the query of the related record");
      assertEqual(relacionada.sql, "SELECT d.* FROM campuses AS d WHERE d.id_campus = 1", "with the row of the other table");
      assertEqual(document.querySelectorAll("#query-result tbody tr").length, 1, "and it is run: 1 related row");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T10: quality review (issues found while reviewing) ------- */

    SelfTests.add("When_JoinNamesTableInOtherCase_Expect_SameRowsAsExactCase", () => {
      const project = buildSqlTestProject();
      const rows = (sql) => SqlEngine.run(sql, project).rows;
      const exacto = rows("SELECT employees.name, departments.manager FROM employees JOIN departments ON employees.department = departments.name");
      assert(exacto.length === 3, "the reference query returns 3 rows");
      assertEqual(
        rows("SELECT employees.name, departments.manager FROM Employees JOIN Departments ON employees.department = departments.name"),
        exacto,
        "JOIN with the name of the table in upper case",
      );
      assertEqual(
        rows("SELECT employees.name, departments.manager FROM employees, Departments WHERE employees.department = departments.name"),
        exacto,
        "join by comma with the name in upper case",
      );
      project.queries.push({ name: "Mis Jefes", description: "", sql: "SELECT name, manager FROM departments" });
      assertEqual(
        rows("SELECT departments.name FROM departments JOIN [mis jefes] ON departments.name = [mis jefes].name").length,
        2,
        "a query read as a table, written in another box",
      );
    });

    SelfTests.add("When_LikeOrSearchOnMultilineText_Expect_WildcardsCrossLineBreaks", () => {
      const project = buildSqlTestProject();
      project.tables[0].rows[0].name = "Ana\nMaría";
      const names = (sql) => SqlEngine.run(sql, project).rows.map((row) => row[0]);
      assertEqual(names("SELECT name FROM employees WHERE name LIKE 'Ana%'"), ["Ana\nMaría"], "% crosses the line break");
      assertEqual(names("SELECT name FROM employees WHERE name LIKE '%María'"), ["Ana\nMaría"], "% at the beginning too");
      assertEqual(names("SELECT name FROM employees WHERE name LIKE 'Ana_María'"), ["Ana\nMaría"], "_ is fine across the line break");
      assertEqual(Search.find(project.tables[0], "Ana*ía", "name").length, 1, "the «*» of the search crosses the line break");
      assertEqual(Search.find(project.tables[0], "Ana?María", "name").length, 1, "the «?» of the search is fine across the line break");
    });

    SelfTests.add("When_RoundHalfValues_Expect_AwayFromZero", () => {
      const row = SqlEngine.run(
        "SELECT ROUND(2.5), ROUND(-2.5), ROUND(-0.5), ROUND(-1.25, 1), ROUND(1.25, 1), ROUND(-0.4), ROUND(7) FROM departments LIMIT 1",
        buildSqlTestProject(),
      ).rows[0];
      assertEqual(row, [3, -3, -1, -1.3, 1.3, 0, 7], "the half moves away from zero, in the negative too");
      assert(Object.is(row[5], 0), "a negative that rounds to zero does not leave a -0");
    });

    SelfTests.add("When_QueryHasBrokenSql_Expect_RenamesAndUsageIgnoreIt", () => {
      const project = buildSqlTestProject();
      project.queries.push({ name: "rota", description: "", sql: "SELECT 'without close" });
      project.queries.push({ name: "buena", description: "", sql: "SELECT name FROM employees" });
      assertEqual(SqlRename.queriesUsingTable(project, "employees"), ["buena"], "table used");
      assertEqual(SqlRename.queriesUsingField(project, "name"), ["buena"], "field used");
      assertEqual(SqlRename.renameColumnInProject(project, project.tables[0], "name", "nom"), 1, "one single query rewritten");
      assertEqual(project.queries[1].sql, "SELECT nom FROM employees", "the good one is rewritten");
      assertEqual(SqlRename.renameTableInProject(project, "employees", "staff"), 1, "one single query with the table");
      assertEqual(project.queries[1].sql, "SELECT nom FROM staff", "the good one follows the table");
      assertEqual(project.queries[0].sql, "SELECT 'without close", "the one that cannot be read is left as it is");
      assertEqual(SqlRename.renameColumn("SELECT 'x", "a", "b"), "SELECT 'x", "the loose text is not touched either");
    });

    SelfTests.add("When_RenameTable_Expect_OnlyTheQueriesThatCiteItRead", () => {
      const project = {
        tables: [
          { name: "employees", description: "", idField: null, nextId: 1,
            fields: [{ name: "surname", description: null, type: "string" }], rows: [] },
          { name: "buildings", description: "", idField: null, nextId: 1,
            fields: [{ name: "capacity", description: null, type: "number" }], rows: [] },
        ],
        queries: [
          { name: "cita", description: "", sql: "SELECT surname FROM employees" },
          { name: "otra", description: "", sql: "SELECT capacity FROM buildings" },
          { name: "suelta", description: "", sql: "SELECT 1" },
        ],
      };
      const realParse = SqlRename.parse;
      const leidas = [];
      SqlRename.parse = (sql) => {
        leidas.push(String(sql));
        return realParse(sql);
      };
      let changed;
      let usadas;
      let usadasCampo;
      try {
        changed = SqlRename.renameTableInProject(project, "employees", "staff");
        usadas = SqlRename.queriesUsingTable(project, "employees");
        usadasCampo = SqlRename.queriesUsingField(project, "surname");
      } finally {
        SqlRename.parse = realParse;
      }
      assertEqual(changed, 1, "the query that cites the table is rewritten");
      assertEqual(project.queries[0].sql, "SELECT surname FROM staff", "with the new name");
      assertEqual(usadas, [], "nobody cites the old name any more");
      assertEqual(usadasCampo, ["cita"], "the column is still used by that one");
      assertEqual(leidas.length, 2, "only that query is read: once to rewrite it and once to list its uses");
      assertEqual(
        leidas.every((sql) => sql.includes("surname")),
        true,
        "the other two queries are never read, as they carry neither the table nor the column",
      );
    });

    SelfTests.add("When_FieldNamedLikeObjectMember_Expect_OnlyOwnKeysCount", () => {
      const table = Model.createTable("t", [{ name: "constructor" }, { name: "a" }]);
      const row = Model.addRow(table, { a: 1 });
      assertEqual(Object.keys(row), ["constructor", "a"], "the row brings the two keys of its own");
      assert(row.constructor === null, "a field called constructor is null, not the function of the prototype");
      const cargado = Persistence.parseProject(JSON.stringify({
        format: "sibyljson",
        version: 1,
        tables: [{ name: "t", fields: [{ name: "constructor" }, { name: "a" }], rows: [{ a: 1 }] }],
      }));
      assert(!cargado.ok, "a row without the constructor field is not valid");
      assert(
        cargado.errors.some((error) => error.includes('missing fields: "constructor"')),
        "and it says that the field is missing: " + JSON.stringify(cargado.errors),
      );
      const importado = Importer.parseJsonTable('[{"a": 1, "toString": 2}, {"a": 3}]');
      assert(!importado.ok, "the JSON missing toString is rejected");
      assert(importado.errors[0].includes('missing fields: "toString"'), "saying what is missing: " + importado.errors[0]);
    });

    SelfTests.add("When_IdentifierNeedsBrackets_Expect_SqlIdentifierWraps", () => {
      assertEqual(Utils.sqlIdentifier("id_campus"), "id_campus", "a normal name as it is");
      assertEqual(Utils.sqlIdentifier("ñandú2"), "ñandú2", "accented letters and figures");
      assertEqual(Utils.sqlIdentifier("Fecha nacimiento"), "[Fecha nacimiento]", "spaces");
      assertEqual(Utils.sqlIdentifier("1a"), "[1a]", "it starts with a figure");
      assertEqual(Utils.sqlIdentifier("order"), "[order]", "reserved word");
      assertEqual(Utils.sqlIdentifier("Group"), "[Group]", "reserved word in another box");
      assertEqual(Utils.sqlIdentifier("a·b→c"), "[a·b→c]", "symbols");
    });

    SelfTests.add("When_RenameToNameNeedingBrackets_Expect_SqlStillRuns", () => {
      const sql = "SELECT name FROM employees WHERE name = 'x'";
      assertEqual(
        SqlRename.renameColumn(sql, "name", "name completo"),
        "SELECT [name completo] FROM employees WHERE [name completo] = 'x'",
        "the name with spaces goes in brackets",
      );
      assertEqual(SqlRename.renameColumn(sql, "name", "nom2"), "SELECT nom2 FROM employees WHERE nom2 = 'x'", "a normal name carries no brackets");
      assertEqual(SqlRename.renameColumn("SELECT name FROM employees", "name", "order"), "SELECT [order] FROM employees", "reserved word");
      assertEqual(SqlRename.renameTable("SELECT * FROM employees", "employees", "mi table"), "SELECT * FROM [mi table]", "table with spaces");

      const project = buildSqlTestProject();
      project.queries.push({ name: "q", description: "", sql: "SELECT name, age FROM employees ORDER BY name" });
      SqlRename.renameColumnInProject(project, project.tables[0], "name", "name completo");
      Model.renameField(project.tables[0], "name", "name completo");
      const result = SqlEngine.runSafe(project.queries[0].sql, project);
      assert(result.ok, "the rewritten query is run: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["name completo", "age"], "with the new field");

      project.queries.push({ name: "lee q", description: "", sql: "SELECT * FROM q" });
      project.queries[0].name = "Query with spaces";
      SqlRename.renameTableInProject(project, "q", "Query with spaces");
      assertEqual(project.queries[1].sql, "SELECT * FROM [Query with spaces]", "the query that reads it still works");
      assert(SqlEngine.runSafe(project.queries[1].sql, project).ok, "and it is run");
    });

    SelfTests.add("When_FieldNamesHaveSpaces_Expect_GeneratedSqlRuns", () => {
      const campuses = Model.createTable("campuses", [{ name: "id campus" }, { name: "City" }]);
      campuses.rows = [{ "id campus": 1, City: "Girona" }, { "id campus": 2, City: "Lleida" }];
      const buildings = Model.createTable("buildings", [{ name: "id building" }, { name: "id campus" }]);
      buildings.rows = [{ "id building": 1, "id campus": 1 }, { "id building": 2, "id campus": 1 }, { "id building": 3, "id campus": 9 }];
      const project = { name: "spaces", tables: [campuses, buildings], queries: [] };
      // Rows counted by each figure of the matrix: null key, no match, with target, no source, with source, exactly one, several.
      const esperado = [0, 1, 2, 1, 1, 0, 1];
      esperado.forEach((rows, indice) => {
        const sql = UiRelations.proofSql(buildings, "id campus", campuses, "id campus", indice);
        const result = SqlEngine.runSafe(sql, project);
        assert(result.ok, `query ${indice + 1} of the matrix is run: ${sql} → ${result.error && result.error.message}`);
        assertEqual(result.result.rows.length, rows, `rows of query ${indice + 1}`);
      });
      assertEqual(
        UiRelations.proofSql(buildings, "id campus", campuses, "id campus", 2),
        "SELECT o.* FROM buildings AS o INNER JOIN campuses AS d ON o.[id campus] = d.[id campus]",
        "the names with spaces go in brackets and the rest stays as it is",
      );
    });

    SelfTests.add("When_CountFigures_Expect_TargetWithExactlyOneOrigin", () => {
      const campuses = Model.createTable("campuses", [{ name: "id" }]);
      campuses.rows = [{ id: 1 }, { id: 2 }, { id: 3 }];
      const buildings = Model.createTable("buildings", [{ name: "id" }, { name: "id_campus" }]);
      buildings.rows = [{ id: 1, id_campus: 1 }, { id: 2, id_campus: 2 }, { id: 3, id_campus: 2 }];
      const project = { name: "one", tables: [campuses, buildings], queries: [] };
      const stats = UiRelations.statsField(buildings, "id_campus", campuses, "id");
      assertEqual(stats.oneOrigin, 1, "one target has exactly one origin");
      assertEqual(stats.severalOrigins, 1, "another one has several");
      assertEqual(stats.withoutOrigin, 1, "and another one has none");
      assertEqual(stats.withOrigin, 2, "two targets have some origin");
      const sql = UiRelations.proofSql(buildings, "id_campus", campuses, "id", 5);
      const result = SqlEngine.runSafe(sql, project);
      assert(result.ok, "the query of the figure runs: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[1]], "and returns the target with exactly one origin");
    });

    SelfTests.add("When_ValueIsNotScalar_Expect_KindNamed", () => {
      assertEqual([null, "a", 1, true].map((value) => Utils.nonScalarKind(value)), [null, null, null, null], "the valid cell values");
      assertEqual([[1], {}, undefined].map((value) => Utils.nonScalarKind(value)), ["array", "object", "undefined"], "the rest says what it is");
      const cargado = Persistence.parseProject(JSON.stringify({
        format: "sibyljson",
        version: 1,
        tables: [{ name: "t", fields: [{ name: "a" }], rows: [{ a: [1] }, { a: { x: 1 } }] }],
      }));
      assertEqual(cargado.errors.length, 2, "every non-scalar cell gives its error");
      assert(cargado.errors[0].includes("found array") && cargado.errors[1].includes("found object"), "with its type: " + JSON.stringify(cargado.errors));
    });

    SelfTests.add("When_JoinOnLiteralCondition_Expect_SameRowsWhateverThePlan", () => {
      const project = buildSqlTestProject();
      const run = (sql) => SqlEngine.run(sql, project);
      const cruzado = run("SELECT employees.name, departments.manager FROM employees JOIN departments ON departments.name = 'IT'");
      assertEqual(cruzado.rows.length, 4, "a condition of the new table only pairs every row with the ones that satisfy it");
      assert(cruzado.rows.every((row) => row[1] === "Luis"), "everything with the IT manager");
      const izquierda = run("SELECT employees.name, departments.manager FROM employees LEFT JOIN departments ON employees.age > 40 AND departments.name = 'IT'");
      assertEqual(
        izquierda.rows,
        [["Ana", null], ["Luis", "Luis"], ["Marta", null], ["Pep", "Luis"]],
        "the part that is not an equality between sides is checked row by row and the ones that do not comply are left with null",
      );
      assert(izquierda.steps.some((step) => step.label.includes("(hash)")), "and the equality with the literal is resolved by hash");
    });

    SelfTests.add("When_CountStar_Expect_HeaderShowsAsterisk", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.run("SELECT COUNT(*), COUNT(DISTINCT department) FROM employees", project);
      assertEqual(result.columns.slice(0, 2), ["COUNT(*)", "COUNT(DISTINCT department)"], "the header of COUNT(*) shows the asterisk, not a «?»");
    });

    SelfTests.add("When_CsvEndsWithBlankLines_Expect_TheyAreIgnored", () => {
      const leer = (text) => Importer.parseCsv(text, { delimiter: "," });
      assertEqual(leer("a,b\n1,2\n").rows, [[1, 2]], "one blank line at the end");
      assertEqual(leer("a,b\n1,2\n\n\n").rows, [[1, 2]], "several blank lines at the end");
      assertEqual(leer("a,b\r\n1,2\r\n\r\n").ok, true, "with CRLF line breaks");
      const partido = leer("a,b\n1,2\n\n3,4\n");
      assertEqual(partido.ok, false, "a blank line in the middle is still an error");
      assert(partido.errors[0].includes("Line 3"), "that says on which line it is: " + partido.errors[0]);
    });

    SelfTests.add("When_OrderByColumnNumber_Expect_SortsByThatOutputColumn", () => {
      const project = buildSqlTestProject();
      const names = (sql) => SqlEngine.run(sql, project).rows.map((row) => row[0]);
      assertEqual(names("SELECT name, age FROM employees ORDER BY 2"), ["Marta", "Ana", "Luis", "Pep"], "by the 2nd column");
      assertEqual(names("SELECT name, age FROM employees ORDER BY 2 DESC"), ["Pep", "Luis", "Ana", "Marta"], "descending");
      assertEqual(names("SELECT name, age FROM employees ORDER BY 1 DESC"), ["Pep", "Marta", "Luis", "Ana"], "by the 1st column");
      assertEqual(names("SELECT * FROM employees ORDER BY 3"), ["Marta", "Ana", "Luis", "Pep"], "the asterisk counts every field of its own");
      assertEqual(
        names("SELECT department, COUNT(*) FROM employees GROUP BY department ORDER BY 2 DESC, 1"),
        ["Sales", null, "IT"],
        "with aggregates and a second key",
      );
      ["SELECT name FROM employees ORDER BY 2", "SELECT name FROM employees ORDER BY 0"].forEach((sql) => {
        const result = SqlEngine.runSafe(sql, project);
        assert(!result.ok && result.error instanceof SqlValidationError, "number out of range: " + sql);
        assert(result.error.message.includes("1 column"), "it says how many columns there are: " + result.error.message);
      });
    });

    /* --- Cases T7f: output aliases in WHERE, GROUP BY and HAVING --------- */

    /** Rows of a query of the SQL sample project, failing with its message. */
    function rowsOfSql(sql) {
      const result = SqlEngine.runSafe(sql, buildSqlTestProject());
      assert(result.ok, "valid query «" + sql + "»: " + (result.error && result.error.message));
      return result.result.rows;
    }

    SelfTests.add("When_OutputAliasInWhere_Expect_ExpressionEvaluatedPerRow", () => {
      // age * 2 is calculated before filtering, as if the expression had been
      // written in the WHERE: Luis (90) and Pep (100) pass, Ana (62) and
      // Marta (56) do not.
      assertEqual(
        rowsOfSql("SELECT name, age * 2 AS double_age FROM employees WHERE double_age > 80 ORDER BY double_age, name"),
        [["Luis", 90], ["Pep", 100]],
        "the WHERE reads the alias of the arithmetic expression",
      );
    });

    SelfTests.add("When_OutputAliasInsideCaseInWhere_Expect_Expanded", () => {
      // The alias can also appear inside the branches of a CASE, which the
      // rewrite walks on its own: the condition is evaluated row by row.
      assertEqual(
        rowsOfSql("SELECT name, age * 2 AS double_age FROM employees WHERE CASE WHEN double_age > 80 THEN 1 ELSE 0 END = 1 ORDER BY name"),
        [["Luis", 90], ["Pep", 100]],
        "the alias is expanded inside a CASE of the WHERE",
      );
    });

    SelfTests.add("When_OutputAliasInGroupBy_Expect_GroupsBySelectedExpression", () => {
      // The alias groups by department, not by its name: two Sales rows and
      // one IT row; the null department is left out by the WHERE.
      assertEqual(
        rowsOfSql("SELECT department AS dept, COUNT(*) AS n FROM employees WHERE department IS NOT NULL GROUP BY dept ORDER BY dept"),
        [["IT", 1], ["Sales", 2]],
        "the GROUP BY reads the alias of a column",
      );
    });

    SelfTests.add("When_OutputAliasInHaving_Expect_FiltersGroups", () => {
      assertEqual(
        rowsOfSql("SELECT department, COUNT(*) AS n FROM employees GROUP BY department HAVING n > 1 ORDER BY department"),
        [["Sales", 2]],
        "the HAVING reads the alias of the aggregate",
      );
      // The same alias twice reuses the aggregate instead of computing it
      // again: the result is exactly the intersection of both conditions.
      assertEqual(
        rowsOfSql("SELECT department, COUNT(*) AS n FROM employees GROUP BY department HAVING n > 1 AND n < 5 ORDER BY department"),
        [["Sales", 2]],
        "the same aggregate alias can be used more than once in HAVING",
      );
    });

    SelfTests.add("When_OutputAliasInWhereGroupByAndHaving_Expect_AllClausesSeeIt", () => {
      // One alias (dept) in WHERE and GROUP BY and another one (people) in
      // HAVING: all three clauses read the SELECT list.
      assertEqual(
        rowsOfSql("SELECT LOWER(department) AS dept, COUNT(*) AS people FROM employees WHERE dept IS NOT NULL AND dept <> 'it' GROUP BY dept HAVING people >= 2 ORDER BY people DESC, dept"),
        [["sales", 2]],
        "WHERE, GROUP BY and HAVING resolve the aliases",
      );
    });

    SelfTests.add("When_OutputAliasUsesDifferentCase_Expect_Resolved", () => {
      // Names are case-insensitive, as everywhere else in the engine.
      assertEqual(
        rowsOfSql("SELECT department AS dept, COUNT(*) AS n FROM employees GROUP BY DEPT HAVING N > 1 ORDER BY DEPT"),
        [["Sales", 2]],
        "the alias is found whatever its case",
      );
    });

    SelfTests.add("When_OutputAliasShadowsAColumn_Expect_ColumnWins", () => {
      // The extension only fills names that do not exist as columns: `age` is
      // a real field, so the WHERE still reads it (not the department alias),
      // exactly as before. This keeps every existing query unchanged.
      assertEqual(
        rowsOfSql("SELECT name, department AS age FROM employees WHERE age > 40 ORDER BY name"),
        [["Luis", "IT"], ["Pep", null]],
        "a real column takes precedence over an output alias with its name",
      );
    });

    SelfTests.add("When_OutputAliasInWhereOfQueryWithoutFrom_Expect_Expanded", () => {
      const result = SqlEngine.runSafe("SELECT 2 * 3 AS six WHERE six = 6", buildSqlTestProject());
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.rows, [[6]], "an alias of an expression without FROM is visible in WHERE");
    });

    SelfTests.add("When_OutputAliasOfSubqueryInWhere_Expect_Expanded", () => {
      // The alias points at a scalar subquery: the same subquery is prepared
      // and run by the WHERE and by the projection.
      assertEqual(
        rowsOfSql("SELECT name, (SELECT COUNT(*) FROM departments) AS total FROM employees WHERE total = 2 ORDER BY name"),
        [["Ana", 2], ["Luis", 2], ["Marta", 2], ["Pep", 2]],
        "an alias of a scalar subquery is visible in WHERE",
      );
    });

    SelfTests.add("When_OutputAliasOfAggregateInWhere_Expect_Error", () => {
      const result = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM employees WHERE n > 1", buildSqlTestProject());
      assert(!result.ok, "an aggregate cannot be filtered in WHERE, even through an alias");
      assert(result.error instanceof SqlValidationError, "it is a validation error: " + (result.error && result.error.name));
      assert(result.error.message.includes("WHERE") && result.error.message.includes("COUNT"), "it names the aggregate and the clause: " + result.error.message);
      assert(result.error.hint.includes("HAVING"), "it suggests HAVING: " + result.error.hint);
    });

    SelfTests.add("When_OutputAliasOfAggregateInGroupBy_Expect_Error", () => {
      const result = SqlEngine.runSafe("SELECT COUNT(*) AS n FROM employees GROUP BY n", buildSqlTestProject());
      assert(!result.ok, "an aggregate cannot be a grouping key, even through an alias");
      assert(result.error instanceof SqlValidationError, "it is a validation error: " + (result.error && result.error.name));
      assert(result.error.message.includes("GROUP BY") && result.error.message.includes("COUNT"), "it names the aggregate and the clause: " + result.error.message);
    });

    SelfTests.add("When_OutputAliasOfGroupKeyInHaving_Expect_Expanded", () => {
      // The alias `dept` names the grouped column: it works in GROUP BY and
      // also in HAVING, where the grouping rules still apply.
      assertEqual(
        rowsOfSql("SELECT department AS dept, COUNT(*) AS n FROM employees GROUP BY dept HAVING dept = 'Sales'"),
        [["Sales", 2]],
        "the alias of a grouping key is visible in HAVING",
      );
    });

    SelfTests.add("When_QueryNamesRepeatInFile_Expect_LoadError", () => {
      const cargado = Persistence.parseProject(JSON.stringify({
        format: "sibyljson",
        version: 1,
        tables: [],
        queries: [{ name: "q", sql: "SELECT 1 FROM t" }, { name: "otra", sql: "SELECT 1 FROM t" }, { name: "q", sql: "SELECT 2 FROM t" }],
      }));
      assertEqual(cargado.ok, false, "two queries with the same name are not loaded");
      assert(cargado.errors.some((error) => error.includes("“q” is duplicated")), "and it says which one: " + JSON.stringify(cargado.errors));
    });

    SelfTests.add("When_OpenAnotherProject_Expect_PreviousReportAndResultDiscarded", () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, view: Ui.state.view };
      const text = (withAssert) => JSON.stringify({
        format: "sibyljson",
        version: 1,
        name: "otro",
        tables: [{ name: "t", fields: [{ name: "a", type: "number" }], rows: [{ a: 7 }] }],
        queries: [withAssert
          ? { name: "q", sql: "SELECT a FROM t", assert: { rows: [[7]] } }
          : { name: "q", sql: "SELECT a FROM t" }],
      });
      Store.dirty = false;
      UiProject.openText(text(true), "with-test.json");
      assert(UiTests.lastReport !== null, "a project with tests leaves its report");
      document.getElementById("btn-close-tests").click();
      UiQueries.select("q");
      UiQueries.execute();
      assert(UiQueries.lastResult !== null, "the query run leaves its result");

      Store.dirty = false;
      UiProject.openText(text(false), "without-test.json");
      assertEqual(UiTests.lastReport, null, "opening a project without tests, the report of the previous one does not survive");
      assertEqual(UiQueries.lastResult, null, "nor the result of the query of the previous project");
      assertEqual(document.getElementById("query-result").textContent, "", "and its result table is emptied");

      Store.replaceProject(antes.project);
      UiTests.lastReport = null;
      Ui.state.activeQuery = null;
      Ui.showView(antes.view);
      Store.dirty = antes.dirty;
      UiProject.showName();
      Ui.renderAll();
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases I18N: interface language ---------------------------------- */

    /** Registers throw-away messages for the tests and removes them afterwards. */
    function withTestMessages(run) {
      const messages = {
        en: { "test.hello": "Hello {name}", "test.only": "Only English", "test.files": { one: "{count} file", other: "{count} files" } },
        es: { "test.hello": "Hola {name}", "test.files": { one: "{count} file", other: "{count} files" } },
      };
      Object.keys(messages).forEach((code) => Object.assign(I18n.messages[code], messages[code]));
      try {
        run();
      } finally {
        Object.keys(messages).forEach((code) => Object.keys(messages[code]).forEach((key) => delete I18n.messages[code][key]));
      }
    }

    SelfTests.add("When_TranslateKey_Expect_CurrentLanguageWithPlaceholdersAndPlurals", () => {
      const before = I18n.current;
      withTestMessages(() => {
        I18n.current = "en";
        assertEqual(I18n.t("test.hello", { name: "Ana" }), "Hello Ana", "English with a placeholder");
        assertEqual([I18n.t("test.files", { count: 1 }), I18n.t("test.files", { count: 3 })], ["1 file", "3 files"], "English plurals");
        I18n.current = "es";
        assertEqual(I18n.t("test.hello", { name: "Ana" }), "Hola Ana", "Spanish with a placeholder");
        assertEqual([I18n.t("test.files", { count: 1 }), I18n.t("test.files", { count: 0 })], ["1 file", "0 files"], "Spanish plurals");
        assertEqual(I18n.t("test.only"), "Only English", "a message missing in Spanish falls back to English");
        assertEqual(I18n.t("test.hello", {}), "Hola {name}", "a placeholder without a value is left as written");
      });
      I18n.current = before;
      assertEqual(I18n.t("test.unknown.key"), "test.unknown.key", "an unknown key comes back as itself");
      assert(I18n.missing.has("test.unknown.key"), "and is recorded as missing");
      I18n.missing.delete("test.unknown.key");
    });

    SelfTests.add("When_LanguageInSettings_Expect_SavedLoadedAndValidated", () => {
      assertEqual(DEFAULT_SETTINGS.language, "en", "English is the default");
      const project = { name: "p", tables: [], queries: [], settings: Object.assign(Utils.cloneJson(DEFAULT_SETTINGS), { language: "es" }) };
      const loaded = Persistence.parseProject(Persistence.serializeProject(project));
      assert(loaded.ok, "valid project: " + JSON.stringify(loaded.errors));
      assertEqual(loaded.project.settings.language, "es", "the language travels in the project file");
      const withoutLanguage = Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tables":[],"queries":[],"settings":{}}');
      assertEqual(withoutLanguage.project.settings.language, "en", "a project without a language opens in English");
      const invalid = Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tables":[],"queries":[],"settings":{"language":"fr"}}');
      assert(!invalid.ok && invalid.errors.some((error) => error.includes("settings.language")), "an unsupported language is rejected: " + JSON.stringify(invalid.errors));
    });

    SelfTests.add("When_ChooseLanguageInSelector_Expect_InterfaceAndSettingsFollow", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      // A known starting point, so the run always exercises a real change
      // (the case may be run again with the choice of the previous run).
      Settings.current.language = "en";
      Settings.apply();
      const select = document.getElementById("language-select");
      assertEqual([...select.options].map((option) => option.value), ["en", "es"], "the selector offers English and Spanish");
      assertEqual(select.options[1].textContent, "Español", "each language is named in itself");
      assertEqual(select.value, I18n.current, "it shows the language in use");
      const picker = document.querySelector("label.language-picker");
      const start = picker.getBoundingClientRect();
      Store.dirty = false;
      select.value = "es";
      select.dispatchEvent(new Event("change"));
      assertEqual(Settings.current.language, "es", "the choice is stored in the project settings");
      assertEqual(I18n.current, "es", "the interface switches");
      assertEqual(document.documentElement.lang, "es", "the page declares its language");
      assertEqual(document.querySelector("label.language-picker span").textContent, "Idioma", "static text is re-translated");
      // The bar must not be reordered by the change: the language indicator
      // keeps its place (it is the right-hand group: test mode + language).
      const moved = picker.getBoundingClientRect();
      assertEqual(Math.round(moved.left), Math.round(start.left), "the language indicator does not move sideways");
      assertEqual(Math.round(moved.width), Math.round(start.width), "and it does not change width");
      assertEqual(Math.round(moved.top), Math.round(start.top), "nor does it change line");
      const bar = document.getElementById("header").getBoundingClientRect();
      if (moved.top === document.getElementById("btn-new").getBoundingClientRect().top) {
        assert(bar.right - moved.right < 24, "it stays anchored at the end of the bar: " + (bar.right - moved.right));
      }
      assertEqual(Store.dirty, true, "the project is marked as modified");
      assert(Persistence.serializeProject(Store.project).includes('"language": "es"'), "and the file carries the language");
      select.value = "en";
      select.dispatchEvent(new Event("change"));
      assertEqual(document.querySelector("label.language-picker span").textContent, "Language", "back to English");
      Store.replaceProject(before.project);
      Settings.apply();
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ResetSettings_Expect_LanguageKept", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Settings.current.language = "es";
      Settings.reset();
      assertEqual(Settings.current.language, "es", "restoring defaults keeps the language");
      assertEqual(Settings.current.rowsPerPageTable, 200, "but restores the rest");
      Store.replaceProject(before.project);
      Settings.apply();
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T11: query folders ------------------------------------- */

    /** Project used by the folder cases: two folders and one loose query. */
    function folderProject() {
      return {
        name: "folders",
        folders: ["Sales", "2026"],
        tables: [{ name: "c", description: "", idField: "id", nextId: 2,
          fields: [{ name: "id", description: null, type: "number" }], rows: [{ id: 1 }] }],
        queries: [
          { name: "q1", description: "", sql: "SELECT * FROM c", assert: null, folder: "Sales" },
          { name: "q2", description: "", sql: "SELECT * FROM c", assert: null, folder: "2026" },
          { name: "q3", description: "", sql: "SELECT * FROM c", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_AddFolder_Expect_ListedOnce", () => {
      const project = { queries: [] };
      assertEqual(Model.addFolder(project, "  Sales  ").ok, true, "the name is trimmed and the folder added");
      assertEqual(project.folders, ["Sales"], "the folder goes to the list");
      assertEqual(Model.addFolder(project, "Sales").ok, false, "the same name twice is rejected");
      assertEqual(Model.addFolder(project, "   ").ok, false, "an empty name is rejected");
      assertEqual(project.folders, ["Sales"], "and nothing else is added");
      assertEqual(Model.addFolder(project, "2026").ok, true, "a second folder is added after the first");
      assertEqual(project.folders, ["Sales", "2026"], "in creation order");
    });

    SelfTests.add("When_RenameFolder_Expect_QueriesFollow", () => {
      const project = folderProject();
      assertEqual(Model.renameFolder(project, "Sales", "Ventas").ok, true, "the folder is renamed");
      assertEqual(project.folders, ["Ventas", "2026"], "the list keeps the order");
      assertEqual(project.queries.map((query) => query.folder || null), ["Ventas", "2026", null], "its queries follow it");
      assertEqual(Model.renameFolder(project, "2026", "Ventas").ok, false, "renaming onto another folder is rejected");
      assertEqual(Model.renameFolder(project, "2026", "  Ventas  ").ok, false, "the name is compared trimmed");
      assertEqual(Model.renameFolder(project, "Ventas", "Ventas").ok, true, "renaming to the same name does nothing");
      assertEqual(project.folders, ["Ventas", "2026"], "and leaves the list as it was");
      assertEqual(Model.renameFolder(project, "Ventas", "").ok, false, "an empty name is rejected");
      assertEqual(Model.renameFolder(project, "Nope", "Otra").ok, false, "an unknown folder is rejected");
    });

    SelfTests.add("When_DeleteFolder_Expect_QueriesKept", () => {
      const project = folderProject();
      assertEqual(Model.deleteFolder(project, "Sales").ok, true, "the folder is deleted");
      assertEqual(project.folders, ["2026"], "it is gone from the list");
      assertEqual(project.queries.length, 3, "the queries stay");
      assertEqual(project.queries[0].folder, undefined, "its query loses the folder");
      assertEqual(project.queries[1].folder, "2026", "the others keep theirs");
      assertEqual(Model.deleteFolder(project, "20").ok, false, "an unknown folder is rejected");
    });

    SelfTests.add("When_MoveQueryToFolder_Expect_FolderChanged", () => {
      const project = folderProject();
      assertEqual(Model.moveQueryToFolder(project, "q3", "Sales").ok, true, "a query without folder moves in");
      assertEqual(project.queries[2].folder, "Sales", "and the folder is written");
      assertEqual(Model.moveQueryToFolder(project, "q3", null).ok, true, "it can go back out");
      assertEqual(project.queries[2].folder, undefined, "no folder key is left");
      assertEqual(Model.moveQueryToFolder(project, "q1", "").ok, true, "an empty folder also takes it out");
      assertEqual(project.queries[0].folder, undefined, "and the key goes away");
      assertEqual(Model.moveQueryToFolder(project, "q3", "Nope").ok, false, "an unknown folder is rejected");
      assertEqual(Model.moveQueryToFolder(project, "nope", "Sales").ok, false, "an unknown query too");
      assertEqual(Model.moveQueryToFolder(project, "q3", "Sales").ok, true, "and it can move again");
      assertEqual(Model.moveQueryToFolder(project, "q3", "Sales").ok, true, "moving it to its folder is a no-op");
    });

    SelfTests.add("When_MoveFolder_Expect_OrderSwapped", () => {
      const project = folderProject();
      assertEqual(Model.moveFolder(project, "Sales", 1, "queries").ok, true, "the folder goes down");
      assertEqual(project.folders, ["2026", "Sales"], "swapping it with the next one");
      assertEqual(Model.moveFolder(project, "Sales", -1, "queries").ok, true, "and comes back up");
      assertEqual(project.folders, ["Sales", "2026"], "to its place");
      assertEqual(Model.moveFolder(project, "Sales", -1, "queries").ok, false, "the first one cannot go up");
      assertEqual(Model.moveFolder(project, "2026", 1, "queries").ok, false, "nor can the last one go down");
      assertEqual(Model.moveFolder(project, "Nope", 1, "queries").ok, false, "an unknown folder is rejected");
      assert(Model.moveFolder(project, "Nope", 1, "queries").error !== "", "and the rejection says why");
      assertEqual(project.folders, ["Sales", "2026"], "nothing else moved");
      assertEqual(project.queries.map((query) => query.folder || null), ["Sales", "2026", null], "the queries stay in their folder");
      const tables = { tables: [], tableFolders: ["A", "B"] };
      assertEqual(Model.moveFolder(tables, "B", -1, "tables").ok, true, "the list of tables moves too");
      assertEqual(tables.tableFolders, ["B", "A"], "in its own list");
    });

    SelfTests.add("When_DuplicateQuery_Expect_CopyRightAfterWithFreeName", () => {
      const project = folderProject();
      project.queries[0].assert = { columns: ["id"], rows: [[1]], rowCount: 1, ignoreOrder: false };
      const result = Model.duplicateQuery(project, "q1");
      assertEqual(result.ok, true, "a query of the project can be duplicated");
      assertEqual(result.query.name, "q1_2", "the copy takes a free name");
      assertEqual(project.queries.map((query) => query.name), ["q1", "q1_2", "q2", "q3"], "and goes right after the original");
      assertEqual(project.queries[1].sql, project.queries[0].sql, "with the same SQL");
      assertEqual(project.queries[1].folder, "Sales", "and the same folder");
      assertEqual(project.queries[1].assert.rowCount, 1, "and the same asserted result");
      assert(project.queries[1].assert !== project.queries[0].assert, "as a copy of its own: changing it does not touch the original");
      assertEqual(Model.duplicateQuery(project, "q1").query.name, "q1_3", "the next copy takes the next free name");
      assertEqual(project.queries[1].name, "q1_3", "also right after the original");
      assertEqual(Model.duplicateQuery(project, "nope").ok, false, "an unknown query is rejected");
    });

    SelfTests.add("When_DuplicateQueryFolder_Expect_CopiesInsideNewFolder", () => {
      const project = folderProject();
      const result = Model.duplicateQueryFolder(project, "Sales");
      assertEqual(result.ok, true, "a folder of queries can be duplicated");
      assertEqual(result.folder, "Sales_2", "the copy takes a free name");
      assertEqual(result.count, 1, "and says how many queries it copied");
      assertEqual(project.folders, ["Sales", "Sales_2", "2026"], "the new folder goes right after the original");
      assertEqual(project.queries.map((query) => query.name), ["q1", "q1_2", "q2", "q3"], "the copy of its query goes with it");
      assertEqual(project.queries[1].folder, "Sales_2", "inside the new folder");
      assertEqual(project.queries[0].folder, "Sales", "while the original stays where it was");
      assertEqual(project.queries[1].sql, project.queries[0].sql, "with the same SQL");
      assertEqual(Model.duplicateQueryFolder(project, "Sales").folder, "Sales_3", "the next copy takes the next free name");
      assertEqual(Model.duplicateQueryFolder(project, "nope").ok, false, "an unknown folder is rejected");
      assertEqual(Model.duplicateQueryFolder(project, "").ok, false, "the «no folder» group is not a folder to copy");
      const empty = folderProject();
      empty.queries = empty.queries.filter((query) => query.folder !== "2026");
      const vacia = Model.duplicateQueryFolder(empty, "2026");
      assertEqual(vacia.count, 0, "an empty folder is copied without queries");
      assert(empty.folders.includes(vacia.folder), "but the new folder is in the list: " + vacia.folder);
      assertEqual(empty.queries.length, 2, "and no query is added");
    });

    SelfTests.add("When_FolderCounts_ExpectQueryPerFolder", () => {
      const counts = Model.folderCounts(folderProject());
      assertEqual([...counts.counts], [["Sales", 1], ["2026", 1]], "one query per folder");
      assertEqual(counts.none, 1, "and one without folder");
      const empty = Model.folderCounts({ folders: ["Empty"], queries: [] });
      assertEqual([...empty.counts], [["Empty", 0]], "an empty folder counts zero");
      assertEqual(empty.none, 0, "and there is nothing loose");
    });

    /** Project used by the table folder cases: two folders and one loose table. */
    function tableFolderProject() {
      const table = (name, folder) => {
        const item = { name, description: "", idField: null, nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }], rows: [] };
        if (folder) {
          item.folder = folder;
        }
        return item;
      };
      return {
        name: "tableFolders",
        tableFolders: ["Staff", "Rooms"],
        tables: [table("people", "Staff"), table("rooms", "Rooms"), table("courses")],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_AddTableFolder_Expect_ListedOnce", () => {
      const project = { tables: [] };
      assertEqual(Model.addFolder(project, "  Staff  ", "tables").ok, true, "the name is trimmed and the folder added");
      assertEqual(project.tableFolders, ["Staff"], "the folder goes to the list of folders of the tables");
      assertEqual(project.folders, undefined, "and not to the list of folders of the queries");
      assertEqual(Model.addFolder(project, "Staff", "tables").ok, false, "the same name twice is rejected");
      assertEqual(Model.addFolder(project, "   ", "tables").ok, false, "an empty name is rejected");
      assertEqual(project.tableFolders, ["Staff"], "and nothing else is added");
    });

    SelfTests.add("When_MoveTableToFolder_Expect_FolderChanged", () => {
      const project = tableFolderProject();
      assertEqual(Model.moveToFolder(project, "courses", "Staff", "tables").ok, true, "the table moves to the folder");
      assertEqual(project.tables[2].folder, "Staff", "and the table remembers it");
      assertEqual(Model.itemsInFolder(project, "Staff", "tables").map((table) => table.name), ["people", "courses"], "the folder holds both tables");
      assertEqual(Model.moveToFolder(project, "courses", null, "tables").ok, true, "taking it out of every folder works");
      assertEqual(project.tables[2].folder, undefined, "and the table is left without a folder");
      assertEqual(Model.moveToFolder(project, "courses", "Nowhere", "tables").ok, false, "a folder that does not exist is rejected");
      assertEqual(Model.moveToFolder(project, "ghost", "Staff", "tables").ok, false, "and a table that does not exist too");
    });

    SelfTests.add("When_TableFolderCounts_ExpectTablePerFolder", () => {
      const counts = Model.folderCounts(tableFolderProject(), "tables");
      assertEqual([...counts.counts], [["Staff", 1], ["Rooms", 1]], "one table per folder");
      assertEqual(counts.none, 1, "and one without folder");
      const empty = Model.folderCounts({ tableFolders: ["Empty"], tables: [] }, "tables");
      assertEqual([...empty.counts], [["Empty", 0]], "an empty folder counts zero");
      assertEqual(empty.none, 0, "and there is nothing loose");
    });

    SelfTests.add("When_RenameTableFolder_ExpectTablesFollow", () => {
      const project = tableFolderProject();
      assertEqual(Model.renameFolder(project, "Staff", "People", "tables").ok, true, "the folder is renamed");
      assertEqual(project.tableFolders, ["People", "Rooms"], "the list keeps the order");
      assertEqual(project.tables[0].folder, "People", "and the tables inside follow the new name");
      assertEqual(project.tables[1].folder, "Rooms", "while the others keep theirs");
      assertEqual(Model.renameFolder(project, "People", "Rooms", "tables").ok, false, "renaming onto another folder is rejected");
      assertEqual(Model.renameFolder(project, "Ghost", "X", "tables").ok, false, "and a folder that does not exist too");
    });

    SelfTests.add("When_DeleteTableFolder_ExpectTablesKept", () => {
      const project = tableFolderProject();
      assertEqual(Model.deleteFolder(project, "Staff", "tables").ok, true, "the folder is deleted");
      assertEqual(project.tableFolders, ["Rooms"], "the list keeps the other one");
      assertEqual(project.tables.map((table) => table.name), ["people", "rooms", "courses"], "and no table is deleted");
      assertEqual(project.tables[0].folder, undefined, "the tables of the folder are left without one");
      assertEqual(project.tables[1].folder, "Rooms", "while the others keep theirs");
    });

    SelfTests.add("When_FoldTableFolder_ExpectStateKept", () => {
      const project = tableFolderProject();
      assertEqual(Model.isFolded(project, "Staff", "tables"), false, "the folder starts unfolded");
      assertEqual(Model.foldFolder(project, "Staff", "tables").ok, true, "folding it works");
      assertEqual(project.foldedTableFolders, ["Staff"], "and the state is kept in the project");
      assertEqual(project.foldedFolders, undefined, "without touching the folded folders of the queries");
      assertEqual(Model.foldFolder(project, "Nowhere", "tables").ok, false, "a folder that does not exist cannot be folded");
      assertEqual(Model.foldFolder(project, "", "tables").ok, true, "the «no folder» group can be folded too");
      Model.unfoldFolder(project, "Staff", "tables");
      assertEqual(Model.isFolded(project, "Staff", "tables"), false, "and unfolding brings it back");
    });

    SelfTests.add("When_TableFoldersAndQueryFolders_ExpectSeparateLists", () => {
      const project = tableFolderProject();
      project.folders = ["Sales"];
      Model.addFolder(project, "Sales", "tables");
      assertEqual(project.folders, ["Sales"], "the folders of the queries are left as they are");
      assertEqual(project.tableFolders, ["Staff", "Rooms", "Sales"], "and the tables get their own");
      assertEqual(Model.foldersOf(project, "queries"), ["Sales"], "each list answers for itself");
      assertEqual(Model.foldersOf(project, "tables"), ["Staff", "Rooms", "Sales"], "with its own folders");
    });

    SelfTests.add("When_TableFolderCreatedWithTheListFolded_ExpectTheFlagGone", () => {
      const project = {
        name: "tables",
        tables: [{ name: "a", description: "", idField: null, nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }], rows: [] }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
      Model.foldTableList(project);
      assertEqual(Model.tablesFolded(project), true, "the whole list of tables can be folded while it is flat");
      assertEqual(Model.addFolder(project, "Sales").ok, true, "a folder of the queries leaves it as it is");
      assertEqual(Model.tablesFolded(project), true, "because it is the list of tables that is folded");
      assertEqual(Model.addFolder(project, "Staff", "tables").ok, true, "a folder of tables steps aside");
      assertEqual(project.tablesFolded, undefined, "and takes the whole-list fold with it");
      assertEqual(Model.tablesFolded(project), false, "so a flat list painted again is not folded");
    });

    SelfTests.add("When_MoveTableBetweenFolders_ExpectSameRows", () => {
      const project = tableFolderProject();
      const table = Model.findTable(project, "people");
      table.rows = [{ code: "a" }, { code: "b" }];
      const query = "SELECT code FROM people ORDER BY code";
      assertEqual(SqlEngine.run(query, project).rows, [["a"], ["b"]], "the query reads the table of a folder");
      assertEqual(Model.moveToFolder(project, "people", "Rooms", "tables").ok, true, "the table moves to the other folder");
      assertEqual(Model.findTable(project, "people").folder, "Rooms", "and it says where it is");
      assertEqual(SqlEngine.run(query, project).rows, [["a"], ["b"]], "the SQL does not notice the folders");
    });


    SelfTests.add("When_ProjectWithFolders_Expect_GroupedList", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const list = document.getElementById("list-queries");
      const headers = [...list.querySelectorAll("li.folder")];
      assertEqual(headers.map((item) => item.dataset.folder), ["Sales", "2026", ""], "one header per folder and the «no folder» group");
      assertEqual(headers.map((item) => item.querySelector(".name").textContent), ["Sales", "2026", "No folder"], "the headers carry the names");
      assertEqual(headers.map((item) => item.querySelector(".count").textContent), ["1", "1", "1"], "and how many queries each one holds");
      assertEqual(headers.map((item) => item.querySelector(".count").title), ["1 query or script", "1 query or script", "1 query or script"], "with the whole sentence in the tip");
      const items = [...list.querySelectorAll("li[data-name]")];
      assertEqual(items.map((item) => item.dataset.name), ["q1", "q2", "q3"], "the queries come under their folder");
      assertEqual(items.map((item) => item.dataset.folder), ["Sales", "2026", ""], "and each one says which folder it is in");
      assertEqual(items.map((item) => item.classList.contains("folder-open")), [true, true, false], "the ones inside a folder are indented");
      assertEqual(items[0].querySelector("span").textContent, "q1", "the query keeps its name and its marks");
      assertEqual(items[0].querySelector(".marcas") !== null, true, "the marks stay");
      assertEqual(headers[0].querySelectorAll("button").length, 8, "a folder header has fold, add subfolder, move, move up and down, duplicate, rename and delete");
      assertEqual(headers[2].querySelectorAll("button").length, 1, "the «no folder» group is only folded and dropped on");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_QueriesWithoutFolder_Expect_NoFolderGroup", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const project = folderProject();
      delete project.folders;
      project.queries.forEach((query) => delete query.folder);
      Store.replaceProject(project);
      Ui.renderSidebarQueries();
      const list = document.getElementById("list-queries");
      assertEqual(list.querySelectorAll("li.folder").length, 0, "without folders there is no group header");
      assertEqual([...list.querySelectorAll("li[data-name]")].map((item) => item.dataset.name), ["q1", "q2", "q3"], "and the queries are listed as before");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FoldAll_Expect_EveryFolderFolded", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const button = () => document.getElementById("btn-fold-all");
      assertEqual(button().hidden, false, "with folders, the header of the panel offers to fold them all");
      assertEqual(button().title, "Fold every folder", "and the tip says what it does");
      assertEqual(button().querySelector('[data-icon="chevron-double-up"]') !== null, true, "with the icon that folds every folder");
      Store.dirty = false;
      button().click();
      assertEqual(Model.foldedOf(Store.project), ["Sales", "2026", ""], "every group ends up folded, the «no folder» one included");
      const items = [...document.querySelectorAll("#list-queries li[data-name]")];
      assertEqual(items.every((item) => item.hidden), true, "and no query is left in the list");
      assertEqual(folderToggle("Sales").getAttribute("aria-expanded"), "false", "the folders show the folded state");
      assertEqual(button().title, "Unfold every folder", "the button offers the opposite");
      assertEqual(button().querySelector('[data-icon="chevron-double-down"]') !== null, true, "with the icon that unfolds them again");
      assertEqual(Store.dirty, true, "and the project is left pending save");
      assert(Persistence.serializeProject(Store.project).indexOf("foldedFolders") < 0, "and the state is not written to the file");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FoldAllTwice_Expect_EverythingUnfolded", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const button = () => document.getElementById("btn-fold-all");
      button().click();
      button().click();
      assertEqual(Model.foldedOf(Store.project), [], "the second press unfolds every folder");
      const items = [...document.querySelectorAll("#list-queries li[data-name]")];
      assertEqual(items.every((item) => !item.hidden), true, "the queries come back");
      assertEqual(button().title, "Fold every folder", "and the button folds again");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OneFolderFolded_Expect_FoldAllCompletesIt", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      folderToggle("Sales").click();
      assertEqual(Model.foldedOf(Store.project), ["Sales"], "one folder is folded by its own caret");
      document.getElementById("btn-fold-all").click();
      assertEqual(Model.foldedOf(Store.project), ["Sales", "2026", ""], "folding all completes it without unfolding the first one");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_NoFolders_Expect_NoFoldAllButton", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const project = folderProject();
      delete project.folders;
      project.queries.forEach((query) => delete query.folder);
      Store.replaceProject(project);
      Ui.renderSidebarQueries();
      assertEqual(document.getElementById("btn-fold-all").hidden, true, "without folders there is nothing to fold and the button is hidden");
      UiFolders.toggleAll("queries");
      assertEqual(Model.foldedOf(Store.project), [], "and folding everything changes nothing");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FolderWithNoQueries_Expect_StillListed", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const project = folderProject();
      project.folders.push("Empty");
      Store.replaceProject(project);
      Ui.renderSidebarQueries();
      const headers = [...document.querySelectorAll("#list-queries li.folder")];
      assertEqual(headers.map((item) => item.dataset.folder), ["Sales", "2026", "Empty", ""], "an empty folder is listed too");
      assertEqual(headers[2].querySelector(".count").textContent, "0", "with a zero count");
      assertEqual(headers[2].querySelector(".count").title, "0 queries and scripts", "and the tip says it in words");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });


    SelfTests.add("When_NewFolderButton_Expect_BesideTheQueryButton", () => {
      const button = document.getElementById("btn-new-folder");
      const queries = document.getElementById("btn-new-query");
      assertEqual(button.closest("h2") !== null, true, "the button that adds a folder lives in the header of the queries panel");
      assertEqual(queries.previousElementSibling, button, "right beside the button that adds a query");
      const tableFolder = document.getElementById("btn-new-table-folder");
      const tables = document.getElementById("btn-new-table");
      assertEqual(tableFolder.closest("h2") !== null, true, "the button that adds a folder of tables lives in the header of the tables panel");
      assertEqual(tables.previousElementSibling, tableFolder, "right beside the button that adds a table");
      assertEqual(button.title, "Add an empty folder", "and its tip says what it does: " + button.title);
      assertEqual(document.querySelector(".sidebar-actions"), null, "the block below the list is gone");
      SelfTests.inLanguage("en", () => assertEqual(button.querySelector('[data-icon="folder-add"]') !== null, true, "in English the icon of the folder stays"));
      SelfTests.inLanguage("es", () => assertEqual(button.querySelector('[data-icon="folder-add"]') !== null, true, "and the language only rewrites the text, not the icon"));
    });

    SelfTests.add("When_PanelAddButtons_Expect_SameStyle", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const project = folderProject();
      project.tableFolders = ["Staff"];
      project.tables[0].folder = "Staff";
      Store.replaceProject(project);
      Ui.renderSidebarQueries();
      Ui.renderSidebarTables();
      const ids = ["btn-new-table", "btn-new-query", "btn-new-folder", "btn-fold-all",
        "btn-new-table-folder", "btn-fold-all-tables"];
      const styleOf = (id) => {
        const style = getComputedStyle(document.getElementById(id));
        return [style.fontSize, style.padding, style.borderWidth, style.color,
          style.backgroundColor, style.fontWeight].join(" · ");
      };
      const first = styleOf(ids[0]);
      ids.slice(1).forEach((id) => {
        assertEqual(styleOf(id), first, "the button «" + id + "» is painted like the one of the tables");
      });
      const heights = ids.map((id) => Math.round(document.getElementById(id).getBoundingClientRect().height));
      assertEqual(heights.every((height) => height === heights[0] && height > 0), true, "and all of them are the same height: " + heights.join(", "));
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_IconSet_Expect_EveryControlCarriesItsOwnIcon", () => {
      const controls = [...document.querySelectorAll("#header button, #file-bar button, #sidebar button, .toolbar button, .dlg-header button")]
        // The two buttons that fold a whole panel only get theirs when there is
        // something to fold, and the colour swatch of a query is no icon.
        .filter((button) => button.id !== "btn-fold-all" && button.id !== "btn-fold-all-tables" && !button.classList.contains("color-query"));
      const without = controls.filter((button) => button.querySelector("svg.icon") === null)
        .map((button) => button.id || button.textContent.trim());
      assertEqual(without, [], "every control of the bars carries its icon");
      const twice = controls.filter((button) => button.querySelectorAll("svg.icon").length !== 1)
        .map((button) => button.id || button.textContent.trim());
      assertEqual(twice, [], "one icon per control, no more");
      controls.forEach((button) => {
        const drawing = button.querySelector("svg.icon");
        assertEqual(drawing.getAttribute("viewBox"), "0 0 24 24", "the icon is the 24 × 24 drawing: " + button.id);
        assertEqual(drawing.getAttribute("aria-hidden"), "true", "the icon is decorative and the text names the control: " + button.id);
        assert(drawing.dataset.icon !== undefined && drawing.dataset.icon !== "", "the icon says which one it is: " + button.id);
        assertEqual(drawing.getAttribute("fill"), "none", "the drawing is stroke only: " + button.id);
        const strokes = [...drawing.querySelectorAll("[stroke]")].map((shape) => shape.getAttribute("stroke"));
        assert(strokes.every((stroke) => stroke === "currentColor"), "every stroke takes the colour of the control: " + button.id);
      });
      // The translator rewrites the label: the icon has to stay beside it.
      SelfTests.inLanguage("es", () => {
        ["btn-new", "btn-run", "btn-delete-table", "btn-close-fields"].forEach((id) => {
          assert(document.getElementById(id).querySelector("svg.icon") !== null, "the icon of «" + id + "» survives the translation");
        });
        assertEqual(document.getElementById("btn-run").textContent, "Ejecutar", "and the run button reads without the old «▶»");
        assertEqual(document.getElementById("mark").textContent, "SIBYLJSON", "the brand keeps its name");
      });
      SelfTests.inLanguage("en", () => assertEqual(document.getElementById("btn-run").textContent, "Run", "the run button names the action in English too"));
    });

    SelfTests.add("When_NewFolder_Expect_EmptyFolderInList", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      document.getElementById("btn-new-folder").click();
      assertEqual(Store.project.folders, ["Sales", "2026", "New folder"], "the button creates a folder");
      assertEqual(Store.dirty, true, "and the project is left pending save");
      const headers = [...document.querySelectorAll("#list-queries li.folder")];
      assertEqual(headers.map((item) => item.dataset.folder), ["Sales", "2026", "New folder", ""], "the new folder shows up in the list");
      assertEqual(headers[2].querySelector(".count").textContent, "0", "with no queries yet");
      assert(document.getElementById("status").textContent.includes("New folder"), "the status says it was created: " + document.getElementById("status").textContent);
      document.getElementById("btn-new-folder").click();
      assertEqual(Store.project.folders[3], "New folder 2", "a second one gets a free name");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FolderActions_Expect_CompactSymbols", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const rename = folderHeader("Sales").querySelector("button.rename-folder");
      const remove = folderHeader("Sales").querySelector("button.delete-folder");
      assertEqual([rename.querySelector('[data-icon="edit"]') !== null, remove.querySelector('[data-icon="trash"]') !== null], [true, true], "renaming and deleting are two icons");
      assertEqual(rename.classList.contains("panel-action"), true, "with the same small box as the buttons of the panel headers");
      assertEqual(remove.classList.contains("panel-action"), true, "both of them");
      assertEqual(rename.getAttribute("aria-label"), "Rename the folder “Sales”", "and the name of the action for whoever does not see the symbol");
      assertEqual(remove.getAttribute("aria-label"), "Delete the folder “Sales”", "the same for deleting");
      const width = Math.round(rename.getBoundingClientRect().width);
      assert(width > 0 && width < 24, "and they are narrower than a word: " + width);
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameFolder_Expect_UsageReusedWithoutReadingQueries", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Ui.renderAll();
      const first = SqlViews.usage(Store.project);
      const key = SqlViews.usageKey(Store.project);
      assertEqual(SqlViews.usage(Store.project) === first, true, "the analysis is reused while the SQL does not change");
      Model.renameFolder(Store.project, "Sales", "Ventas");
      assertEqual(SqlViews.usageKey(Store.project), key, "renaming a folder leaves the queries as they are");
      assertEqual(SqlViews.usage(Store.project) === first, true, "so their analysis is reused, with no query read again");
      UiFolders.refresh("queries");
      assertEqual(SqlViews.usage(Store.project) === first, true, "even after repainting the sidebar");
      Store.project.queries[0].sql = "SELECT * FROM c WHERE 1 = 1";
      assertEqual(SqlViews.usageKey(Store.project) === key, false, "changing the SQL of a query makes the analysis stale");
      assertEqual(SqlViews.usage(Store.project) === first, false, "and it is worked out again");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameFolder_ExpectHeaderAndQueries", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      UiFolders.rename("queries", "Sales");
      const input = document.querySelector("#list-queries li.folder[data-folder=\"Sales\"] input.folder-name");
      assert(input !== null, "the name turns into an input");
      assertEqual(input.value, "Sales", "with the current name");
      input.value = "Ventas";
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      assertEqual(Store.project.folders, ["Ventas", "2026"], "the folder is renamed");
      assertEqual(Store.project.queries[0].folder, "Ventas", "and its query follows it");
      assertEqual(document.querySelector("#list-queries li.folder[data-folder=\"Ventas\"] .name").textContent, "Ventas", "the header shows the new name");
      assertEqual(document.querySelectorAll("#list-queries input.folder-name").length, 0, "and the input is gone");
      // Escape leaves the folder as it was.
      UiFolders.rename("queries", "Ventas");
      const cancel = document.querySelector("#list-queries input.folder-name");
      cancel.value = "Otra";
      cancel.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      assertEqual(Store.project.folders, ["Ventas", "2026"], "cancelling renames nothing");
      assertEqual(document.querySelector("#list-queries li.folder[data-folder=\"Ventas\"] .name").textContent, "Ventas", "and the header keeps the name");
      // A repeated name is refused and the folder keeps its own.
      UiFolders.rename("queries", "Ventas");
      const repeated = document.querySelector("#list-queries input.folder-name");
      repeated.value = "2026";
      repeated.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      assertEqual(Store.project.folders, ["Ventas", "2026"], "a repeated name is refused");
      assert(document.getElementById("status").textContent.includes("2026"), "and the status says why: " + document.getElementById("status").textContent);
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DeleteFolder_ExpectQueriesWithoutFolder", async () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer, log: Dialogs.log.slice() };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      Dialogs.log = [];
      Dialogs.answer = false;
      await UiFolders.remove("queries", "Sales");
      assertEqual(Dialogs.log.length, 1, "deleting a folder asks first");
      assert(Dialogs.log[0].includes("Sales"), "the warning names the folder: " + Dialogs.log[0]);
      assertEqual(Store.project.folders, ["Sales", "2026"], "cancelling deletes nothing");
      Dialogs.answer = true;
      await UiFolders.remove("queries", "Sales");
      assertEqual(Store.project.folders, ["2026"], "accepting deletes the folder");
      assertEqual(Store.project.queries.length, 3, "its queries are kept");
      assertEqual(Store.project.queries[0].folder, undefined, "but left without a folder");
      assertEqual(Store.project.queries[1].folder, "2026", "and the others keep theirs");
      assert(document.getElementById("status").textContent.includes("Sales"), "the status says it was deleted: " + document.getElementById("status").textContent);
      assertEqual(document.querySelectorAll("#list-queries li.folder").length, 2, "the list keeps the remaining folder and the «no folder» group");
      Dialogs.answer = before.answer;
      Dialogs.log = before.log;
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ClickDuplicateQueryMark_Expect_CopyOpened", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const duplicate = queryItem("q1").querySelector("button.duplicate-query");
      assert(duplicate !== null, "every query of the list carries its «D»");
      assertEqual(duplicate.querySelector('[data-icon="copy"]') !== null, true, "with the icon of the action");
      assertEqual(duplicate.title, "Duplicate the query “q1”", "and the tip that says what it does");
      assertEqual(duplicate.getAttribute("aria-label"), duplicate.title, "also for whoever does not see the symbol");
      duplicate.click();
      assertEqual(Store.project.queries.map((query) => query.name), ["q1", "q1_2", "q2", "q3"], "the copy lands right after the query");
      assertEqual(Ui.state.activeQuery, "q1_2", "and opens in the editor");
      assertEqual(document.getElementById("query-name").value, "q1_2", "with its name in the field");
      assertEqual(document.getElementById("view-query").hidden, false, "in the query view");
      assertEqual(Store.dirty, true, "the project is left pending save");
      assertEqual(queryItem("q1_2") !== null, true, "the copy is listed in the sidebar");
      assertEqual(queryItem("q1_2").dataset.folder, "Sales", "under the folder of the original");
      assert(document.getElementById("status").textContent.includes("q1_2"), "and the status names it: " + document.getElementById("status").textContent);
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ClickDuplicateFolderMark_Expect_QueriesCopied", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const duplicate = folderHeader("Sales").querySelector("button.duplicate-folder");
      assert(duplicate !== null, "every folder of queries carries its «D»");
      assertEqual(duplicate.querySelector('[data-icon="copy"]') !== null, true, "with the icon of the action");
      assertEqual(duplicate.title, "Duplicate the folder “Sales” with its queries and scripts", "and the tip that says what it does");
      assertEqual(document.querySelector("#list-tables button.duplicate-folder"), null, "the folders of the tables do not carry it");
      assertEqual(folderHeader("").querySelectorAll("button.duplicate-folder").length, 0, "nor the «no folder» group");
      duplicate.click();
      assertEqual(Store.project.folders, ["Sales", "Sales_2", "2026"], "the copy of the folder goes after the original");
      assertEqual(Store.project.queries.map((query) => query.name), ["q1", "q1_2", "q2", "q3"], "with a copy of its queries");
      assertEqual(Store.project.queries[1].folder, "Sales_2", "inside the new folder");
      assertEqual(Store.dirty, true, "the project is left pending save");
      const headers = [...document.querySelectorAll("#list-queries li.folder")];
      assertEqual(headers.map((item) => item.dataset.folder), ["Sales", "Sales_2", "2026", ""], "the list shows the new folder");
      assertEqual(queryItem("q1_2").dataset.folder, "Sales_2", "with the copy under it");
      assert(document.getElementById("status").textContent.includes("Sales_2"), "and the status names it: " + document.getElementById("status").textContent);
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Folded folders ------------------------------------------------ */

    /** Header of a folder of the sidebar list. */
    function folderHeader(name) {
      return document.querySelector("#list-queries li.folder[data-folder=\"" + name + "\"]");
    }

    /** Query item of the sidebar list, so its folded state can be read. */
    function queryItem(name) {
      return document.querySelector("#list-queries li[data-name=\"" + name + "\"]");
    }

    /** Fold button of a folder of the sidebar list. */
    function folderToggle(name) {
      return folderHeader(name).querySelector("button.folder-toggle");
    }

    SelfTests.add("When_FoldFolder_Expect_ListedOnce", () => {
      const project = folderProject();
      assertEqual(Model.foldedOf(project), [], "no folder starts folded");
      assertEqual(Model.isFolded(project, "Sales"), false, "and the helper says so");
      assertEqual(Model.foldFolder(project, "Sales").ok, true, "a folder of the project can be folded");
      assertEqual(Model.foldedOf(project), ["Sales"], "and it is written down");
      assertEqual(Model.foldFolder(project, "Sales").ok, true, "folding it again is not an error");
      assertEqual(Model.foldedOf(project), ["Sales"], "but it is listed only once");
      assertEqual(Model.foldFolder(project, "Gone").ok, false, "a name that is not a folder is rejected");
      assertEqual(Model.foldFolder(project, "").ok, true, "the «no folder» group counts as one");
      assertEqual(Model.foldedOf(project), ["Sales", ""], "and is folded together with the folders");
      assertEqual(Model.unfoldFolder(project, "Sales").ok, true, "unfolding it is fine");
      assertEqual(Model.foldedOf(project), [""], "and it leaves the list");
      assertEqual(Model.unfoldFolder(project, "Sales").ok, true, "unfolding something that is not folded is fine");
      assertEqual(Model.foldedOf(project), [""], "and changes nothing");
    });

    SelfTests.add("When_FoldedFoldersInTheFile_Expect_Validated", () => {
      const read = (folded) => Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p",'
        + '"folders":["Sales","2026"],"foldedFolders":' + folded + ', "tables":[],"queries":[],"settings":{}}');
      const valid = read('["Sales","","Gone"]');
      assert(valid.ok, "a file with folded folders is read: " + JSON.stringify(valid.errors));
      assertEqual(Model.foldedOf(valid.project), ["Sales", ""], "the ones that exist are kept, the empty name is the «no folder» group and a folder that is gone is dropped");
      const withoutKey = Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","folders":["Sales"],"tables":[],"queries":[],"settings":{}}');
      assertEqual(Model.foldedOf(withoutKey.project), [], "without the key nothing is folded, and the file is still valid");
      assert(!read('"Sales"').ok, "a folded list that is not a list is rejected");
      assert(read('"Sales"').errors.some((error) => error.includes("foldedFolders")), "naming the key: " + JSON.stringify(read('"Sales"').errors));
      assert(!read('["Sales","Sales"]').ok, "the same folder twice is rejected");
      assert(read('["Sales","Sales"]').errors.some((error) => error.includes("foldedFolders[1]")), "pointing at the repeated one: " + JSON.stringify(read('["Sales","Sales"]').errors));
      assert(!read('[7]').ok, "a name that is not text is rejected");
      // It is not written: the file only carries the folders.
      const project = folderProject();
      const plain = JSON.parse(Persistence.serializeProject(project));
      assertEqual(Object.keys(plain), ["format", "version", "name", "folders", "tables", "queries", "settings"], "without folded folders the file does not carry the key");
      Model.foldFolder(project, "Sales");
      const written = JSON.parse(Persistence.serializeProject(project));
      assertEqual(written.foldedFolders, undefined, "and folding a folder does not add it");
      assertEqual(Object.keys(written).indexOf("foldedFolders"), -1, "so the file never carries the key");
    });

    /* --- Folders of the tables in the file ------------------------------ */

    /** Project text used by the cases of folders of tables in the file. */
    function tableFoldersText() {
      return '{"format":"sibyljson","version":1,"name":"p","tableFolders":["Staff","Rooms"],'
        + '"tables":[{"name":"people","description":"","idField":null,"nextId":1,'
        + '"fields":[{"name":"code","description":null,"type":"string"}],"rows":[],"folder":"Staff"},'
        + '{"name":"rooms","description":"","idField":null,"nextId":1,'
        + '"fields":[{"name":"code","description":null,"type":"string"}],"rows":[]}],'
        + '"queries":[],"settings":{}}';
    }

    SelfTests.add("When_TableFoldersInTheFile_Expect_ReadAndWritten", () => {
      const read = Persistence.parseProject(tableFoldersText());
      assert(read.ok, "the file is read: " + JSON.stringify(read.errors));
      assertEqual(read.project.tableFolders, ["Staff", "Rooms"], "with its folders of the tables");
      assertEqual(read.project.tables[0].folder, "Staff", "and each table says which folder it is in");
      assertEqual(read.project.tables[1].folder, undefined, "while the ones without folder carry no key");
      assertEqual(read.project.folders, undefined, "the folders of the tables are not the folders of the queries");
      const written = Persistence.serializeProject(read.project);
      assertEqual(JSON.parse(written).tableFolders, ["Staff", "Rooms"], "the file writes them back");
      assertEqual(JSON.parse(written).tables[0].folder, "Staff", "with the folder of each table");
      assertEqual(JSON.parse(written).tables[1].folder, undefined, "and no folder key for the ones that have none");
      assertEqual(
        Object.keys(JSON.parse(written)),
        ["format", "version", "name", "tableFolders", "tables", "queries", "settings"],
        "with the folders of the tables in their place, right before the tables",
      );
      // With folders of the two kinds in the same project, each list keeps its
      // own place in the file, right before the list it groups.
      const both = Persistence.serializeProject({
        name: "p",
        folders: ["Sales"],
        foldedFolders: ["Sales"],
        tableFolders: ["Staff"],
        foldedTableFolders: [""],
        tables: [{ name: "people", description: "", idField: null, nextId: 1,
          fields: [{ name: "code", description: null, type: "string" }], rows: [], folder: "Staff" }],
        queries: [{ name: "q", description: "", sql: "SELECT code FROM people", assert: null, folder: "Sales" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      assertEqual(
        Object.keys(JSON.parse(both)),
        ["format", "version", "name", "folders", "tableFolders", "foldedTableFolders",
          "tables", "queries", "settings"],
        "each kind of folder keeps its place, before its own list, without the folded folders of the queries",
      );
      assertEqual(Persistence.parseProject(Persistence.serializeProject(read.project)).project.tableFolders, ["Staff", "Rooms"], "and the round trip keeps them");
    });

    SelfTests.add("When_FoldedTableFoldersInTheFile_Expect_Validated", () => {
      const read = (folded) => Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tableFolders":["Staff","Rooms"],'
        + '"foldedTableFolders":' + folded + ',"tables":[],"queries":[],"settings":{}}');
      assertEqual(read('["Staff"]').project.foldedTableFolders, ["Staff"], "a folded folder of tables is read");
      assertEqual(read('["Staff",""]').project.foldedTableFolders, ["Staff", ""], "the empty name is the «no folder» group");
      assertEqual(read('["Staff","Gone"]').project.foldedTableFolders, ["Staff"], "a folder that is gone is dropped");
      assertEqual(read('"Staff"').errors.some((error) => error.includes("foldedTableFolders")), true, "a list that is not a list is an error: " + JSON.stringify(read('"Staff"').errors));
      assertEqual(read('["Staff","Staff"]').errors.some((error) => error.includes("foldedTableFolders[1]")), true, "and a repeated one too: " + JSON.stringify(read('["Staff","Staff"]').errors));
    });

    SelfTests.add("When_TableFoldersNotList_Expect_Validated", () => {
      const read = (raw) => Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tableFolders":' + raw
        + ',"tables":[],"queries":[],"settings":{}}');
      assertEqual(read('"Staff"').errors.some((error) => error.includes("tableFolders")), true, "a key that is not a list is named in the error: " + JSON.stringify(read('"Staff"').errors));
      assertEqual(read('["Staff","  "]').errors.some((error) => error.includes("tableFolders[1]")), true, "an empty name is pointed at: " + JSON.stringify(read('["Staff","  "]').errors));
      assertEqual(read('["Staff","Staff"]').errors.some((error) => error.includes("tableFolders[1]")), true, "and a repeated one too: " + JSON.stringify(read('["Staff","Staff"]').errors));
      assertEqual(read('["Staff","Staff"]').ok, false, "none of them is read as a project");
    });

    SelfTests.add("When_TableFolderNotDeclared_Expect_Adopted", () => {
      const text = '{"format":"sibyljson","version":1,"name":"p","tables":[{"name":"people","description":"",'
        + '"idField":null,"nextId":1,"fields":[{"name":"code","description":null,"type":"string"}],"rows":[],"folder":"Staff"}],'
        + '"queries":[],"settings":{}}';
      const read = Persistence.parseProject(text);
      assert(read.ok, "a table can name a folder that the file does not list: " + JSON.stringify(read.errors));
      assertEqual(read.project.tableFolders, ["Staff"], "and the folder is adopted");
      assertEqual(read.project.tables[0].folder, "Staff", "with the table inside");
    });

    SelfTests.add("When_TableFolderInvalidInTheFile_Expect_Error", () => {
      const read = (folder) => Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tables":[{"name":"people",'
        + '"description":"","idField":null,"nextId":1,"fields":[{"name":"code","description":null,"type":"string"}],"rows":[],'
        + '"folder":' + folder + '}],"queries":[],"settings":{}}');
      assertEqual(read("7").errors.some((error) => error.includes("folder") || error.includes("carpeta")), true, "a folder of a table that is not text is an error: " + JSON.stringify(read("7").errors));
      assertEqual(read('"  "').errors.some((error) => error.includes("folder") || error.includes("carpeta")), true, "and an empty one too: " + JSON.stringify(read('"  "').errors));
      assertEqual(read('"  "').ok, false, "so the file is not read");
    });

    SelfTests.add("When_TablesFoldedWithTableFolders_Expect_Ignored", () => {
      const text = '{"format":"sibyljson","version":1,"name":"p","tableFolders":["Staff"],"tablesFolded":true,'
        + '"tables":[{"name":"people","description":"","idField":null,"nextId":1,'
        + '"fields":[{"name":"code","description":null,"type":"string"}],"rows":[],"folder":"Staff"}],'
        + '"queries":[],"settings":{}}';
      const read = Persistence.parseProject(text);
      assert(read.ok, "the file is read: " + JSON.stringify(read.errors));
      assertEqual(read.project.tablesFolded, undefined, "with folders of tables the folded whole list is left out");
      assertEqual(Model.tablesFolded(read.project), false, "so the list is painted by its folders");
      const written = Persistence.serializeProject(read.project);
      assertEqual(JSON.parse(written).tablesFolded, undefined, "and it is not written back");
      assertEqual(JSON.parse(written).tableFolders, ["Staff"], "while the folders of the tables are");
    });

    SelfTests.add("When_TwoTablesWithTheSameNameInDifferentFolders_Expect_Error", () => {
      const text = '{"format":"sibyljson","version":1,"name":"p","tableFolders":["Staff","Rooms"],'
        + '"tables":[{"name":"people","description":"","idField":null,"nextId":1,'
        + '"fields":[{"name":"code","description":null,"type":"string"}],"rows":[],"folder":"Staff"},'
        + '{"name":"people","description":"","idField":null,"nextId":1,'
        + '"fields":[{"name":"code","description":null,"type":"string"}],"rows":[],"folder":"Rooms"}],'
        + '"queries":[],"settings":{}}';
      const read = Persistence.parseProject(text);
      assertEqual(read.ok, false, "two tables with the same name are refused");
      assertEqual(read.errors.some((error) => error.includes("people")), true, "and the error names the table: " + JSON.stringify(read.errors));
      const project = tableFolderProject();
      project.tables.push({ name: "people", description: "", idField: null, nextId: 1,
        fields: [{ name: "code", description: null, type: "string" }], rows: [], folder: "Rooms" });
      assertEqual(Model.foldersOf(project, "tables").length, 2, "the two folders exist");
      assertEqual(Model.itemsInFolder(project, "Staff", "tables").length, 1, "and each one holds its tables");
      assertEqual(Persistence.serializeProject(project).includes('"name": "people"'), true, "the project cannot be told apart by the folder: the name is what identifies a table");
    });

    SelfTests.add("When_CollapseFolder_Expect_KeptInTheProject", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      Store.dirty = false;
      folderToggle("Sales").click();
      assertEqual(Store.dirty, true, "folding leaves the project pending save");
      const text = Persistence.serializeProject(Store.project);
      assert(text.indexOf("foldedFolders") < 0, "and the file does not remember it");
      const again = Persistence.parseProject(text);
      assert(again.ok, "the file is read back: " + JSON.stringify(again.errors));
      assertEqual(Model.foldedOf(again.project), [], "without the folded state");
      assertEqual(queryItem("q1").hidden, true, "while the open project keeps it folded");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_CollapseFolder_Expect_ItsQueriesHidden", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      assert(folderToggle("Sales") !== null, "the header of a folder carries a fold button");
      assertEqual(folderToggle("Sales").getAttribute("aria-expanded"), "true", "which starts unfolded");
      assertEqual(folderToggle("Sales").querySelector('[data-icon="chevron-down"]') !== null, true, "with the arrow pointing down");
      assertEqual(folderToggle("Sales").title, "Fold “Sales”", "and it says what it does");
      assertEqual(queryItem("q1").hidden, false, "the queries of the folder are visible");
      folderToggle("Sales").click();
      assertEqual(queryItem("q1").hidden, true, "folding hides the queries of that folder");
      assertEqual(getComputedStyle(queryItem("q1")).display, "none", "and the row is really out of the list");
      assertEqual(getComputedStyle(queryItem("q2")).display !== "none", true, "while the others are painted");
      assertEqual(queryItem("q2").hidden, false, "and only the ones of that folder");
      assertEqual(queryItem("q3").hidden, false, "the queries of the other groups stay");
      assertEqual(folderToggle("Sales").getAttribute("aria-expanded"), "false", "the button says it is folded");
      assertEqual(folderToggle("Sales").querySelector('[data-icon="chevron-right"]') !== null, true, "with the arrow pointing right");
      assertEqual(folderToggle("Sales").title, "Unfold “Sales”", "and it offers the opposite");
      assertEqual(folderHeader("Sales").classList.contains("folder-collapsed"), true, "the header is marked as folded");
      assertEqual(folderHeader("Sales").querySelector(".count").textContent, "1", "and keeps the number of queries");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_CollapseFolder_Expect_StateKeptOnRepaint", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      folderToggle("Sales").click();
      Ui.renderSidebarQueries();
      assertEqual(queryItem("q1").hidden, true, "the folder is still folded after repainting the list");
      assertEqual(folderToggle("Sales").getAttribute("aria-expanded"), "false", "and its button says so");
      assertEqual(folderToggle("Sales").querySelector('[data-icon="chevron-right"]') !== null, true, "with the arrow of the folded state");
      folderToggle("Sales").click();
      assertEqual(queryItem("q1").hidden, false, "and unfolding brings the queries back");
      assertEqual(Model.foldedOf(Store.project), [], "leaving the project without folded folders");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_UnfoldFolderByItsHeader_Expect_QueriesBack", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      folderHeader("Sales").querySelector(".name").click();
      assertEqual(queryItem("q1").hidden, true, "clicking the name of the header folds the folder");
      folderHeader("Sales").querySelector(".name").click();
      assertEqual(queryItem("q1").hidden, false, "and clicking it again unfolds it");
      assertEqual(folderToggle("Sales").getAttribute("aria-expanded"), "true", "the button follows the header");
      assertEqual(Model.foldedOf(Store.project), [], "and the project is left without folded folders");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_CollapseNoFolderGroup_Expect_ItsQueriesHidden", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      folderToggle("").click();
      assertEqual(queryItem("q3").hidden, true, "the «no folder» group can be folded too");
      assertEqual(queryItem("q1").hidden, false, "without touching the folders");
      assertEqual(folderHeader("").classList.contains("folder-collapsed"), true, "and its header is marked");
      assertEqual(folderToggle("").title, "Unfold “No folder”", "the button names the group");
      assertEqual(Model.foldedOf(Store.project), [""], "the group without folder is folded in the project");
      const text = Persistence.serializeProject(Store.project);
      assert(!text.includes("foldedFolders"), "and the file does not carry that state");
      assertEqual(Model.foldedOf(Persistence.parseProject(text).project), [], "so it is not read back folded");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameFolder_Expect_CollapseKept", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      folderToggle("Sales").click();
      UiFolders.rename("queries", "Sales");
      const input = document.querySelector("#list-queries input.folder-name");
      input.value = "Ventas";
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      assertEqual(Store.project.folders, ["Ventas", "2026"], "the folder is renamed");
      assertEqual(queryItem("q1").hidden, true, "the folded state follows the new name");
      assertEqual(folderToggle("Ventas").querySelector('[data-icon="chevron-right"]') !== null, true, "and the arrow of the new header too");
      assertEqual(Model.foldedOf(Store.project), ["Ventas"], "the project keeps the folder folded under its new name");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DeleteFolder_Expect_CollapseForgotten", async () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      folderToggle("Sales").click();
      Dialogs.answer = true;
      await UiFolders.remove("queries", "Sales");
      Dialogs.answer = before.answer;
      assertEqual(Model.foldedOf(Store.project), [], "deleting the folder forgets that it was folded");
      Model.addFolder(Store.project, "Sales");
      Ui.renderSidebarQueries();
      assertEqual(folderToggle("Sales").querySelector('[data-icon="chevron-down"]') !== null, true, "a folder created again starts unfolded");
      assertEqual(queryItem("q1").hidden, false, "and shows its queries");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Folders of the tables in the sidebar -------------------------- */

    /** Header of a folder of the tables list. */
    function tableFolderHeader(name) {
      return document.querySelector("#list-tables li.folder[data-folder=\"" + name + "\"]");
    }

    /** Table row of the sidebar list, so its folded state can be read. */
    function tableRow(name) {
      return document.querySelector("#list-tables li[data-name=\"" + name + "\"]");
    }

    /** Fold button of a folder of the tables list. */
    function tableFolderToggle(name) {
      return tableFolderHeader(name).querySelector("button.folder-toggle");
    }

    SelfTests.add("When_TablesWithFolders_Expect_GroupedList", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tableFolderProject());
      Ui.renderSidebarTables();
      const list = document.getElementById("list-tables");
      const headers = [...list.querySelectorAll("li.folder")];
      assertEqual(headers.map((item) => item.dataset.folder), ["Staff", "Rooms", ""], "one header per folder and the «no folder» group");
      assertEqual(headers.map((item) => item.querySelector(".name").textContent), ["Staff", "Rooms", "No folder"], "the headers carry the names");
      assertEqual(headers.map((item) => item.querySelector(".count").textContent), ["1", "1", "1"], "and how many tables each one holds");
      assertEqual(headers.map((item) => item.querySelector(".count").title), ["1 table", "1 table", "1 table"], "with the whole sentence in the tip");
      const items = [...list.querySelectorAll("li[data-name]")];
      assertEqual(items.map((item) => item.dataset.name), ["people", "rooms", "courses"], "the tables come under their folder");
      assertEqual(items.map((item) => item.dataset.folder), ["Staff", "Rooms", ""], "and each one says which folder it is in");
      assertEqual(items.map((item) => item.classList.contains("folder-open")), [true, true, false], "the ones inside a folder are indented");
      assertEqual(items[0].querySelector("span").textContent, "people", "the table keeps its name");
      assertEqual(items[0].querySelector(".detail").textContent, "0", "and how many rows it has");
      assertEqual(items[0].title.includes("Fields"), true, "with its fields in the tip");
      assertEqual(headers[0].querySelectorAll("button").length, 5, "a folder header has fold, move up and down, rename and delete");
      assertEqual(headers[2].querySelectorAll("button").length, 1, "the «no folder» group is only folded and dropped on");
      assertEqual(list.querySelector("li[data-group=\"tables\"]"), null, "the «all tables» header steps aside when there are folders");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_TablesWithoutFolders_Expect_AllTablesHeader", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tablesProject());
      Ui.renderSidebarTables();
      const list = document.getElementById("list-tables");
      const header = list.querySelector("li.folder");
      assert(header !== null, "without folders the list keeps its «all tables» header");
      assertEqual(header.dataset.group, "tables", "which is not a folder of tables");
      assertEqual(header.dataset.folder, undefined, "and has no folder name of its own");
      assertEqual(list.querySelectorAll("li[data-name]").length, 3, "the tables are listed as they always were");
      assertEqual(document.getElementById("btn-fold-all-tables").hidden, true, "and there is nothing to fold all");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_CollapseTableFolder_Expect_ItsTablesHidden", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tableFolderProject());
      Ui.renderSidebarTables();
      assertEqual(tableFolderToggle("Staff").getAttribute("aria-expanded"), "true", "the folder of tables starts unfolded");
      assertEqual(tableRow("people").hidden, false, "so its table is visible");
      tableFolderToggle("Staff").click();
      assertEqual(tableRow("people").hidden, true, "folding it hides its tables");
      assertEqual(tableRow("rooms").hidden, false, "and only the ones of that folder");
      assertEqual(tableFolderToggle("Staff").querySelector('[data-icon="chevron-right"]') !== null, true, "with the arrow of the folded state");
      assertEqual(tableFolderToggle("Staff").title, "Unfold “Staff”", "offering the opposite");
      assertEqual(tableFolderHeader("Staff").classList.contains("folder-collapsed"), true, "the header is marked as folded");
      assertEqual(Store.project.foldedTableFolders, ["Staff"], "and the project remembers it");
      assertEqual(Store.project.foldedFolders, [], "without touching the folded folders of the queries");
      tableFolderToggle("Staff").click();
      assertEqual(tableRow("people").hidden, false, "unfolding brings the table back");
      assertEqual(Store.project.foldedTableFolders, [], "leaving the project without folded folders of tables");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FoldAllTableFolders_Expect_EveryFolderFolded", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tableFolderProject());
      Ui.renderSidebarTables();
      const button = () => document.getElementById("btn-fold-all-tables");
      assertEqual(button().hidden, false, "with folders of tables the header of the panel offers to fold them all");
      assertEqual(button().querySelector('[data-icon="chevron-double-up"]') !== null, true, "with the icon that folds every folder");
      assertEqual(button().title, "Fold every folder", "and the tip of the action");
      button().click();
      assertEqual(Store.project.foldedTableFolders.slice().sort(), ["", "Rooms", "Staff"], "the button folds every folder of tables and the «no folder» group");
      assertEqual([...document.querySelectorAll("#list-tables li[data-name]")].every((item) => item.hidden), true, "so every table is hidden");
      assertEqual(button().querySelector('[data-icon="chevron-double-down"]') !== null, true, "and now offers the opposite icon");
      assertEqual(button().title, "Unfold every folder", "with its tip");
      assertEqual(document.getElementById("status").textContent, "Every folder folded.", "the status says so");
      button().click();
      assertEqual(Store.project.foldedTableFolders, [], "clicking again unfolds them all");
      assertEqual(document.getElementById("status").textContent, "Every folder unfolded.", "and the status says that too");
      assertEqual(tableRow("people").hidden, false, "so the tables are back");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_NewTableFolder_Expect_EmptyFolderInList", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const project = tableFolderProject();
      project.tableFolders = [];
      project.tables.forEach((table) => delete table.folder);
      Store.replaceProject(project);
      Ui.renderSidebarTables();
      document.getElementById("btn-new-table-folder").click();
      assertEqual(Store.project.tableFolders, ["New folder"], "the button adds a folder with a free name");
      assertEqual(Store.project.folders, [], "and no folder of the queries");
      assertEqual(tableFolderHeader("New folder").querySelector(".count").textContent, "0", "the folder shows up empty");
      assertEqual(tableFolderHeader("New folder").querySelector(".count").title, "0 tables", "with its count in words");
      document.getElementById("btn-new-table-folder").click();
      assertEqual(Store.project.tableFolders, ["New folder", "New folder 2"], "and a second one does not repeat the name");
      assertEqual(Store.dirty, true, "the project is left pending save");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RenameTableFolder_ExpectHeaderAndTables", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tableFolderProject());
      Ui.renderSidebarTables();
      tableFolderHeader("Staff").querySelector("button.rename-folder").click();
      const input = document.querySelector("#list-tables input.folder-name");
      assertEqual(input.value, "Staff", "the header of the folder turns into an input with its name");
      input.value = "People";
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      assertEqual(Store.project.tableFolders, ["People", "Rooms"], "Enter renames the folder");
      assertEqual(Store.project.tables[0].folder, "People", "and the tables inside follow");
      assertEqual(tableFolderHeader("People").querySelector(".name").textContent, "People", "the header shows the new name");
      assertEqual(document.querySelectorAll("#list-tables input.folder-name").length, 0, "and the input is gone");
      tableFolderHeader("People").querySelector("button.rename-folder").click();
      const repeated = document.querySelector("#list-tables input.folder-name");
      repeated.value = "Rooms";
      repeated.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      assertEqual(Store.project.tableFolders, ["People", "Rooms"], "renaming onto another folder is refused");
      assertEqual(tableFolderHeader("People").querySelector(".name").textContent, "People", "and the header keeps its name");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DeleteTableFolder_ExpectTablesWithoutFolder", async () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer, log: Dialogs.log.slice() };
      Store.replaceProject(tableFolderProject());
      Ui.renderSidebarTables();
      Dialogs.log = [];
      Dialogs.answer = false;
      await UiFolders.remove("tables", "Staff");
      assertEqual(Dialogs.log.length, 1, "deleting a folder of tables asks first");
      assert(Dialogs.log[0].includes("Staff"), "the warning names the folder: " + Dialogs.log[0]);
      assertEqual(Store.project.tableFolders, ["Staff", "Rooms"], "cancelling deletes nothing");
      Dialogs.answer = true;
      await UiFolders.remove("tables", "Staff");
      assertEqual(Store.project.tableFolders, ["Rooms"], "accepting deletes the folder");
      assertEqual(Store.project.tables.length, 3, "its tables are kept");
      assertEqual(Store.project.tables[0].folder, undefined, "but left without a folder");
      assertEqual(Store.project.tables[1].folder, "Rooms", "and the others keep theirs");
      assert(document.getElementById("status").textContent.includes("Staff"), "the status says it was deleted: " + document.getElementById("status").textContent);
      assertEqual(document.querySelectorAll("#list-tables li.folder").length, 2, "the list keeps the remaining folder and the «no folder» group");
      Dialogs.answer = before.answer;
      Dialogs.log = before.log;
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ChooseTableFolderInEditor_Expect_TableMoved", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, table: Ui.state.activeTable };
      const project = tableFolderProject();
      Store.replaceProject(project);
      Ui.selectTable("courses");
      const field = document.getElementById("table-folder");
      assertEqual(field.tagName, "SELECT", "the folder of the table is chosen from a drop-down");
      assertEqual(field.value, "", "which shows the folder the table is in, empty when it has none");
      assertEqual(
        [...field.options].map((option) => [option.value, option.textContent]),
        [["", "No folder"], ["Staff", "Staff"], ["Rooms", "Rooms"]],
        "and lists the «no folder» option first and then the folders of the tables",
      );
      field.value = "Staff";
      field.dispatchEvent(new Event("change", { bubbles: true }));
      assertEqual(Store.project.tables[2].folder, "Staff", "choosing a folder moves the table");
      assertEqual(document.getElementById("status").textContent.includes("courses"), true, "the status says what happened: " + document.getElementById("status").textContent);
      assertEqual(tableRow("courses").dataset.folder, "Staff", "and the sidebar lists it under the folder");
      assertEqual(document.querySelectorAll("#list-tables li[data-name=\"courses\"]").length, 1, "once");
      // Un nombre que no está en la lista no puede crearse desde aquí: para eso
      // está el botón de añadir carpeta de la cabecera del panel.
      assertEqual([...field.options].map((option) => option.value), ["", "Staff", "Rooms"], "the drop-down never invents a folder");
      document.getElementById("btn-new-table-folder").click();
      Ui.selectTable("courses");
      assertEqual([...field.options].map((option) => option.value), ["", "Staff", "Rooms", "New folder"], "the button of the panel is what creates a folder, and it shows up in the drop-down");
      field.value = "New folder";
      field.dispatchEvent(new Event("change", { bubbles: true }));
      assertEqual(Store.project.tables[2].folder, "New folder", "and choosing it moves the table");
      field.value = "";
      field.dispatchEvent(new Event("change", { bubbles: true }));
      assertEqual(Store.project.tables[2].folder, undefined, "while «No folder» takes it out of every folder");
      assertEqual(field.value, "", "and the drop-down says so");
      Store.replaceProject(before.project);
      Ui.state.activeTable = before.table;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DragTableToFolder_Expect_Moved", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, table: Ui.state.activeTable };
      Store.replaceProject(tableFolderProject());
      Store.dirty = false;
      Ui.renderSidebarTables();
      const item = document.querySelector("#list-tables li[data-name=\"courses\"]");
      const header = tableFolderHeader("Staff");
      const to = centreOf(header);
      dragQuery(item, to);
      assertEqual(item.classList.contains("dragging"), true, "while dragging, the table is marked");
      assertEqual(header.classList.contains("drop-target"), true, "and the folder under the pointer is highlighted");
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: to.x, clientY: to.y }));
      assertEqual(Store.project.tables[2].folder, "Staff", "dropping it on the folder moves the table");
      assertEqual(Store.dirty, true, "and leaves the project pending save");
      assert(document.getElementById("status").textContent.includes("courses"), "the status says what happened: " + document.getElementById("status").textContent);
      const moved = [...document.querySelectorAll("#list-tables li[data-name=\"courses\"]")];
      assertEqual(moved.length, 1, "the table is listed once");
      assertEqual(moved[0].dataset.folder, "Staff", "under its new folder");
      // And back out, onto the «no folder» group.
      const none = tableFolderHeader("");
      const back = centreOf(none);
      const again = document.querySelector("#list-tables li[data-name=\"courses\"]");
      dragQuery(again, back);
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: back.x, clientY: back.y }));
      assertEqual(Store.project.tables[2].folder, undefined, "dropping it on «No folder» takes it out");
      Store.replaceProject(before.project);
      Ui.state.activeTable = before.table;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ShowTablesSummary_Expect_FolderColumn", () => {
      const before = { project: Utils.cloneJson(Store.project), view: Ui.state.view, table: Ui.state.activeTable };
      const project = tableFolderProject();
      project.tables[2].folder = "Rooms";
      Store.replaceProject(project);
      UiSummary.show("tables");
      const rows = [...document.querySelectorAll("#table-summary-tables tbody tr")];
      assertEqual([...rows[0].children].map((td) => td.textContent)[2], "Staff", "the summary says which folder each table is in");
      assertEqual([...rows[1].children].map((td) => td.textContent)[2], "Rooms", "one after another");
      Store.replaceProject(before.project);
      Ui.state.activeTable = before.table;
      Ui.showView(before.view);
      Ui.renderAll();
    });

    SelfTests.add("When_DeleteLastTableFolderAfterFoldingTheList_ExpectTablesBack", async () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer };
      Store.replaceProject(tablesProject());
      Ui.renderSidebarTables();
      document.querySelector("#list-tables button.folder-toggle").click();
      assertEqual(Model.tablesFolded(Store.project), true, "the flat list of tables can be folded as a whole");
      assertEqual(tableRow("a").hidden, true, "so its tables are hidden");
      document.getElementById("btn-new-table-folder").click();
      assertEqual(Store.project.tableFolders, ["New folder"], "a folder of tables is created");
      assertEqual(Model.tablesFolded(Store.project), false, "and the whole-list fold is left behind");
      assertEqual(tableRow("a").hidden, false, "so the tables are on screen again");
      Dialogs.answer = true;
      await UiFolders.remove("tables", "New folder");
      assertEqual(Store.project.tableFolders, [], "deleting the folder leaves no folders of tables");
      assertEqual(tableRow("a").hidden, false, "and the tables stay visible, not hidden by a stale fold");
      assertEqual(document.getElementById("btn-fold-all-tables").hidden, true, "with nothing to fold all");
      Dialogs.answer = before.answer;
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Folded table list --------------------------------------------- */

    /** Project of the table-list cases: three tables and no queries. */
    function tablesProject() {
      return {
        name: "tables",
        tables: ["a", "b", "c"].map((name, index) => ({
          name: name,
          description: "Table " + name,
          idField: "id",
          nextId: 2,
          fields: [{ name: "id", description: null, type: "number" }],
          rows: [{ id: index + 1 }],
        })),
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    /** Contents of a file with one table and the folded flag asked for. */
    function tableFile(folded) {
      return '{"format":"sibyljson","version":1,"name":"p","tablesFolded":' + folded
        + ',"tables":[{"name":"t","description":"","idField":"id","nextId":1,'
        + '"fields":[{"name":"id","type":"number","description":null}],"rows":[]}],'
        + '"queries":[],"settings":{}}';
    }

    SelfTests.add("When_TableListFolded_Expect_FlagInTheProject", () => {
      const project = tablesProject();
      assertEqual(Model.tablesFolded(project), false, "the list of tables starts unfolded");
      Model.foldTableList(project);
      assertEqual(Model.tablesFolded(project), true, "folding it turns the flag on");
      assertEqual(project.tablesFolded, true, "which is what the project carries");
      Model.unfoldTableList(project);
      assertEqual(Model.tablesFolded(project), false, "unfolding it turns the flag off");
      assertEqual(project.tablesFolded, undefined, "and the key is gone from the project");
    });

    SelfTests.add("When_FoldTableList_Expect_TablesHidden", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tablesProject());
      Ui.renderSidebarTables();
      const header = () => document.querySelector("#list-tables li.folder");
      const toggle = () => header().querySelector("button.folder-toggle");
      assert(header() !== null, "the list of tables is shown under a header of its own");
      assertEqual(header().querySelector(".name").textContent, "All tables", "which says what it holds");
      assertEqual(header().querySelector(".count").textContent, "3", "with how many tables");
      assertEqual(header().querySelector(".count").title, "3 tables", "in words in the tip");
      assertEqual(toggle().getAttribute("aria-expanded"), "true", "and a button to fold it, unfolded at first");
      assertEqual(toggle().title, "Fold the list of tables", "that says what it does");
      const items = () => [...document.querySelectorAll("#list-tables li[data-name]")];
      assertEqual(items().map((item) => item.hidden), [false, false, false], "the three tables are listed");
      toggle().click();
      assertEqual(items().every((item) => item.hidden), true, "folding hides every table");
      assertEqual(getComputedStyle(items()[0]).display, "none", "and they really leave the list");
      assertEqual(header().classList.contains("folder-collapsed"), true, "the header is marked as folded");
      assertEqual(toggle().querySelector('[data-icon="chevron-right"]') !== null, true, "with the arrow of the folded state");
      assertEqual(toggle().title, "Unfold the list of tables", "offering the opposite");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FoldTableList_Expect_KeptInTheProject", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tablesProject());
      Ui.renderSidebarTables();
      Store.dirty = false;
      document.querySelector("#list-tables button.folder-toggle").click();
      assertEqual(Store.dirty, true, "folding the list leaves the project pending save");
      const text = Persistence.serializeProject(Store.project);
      assertEqual(JSON.parse(text).tablesFolded, true, "the file remembers it");
      assert(Object.keys(JSON.parse(text)).indexOf("tablesFolded") < Object.keys(JSON.parse(text)).indexOf("tables"), "and writes it before the tables");
      const again = Persistence.parseProject(text);
      assert(again.ok, "the file is read back: " + JSON.stringify(again.errors));
      assertEqual(Model.tablesFolded(again.project), true, "with the flag on");
      Store.replaceProject(again.project);
      Ui.renderSidebarTables();
      assertEqual([...document.querySelectorAll("#list-tables li[data-name]")].every((item) => item.hidden), true, "so opening the project shows the list folded");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_UnfoldTableList_Expect_TablesBack", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(tablesProject());
      Ui.renderSidebarTables();
      const toggle = () => document.querySelector("#list-tables button.folder-toggle");
      toggle().click();
      toggle().click();
      const items = [...document.querySelectorAll("#list-tables li[data-name]")];
      assertEqual(items.every((item) => !item.hidden), true, "the second press brings the tables back");
      assertEqual(Model.tablesFolded(Store.project), false, "and the project forgets the flag");
      assert(Persistence.serializeProject(Store.project).indexOf("tablesFolded") < 0, "which is not written to the file");
      assertEqual(toggle().title, "Fold the list of tables", "the button folds again");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_NoTables_Expect_NoTableListHeader", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      const project = { name: "empty", tables: [], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      project.tablesFolded = true;
      Store.replaceProject(project);
      Ui.renderSidebarTables();
      assertEqual(document.querySelectorAll("#list-tables li.folder").length, 0, "without tables there is no header to fold");
      assert(Persistence.serializeProject(Store.project).indexOf("tablesFolded") < 0, "and the file does not keep the flag");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_TablesFoldedInTheFile_Expect_Validated", () => {
      const yes = Persistence.parseProject(tableFile("true"));
      assert(yes.ok, "a file that remembers the folded list is read: " + JSON.stringify(yes.errors));
      assertEqual(Model.tablesFolded(yes.project), true, "with the flag on");
      const no = Persistence.parseProject(tableFile("false"));
      assert(no.ok, "a file that says the list is not folded is read too");
      assertEqual(Model.tablesFolded(no.project), false, "with the flag off");
      assert(Persistence.serializeProject(no.project).indexOf("tablesFolded") < 0, "and the default value is not written back");
      assert(!Persistence.parseProject(tableFile('"yes"')).ok, "a flag that is not a boolean is rejected");
      assert(Persistence.parseProject(tableFile('"yes"')).errors.some((error) => error.includes("tablesFolded")), "naming the key: " + JSON.stringify(Persistence.parseProject(tableFile('"yes"')).errors));
      const withoutKey = Persistence.parseProject('{"format":"sibyljson","version":1,"name":"p","tables":[],"queries":[],"settings":{}}');
      assertEqual(Model.tablesFolded(withoutKey.project), false, "without the key nothing is folded");
    });

    SelfTests.add("When_OpenQueryInFolder_Expect_FolderFieldFilled", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      UiQueries.select("q1");
      const field = document.getElementById("query-folder");
      assertEqual(field.tagName, "SELECT", "the folder of the query is chosen from a drop-down");
      assertEqual(field.value, "Sales", "the editor shows the folder of the query");
      assertEqual(
        [...field.options].map((option) => [option.value, option.textContent]),
        [["", "No folder"], ["Sales", "Sales"], ["2026", "2026"]],
        "and lists the «no folder» option first and then every folder of the project",
      );
      UiQueries.select("q3");
      assertEqual(field.value, "", "a query without folder leaves the field on «no folder»");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ChooseQueryFolderInEditor_Expect_QueryMoved", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      UiQueries.select("q3");
      const field = document.getElementById("query-folder");
      field.value = "Sales";
      field.dispatchEvent(new Event("change"));
      assertEqual(Store.project.folders, ["Sales", "2026"], "the drop-down never invents a folder");
      assertEqual(Store.project.queries[2].folder, "Sales", "and the query goes into it");
      assertEqual(Store.dirty, true, "the project is left pending save");
      assert(document.getElementById("status").textContent.includes("q3"), "the status says what happened: " + document.getElementById("status").textContent);
      const list = [...document.querySelectorAll("#list-queries li[data-name]")];
      assertEqual(list.find((item) => item.dataset.name === "q3").dataset.folder, "Sales", "the sidebar moves it too");
      field.value = "";
      field.dispatchEvent(new Event("change"));
      assertEqual(Store.project.queries[2].folder, undefined, "«no folder» takes the query out of its folder");
      assertEqual(Store.project.folders, ["Sales", "2026"], "and the folder stays, even when it is empty");
      // A folder created from the panel shows up in the drop-down right away.
      document.getElementById("btn-new-folder").click();
      assertEqual([...field.options].map((option) => option.value), ["", "Sales", "2026", "New folder"], "the +C button creates a folder and the drop-down shows it without reopening the query");
      field.value = "New folder";
      field.dispatchEvent(new Event("change"));
      assertEqual(Store.project.queries[2].folder, "New folder", "and choosing it moves the query");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });


    /** Dispatches the pointer events of a drag from one element to a point. */
    function dragQuery(from, to, steps) {
      const box = from.getBoundingClientRect();
      const start = { x: box.left + 4, y: box.top + box.height / 2 };
      from.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: start.x, clientY: start.y, button: 0 }));
      (steps || [{ x: to.x - 6, y: to.y - 6 }, { x: to.x, y: to.y }]).forEach((point) => {
        document.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: point.x, clientY: point.y }));
      });
      return start;
    }

    /** Centre of the first element that matches, in viewport coordinates. */
    function centreOf(element) {
      const box = element.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    }

    SelfTests.add("When_ClickSidebarQuery_Expect_SelectedNotMoved", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const item = document.querySelector("#list-queries li[data-name=\"q1\"]");
      const box = item.getBoundingClientRect();
      const point = { x: box.left + 4, y: box.top + box.height / 2 };
      item.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: point.x, clientY: point.y, button: 0 }));
      document.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: point.x + 2, clientY: point.y + 1 }));
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: point.x + 2, clientY: point.y + 1 }));
      assertEqual(Store.project.queries[0].folder, "Sales", "a move below the threshold does not change the folder");
      assertEqual(document.querySelectorAll("#list-queries li.dragging").length, 0, "and nothing is left marked as dragged");
      assertEqual(document.querySelectorAll("#list-queries li.drop-target").length, 0, "nor is any folder highlighted");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DragQueryToFolder_Expect_Moved", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const item = document.querySelector("#list-queries li[data-name=\"q3\"]");
      const header = document.querySelector("#list-queries li.folder[data-folder=\"Sales\"]");
      const to = centreOf(header);
      dragQuery(item, to);
      assertEqual(item.classList.contains("dragging"), true, "while dragging, the query is marked");
      assertEqual(header.classList.contains("drop-target"), true, "and the folder under the pointer is highlighted");
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: to.x, clientY: to.y }));
      assertEqual(Store.project.queries[2].folder, "Sales", "dropping it on the folder moves the query");
      assertEqual(Store.dirty, true, "and leaves the project pending save");
      assert(document.getElementById("status").textContent.includes("q3"), "the status says what happened: " + document.getElementById("status").textContent);
      const moved = [...document.querySelectorAll("#list-queries li[data-name=\"q3\"]")];
      assertEqual(moved.length, 1, "the query is listed once");
      assertEqual(moved[0].dataset.folder, "Sales", "under its new folder");
      assertEqual(document.querySelectorAll("#list-queries li.dragging, #list-queries li.drop-target").length, 0, "and the drag marks are gone");
      // And back out, onto the «no folder» group.
      const none = document.querySelector("#list-queries li.folder[data-folder=\"\"]");
      const back = centreOf(none);
      const again = document.querySelector("#list-queries li[data-name=\"q3\"]");
      dragQuery(again, back);
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: back.x, clientY: back.y }));
      assertEqual(Store.project.queries[2].folder, undefined, "dropping it on «No folder» takes it out");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DragQueryAndEscape_Expect_NotMoved", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const item = document.querySelector("#list-queries li[data-name=\"q3\"]");
      const header = document.querySelector("#list-queries li.folder[data-folder=\"Sales\"]");
      const to = centreOf(header);
      dragQuery(item, to);
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: to.x, clientY: to.y }));
      assertEqual(Store.project.queries[2].folder, undefined, "Escape cancels the drag");
      assertEqual(document.querySelectorAll("#list-queries li.dragging, #list-queries li.drop-target").length, 0, "and clears the marks");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DropQueryOutsideFolder_Expect_Ignored", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Ui.renderSidebarQueries();
      const item = document.querySelector("#list-queries li[data-name=\"q3\"]");
      const main = centreOf(document.getElementById("principal"));
      dragQuery(item, main);
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: main.x, clientY: main.y }));
      assertEqual(Store.project.queries[2].folder, undefined, "dropping outside a folder changes nothing");
      assertEqual(document.querySelectorAll("#list-queries li.dragging, #list-queries li.drop-target").length, 0, "and leaves no marks");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_SummaryOfQueriesWithFolders_Expect_FolderColumn", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, view: Ui.state.view };
      Store.replaceProject(folderProject());
      UiSummary.show("queries");
      const rows = [...document.querySelectorAll("#table-summary-queries tbody tr")];
      assertEqual(rows.length, 3, "one row per query");
      assertEqual(rows.map((row) => row.children[2].textContent), ["Sales", "2026", "—"], "the column shows the folder of every query");
      Store.replaceProject(before.project);
      Ui.showView(before.view);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ChangeLanguage_ExpectGeneratedTextFollows", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, language: Settings.current.language };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      Settings.current.language = before.language;
      Settings.apply();
      UiLanguage.sync();
      Settings.current.language = "en";
      Settings.apply();
      Ui.renderAll();
      const header = () => document.querySelector("#list-queries li.folder[data-folder=\"Sales\"]");
      assertEqual(header().querySelector("button.rename-folder").querySelector('[data-icon="edit"]') !== null, true, "the actions of a folder are icons");
      assertEqual(header().querySelector("button.duplicate-folder").querySelector('[data-icon="copy"]') !== null, true, "the one that duplicates it too");
      assertEqual(header().querySelector("button.rename-folder").title, "Rename the folder “Sales”", "with their meaning in the tip, in English");
      assertEqual(header().querySelector("button.delete-folder").title, "Delete the folder “Sales”", "both of them");
      assertEqual(header().querySelector("button.duplicate-folder").title, "Duplicate the folder “Sales” with its queries and scripts", "and the duplicate one");
      assertEqual(queryItem("q1").querySelector("button.duplicate-query").title, "Duplicate the query “q1”", "and the «D» of the queries");
      const select = document.getElementById("language-select");
      select.value = "es";
      select.dispatchEvent(new Event("change"));
      assertEqual(header().querySelector("button.rename-folder").querySelector('[data-icon="edit"]') !== null, true, "the icons do not change with the language");
      assertEqual(header().querySelector("button.rename-folder").title, "Renombrar la carpeta «Sales»", "but their tips do");
      assertEqual(header().querySelector("button.delete-folder").title, "Borrar la carpeta «Sales»", "both of them");
      assertEqual(header().querySelector("button.duplicate-folder").title, "Duplicar la carpeta «Sales» con sus consultas y scripts", "and the duplicate one");
      assertEqual(queryItem("q1").querySelector("button.duplicate-query").title, "Duplicar la consulta «q1»", "and the «D» of the queries");
      assertEqual(document.querySelector("#list-queries li.folder[data-folder=\"\"] .name").textContent, "Sin carpeta", "and the «no folder» group too");
      assertEqual(document.querySelector("#list-queries li[data-name] .mark-test").textContent, "sin test", "the marks of the queries as well");
      assertEqual(folderToggle("Sales").title, "Plegar «Sales»", "and the fold button of the headers");
      assertEqual(folderToggle("").title, "Plegar «Sin carpeta»", "including the «no folder» group");
      assertEqual(document.getElementById("btn-fold-all").title, "Plegar todas las carpetas", "and the button that folds every folder");
      assertEqual(document.querySelector("#list-tables .name").textContent, "Todas las tablas", "the header of the list of tables too");
      assertEqual(document.querySelector("#list-tables button.folder-toggle").title, "Plegar la lista de tablas", "with its fold button");
      assertEqual(document.getElementById("project-dirty").textContent, "Cambios pendientes de guardar", "and the note of the project bar about the unsaved changes");
      select.value = "en";
      select.dispatchEvent(new Event("change"));
      Store.replaceProject(before.project);
      Settings.current.language = before.language;
      Settings.apply();
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ProjectWithFolders_Expect_RoundTrip", () => {
      const project = folderProject();
      const text = Persistence.serializeProject(project);
      assert(text.includes('"folders"'), "the file carries the folder list");
      assert(text.includes('"folder": "Sales"'), "and the folder of each query");
      const parsed = Persistence.parseProject(text);
      assert(parsed.ok, "the file loads again: " + JSON.stringify(parsed.errors || []));
      assertEqual(parsed.project.folders, ["Sales", "2026"], "the folders come back in order");
      assertEqual(parsed.project.queries.map((query) => query.folder || null), ["Sales", "2026", null], "and every query keeps its folder");
      assertEqual(Persistence.serializeProject(parsed.project), text, "and the file does not change when it is written again");
    });

    SelfTests.add("When_ProjectWithoutFolders_Expect_NoFolderKey", () => {
      const project = { name: "plain", folders: [], tables: [], queries: [{ name: "q", description: "", sql: "SELECT 1 AS one", assert: null }], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      const text = Persistence.serializeProject(project);
      assert(!text.includes('"folders"'), "an empty folder list is not written");
      assert(!text.includes('"folder"'), "and a query without folder carries no key");
      const parsed = Persistence.parseProject(text);
      assert(parsed.ok, "the file loads: " + JSON.stringify(parsed.errors || []));
      assertEqual(parsed.project.folders, undefined, "the project carries no folder list at all");
      assertEqual(parsed.project.queries[0].folder, undefined, "and the query has no folder");
    });

    SelfTests.add("When_FoldersInvalid_Expect_Rejected", () => {
      const base = { format: Persistence.FORMAT, version: Persistence.VERSION, name: "x", tables: [], queries: [], settings: {} };
      const notList = Persistence.parseProject(JSON.stringify({ ...base, folders: "Sales" }));
      assertEqual(notList.ok, false, "a list that is not a list is rejected");
      assert(notList.errors[0].includes("folders"), "and the error mentions the list: " + notList.errors[0]);
      const emptyName = Persistence.parseProject(JSON.stringify({ ...base, folders: ["Sales", "  "] }));
      assertEqual(emptyName.ok, false, "an empty name is rejected");
      const repeated = Persistence.parseProject(JSON.stringify({ ...base, folders: ["Sales", "Sales"] }));
      assertEqual(repeated.ok, false, "a repeated name is rejected");
      assert(repeated.errors[0].includes("Sales"), "and the error names it: " + repeated.errors[0]);
      const badQuery = Persistence.parseProject(JSON.stringify({ ...base, queries: [{ name: "q", sql: "SELECT 1", folder: 3 }] }));
      assertEqual(badQuery.ok, false, "a query folder that is not a text is rejected");
      assert(badQuery.errors[0].includes("folder") || badQuery.errors[0].includes("carpeta"), "and the error says which: " + badQuery.errors[0]);
    });

    SelfTests.add("When_QueryFolderNotDeclared_Expect_Adopted", () => {
      const file = {
        format: Persistence.FORMAT, version: Persistence.VERSION, name: "hand-written", tables: [],
        queries: [{ name: "q1", description: "", sql: "SELECT 1 AS one", folder: "Sales" }, { name: "q2", description: "", sql: "SELECT 1 AS one" }],
        settings: {},
      };
      const parsed = Persistence.parseProject(JSON.stringify(file));
      assert(parsed.ok, "the file loads without complaining: " + JSON.stringify(parsed.errors || []));
      assertEqual(parsed.project.folders, ["Sales"], "the folder of the query is adopted");
      assertEqual(parsed.project.queries[0].folder, "Sales", "and the query keeps it");
      assertEqual(parsed.project.queries[1].folder, undefined, "the other one stays without a folder");
    });

    SelfTests.add("When_QueriesInFolder_ExpectProjectOrder", () => {
      const project = folderProject();
      project.queries.push({ name: "q4", description: "", sql: "SELECT * FROM c", folder: "Sales" });
      assertEqual(Model.queriesInFolder(project, "Sales").map((query) => query.name), ["q1", "q4"], "the queries of a folder, in project order");
      assertEqual(Model.queriesInFolder(project, null).map((query) => query.name), ["q3"], "and the ones without folder");
      assertEqual(Model.queriesInFolder(project, "2026").length, 1, "one query in the other folder");
    });

    SelfTests.add("When_OpenProject_Expect_EveryFolderFolded", () => {
      const before = {
        project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery,
        table: Ui.state.activeTable, view: Ui.state.view,
      };
      const text = JSON.stringify({
        format: Persistence.FORMAT,
        version: Persistence.VERSION,
        name: "folded",
        folders: ["Sales", "2026"],
        tableFolders: ["Staff"],
        tables: [{ name: "c", fields: [{ name: "id", type: "number" }], rows: [{ id: 1 }], folder: "Staff" }],
        queries: [
          { name: "q1", sql: "SELECT * FROM c", folder: "Sales" },
          { name: "q2", sql: "SELECT * FROM c", folder: "2026" },
          { name: "q3", sql: "SELECT * FROM c" },
        ],
        settings: {},
      });
      assertEqual(UiProject.openText(text, "folded.json"), true, "the project opens");
      assertEqual(Model.foldedOf(Store.project, "queries"), ["Sales", "2026", ""], "every group of the queries starts folded");
      assertEqual(Model.foldedOf(Store.project, "tables"), ["Staff"], "and every folder of the tables too");
      assertEqual(queryItem("q1").hidden, true, "the queries of the folders stay out of sight");
      assertEqual(queryItem("q2").hidden, true, "all of them");
      assertEqual(queryItem("q3").hidden, true, "and the «no folder» group starts folded too");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      Ui.state.activeTable = before.table;
      UiProject.showName();
      Ui.showView(before.view);
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T12: actions of the queries of the sidebar --------------- */

    /** Project of the cases below: two queries in the same folder. */
    function twoQueryFolderProject() {
      const project = folderProject();
      project.queries.push({ name: "q4", description: "", sql: "SELECT * FROM c", assert: null, folder: "Sales" });
      return project;
    }

    SelfTests.add("When_MoveQueryInsideItsFolder_Expect_OnlyThatFolderChanges", () => {
      const project = twoQueryFolderProject();
      assertEqual(Model.moveQuery(project, "q4", -1).ok, true, "a query moves up inside its folder");
      assertEqual(Model.itemsInFolder(project, "Sales", "queries").map((query) => query.name), ["q4", "q1"], "it swaps with the one before it");
      assertEqual(project.queries.map((query) => query.name), ["q4", "q2", "q3", "q1"], "the order of the project moves with it");
      assertEqual(Model.moveQuery(project, "q4", 1).ok, true, "and comes back down");
      assertEqual(Model.itemsInFolder(project, "Sales", "queries").map((query) => query.name), ["q1", "q4"], "to its place");
      assertEqual(Model.moveQuery(project, "q1", -1).ok, false, "the first one of the folder cannot go up");
      assertEqual(Model.moveQuery(project, "q4", 1).ok, false, "nor can the last one go down");
      assertEqual(Model.moveQuery(project, "q2", 1).ok, false, "a folder with a single query does not move");
      assertEqual(Model.moveQuery(project, "q3", -1).ok, false, "nor does the «no folder» group with a single query");
      assertEqual(Model.moveQuery(project, "nope", 1).ok, false, "an unknown query is rejected");
      assert(Model.moveQuery(project, "nope", 1).error !== "", "and the rejection says why");
      assertEqual(project.queries.map((query) => query.name), ["q1", "q2", "q3", "q4"], "nothing else moved");
    });

    SelfTests.add("When_ClickMoveArrows_Expect_QueryMovesInsideItsFolder", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(twoQueryFolderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const arrows = (name) => [...queryItem(name).querySelectorAll("button.move-query")];
      assertEqual(arrows("q1").map((button) => button.querySelector("svg").dataset.icon), ["chevron-up", "chevron-down"], "every query carries the two arrows");
      assertEqual(arrows("q1")[0].disabled, true, "the first one of its folder cannot go up");
      assertEqual(arrows("q1")[1].disabled, false, "but it can go down");
      assertEqual(arrows("q4")[1].disabled, true, "the last one cannot go down");
      arrows("q1")[1].click();
      assertEqual(Model.itemsInFolder(Store.project, "Sales", "objects").map((query) => query.name), ["q4", "q1"], "the arrow swaps it with the next one of the folder");
      assertEqual(queryItem("q1").dataset.folder, "Sales", "and the query stays in its folder");
      assertEqual(Store.dirty, true, "the project is left pending save");
      assertEqual(arrows("q1")[0].disabled, false, "now it can go back up");
      arrows("q1")[0].click();
      assertEqual(Model.itemsInFolder(Store.project, "Sales", "objects").map((query) => query.name), ["q1", "q4"], "and the other arrow undoes it");
      assert(document.getElementById("status").textContent.includes("q1"), "the status names the query: " + document.getElementById("status").textContent);
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ClickFolderArrows_Expect_FolderSwapsPlace", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const arrows = (name) => [...folderHeader(name).querySelectorAll("button.move-folder")];
      assertEqual(arrows("Sales").map((button) => button.querySelector("svg").dataset.icon), ["chevron-up", "chevron-down"], "every folder carries the two arrows");
      assertEqual(arrows("Sales")[0].disabled, true, "the first folder cannot go up");
      assertEqual(arrows("Sales")[1].disabled, false, "but it can go down");
      assertEqual(arrows("2026")[1].disabled, true, "the last one cannot go down");
      assertEqual(folderHeader("").querySelectorAll("button.move-folder").length, 0, "the «no folder» group is not a folder and carries no arrows");
      arrows("Sales")[1].click();
      assertEqual(Model.foldersOf(Store.project, "queries"), ["2026", "Sales"], "the arrow swaps it with the next folder");
      assertEqual(Store.dirty, true, "the project is left pending save");
      assert(document.getElementById("status").textContent.includes("Sales"), "the status names the folder: " + document.getElementById("status").textContent);
      assertEqual(queryItem("q1").dataset.folder, "Sales", "the queries stay in their folder");
      arrows("Sales")[0].click();
      assertEqual(Model.foldersOf(Store.project, "queries"), ["Sales", "2026"], "and the other arrow undoes it");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_SelectSidebarItem_Expect_DarkRowWithLightLetters", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, table: Ui.state.activeTable, query: Ui.state.activeQuery };
      Store.replaceProject(folderProject());
      Ui.state.activeTable = "c";
      Ui.state.activeQuery = "q1";
      Ui.renderSidebarTables();
      Ui.renderSidebarQueries();
      const selected = getComputedStyle(queryItem("q1"));
      assertEqual(selected.backgroundColor, "rgb(51, 51, 51)", "the selected query is painted dark grey");
      assertEqual(selected.color, "rgb(242, 242, 242)", "with light letters");
      assertEqual(getComputedStyle(queryItem("q1").querySelector(".mark-test")).color, "rgb(214, 214, 214)", "and its marks are light too");
      const selectedTable = document.querySelector("#list-tables li.selected");
      assertEqual(getComputedStyle(selectedTable).backgroundColor, "rgb(51, 51, 51)", "the selected table is painted the same way");
      assertEqual(getComputedStyle(selectedTable).color, "rgb(242, 242, 242)", "also with light letters");
      // The pastel colour of a row does not hide the selection; the row keeps it
      // when it is not the one on screen.
      Store.project.queries[0].color = Model.PASTEL_COLORS[0].hex;
      Store.project.queries[2].color = Model.PASTEL_COLORS[0].hex;
      Ui.renderSidebarQueries();
      assertEqual(getComputedStyle(queryItem("q1")).backgroundColor, "rgb(51, 51, 51)", "the selection wins over the pastel colour");
      assertEqual(getComputedStyle(queryItem("q3")).backgroundColor, "rgb(252, 228, 228)", "while a row that is not selected keeps its colour");
      Store.replaceProject(before.project);
      Ui.state.activeTable = before.table;
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_PickPastelColour_Expect_RowPainted", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(twoQueryFolderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const swatch = queryItem("q1").querySelector("button.color-query");
      assert(swatch !== null, "every query carries its colour swatch");
      assertEqual(swatch.getAttribute("aria-label"), swatch.title, "with the name of the action for whoever does not see the colour");
      swatch.click();
      const popup = document.getElementById("query-color-popup");
      assertEqual(popup.hidden, false, "the swatch opens the pastel palette");
      const pastels = [...popup.querySelectorAll("button[data-color]:not(.color-none)")];
      assertEqual(pastels.length, 8, "with the eight pastel colours");
      const chosen = pastels[2];
      chosen.click();
      assertEqual(Store.project.queries.find((query) => query.name === "q1").color, chosen.dataset.color, "the colour is written in the query");
      assertEqual(getComputedStyle(queryItem("q1")).backgroundColor, getComputedStyle(chosen).backgroundColor, "and paints its row of the list");
      assertEqual(popup.hidden, true, "and the palette closes");
      assertEqual(Store.dirty, true, "the project is left pending save");
      queryItem("q1").querySelector("button.color-query").click();
      assertEqual([...popup.querySelectorAll("button[data-color]")].some((item) => item.classList.contains("chosen")), true, "the palette marks the colour of the query");
      popup.querySelector("button.color-none").click();
      assertEqual(Store.project.queries.find((query) => query.name === "q1").color, undefined, "the «no colour» option takes it away");
      assertEqual(queryItem("q1").style.background, "", "and the row is left without colour");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_PaletteOpensFromAnyView_Expect_Shown", () => {
      const before = {
        project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery, view: Ui.state.view,
      };
      Store.replaceProject(twoQueryFolderProject());
      Ui.renderSidebarQueries();
      // The sidebar is always on screen, so its palette has to be too, even
      // with the welcome page showing instead of the query editor.
      Ui.showView("vacio");
      queryItem("q1").querySelector("button.color-query").click();
      const popup = document.getElementById("query-color-popup");
      assertEqual(popup.hidden, false, "the swatch opens the palette");
      assert(popup.closest("[hidden]") === null, "the palette does not hang from a hidden view");
      assert(popup.getBoundingClientRect().height > 0, "and it takes room on screen");
      UiQueries.closeColor();
      assertEqual(popup.hidden, true, "and it closes");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.showView(before.view);
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ClickDeleteMark_Expect_ConfirmedAndRemoved", async () => {
      const before = {
        project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery, answer: Dialogs.answer,
      };
      Store.replaceProject(twoQueryFolderProject());
      Store.dirty = false;
      UiQueries.select("q4");
      const mark = queryItem("q1").querySelector("button.delete-query");
      assert(mark !== null, "every query carries its «✕»");
      assertEqual(mark.querySelector('[data-icon="trash"]') !== null, true, "with the icon of the action");
      Dialogs.answer = false;
      await UiQueries.removeQuery("q1");
      assertEqual(Store.project.queries.some((query) => query.name === "q1"), true, "saying no keeps the query");
      Dialogs.answer = true;
      await UiQueries.removeQuery("q1");
      assertEqual(Store.project.queries.some((query) => query.name === "q1"), false, "saying yes deletes it");
      assertEqual(Ui.state.activeQuery, "q4", "the open query is kept when another one is deleted");
      assertEqual(Store.dirty, true, "the project is left pending save");
      assertEqual(queryItem("q1"), null, "and the row is gone from the list");
      await UiQueries.removeQuery("q4");
      assertEqual(Ui.state.activeQuery, null, "deleting the open one leaves no query open");
      assertEqual(document.getElementById("view-vacio").hidden, false, "and the view is emptied");
      Dialogs.answer = before.answer;
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_QueryWithPastelColour_Expect_KeptInFile", () => {
      const project = folderProject();
      project.queries[0].color = "#dcf1d4";
      const loaded = Persistence.parseProject(Persistence.serializeProject(project));
      assertEqual(loaded.ok, true, "the project is written and read back");
      assertEqual(loaded.project.queries[0].color, "#dcf1d4", "the pastel colour travels in the file");
      assertEqual(loaded.project.queries[1].color, undefined, "and a query without colour has no key");
    });

    SelfTests.add("When_QueryWithUnknownColour_Expect_Rejected", () => {
      const project = folderProject();
      project.queries[0].color = "red";
      const loaded = Persistence.parseProject(Persistence.serializeProject(project));
      assertEqual(loaded.ok, false, "a colour outside the pastel list is rejected");
      assertEqual(loaded.errors.length, 1, "with one error");
      assert(loaded.errors[0].includes("q1"), "that names the query: " + loaded.errors[0]);
    });

    SelfTests.add("When_ChangeLanguage_ExpectQueryMarksTold", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(twoQueryFolderProject());
      Ui.renderSidebarQueries();
      SelfTests.inLanguage("en", () => {
        Ui.renderSidebarQueries();
        assertEqual(queryItem("q1").querySelector("button.move-query").title, "Move up the query “q1”", "the arrow says where it moves the query");
        assertEqual(queryItem("q1").querySelectorAll("button.move-query")[1].title, "Move down the query “q1”", "both of them");
        assertEqual(queryItem("q1").querySelector("button.color-query").title, "Background colour of the query “q1”", "the swatch says what it paints");
        assertEqual(queryItem("q1").querySelector("button.delete-query").title, "Delete the query “q1”", "and the «✕» what it deletes");
      });
      SelfTests.inLanguage("es", () => {
        Ui.renderSidebarQueries();
        assertEqual(queryItem("q1").querySelector("button.move-query").title, "Subir la consulta «q1»", "in Spanish too");
        assertEqual(queryItem("q1").querySelectorAll("button.move-query")[1].title, "Bajar la consulta «q1»", "both of them");
        assertEqual(queryItem("q1").querySelector("button.color-query").title, "Color de fondo de la consulta «q1»", "the swatch");
        assertEqual(queryItem("q1").querySelector("button.delete-query").title, "Borrar la consulta «q1»", "and the «✕»");
      });
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T13: updating the data of a table ------------------------ */

    /** Project with a table of buildings (with an ID) referenced by classrooms,
     *  and a query that cites it. */
    function updateTableProject() {
      return {
        name: "update",
        tables: [
          {
            name: "buildings",
            description: "edificios",
            idField: "id",
            nextId: 3,
            fields: [
              { name: "id", description: null, type: "number" },
              { name: "name", description: null, type: "string" },
            ],
            rows: [{ id: 1, name: "A" }, { id: 2, name: "B" }],
          },
          {
            name: "classrooms",
            description: "",
            idField: null,
            nextId: 1,
            fields: [
              { name: "code", description: null, type: "string" },
              { name: "id_building", description: null, type: "number", references: { table: "buildings", field: "id" } },
            ],
            rows: [],
          },
        ],
        queries: [{ name: "q", description: "", sql: "SELECT name FROM buildings", assert: null }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    SelfTests.add("When_UpdateTableWithMatchingData_Expect_DataReplacedKeepingStructure", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
      };
      Dialogs.answer = true;
      Store.replaceProject(updateTableProject());
      Ui.selectTable("buildings");
      UiUpdateTable.open();
      document.getElementById("update-separador").value = ";";
      document.getElementById("update-header").checked = true;
      document.getElementById("update-pasted").value = "id;name\n1;Casa\n2;Torre\n3;Casa2";
      UiUpdateTable.applyPasted();
      assertEqual(document.getElementById("dlg-import-types").open, true, "the window of the types opens");
      assertEqual(Array.from(document.querySelectorAll("#table-import-types select.column-type")).map((select) => select.value), ["number", "string"], "the types of the table come first");
      await UiImportTypes.apply();

      const table = Model.findTable(Store.project, "buildings");
      assertEqual(table.rows, [{ id: 1, name: "Casa" }, { id: 2, name: "Torre" }, { id: 3, name: "Casa2" }], "the rows are replaced with the read ones");
      assertEqual(table.name, "buildings", "the table is kept");
      assertEqual(table.description, "edificios", "with its description");
      assertEqual(table.fields.map((field) => field.name), ["id", "name"], "and its fields");
      assertEqual(table.nextId, 4, "the auto-numbered ID counter follows the new data");
      const target = Model.findTable(Store.project, "classrooms").fields[1];
      assertEqual(target.references, { table: "buildings", field: "id" }, "the foreign keys that point to it are kept");
      assertEqual(Store.project.queries[0].sql, "SELECT name FROM buildings", "and the queries that use it too");
      assertEqual(document.getElementById("dlg-import-types").open, false, "the types window closes after updating");
      assertEqual(Store.dirty, true, "the project is marked as modified");

      UiUpdateTable.close();
      Dialogs.answer = antes.answer;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_UpdateTableWithMismatchedData_Expect_RejectedKeepingData", async () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        answer: Dialogs.answer,
        log: Dialogs.log.slice(),
      };
      Dialogs.log = [];
      Dialogs.answer = true;
      Store.replaceProject({
        name: "update-mismatch",
        tables: [{
          name: "t",
          description: "",
          idField: null,
          nextId: 1,
          fields: [
            { name: "a", description: null, type: "number" },
            { name: "b", description: null, type: "string" },
          ],
          rows: [{ a: 1, b: "x" }],
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("t");
      UiUpdateTable.open();
      document.getElementById("update-separador").value = ",";
      document.getElementById("update-header").checked = true;
      const rows = () => Model.findTable(Store.project, "t").rows;
      const log = () => document.getElementById("update-log").textContent;

      document.getElementById("update-pasted").value = "a,b,c\n1,x,3";
      UiUpdateTable.applyPasted();
      assertEqual(rows(), [{ a: 1, b: "x" }], "a different number of fields is rejected");
      assert(log() !== "", "and the reason is shown");

      document.getElementById("update-pasted").value = "x,y\n1,2";
      UiUpdateTable.applyPasted();
      assertEqual(rows(), [{ a: 1, b: "x" }], "a different header is rejected");

      document.getElementById("update-pasted").value = "a,b\nx,y";
      UiUpdateTable.applyPasted();
      await UiImportTypes.apply();
      assertEqual(rows(), [{ a: 1, b: "x" }], "a text that cannot be a number is rejected");
      assert(log() !== "", "and the reason is shown");

      assertEqual(Dialogs.log.length, 0, "no confirmation is asked when the data does not match");

      UiUpdateTable.close();
      Dialogs.answer = antes.answer;
      Dialogs.log = antes.log;
      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_UpdateTableWithoutIdColumn_Expect_RowsNumberedFromOne", async () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer };
      Dialogs.answer = true;
      Store.replaceProject(updateTableProject());
      Ui.selectTable("buildings");
      UiUpdateTable.open();
      document.getElementById("update-separador").value = ";";
      document.getElementById("update-header").checked = true;
      document.getElementById("update-pasted").value = "name\nCasa\nTorre";
      UiUpdateTable.applyPasted();
      const note = document.getElementById("import-types-note").textContent;
      assert(note.includes("id"), "the window says the ID is auto-numbered: " + note);
      await UiImportTypes.apply();
      const table = Model.findTable(Store.project, "buildings");
      assertEqual(table.rows, [{ id: 1, name: "Casa" }, { id: 2, name: "Torre" }], "the rows are numbered 1..N");
      assertEqual(table.nextId, 3, "and the counter follows them");
      UiUpdateTable.close();
      Dialogs.answer = antes.answer;
      Store.replaceProject(antes.project);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_UpdateTableOfTextColumnWithNumbers_Expect_TextKeptWithZeros", async () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer };
      Dialogs.answer = true;
      Store.replaceProject({
        name: "update-text",
        tables: [{
          name: "codes",
          description: "",
          idField: "id",
          nextId: 2,
          fields: [
            { name: "id", description: null, type: "number" },
            { name: "code", description: null, type: "string" },
          ],
          rows: [{ id: 1, code: "00001" }],
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("codes");
      UiUpdateTable.open();
      document.getElementById("update-separador").value = ";";
      document.getElementById("update-header").checked = true;
      document.getElementById("update-pasted").value = "code\n00123\n00456";
      UiUpdateTable.applyPasted();
      assertEqual(Array.from(document.querySelectorAll("#table-import-types select.column-type")).map((select) => select.value), ["string"], "the type of the field comes first");
      await UiImportTypes.apply();
      const table = Model.findTable(Store.project, "codes");
      assertEqual(table.rows, [{ id: 1, code: "00123" }, { id: 2, code: "00456" }], "the zeros survive");
      assertEqual(table.fields[1].type, "string", "the field is still text");
      UiUpdateTable.close();
      Dialogs.answer = antes.answer;
      Store.replaceProject(antes.project);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_UpdateTableTakingDetectedType_Expect_FieldTypeChanged", async () => {
      const antes = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, answer: Dialogs.answer };
      Dialogs.answer = true;
      Store.replaceProject({
        name: "update-type",
        tables: [{
          name: "codes",
          description: "",
          idField: "id",
          nextId: 2,
          fields: [
            { name: "id", description: null, type: "number" },
            { name: "code", description: null, type: "string" },
          ],
          rows: [{ id: 1, code: "1" }],
        }],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      Ui.selectTable("codes");
      UiUpdateTable.open();
      document.getElementById("update-separador").value = ";";
      document.getElementById("update-header").checked = true;
      document.getElementById("update-pasted").value = "id;code\n1;123\n2;456";
      UiUpdateTable.applyPasted();
      const rowsOfWindow = Array.from(document.querySelectorAll("#table-import-types tbody tr"));
      assertEqual(rowsOfWindow[1].className, "type-changed", "the column whose type differs is marked");
      const selects = Array.from(document.querySelectorAll("#table-import-types select.column-type"));
      assertEqual(selects.map((select) => select.value), ["number", "string"], "the table types come first");
      selects[1].value = "number";
      await UiImportTypes.apply();
      const table = Model.findTable(Store.project, "codes");
      assertEqual(table.fields[1].type, "number", "the field takes the chosen type");
      assertEqual(table.rows, [{ id: 1, code: 123 }, { id: 2, code: 456 }], "and the values become numbers");
      UiUpdateTable.close();
      Dialogs.answer = antes.answer;
      Store.replaceProject(antes.project);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ProjectButtons_Expect_ProjectLabels", () => {
      SelfTests.inLanguage("es", () => {
        assertEqual(document.getElementById("btn-new").textContent, "Nuevo proyecto", "new button in Spanish");
        assertEqual(document.getElementById("btn-open").textContent, "Abrir proyecto", "open button in Spanish");
        assertEqual(document.getElementById("btn-save").textContent, "Guardar proyecto", "save button in Spanish");
        assertEqual(document.getElementById("btn-save-como").textContent, "Guardar proyecto como", "save-as button in Spanish");
      });
      SelfTests.inLanguage("en", () => {
        assertEqual(document.getElementById("btn-new").textContent, "New project", "new button in English");
        assertEqual(document.getElementById("btn-open").textContent, "Open project", "open button in English");
        assertEqual(document.getElementById("btn-save").textContent, "Save project", "save button in English");
        assertEqual(document.getElementById("btn-save-como").textContent, "Save project as", "save-as button in English");
      });
    });

    SelfTests.add("When_OpenMergeTables_Expect_TableListAndSelectAll", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject({
        name: "merge-dialog",
        tables: [
          {
            name: "first",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "a", description: null, type: "number" }],
            rows: [{ a: 1 }],
          },
          {
            name: "second",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "b", description: null, type: "string" }],
            rows: [{ b: "x" }],
          },
        ],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      document.getElementById("btn-merge-tables").click();
      const dialog = document.getElementById("dlg-merge-tables");
      assertEqual(dialog.open, true, "the header button opens the window");
      const boxes = UiMergeTables.checkboxes();
      assertEqual(boxes.map((box) => box.value), ["first", "second"], "the list follows the project order");
      document.getElementById("merge-select-all").click();
      assert(boxes.every((box) => box.checked), "select all marks every table");
      assertEqual(document.getElementById("btn-merge-apply").disabled, false, "the merge button is enabled");
      UiMergeTables.close();
      assertEqual(dialog.open, false, "the window closes");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_OpenCreateTableFromResult_Expect_SummaryAndSuggestedName", () => {
      const before = UiQueries.lastResult;
      const button = document.getElementById("btn-create-table-result");
      const dialog = document.getElementById("dlg-result-table");
      UiQueries.lastResult = { columns: ["a", "b"], rows: [[1, "x"], [2, null]] };
      UiQueries.updateCreateTableButton();
      assertEqual(button.disabled, false, "the button is enabled when the result has rows");
      button.click();
      assertEqual(dialog.open, true, "the query button opens the window");
      const info = document.getElementById("result-table-info").textContent;
      assert(info.includes("a, b"), "the summary names the columns: " + info);
      assert(info.includes("2"), "and the number of rows: " + info);
      assert(document.getElementById("result-table-name").value !== "", "a free name is suggested");
      UiQueries.closeCreateTable();
      assertEqual(dialog.open, false, "the window closes");

      UiQueries.lastResult = { columns: ["a"], rows: [] };
      UiQueries.updateCreateTableButton();
      assertEqual(button.disabled, true, "the button is disabled when the result has no rows");
      button.click();
      assertEqual(dialog.open, false, "an empty result does not open the window");

      UiQueries.lastResult = null;
      UiQueries.updateCreateTableButton();
      assertEqual(button.disabled, true, "the button is disabled without a result");
      button.click();
      assertEqual(dialog.open, false, "without a result the window does not open");

      UiQueries.lastResult = before;
      UiQueries.updateCreateTableButton();
    });

    SelfTests.add("When_TablesSummary_Expect_CleanTitleStructureAndDownloadButton", () => {
      const antes = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
      };
      Store.replaceProject({
        name: "structure-summary",
        tables: [
          {
            name: "first",
            description: "desc",
            idField: "id",
            nextId: 3,
            fields: [
              { name: "id", description: null, type: "number" },
              { name: "name", description: null, type: "string", references: { table: "other", field: "id" } },
            ],
            rows: [{ id: 1, name: "a" }],
          },
          {
            name: "second",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "x", description: null, type: "boolean" }],
            rows: [],
          },
        ],
        queries: [],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      UiSummary.renderTables();
      const heading = document.querySelector("#view-tables h2");
      ["es", "en"].forEach((language) => {
        SelfTests.inLanguage(language, () => {
          assert(!heading.textContent.includes("<span"), `the tables title has no literal markup in ${language}: ${heading.textContent}`);
        });
      });
      const showButton = document.getElementById("btn-show-tables-structure");
      const button = document.getElementById("btn-download-tables-structure");
      const dialog = document.getElementById("dlg-tables-structure");
      assertEqual(showButton.disabled, false, "the structure button is enabled with tables");
      assertEqual(button.disabled, false, "the download button is enabled with tables");
      assertEqual(
        UiSummary.tablesStructure(),
        [
          {
            name: "first",
            description: "desc",
            idField: "id",
            nextId: 3,
            fields: [
              { name: "id", description: null, type: "number" },
              { name: "name", description: null, type: "string", references: { table: "other", field: "id" } },
            ],
          },
          {
            name: "second",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "x", description: null, type: "boolean" }],
          },
        ],
        "the structure of every table is the one of the structure report",
      );

      showButton.click();
      assertEqual(dialog.open, true, "the structure button opens the window");
      assertEqual(
        document.getElementById("tables-structure-json-text").value,
        JSON.stringify(UiSummary.tablesStructure(), null, 2),
        "the window shows the structure of every table",
      );
      assert(dialog.contains(button), "the download button lives inside the window");
      UiSummary.closeTablesStructure();
      assertEqual(dialog.open, false, "the window closes");

      const originalDownload = Utils.downloadText;
      let downloaded = null;
      Utils.downloadText = (fileName, text) => {
        downloaded = { fileName, text };
      };
      try {
        UiSummary.downloadTablesStructure();
      } finally {
        Utils.downloadText = originalDownload;
      }
      assert(downloaded !== null, "the structure of the tables is downloaded");
      assert(downloaded.fileName.endsWith(".json"), "with a JSON file name: " + downloaded.fileName);
      assertEqual(JSON.parse(downloaded.text), UiSummary.tablesStructure(), "the file carries every table structure");

      Store.replaceProject({ name: "empty", tables: [], queries: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) });
      UiSummary.renderTables();
      assertEqual(showButton.disabled, true, "the structure button is disabled without tables");
      assertEqual(button.disabled, true, "the download button is disabled without tables");

      Store.replaceProject(antes.project);
      Ui.state.activeTable = antes.table;
      Ui.state.activeQuery = antes.query;
      Ui.showView(antes.view);
      Ui.renderAll();
      Store.dirty = antes.dirty;
      UiProject.updateDirtyIndicator();
    });

    /* --- Cases T41: names for the SQL editor ----------------------------- */

    /** Loads a small project in the query view, runs `body` and, whatever
     *  happens, puts the previous project back. */
    const conProyectoDeInsertar = (body) => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "insertar",
        testing: false,
        tables: [
          {
            name: "campus",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "id_campus", description: null, type: "number" }],
            rows: [{ id_campus: 1 }],
          },
          {
            name: "salas",
            description: "",
            idField: null,
            nextId: 1,
            fields: [
              { name: "code", description: null, type: "string" },
              { name: "puestos", description: null, type: "number" },
            ],
            rows: [{ code: "K-101", puestos: 30 }],
          },
          {
            name: "orden fiscal",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "importe", description: null, type: "number" }],
            rows: [{ importe: 10 }],
          },
        ],
        queries: [{ name: "salas_k", description: "", sql: "SELECT code FROM salas", assert: null }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        UiQueries.select("salas_k");
        Store.dirty = false;
        body();
      } finally {
        UiQueryInsert.hide();
        Store.replaceProject(before.project);
        Ui.state.activeQuery = before.query;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    };

    /** Loads a project with folders, a table read by a query and a script that
     *  reads the query, in the query view; restores everything afterwards. */
    const conProyectoDeSolapas = (body) => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "solapas",
        tables: [
          {
            name: "salas",
            description: "",
            idField: null,
            nextId: 1,
            folder: "Centro",
            fields: [{ name: "code", description: null, type: "string" }],
            rows: [{ code: "K-101" }],
          },
          {
            name: "personas",
            description: "",
            idField: null,
            nextId: 1,
            fields: [{ name: "nombre", description: null, type: "string" }],
            rows: [{ nombre: "Ana" }],
          },
        ],
        tableFolders: ["Centro"],
        queries: [
          { name: "salas_k", description: "", folder: "Análisis", sql: "SELECT code FROM salas", assert: null },
          { name: "suelta", description: "", folder: "", sql: "SELECT 1 AS x", assert: null },
        ],
        scripts: [
          { name: "resumen", description: "", folder: "Análisis", code: "return queries[\"salas_k\"]();", assert: null },
        ],
        folders: ["Análisis"],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        UiQueries.select("salas_k");
        Store.dirty = false;
        body();
      } finally {
        UiQueryInsert.hide();
        Store.replaceProject(before.project);
        Ui.state.activeQuery = before.query;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    };

    /** Puts a text in the editor with the caret at the end. */
    const escribeEnElEditor = (text) => {
      const editor = document.getElementById("query-sql");
      editor.value = text;
      editor.setSelectionRange(text.length, text.length);
      return editor;
    };

    SelfTests.add("When_OpenInsertPicker_Expect_ThreeTabsAndFoldersFirst", () => {
      conProyectoDeInsertar(() => {
        document.getElementById("btn-insert").click();
        assertEqual(document.getElementById("insert-popup").hidden, false, "the list opens");
        const tabs = [...document.querySelectorAll("#insert-tabs .insert-tab")];
        assertEqual(tabs.length, 3, "the list has three tabs");
        assertEqual(
          tabs.map((tab) => tab.dataset.tab).join(","),
          "folders,dependencies,types",
          "one tab for folders, one for dependencies and one for types",
        );
        assertEqual(
          document.querySelector('#insert-tabs .insert-tab[data-tab="folders"]').getAttribute("aria-selected"),
          "true",
          "the tab of folders opens first",
        );
        let groups = [...document.querySelectorAll("#insert-list .insert-group")]
          .map((item) => item.textContent);
        assertEqual(
          groups.join("|"),
          `${I18n.t("queries.insertTables")}|${I18n.t("queries.insertObjects")}`,
          "the tab of folders groups the tables and the queries and scripts",
        );
        document.querySelector('#insert-tabs .insert-tab[data-tab="types"]').click();
        groups = [...document.querySelectorAll("#insert-list .insert-group")]
          .map((item) => item.textContent);
        assertEqual(
          groups.join("|"),
          `${I18n.t("queries.insertTables")}|${I18n.t("queries.insertQueries")}`,
          "the tab of types keeps one group for the tables and one for the queries",
        );
        const names = [...document.querySelectorAll("#insert-list .insert-pick")]
          .map((item) => item.textContent);
        ["campus", "salas", "orden fiscal", "salas_k"].forEach((name) => {
          assert(names.includes(name), name + " is in the list: " + names.join(", "));
        });
        document.getElementById("btn-insert").click();
        assertEqual(document.getElementById("insert-popup").hidden, true, "the button closes it again");
      });
    });

    SelfTests.add("When_PickTableName_Expect_WrittenAtCaret", () => {
      conProyectoDeInsertar(() => {
        const editor = escribeEnElEditor("SELECT * FROM ");
        document.getElementById("btn-insert").click();
        [...document.querySelectorAll("#insert-list .insert-pick")]
          .find((item) => item.dataset.kind === "table" && item.dataset.name === "salas")
          .click();
        assertEqual(editor.value, "SELECT * FROM salas", "the name is written at the caret");
        assertEqual(document.getElementById("insert-popup").hidden, true, "the list closes when a name is picked");
        assertEqual(Store.project.queries[0].sql, "SELECT * FROM salas", "the query keeps the text");
        assertEqual(Store.dirty, true, "the project is marked with unsaved changes");
      });
    });

    SelfTests.add("When_PickNameNeedingBrackets_Expect_Bracketed", () => {
      conProyectoDeInsertar(() => {
        const editor = escribeEnElEditor("SELECT * FROM ");
        document.getElementById("btn-insert").click();
        [...document.querySelectorAll("#insert-list .insert-pick")]
          .find((item) => item.dataset.name === "orden fiscal")
          .click();
        assertEqual(editor.value, "SELECT * FROM [orden fiscal]", "a name with spaces goes between brackets");
      });
    });

    SelfTests.add("When_UnfoldTableInInsertPicker_Expect_FieldsInsertable", () => {
      conProyectoDeInsertar(() => {
        const editor = escribeEnElEditor("SELECT  FROM salas");
        editor.setSelectionRange(7, 7);
        document.getElementById("btn-insert").click();
        const arrow = document.querySelector("#insert-list .insert-toggle[data-name='salas']");
        assertEqual(arrow.getAttribute("aria-expanded"), "false", "the fields start folded");
        arrow.click();
        const fields = [...document.querySelectorAll("#insert-list .insert-field .insert-pick")]
          .map((item) => item.textContent);
        assertEqual(fields.join(","), "code,puestos", "the fields of the table are listed");
        assertEqual(
          document.querySelector("#insert-list .insert-type").textContent,
          "string",
          "each field carries its type",
        );
        document.querySelector("#insert-list .insert-field .insert-pick[data-name='puestos']").click();
        assertEqual(editor.value, "SELECT puestos FROM salas", "the field is written at the caret");
        assertEqual(document.getElementById("insert-popup").hidden, true, "and the list closes");
      });
    });

    SelfTests.add("When_SearchInInsertPicker_Expect_OnlyNamesMatch", () => {
      conProyectoDeInsertar(() => {
        document.getElementById("btn-insert").click();
        const search = document.getElementById("insert-search");
        search.value = "sal";
        search.dispatchEvent(new Event("input"));
        const names = [...document.querySelectorAll("#insert-list .insert-pick")]
          .map((item) => item.textContent);
        assert(names.includes("salas") && names.includes("salas_k"), "the matching names are kept: " + names.join(", "));
        assert(!names.includes("campus"), "what does not match is left out");
        search.value = "puestos";
        search.dispatchEvent(new Event("input"));
        assertEqual(
          document.querySelectorAll("#insert-list .insert-pick").length,
          0,
          "the fields are not searched: a field name matches no name",
        );
        search.value = "zzz";
        search.dispatchEvent(new Event("input"));
        assertEqual(document.querySelectorAll("#insert-list .insert-pick").length, 0, "with no match no name is left");
        assert(
          document.querySelector("#insert-list .insert-note").textContent.includes("zzz"),
          "and the list says so",
        );
      });
    });

    SelfTests.add("When_UnfoldQueryInInsertPicker_Expect_ColumnsOfResult", () => {
      conProyectoDeInsertar(() => {
        const editor = escribeEnElEditor("SELECT  FROM salas_k");
        editor.setSelectionRange(7, 7);
        document.getElementById("btn-insert").click();
        document.querySelector("#insert-list .insert-toggle[data-name='salas_k']").click();
        const fields = [...document.querySelectorAll("#insert-list .insert-field .insert-pick")]
          .map((item) => item.textContent);
        assertEqual(fields.join(","), "code", "the columns of the query result are listed");
        document.querySelector("#insert-list .insert-field .insert-pick[data-name='code']").click();
        assertEqual(editor.value, "SELECT code FROM salas_k", "the column is written at the caret");
      });
    });

    SelfTests.add("When_EscapeInsertPicker_Expect_Closed", () => {
      conProyectoDeInsertar(() => {
        document.getElementById("btn-insert").click();
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        assertEqual(document.getElementById("insert-popup").hidden, true, "Escape closes the list");
        document.getElementById("btn-insert").click();
        document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
        assertEqual(document.getElementById("insert-popup").hidden, true, "a click outside closes it too");
      });
    });

    SelfTests.add("When_SearchWithTableOpen_Expect_AllFieldsKept", () => {
      conProyectoDeInsertar(() => {
        document.getElementById("btn-insert").click();
        const search = document.getElementById("insert-search");
        const arrow = () => document.querySelector("#insert-list .insert-toggle[data-name='salas']");
        arrow().click();
        const fields = () => [...document.querySelectorAll("#insert-list .insert-field .insert-pick")]
          .map((item) => item.textContent);
        assertEqual(fields().join(","), "code,puestos", "the table opens with all its fields");
        search.value = "sal";
        search.dispatchEvent(new Event("input"));
        assertEqual(arrow().getAttribute("aria-expanded"), "true", "the search keeps the table open");
        assertEqual(fields().join(","), "code,puestos", "and does not filter its fields");
        search.value = "puestos";
        search.dispatchEvent(new Event("input"));
        assertEqual(
          document.querySelectorAll("#insert-list .insert-pick").length,
          0,
          "the search does not look at the fields",
        );
        search.value = "";
        search.dispatchEvent(new Event("input"));
        assertEqual(arrow().getAttribute("aria-expanded"), "true", "the choice of the user stays when the search is cleared");
      });
    });

    SelfTests.add("When_FoldersInsertTab_Expect_NamesNestedUnderTheirFolders", () => {
      conProyectoDeSolapas(() => {
        document.getElementById("btn-insert").click();
        const folders = [...document.querySelectorAll("#insert-list .insert-folder")]
          .map((item) => item.textContent);
        assertEqual(
          folders.join("|"),
          `Centro|${I18n.t("folders.noFolder")}|Análisis|${I18n.t("folders.noFolder")}`,
          "the folders of the tables and of the queries and scripts are nested headers",
        );
        const blockOf = (name) => [...document.querySelectorAll("#insert-list .insert-folder-block")]
          .find((block) => block.querySelector(".insert-folder").textContent === name);
        assert(
          blockOf("Centro").querySelector(".insert-pick[data-name='salas']") !== null,
          "the table salas is nested under its folder",
        );
        assert(
          blockOf("Análisis").querySelector(".insert-pick[data-name='salas_k']") !== null,
          "the query salas_k is nested under its folder",
        );
        assert(
          blockOf("Análisis").querySelector(".insert-pick[data-name='resumen']") !== null,
          "the script resumen shares the folder of the queries",
        );
        const tabs = [...document.querySelectorAll("#insert-tabs .insert-tab")];
        tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        assertEqual(
          document.querySelector('#insert-tabs .insert-tab[data-tab="dependencies"]').getAttribute("aria-selected"),
          "true",
          "the arrow keys change the tab",
        );
      });
    });

    SelfTests.add("When_SearchFolderName_Expect_ItsNamesShown", () => {
      conProyectoDeSolapas(() => {
        document.getElementById("btn-insert").click();
        const search = document.getElementById("insert-search");
        search.value = "análisis";
        search.dispatchEvent(new Event("input"));
        let names = [...document.querySelectorAll("#insert-list .insert-pick")]
          .map((item) => item.textContent);
        assertEqual(names.join(","), "salas_k,resumen", "the names of the matching folder are shown");
        search.value = "centro";
        search.dispatchEvent(new Event("input"));
        names = [...document.querySelectorAll("#insert-list .insert-pick")]
          .map((item) => item.textContent);
        assertEqual(names.join(","), "salas", "a table folder matches by its name too");
      });
    });

    SelfTests.add("When_DependenciesInsertTab_Expect_ReadersNestedUnderTheirSource", () => {
      conProyectoDeSolapas(() => {
        document.getElementById("btn-insert").click();
        document.querySelector('#insert-tabs .insert-tab[data-tab="dependencies"]').click();
        const toggle = (name) => document.querySelector(`#insert-list .insert-toggle[data-name="${name}"]`);
        assert(toggle("salas") !== null, "the table is a root of the tree");
        assert(toggle("personas") !== null, "and so is the other table");
        toggle("salas").click();
        assert(
          document.querySelector("#insert-list .insert-children .insert-pick[data-name='salas_k']") !== null,
          "the query that reads the table is nested under it",
        );
        assert(
          document.querySelector("#insert-list .insert-field .insert-pick[data-name='code']") !== null,
          "and the fields of the table come with it",
        );
        toggle("salas_k").click();
        assert(
          document.querySelector("#insert-list .insert-children .insert-children .insert-pick[data-name='resumen']") !== null,
          "the script that reads the query is nested under the query",
        );
        assert(
          [...document.querySelectorAll("#insert-list .insert-pick[data-name='suelta']")].length === 1,
          "the query that hangs from no table is still listed once",
        );
        assert(
          [...document.querySelectorAll("#insert-list .insert-subgroup")]
            .every((label) => label.textContent === I18n.t("queries.insertDependents")),
          "each branch labels the objects that hang from it",
        );
      });
    });

    SelfTests.add("When_SearchInDependenciesInsertTab_Expect_MatchingBranchOpen", () => {
      conProyectoDeSolapas(() => {
        document.getElementById("btn-insert").click();
        document.querySelector('#insert-tabs .insert-tab[data-tab="dependencies"]').click();
        const search = document.getElementById("insert-search");
        search.value = "resumen";
        search.dispatchEvent(new Event("input"));
        assert(
          document.querySelector("#insert-list .insert-pick[data-name='resumen']") !== null,
          "the match is on screen",
        );
        assert(
          document.querySelector("#insert-list .insert-pick[data-name='salas_k']") !== null,
          "the query it reads is kept as its branch",
        );
        assert(
          document.querySelector("#insert-list .insert-pick[data-name='salas']") !== null,
          "and the table of the branch too",
        );
        assert(
          document.querySelector("#insert-list .insert-pick[data-name='suelta']") === null,
          "what does not match is left out",
        );
      });
    });

    SelfTests.add("When_CtrlSpaceInSqlEditor_Expect_PickerOpen", () => {
      conProyectoDeInsertar(() => {
        document.getElementById("query-sql").dispatchEvent(
          new KeyboardEvent("keydown", { key: " ", code: "Space", ctrlKey: true, bubbles: true }),
        );
        assertEqual(document.getElementById("insert-popup").hidden, false, "Ctrl+Space opens the list");
      });
    });

    /* --- Cases T42: jumping to the related queries ----------------------- */

    /** Loads a project with a chain of queries (base → media → final), opens
     *  «media» and, whatever happens, puts the previous project back. */
    const conProyectoEncadenado = (body) => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        query: Ui.state.activeQuery,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "relacionadas",
        tables: [],
        queries: [
          { name: "base", description: "", sql: "SELECT 1 AS x", assert: null },
          { name: "media", description: "", sql: "SELECT x FROM base", assert: null },
          { name: "final", description: "", sql: "SELECT x FROM media", assert: null },
          { name: "suelta", description: "", sql: "SELECT 2 AS y", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        UiQueries.select("media");
        Store.dirty = false;
        body();
      } finally {
        UiDataLinks.hide();
        Store.replaceProject(before.project);
        Ui.state.activeQuery = before.query;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    };

    const nombresDelDesplegable = () => [...document.querySelectorAll("#related-popup .related-pick")]
      .map((item) => item.dataset.name);

    SelfTests.add("When_OpenQueryWithNeighbours_Expect_TwoButtonsWithCounts", () => {
      conProyectoEncadenado(() => {
        const readers = document.getElementById("btn-query-readers");
        const sources = document.getElementById("btn-query-sources");
        assertEqual(readers.hidden, false, "the button of the queries that read it shows");
        assertEqual(sources.hidden, false, "the button of the queries it reads shows");
        assertEqual(
          readers.textContent,
          I18n.t("ui.isSourceOfButton", { count: 1 }),
          "the readers button carries its number",
        );
        assertEqual(
          sources.textContent,
          I18n.t("ui.dataSourcesButton", { count: 1 }),
          "the sources button carries its number",
        );
      });
    });

    SelfTests.add("When_QueryWithoutNeighbours_Expect_ButtonsHidden", () => {
      conProyectoEncadenado(() => {
        UiQueries.select("suelta");
        assertEqual(document.getElementById("btn-query-readers").hidden, true, "nobody reads it");
        assertEqual(document.getElementById("btn-query-sources").hidden, true, "it reads nobody");
        assertEqual(document.getElementById("related-sep").hidden, true, "and the separator goes with them");
        UiQueries.select("base");
        assertEqual(document.getElementById("btn-query-readers").hidden, false, "base is read by media");
        assertEqual(document.getElementById("btn-query-sources").hidden, true, "base reads no query");
        assertEqual(document.getElementById("related-sep").hidden, false, "the separator stays with the button");
      });
    });

    SelfTests.add("When_OpenReadersPicker_Expect_ReadersListedAndPickable", () => {
      conProyectoEncadenado(() => {
        document.getElementById("btn-query-readers").click();
        assertEqual(document.getElementById("related-popup").hidden, false, "the list opens");
        assertEqual(nombresDelDesplegable().join("|"), "final", "the query that reads it, and only it");
        document.querySelector("#related-popup .related-pick").click();
        assertEqual(document.getElementById("related-popup").hidden, true, "the list closes");
        assertEqual(Ui.state.activeQuery, "final", "the picked query opens");
        assertEqual(document.getElementById("query-sql").value, "SELECT x FROM media", "with its SQL");
        assertEqual(document.getElementById("view-query").hidden, false, "in the query view");
      });
    });

    SelfTests.add("When_OpenSourcesPicker_Expect_SourcesListed", () => {
      conProyectoEncadenado(() => {
        document.getElementById("btn-query-sources").click();
        assertEqual(nombresDelDesplegable().join("|"), "base", "the query it reads, and only it");
        document.querySelector("#related-popup .related-pick").click();
        assertEqual(Ui.state.activeQuery, "base", "the picked source opens");
      });
    });

    SelfTests.add("When_SwitchPicker_Expect_OnlyOneOpenAndEscClosesIt", () => {
      conProyectoEncadenado(() => {
        document.getElementById("btn-query-readers").click();
        document.getElementById("btn-query-sources").click();
        assertEqual(nombresDelDesplegable().join("|"), "base", "the second button replaces the list");
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        assertEqual(document.getElementById("related-popup").hidden, true, "Escape closes it");
        document.getElementById("btn-query-sources").click();
        document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
        assertEqual(document.getElementById("related-popup").hidden, true, "a click outside closes it");
        document.getElementById("btn-query-sources").click();
        document.getElementById("btn-query-sources").click();
        assertEqual(document.getElementById("related-popup").hidden, true, "the button closes it again");
      });
    });

    SelfTests.add("When_EditSqlAndRun_Expect_ButtonsFollowTheText", () => {
      conProyectoEncadenado(() => {
        const editor = document.getElementById("query-sql");
        editor.value = "SELECT 3 AS z";
        editor.dispatchEvent(new Event("change"));
        assertEqual(document.getElementById("btn-query-sources").hidden, true, "it no longer reads a query");
        editor.value = "SELECT x FROM base";
        editor.dispatchEvent(new Event("change"));
        assertEqual(document.getElementById("btn-query-sources").hidden, false, "it reads base again");
      });
    });

    /* --- Cases T43: revealing the jumped-to item in the sidebar ---------- */

    /** Loads a project with a folded folder of queries («Ventas», holding
     *  «resumen»), a folded «no folder» group (holding «suelta») and the list of
     *  tables folded, runs `body` and puts the previous project back. */
    const conProyectoPlegado = (body) => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        query: Ui.state.activeQuery,
        table: Ui.state.activeTable,
        view: Ui.state.view,
      };
      Store.replaceProject({
        name: "plegado",
        folders: ["Ventas"],
        foldedFolders: ["Ventas", ""],
        tableFolders: [],
        foldedTableFolders: [],
        tablesFolded: true,
        tables: [
          {
            name: "ventas",
            description: "",
            idField: null,
            nextId: 2,
            fields: [{ name: "importe", description: null, type: "number" }],
            rows: [{ importe: 10 }],
          },
        ],
        queries: [
          { name: "resumen", description: "", folder: "Ventas", sql: "SELECT importe FROM ventas", assert: null },
          { name: "suelta", description: "", sql: "SELECT 1 AS x", assert: null },
        ],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });
      try {
        Store.dirty = false;
        Ui.renderAll();
        body();
      } finally {
        Store.replaceProject(before.project);
        Ui.state.activeQuery = before.query;
        Ui.state.activeTable = before.table;
        Ui.showView(before.view);
        Ui.renderAll();
        Store.dirty = before.dirty;
        UiProject.updateDirtyIndicator();
      }
    };

    const elementoDeLaBarra = (list, name) => [...document.querySelectorAll(`#${list} li[data-name]`)]
      .find((item) => item.dataset.name === name);

    SelfTests.add("When_JumpToQueryInFoldedFolder_Expect_FolderOpensAndItemShows", () => {
      conProyectoPlegado(() => {
        assertEqual(Model.isFolded(Store.project, "Ventas", "queries"), true, "the folder starts folded");
        assertEqual(elementoDeLaBarra("list-queries", "resumen").hidden, true, "and its query is hidden");
        UiQueries.select("resumen");
        assertEqual(Model.isFolded(Store.project, "Ventas", "queries"), false, "the jump opens the folder");
        assertEqual(elementoDeLaBarra("list-queries", "resumen").hidden, false, "so the query shows in the sidebar");
        assertEqual(Store.dirty, true, "the project is marked as modified, as when folding by hand");
      });
    });

    SelfTests.add("When_JumpToQueryWithNoFolder_Expect_GroupOpens", () => {
      conProyectoPlegado(() => {
        assertEqual(Model.isFolded(Store.project, "", "queries"), true, "the «no folder» group starts folded");
        UiQueries.select("suelta");
        assertEqual(Model.isFolded(Store.project, "", "queries"), false, "the jump opens the group");
        assertEqual(elementoDeLaBarra("list-queries", "suelta").hidden, false, "so the query shows in the sidebar");
      });
    });

    SelfTests.add("When_JumpToTableWithFoldedList_Expect_ListOpensAndItemShows", () => {
      conProyectoPlegado(() => {
        assertEqual(Model.tablesFolded(Store.project), true, "the list of tables starts folded");
        assertEqual(elementoDeLaBarra("list-tables", "ventas").hidden, true, "and the table is hidden");
        Ui.selectTable("ventas");
        assertEqual(Model.tablesFolded(Store.project), false, "the jump opens the list");
        assertEqual(elementoDeLaBarra("list-tables", "ventas").hidden, false, "so the table shows in the sidebar");
      });
    });

    SelfTests.add("When_JumpToItemAlreadyInSight_Expect_NothingChangesInTheProject", () => {
      conProyectoPlegado(() => {
        UiQueries.select("resumen");
        Store.dirty = false;
        UiQueries.select("resumen");
        assertEqual(Store.dirty, false, "jumping again to the open query touches nothing");
        Ui.selectTable("ventas");
        Store.dirty = false;
        Ui.selectTable("ventas");
        assertEqual(Store.dirty, false, "nor to the open table");
      });
    });


    /* --- Cases T13: folders nested at any depth -------------------------- */

    /** Project used by the nested folder cases: a root with a subfolder, a
     *  second root and one object without a folder. */
    function nestedFolderProject() {
      return {
        name: "nested",
        folders: ["Ventas", "2026", "Compras"],
        folderParents: { "2026": "Ventas" },
        tables: [{ name: "c", description: "", idField: "id", nextId: 2,
          fields: [{ name: "id", description: null, type: "number" }], rows: [{ id: 1 }] }],
        queries: [
          { name: "q1", description: "", sql: "SELECT * FROM c", assert: null, folder: "Ventas" },
          { name: "q2", description: "", sql: "SELECT * FROM c", assert: null, folder: "2026" },
          { name: "q3", description: "", sql: "SELECT * FROM c", assert: null, folder: "Compras" },
          { name: "q4", description: "", sql: "SELECT * FROM c", assert: null },
        ],
        scripts: [{ name: "s1", description: "", code: "return [];", folder: "2026" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      };
    }

    /** Project used by the deepest folder cases: the two-level project plus a
     *  third level (Ventas / 2026 / Enero) with a query and a script in it. */
    function deepFolderProject() {
      const project = nestedFolderProject();
      project.name = "deep";
      project.folders = ["Ventas", "2026", "Enero", "Compras"];
      project.folderParents = { "2026": "Ventas", "Enero": "2026" };
      project.queries.push({ name: "q5", description: "", sql: "SELECT * FROM c", assert: null, folder: "Enero" });
      project.scripts[0].folder = "Enero";
      return project;
    }

    SelfTests.add("When_AddSubfolder_Expect_ListedUnderItsParent", () => {
      const project = { folders: ["Ventas"], queries: [], scripts: [] };
      assertEqual(Model.addSubfolder(project, "Ventas", "2026", "objects").ok, true, "a subfolder is created");
      assertEqual(project.folders, ["Ventas", "2026"], "after its parent");
      assertEqual(project.folderParents, { "2026": "Ventas" }, "and the parent is written down");
      assertEqual(Model.parentOf(project, "2026", "objects"), "Ventas", "the parent answers");
      assertEqual(Model.folderDepth(project, "2026", "objects"), 1, "with depth one");
      assertEqual(Model.addSubfolder(project, "2026", "2027", "objects").ok, true, "a third level is accepted");
      assertEqual(project.folders, ["Ventas", "2026", "2027"], "after the whole subtree of its parent");
      assertEqual(project.folderParents, { "2026": "Ventas", "2027": "2026" }, "with its own parent");
      assertEqual(Model.folderDepth(project, "2027", "objects"), 2, "with depth two");
      assertEqual(Model.folderPath(project, "2027", "objects"), "Ventas / 2026 / 2027", "and its whole path");
      assertEqual(Model.addSubfolder(project, "2027", "2028", "objects").ok, true, "the depth is not limited");
      assertEqual(Model.folderDepth(project, "2028", "objects"), 3, "a fourth level works too");
      assertEqual(Model.addSubfolder(project, "Ventas", "2026", "objects").ok, false, "a repeated name is rejected");
      assertEqual(Model.addSubfolder(project, "Ventas", "  ", "objects").ok, false, "an empty name is rejected");
      assertEqual(Model.addSubfolder(project, "Nope", "X", "objects").ok, false, "an unknown parent is rejected");
      assertEqual(Model.addSubfolder(project, "Ventas", "X", "tables").ok, false, "the tables have no second level");
    });

    SelfTests.add("When_RenameParentFolder_Expect_ChildrenFollow", () => {
      const project = nestedFolderProject();
      project.foldedFolders = ["2026"];
      assertEqual(Model.renameFolder(project, "Ventas", "Ventas 2", "objects").ok, true, "the parent is renamed");
      assertEqual(project.folders, ["Ventas 2", "2026", "Compras"], "the order is kept");
      assertEqual(project.folderParents, { "2026": "Ventas 2" }, "the child follows the new name");
      assertEqual(project.queries[0].folder, "Ventas 2", "the direct query follows too");
      assertEqual(project.queries[1].folder, "2026", "the nested query keeps its own folder");
      assertEqual(project.foldedFolders, ["2026"], "the folded state is kept by name");
      assertEqual(Model.folderPath(project, "2026", "objects"), "Ventas 2 / 2026", "and the path is the new one");
    });

    SelfTests.add("When_DeleteParentFolder_Expect_ChildrenPromoted", () => {
      const project = nestedFolderProject();
      assertEqual(Model.deleteFolder(project, "Ventas", "objects").ok, true, "the parent is deleted");
      assertEqual(project.folders, ["2026", "Compras"], "its child is still there");
      assertEqual(project.folderParents, undefined, "and is a root now");
      assertEqual(project.queries[0].folder, undefined, "the direct query loses its folder");
      assertEqual(project.queries[1].folder, "2026", "the nested query keeps its folder");
      assertEqual(project.queries[1].name, "q2", "and its name");
    });

    SelfTests.add("When_MoveFolderAmongSiblings_Expect_SubtreeFollows", () => {
      const project = nestedFolderProject();
      assertEqual(Model.moveFolder(project, "Ventas", 1, "objects").ok, true, "a root with a child moves down");
      assertEqual(project.folders, ["Compras", "Ventas", "2026"], "its whole block travels with it");
      assertEqual(project.folderParents, { "2026": "Ventas" }, "the child keeps its parent");
      assertEqual(Model.moveFolder(project, "Ventas", -1, "objects").ok, true, "and comes back up");
      assertEqual(project.folders, ["Ventas", "2026", "Compras"], "to its place");
      assertEqual(Model.moveFolder(project, "2026", 1, "objects").ok, false, "a single child does not move");
    });

    SelfTests.add("When_MoveDeepFolderAmongSiblings_Expect_WholeSubtreeFollows", () => {
      const project = deepFolderProject();
      assertEqual(Model.folderSubtreeOf(project, "Ventas", "objects"), ["Ventas", "2026", "Enero"], "the subtree has all its descendants");
      assertEqual(Model.moveFolder(project, "Ventas", 1, "objects").ok, true, "a deep subtree moves down");
      assertEqual(project.folders, ["Compras", "Ventas", "2026", "Enero"], "with every level in its block");
      assertEqual(project.folderParents, { "2026": "Ventas", "Enero": "2026" }, "the hierarchy does not change");
      assertEqual(Model.moveFolder(project, "Ventas", -1, "objects").ok, true, "and comes back up");
      assertEqual(project.folders, ["Ventas", "2026", "Enero", "Compras"], "to its place");
    });

    SelfTests.add("When_MoveFolderToParent_Expect_Reparented", () => {
      const project = nestedFolderProject();
      assertEqual(Model.setFolderParent(project, "Compras", "Ventas", "objects").ok, true, "a root goes inside another root");
      assertEqual(Model.parentOf(project, "Compras", "objects"), "Ventas", "with its new parent");
      assertEqual(project.folders, ["Ventas", "2026", "Compras"], "after the parent's children");
      assertEqual(Model.setFolderParent(project, "Compras", null, "objects").ok, true, "and is promoted again");
      assertEqual(Model.parentOf(project, "Compras", "objects"), null, "to the top level");
      assertEqual(Model.setFolderParent(project, "Ventas", "Compras", "objects").ok, true, "a folder with children goes inside another folder");
      assertEqual(Model.parentOf(project, "Ventas", "objects"), "Compras", "with its new parent");
      assertEqual(project.folders, ["Compras", "Ventas", "2026"], "and its whole subtree follows");
      assertEqual(project.folderParents, { "2026": "Ventas", "Ventas": "Compras" }, "the map keeps both levels");
      assertEqual(Model.setFolderParent(project, "Ventas", "Ventas", "objects").ok, false, "nor can it go inside itself");
      assertEqual(Model.setFolderParent(project, "Compras", "Enero", "objects").ok, false, "an unknown destination is rejected");
      assertEqual(Model.setFolderParent(project, "Compras", "2026", "objects").ok, false, "a folder cannot go inside its own descendant");
      assertEqual(Model.setFolderParent(project, "2026", "Compras", "objects").ok, true, "a grandchild changes parent");
      assertEqual(project.folderParents, { "Ventas": "Compras", "2026": "Compras" }, "and the map follows");
    });

    SelfTests.add("When_DuplicateParentFolder_Expect_SubtreeCopied", () => {
      const project = nestedFolderProject();
      const result = Model.duplicateFolder(project, "Ventas", "objects");
      assertEqual(result.ok, true, "the parent is duplicated");
      assertEqual(result.folders, 2, "with its child folder");
      assertEqual(result.count, 3, "and the three objects inside the subtree");
      assertEqual(project.folders, ["Ventas", "2026", "Ventas_2", "2026_2", "Compras"], "the copy goes after the original block");
      assertEqual(project.folderParents, { "2026": "Ventas", "2026_2": "Ventas_2" }, "the child copy points at the parent copy");
      assertEqual(project.queries.map((query) => query.name), ["q1", "q1_2", "q2", "q2_2", "q3", "q4"], "the query copies keep the order");
      assertEqual(project.queries[1].folder, "Ventas_2", "the direct copy stays in the parent copy");
      assertEqual(project.queries[3].folder, "2026_2", "and the nested one in the child copy");
      assertEqual(project.scripts.map((script) => script.name), ["s1", "s1_2"], "the script is copied too");
      assertEqual(project.scripts[1].folder, "2026_2", "into the child copy");
    });

    SelfTests.add("When_DuplicateDeepFolder_Expect_WholeSubtreeCopied", () => {
      const project = deepFolderProject();
      const result = Model.duplicateFolder(project, "Ventas", "objects");
      assertEqual(result.ok, true, "the deep folder is duplicated");
      assertEqual(result.folders, 3, "with every folder of its subtree");
      assertEqual(result.count, 4, "and all the objects inside it");
      assertEqual(project.folders, ["Ventas", "2026", "Enero", "Ventas_2", "2026_2", "Enero_2", "Compras"], "the copy block goes after the original subtree");
      assertEqual(project.folderParents, {
        "2026": "Ventas", "Enero": "2026", "2026_2": "Ventas_2", "Enero_2": "2026_2",
      }, "the copied levels point at the copied parents");
      assertEqual(project.queries.map((query) => query.name), ["q1", "q1_2", "q2", "q2_2", "q3", "q4", "q5", "q5_2"], "the query copies keep the order");
      assertEqual(project.queries[3].folder, "2026_2", "the child copy owns its copy");
      assertEqual(project.queries[7].folder, "Enero_2", "and the grandchild copy too");
      assertEqual(project.scripts[1].folder, "Enero_2", "the script copy stays at the third level");
    });

    SelfTests.add("When_FolderCountsWithSubfolders_Expect_DirectAndTotal", () => {
      const project = deepFolderProject();
      const counts = Model.folderCounts(project, "objects");
      const totals = Model.folderTotals(project, "objects");
      assertEqual(counts.counts.get("Ventas"), 1, "the parent counts its direct objects");
      assertEqual(counts.counts.get("2026"), 1, "the child counts its own");
      assertEqual(counts.counts.get("Enero"), 2, "the grandchild counts its own");
      assertEqual(counts.none, 1, "and the loose one is counted apart");
      assertEqual(totals.get("Ventas"), 4, "the parent total adds its whole subtree");
      assertEqual(totals.get("2026"), 3, "the child adds its child");
      assertEqual(totals.get("Enero"), 2, "the grandchild total is its own count");
      assertEqual(totals.get("Compras"), 1, "the other root does not change");
    });

    SelfTests.add("When_FolderPaths_Expect_ParentSlashChild", () => {
      const project = deepFolderProject();
      assertEqual(Model.folderPath(project, "Ventas", "objects"), "Ventas", "a root has no path prefix");
      assertEqual(Model.folderPath(project, "2026", "objects"), "Ventas / 2026", "a child shows its parent");
      assertEqual(Model.folderPath(project, "Enero", "objects"), "Ventas / 2026 / Enero", "a grandchild shows its whole chain");
      assertEqual(Model.folderDepth(project, "Enero", "objects"), 2, "with its depth");
      assertEqual(Model.foldersInDisplayOrder(project, "objects").map((node) => [node.name, node.depth]), [
        ["Ventas", 0], ["2026", 1], ["Enero", 2], ["Compras", 0],
      ], "the tree is each folder followed by its descendants");
    });

    SelfTests.add("When_ProjectWithSubfolders_Expect_RoundTrip", () => {
      const project = deepFolderProject();
      const text = Persistence.serializeProject(project);
      assert(text.includes('"version": 2'), "a nested project is written in version 2");
      assert(text.includes('"folderParents"'), "with the parent map");
      assert(text.includes('"2026": "Ventas"'), "and the child-parent entry");
      assert(text.includes('"Enero": "2026"'), "and the grandchild entry");
      const parsed = Persistence.parseProject(text);
      assert(parsed.ok, "the file loads again: " + JSON.stringify(parsed.errors || []));
      assertEqual(parsed.project.folders, ["Ventas", "2026", "Enero", "Compras"], "the folders keep their order");
      assertEqual(parsed.project.folderParents, { "2026": "Ventas", "Enero": "2026" }, "and their whole hierarchy");
      assertEqual(parsed.project.queries[4].folder, "Enero", "every object keeps its folder");
      assertEqual(parsed.project.scripts[0].folder, "Enero", "the scripts too");
      assertEqual(Model.folderPath(parsed.project, "Enero", "objects"), "Ventas / 2026 / Enero", "and its path is rebuilt");
      assertEqual(Persistence.serializeProject(parsed.project), text, "the file does not change when it is written again");
    });

    SelfTests.add("When_FlatProject_Expect_StillVersionOne", () => {
      const text = Persistence.serializeProject(folderProject());
      assert(text.includes('"version": 1'), "a flat project keeps version 1");
      assert(!text.includes('"folderParents"'), "and carries no parent map");
      assertEqual(Persistence.parseProject(text).ok, true, "and still loads");
    });

    SelfTests.add("When_FolderParentsInvalid_Expect_Rejected", () => {
      const base = { format: Persistence.FORMAT, version: 2, name: "x", folders: ["A", "B", "C", "D"], tables: [], queries: [], settings: {} };
      const read = (parents) => Persistence.parseProject(JSON.stringify({ ...base, folderParents: parents }));
      assertEqual(read([]).ok, false, "a list is not a parent map");
      assertEqual(read({ "B": "A" }).ok, true, "a valid child-parent pair loads");
      assertEqual(read({ "B": "A", "C": "B" }).ok, true, "a third level loads");
      assertEqual(read({ "B": "A", "C": "B", "D": "C" }).ok, true, "and a fourth level too");
      assertEqual(read({ "Z": "A" }).ok, false, "an unknown child is rejected");
      assertEqual(read({ "B": "Z" }).ok, false, "an unknown parent is rejected");
      assertEqual(read({ "B": "B" }).ok, false, "a folder cannot be its own parent");
      assertEqual(read({ "B": "C", "C": "B" }).ok, false, "a two-folder cycle is rejected");
      assertEqual(read({ "B": "C", "C": "D", "D": "B" }).ok, false, "a longer cycle is rejected too");
      assertEqual(Persistence.parseProject(JSON.stringify({ ...base, version: 3 })).ok, false, "an unknown version is rejected");
      assertEqual(Persistence.parseProject(JSON.stringify({ ...base, version: 1, folderParents: { "B": "A" } })).ok, true, "a hand-written version 1 with a map is still read");
    });

    SelfTests.add("When_ObjectsPartialFileWithSubfolders_Expect_RoundTrip", () => {
      const project = deepFolderProject();
      const content = PartialProject.toJson(project, PartialProject.OBJECTS);
      assertEqual(content.version, 2, "the partial file uses version 2");
      assertEqual(content.folderParents, { "2026": "Ventas", "Enero": "2026" }, "and carries the whole hierarchy");
      const parsed = PartialProject.parse(JSON.stringify(content), PartialProject.OBJECTS);
      assert(parsed.ok, "it parses: " + JSON.stringify(parsed.errors || []));
      assertEqual(parsed.folderParents, { "2026": "Ventas", "Enero": "2026" }, "with the parent map");
      assertEqual(parsed.folders, ["Ventas", "2026", "Enero", "Compras"], "and the folder order");
      const target = { name: "target", folders: [], tables: [], queries: [], scripts: [], settings: Utils.cloneJson(DEFAULT_SETTINGS) };
      PartialProject.merge(target, parsed, PartialProject.OBJECTS);
      assertEqual(target.folderParents, { "2026": "Ventas", "Enero": "2026" }, "the merge keeps the whole hierarchy");
      assertEqual(target.folders, ["Ventas", "2026", "Enero", "Compras"], "and the folders");
      assertEqual(Model.folderPath(target, "Enero", "objects"), "Ventas / 2026 / Enero", "with the deep path");
    });

    SelfTests.add("When_ProjectWithSubfolders_Expect_IndentedTree", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(deepFolderProject());
      Ui.renderSidebarQueries();
      const headers = [...document.querySelectorAll("#list-queries li.folder")];
      assertEqual(headers.map((item) => item.dataset.folder), ["Ventas", "2026", "Enero", "Compras", ""], "the tree lists every folder at any depth and the loose group");
      assertEqual(headers.map((item) => item.dataset.depth), ["0", "1", "2", "0", "0"], "with the depth of each one");
      assertEqual(headers.map((item) => item.getAttribute("aria-level")), ["1", "2", "3", "1", "1"], "and its accessible level");
      assertEqual(headers.map((item) => item.querySelector(".count").textContent), ["4", "3", "2", "1", "1"], "the parents count their whole subtree");
      assertEqual(queryItem("q2").dataset.depth, "1", "a nested query is marked as such");
      assertEqual(queryItem("q5").dataset.depth, "2", "and a query of the third level too");
      assertEqual(queryItem("q5").hidden, false, "and is visible");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_AddSubfolderButton_Expect_OnEveryFolder", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(nestedFolderProject());
      Ui.renderSidebarQueries();
      assertEqual(folderHeader("Ventas").querySelector("button.add-subfolder") !== null, true, "a root offers a subfolder");
      assertEqual(folderHeader("2026").querySelector("button.add-subfolder") !== null, true, "a nested folder offers one too");
      folderHeader("2026").querySelector("button.add-subfolder").click();
      const name = I18n.t("folders.newSubfolder");
      assertEqual(Store.project.folders.includes(name), true, "the button creates one under the nested folder");
      assertEqual(Model.parentOf(Store.project, name, "objects"), "2026", "with the nested folder as parent");
      assertEqual(Model.folderDepth(Store.project, name, "objects"), 2, "so the tree has a third level");
      assertEqual(Store.dirty, true, "and the project is pending save");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_MoveFolderButton_Expect_ValidDestinations", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(nestedFolderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      folderHeader("Compras").querySelector("button.move-folder-to").click();
      const dialog = document.getElementById("dlg-move-folder");
      assertEqual(dialog.open, true, "the move dialog opens");
      const select = document.getElementById("move-folder-target");
      assertEqual([...select.options].map((option) => option.value), ["Ventas", "2026"], "every other folder is offered, at any depth");
      select.value = "Ventas";
      document.getElementById("btn-move-folder-ok").click();
      assertEqual(Model.parentOf(Store.project, "Compras", "objects"), "Ventas", "the folder is moved");
      assertEqual(dialog.open, false, "the dialog closes");
      assertEqual(Store.dirty, true, "and the project is pending save");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FoldParentFolder_Expect_ChildrenHidden", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(nestedFolderProject());
      Ui.renderSidebarQueries();
      folderToggle("2026").click();
      assertEqual(queryItem("q2").hidden, true, "the child folder hides its own query");
      folderToggle("Ventas").click();
      assertEqual(queryItem("q1").hidden, true, "the parent hides its direct query");
      assertEqual(folderHeader("2026").hidden, true, "and the child header");
      assertEqual(queryItem("q2").hidden, true, "and the nested query");
      folderToggle("Ventas").click();
      assertEqual(queryItem("q1").hidden, false, "unfolding the parent brings its direct query back");
      assertEqual(folderHeader("2026").hidden, false, "and the child header");
      assertEqual(queryItem("q2").hidden, true, "but the child keeps its own folded state");
      folderToggle("2026").click();
      assertEqual(queryItem("q2").hidden, false, "and unfolding the child brings it back");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_RevealQueryInSubfolder_Expect_AncestorsOpen", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(nestedFolderProject());
      Ui.renderSidebarQueries();
      Model.foldFolder(Store.project, "Ventas", "objects");
      Model.foldFolder(Store.project, "2026", "objects");
      UiFolders.applyCollapsed("objects");
      assertEqual(queryItem("q2").hidden, true, "the nested query starts hidden");
      UiFolders.reveal("objects", "q2");
      assertEqual(Model.isFolded(Store.project, "Ventas", "objects"), false, "the parent opens");
      assertEqual(Model.isFolded(Store.project, "2026", "objects"), false, "and the child");
      assertEqual(queryItem("q2").hidden, false, "so the query is visible");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_DragFolderOntoFolder_Expect_Reparented", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(nestedFolderProject());
      Store.dirty = false;
      Ui.renderSidebarQueries();
      const source = folderHeader("Compras").querySelector(".name");
      const targetHeader = folderHeader("Ventas");
      const to = centreOf(targetHeader);
      dragQuery(source, to);
      assertEqual(targetHeader.classList.contains("drop-target"), true, "the target folder is highlighted");
      document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: to.x, clientY: to.y }));
      assertEqual(Model.parentOf(Store.project, "Compras", "objects"), "Ventas", "the dragged folder becomes a child");
      assertEqual(Store.dirty, true, "and the project is pending save");
      assertEqual(folderHeader("Compras").hidden, false, "the new child is still visible");
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ChooseSubfolderInEditor_Expect_PathAndMove", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty, query: Ui.state.activeQuery };
      Store.replaceProject(nestedFolderProject());
      Ui.renderSidebarQueries();
      Ui.state.activeQuery = "q1";
      UiFolders.fillEditorOptions("queries");
      const select = document.getElementById("query-folder");
      const option = [...select.options].find((candidate) => candidate.value === "2026");
      assert(option !== undefined, "the nested folder is in the drop-down");
      assert(option.textContent.includes("Ventas / 2026"), "with its path: " + option.textContent);
      select.value = "2026";
      select.dispatchEvent(new Event("change"));
      assertEqual(Store.project.queries.find((query) => query.name === "q1").folder, "2026", "the query moves to the child");
      Store.replaceProject(before.project);
      Ui.state.activeQuery = before.query;
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_FoldersInsertTabWithSubfolders_Expect_NestedGroups", () => {
      const before = { project: Utils.cloneJson(Store.project), dirty: Store.dirty };
      Store.replaceProject(nestedFolderProject());
      Ui.renderAll();
      document.getElementById("btn-insert").click();
      const folders = [...document.querySelectorAll("#insert-list .insert-folder")].map((item) => item.textContent);
      assert(folders.includes("Ventas"), "the root is a group");
      assert(folders.includes("Ventas / 2026"), "and its child is another one: " + folders.join("|"));
      const childBlock = [...document.querySelectorAll("#insert-list .insert-folder-block")]
        .find((block) => block.querySelector(".insert-folder").textContent === "Ventas / 2026");
      assert(childBlock.querySelector(".insert-pick[data-name='q2']") !== null, "the nested query hangs from the child block");
      document.getElementById("btn-insert").click();
      Store.replaceProject(before.project);
      UiProject.showName();
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });

    SelfTests.add("When_ReportQueryInSubfolder_Expect_FolderPath", () => {
      const project = nestedFolderProject();
      const report = ProjectTests.runQuery(project.queries.find((query) => query.name === "q2"), project);
      assertEqual(report.folder, "2026", "the report keeps the folder name");
      assertEqual(report.folderPath, "Ventas / 2026", "and adds its path");
    });

    /* --- Cases T15: SQL engine edge cases and helpers ------------------ */

    SelfTests.add("When_SqlLexerHasErrors_Expect_SqlParseErrorWithLocation", () => {
      const cases = [
        "SELECT /* unclosed",
        "SELECT 'unclosed",
        "SELECT [unclosed",
        "SELECT @",
      ];
      cases.forEach((sql) => {
        let threw = null;
        try {
          new SqlLexer(sql).tokenize();
        } catch (err) {
          threw = err;
        }
        assert(threw instanceof SqlParseError, `expected SqlParseError for: ${sql}`);
        assert(threw.line === 1 && threw.col >= 1, `expected line/col for: ${sql}`);
        assert(threw.snippet.includes("^"), `expected caret snippet for: ${sql}`);
      });
    });

    SelfTests.add("When_SqlLexerReadsLeadingDotNumberAndComments_Expect_Tokens", () => {
      const tokens = new SqlLexer("/* ok */ SELECT .5 AS half -- tail\nFROM t").tokenize();
      assertEqual(tokens[0].value, "SELECT", "block comment skipped");
      assertEqual(tokens[1].type, "number", "leading dot parsed as number");
      assertEqual(tokens[1].value, 0.5, "leading dot numeric value");
      assertEqual(tokens[4].value, "FROM", "line comment skipped");
    });

    SelfTests.add("When_SqlHelpersCalled_Expect_AccurateSnippetsSuggestionsAndConjuncts", () => {
      assertEqual(sqlSnippet("SELECT 1", 0, 1), "", "line 0 returns empty");
      assert(sqlSnippet("SELECT a\nFROM b", 2, 6).includes("FROM b\n     ^"), "caret on col 6");
      assertEqual(suggestFrom("SELEC", ["SELECT", "FROM"]), "SELECT", "distance 1 suggested");
      assertEqual(suggestFrom("ZZZZZZ", ["SELECT", "FROM"]), null, "distant word returns null");

      const a = { type: "column", source: "t", field: "a" };
      const b = { type: "column", source: "u", field: "b" };
      const combined = combineAnd([a, b]);
      assertEqual(combined.type, "binary", "combineAnd builds binary AND");
      assertEqual(splitConjuncts(combined).length, 2, "splitConjuncts splits AND");
      assertEqual(splitConjuncts(null).length, 0, "splitConjuncts handles null");
      assertEqual([...expressionSources(combined)].sort(), ["t", "u"], "expressionSources collects aliases");
    });

    SelfTests.add("When_SqlScalarFunctionsEdgeCases_Expect_ExpectedResults", () => {
      const project = buildSqlTestProject();
      const roundRes = SqlEngine.runSafe(
        "SELECT ROUND(-2.5) AS r1, ROUND(1234, -2) AS r2, ROUND(-0.01, 0) AS r3 FROM employees LIMIT 1",
        project,
      );
      assert(roundRes.ok, "ROUND edge cases run");
      assertEqual(roundRes.result.rows[0], [-3, 1200, 0], "ROUND half-away-from-zero, negative decimals, no -0");

      const substrRes = SqlEngine.runSafe(
        "SELECT SUBSTR('abcdef', 2, 3) AS s1, SUBSTR('abcdef', -2) AS s2, SUBSTR('abcdef', 0, 2) AS s3 FROM employees LIMIT 1",
        project,
      );
      assert(substrRes.ok, "SUBSTR edge cases run");
      assertEqual(substrRes.result.rows[0], ["bcd", "ef", "ab"], "SUBSTR positive, negative, zero start");

      const nullFuncs = SqlEngine.runSafe(
        "SELECT COALESCE(NULL, NULL, 'ok') AS c, IFNULL(NULL, 9) AS i, NULLIF(5, 5) AS n1, NULLIF(5, 6) AS n2 FROM employees LIMIT 1",
        project,
      );
      assert(nullFuncs.ok, "NULL helper functions run");
      assertEqual(nullFuncs.result.rows[0], ["ok", 9, null, 5], "COALESCE, IFNULL, NULLIF");
    });

    SelfTests.add("When_SqlAggregateCountDistinctAndEmptyGroup_Expect_AccurateValues", () => {
      const project = buildSqlTestProject();
      const emptyAgg = SqlEngine.runSafe(
        "SELECT COUNT(*) AS c, COUNT(age) AS ca, SUM(age) AS s, AVG(age) AS a, MIN(age) AS mn, MAX(age) AS mx FROM employees WHERE age > 999",
        project,
      );
      assert(emptyAgg.ok, "empty aggregate runs");
      assertEqual(emptyAgg.result.rows[0], [0, 0, null, null, null, null], "empty group returns 0 for COUNT and null for others");

      const distinctAgg = SqlEngine.runSafe(
        "SELECT COUNT(DISTINCT department) AS d FROM employees",
        project,
      );
      assert(distinctAgg.ok, "COUNT(DISTINCT ...) runs");
      assertEqual(distinctAgg.result.rows[0][0], 2, "2 distinct departments");
    });

    SelfTests.add("When_SqlUnionOrderLimitOffsetAndNullsOrder_Expect_CorrectRows", () => {
      const project = buildSqlTestProject();
      const unionDistinct = SqlEngine.runSafe(
        "SELECT department FROM employees UNION SELECT department FROM employees ORDER BY department DESC LIMIT 1 OFFSET 1",
        project,
      );
      assert(unionDistinct.ok, "UNION with ORDER BY + LIMIT + OFFSET runs");
      assertEqual(unionDistinct.result.rows, [["IT"]], "second distinct department in DESC order");

      const unionAll = SqlEngine.runSafe(
        "SELECT department FROM employees UNION ALL SELECT department FROM employees",
        project,
      );
      assert(unionAll.ok, "UNION ALL runs");
      assertEqual(unionAll.result.rows.length, project.tables[0].rows.length * 2, "UNION ALL keeps duplicates");

      const itemsTable = Model.createTable("items", [{ name: "v", type: "number" }]);
      itemsTable.rows = [{ v: 2 }, { v: null }, { v: 1 }];
      const nullsProj = { name: "NullsOrder", tables: [itemsTable], queries: [] };
      const nullsLast = SqlEngine.runSafe("SELECT v FROM items ORDER BY v ASC NULLS LAST", nullsProj);
      assertEqual(nullsLast.result.rows, [[1], [2], [null]], "NULLS LAST overrides ASC default");
      const nullsFirst = SqlEngine.runSafe("SELECT v FROM items ORDER BY v DESC NULLS FIRST", nullsProj);
      assertEqual(nullsFirst.result.rows, [[null], [2], [1]], "NULLS FIRST overrides DESC default");
    });

    SelfTests.add("When_SqlQuantifiedAndLikeEscapeAndRuntimeErrors_Expect_CorrectBehavior", () => {
      const project = buildSqlTestProject();
      const anyEmpty = SqlEngine.runSafe(
        "SELECT name FROM employees WHERE age = ANY (SELECT age FROM employees WHERE age > 999)",
        project,
      );
      assert(anyEmpty.ok && anyEmpty.result.rows.length === 0, "ANY over empty set is false");

      const allEmpty = SqlEngine.runSafe(
        "SELECT name FROM employees WHERE age = ALL (SELECT age FROM employees WHERE age > 999)",
        project,
      );
      assert(allEmpty.ok && allEmpty.result.rows.length === project.tables[0].rows.length, "ALL over empty set is vacuously true");

      const likeEsc = SqlEngine.runSafe(
        "SELECT '50%' LIKE '50\\%' ESCAPE '\\' AS m1, '50x' LIKE '50\\%' ESCAPE '\\' AS m2 FROM employees LIMIT 1",
        project,
      );
      assert(likeEsc.ok, "LIKE ESCAPE runs");
      assertEqual(likeEsc.result.rows[0], [true, false], "LIKE ESCAPE matches literal %");

      const badCond = SqlEngine.runSafe("SELECT name FROM employees WHERE age", project);
      assert(!badCond.ok && badCond.error instanceof SqlRuntimeError, "non-boolean WHERE throws SqlRuntimeError");

      const badMath = SqlEngine.runSafe("SELECT name + 1 FROM employees LIMIT 1", project);
      assert(!badMath.ok && badMath.error instanceof SqlRuntimeError, "non-numeric arithmetic throws SqlRuntimeError");
    });

    /* --- Cases T15b: SELECT without FROM and VALUES ---------------------- */

    SelfTests.add("When_SelectWithoutFrom_Expect_OneRowOfExpressions", () => {
      const project = { name: "p", tables: [], queries: [] };
      const result = SqlEngine.runSafe("SELECT 1 AS uno, 1 + 1 AS suma, COALESCE(NULL, 'x') AS c", project);
      assert(result.ok, "valid query: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["uno", "suma", "c"], "output labels");
      assertEqual(result.result.rows, [[1, 2, "x"]], "a single row with the evaluated expressions");

      const filtered = SqlEngine.runSafe("SELECT 1 AS x WHERE 1 = 0", project);
      assert(filtered.ok, "WHERE without FROM runs: " + (filtered.error && filtered.error.message));
      assertEqual(filtered.result.rows, [], "the single row can be filtered out");

      const ordered = SqlEngine.runSafe("SELECT 2 AS n UNION ALL SELECT 1 AS n ORDER BY n", project);
      assert(ordered.ok, "UNION without FROM runs: " + (ordered.error && ordered.error.message));
      assertEqual(ordered.result.rows, [[1], [2]], "the ORDER BY of the union works");
    });

    SelfTests.add("When_SelectWithoutFromEdges_Expect_AggregatesSubqueriesAndErrors", () => {
      const project = { name: "p", tables: [], queries: [] };
      const counted = SqlEngine.runSafe("SELECT COUNT(*) AS c", project);
      assert(counted.ok, "COUNT without FROM runs: " + (counted.error && counted.error.message));
      assertEqual(counted.result.rows, [[1]], "there is one implicit row");

      const scalar = SqlEngine.runSafe("SELECT (SELECT 1) AS x, EXISTS (SELECT 1) AS e", project);
      assert(scalar.ok, "scalar/EXISTS subqueries without FROM run: " + (scalar.error && scalar.error.message));
      assertEqual(scalar.result.rows, [[1, true]], "the subqueries see their own single row");

      const star = SqlEngine.runSafe("SELECT *", project);
      assert(!star.ok && star.error instanceof SqlValidationError, "SELECT * needs a FROM");
      assert(star.error.message.includes("*"), "the error names the asterisk: " + star.error.message);

      const column = SqlEngine.runSafe("SELECT nombre", project);
      assert(!column.ok && column.error instanceof SqlValidationError, "a bare column cannot be read without FROM");
      assert(column.error.message.includes("FROM"), "the error explains that there is no FROM: " + column.error.message);
    });

    SelfTests.add("When_ValuesQuery_Expect_RowsAndDefaultColumnNames", () => {
      const project = { name: "p", tables: [], queries: [] };
      const result = SqlEngine.runSafe("VALUES (1, 'a'), (2, 'b')", project);
      assert(result.ok, "VALUES query runs: " + (result.error && result.error.message));
      assertEqual(result.result.columns, ["column1", "column2"], "columns are named column1, column2…");
      assertEqual(result.result.rows, [[1, "a"], [2, "b"]], "one row per parenthesised list");

      const ordered = SqlEngine.runSafe("VALUES (2), (1) ORDER BY 1 DESC", project);
      assert(ordered.ok, "VALUES with ORDER BY runs: " + (ordered.error && ordered.error.message));
      assertEqual(ordered.result.rows, [[2], [1]], "ORDER BY works on the values");

      const union = SqlEngine.runSafe("VALUES (1) UNION VALUES (2)", project);
      assert(union.ok, "VALUES can be united: " + (union.error && union.error.message));
      assertEqual(union.result.rows, [[1], [2]], "both VALUES contribute their rows");
    });

    SelfTests.add("When_ValuesAsSource_Expect_TableLikeRows", () => {
      const project = buildSqlTestProject();
      const named = SqlEngine.runSafe(
        "SELECT * FROM (VALUES (1, 'uno'), (2, 'dos')) AS t (n, nombre) ORDER BY n",
        project,
      );
      assert(named.ok, "derived VALUES runs: " + (named.error && named.error.message));
      assertEqual(named.result.columns, ["n", "nombre"], "the alias list names the columns");
      assertEqual(named.result.rows, [[1, "uno"], [2, "dos"]], "the rows are read as a table");

      const unnamed = SqlEngine.runSafe("SELECT * FROM (VALUES (1, 2), (3, 4)) AS t", project);
      assert(unnamed.ok, "derived VALUES without an alias list runs: " + (unnamed.error && unnamed.error.message));
      assertEqual(unnamed.result.columns, ["column1", "column2"], "default names when there is no alias list");

      const joined = SqlEngine.runSafe(
        "SELECT e.name, v.n FROM employees AS e INNER JOIN (VALUES ('Sales', 1), ('IT', 2)) AS v (d, n) ON e.department = v.d ORDER BY e.name",
        project,
      );
      assert(joined.ok, "VALUES in a JOIN runs: " + (joined.error && joined.error.message));
      assertEqual(joined.result.rows, [["Ana", 1], ["Luis", 2], ["Marta", 1]], "the values are joined like a table");

      const comma = SqlEngine.runSafe(
        "SELECT e.name, v.n FROM employees AS e, (VALUES ('Sales', 1), ('IT', 2)) AS v (d, n) WHERE e.department = v.d ORDER BY e.name",
        project,
      );
      assert(comma.ok, "VALUES in a comma join runs: " + (comma.error && comma.error.message));
      assertEqual(comma.result.rows, [["Ana", 1], ["Luis", 2], ["Marta", 1]], "the comma join works too");

      const inValues = SqlEngine.runSafe("SELECT 1 IN (VALUES (1), (2)) AS x", project);
      assert(inValues.ok, "IN (VALUES …) runs: " + (inValues.error && inValues.error.message));
      assertEqual(inValues.result.rows, [[true]], "IN reads the first column of the values");

      const scalarValues = SqlEngine.runSafe("SELECT (VALUES (7)) AS x", project);
      assert(scalarValues.ok, "a VALUES scalar subquery runs: " + (scalarValues.error && scalarValues.error.message));
      assertEqual(scalarValues.result.rows, [[7]], "the single value is read");
    });

    SelfTests.add("When_ValuesValidationErrors_Expect_ClearMessages", () => {
      const project = { name: "p", tables: [], queries: [] };
      const cases = [
        ["VALUES (1, 2), (3)", SqlParseError, "VALUES"],
        ["SELECT * FROM (VALUES (1, 2)) AS t (a)", SqlValidationError, "VALUES"],
        ["SELECT * FROM (VALUES (1, 2)) AS t (a, a)", SqlValidationError, "a"],
        ["VALUES (COUNT(*))", SqlValidationError, "COUNT"],
        ["SELECT * FROM (VALUES (1))", SqlParseError, "alias"],
      ];
      cases.forEach(([sql, type, fragment]) => {
        const outcome = SqlEngine.runSafe(sql, project);
        assert(!outcome.ok, "the query must fail: " + sql);
        assert(outcome.error instanceof type, `${sql} → ${type.name}: ${outcome.error.name}`);
        assert(
          outcome.error.message.toLowerCase().includes(fragment.toLowerCase()),
          `${sql} mentions “${fragment}”: ${outcome.error.message}`,
        );
      });
    });

    SelfTests.add("When_RenameWithValuesSource_Expect_DataAndAliasesKept", () => {
      const sql = "SELECT * FROM (VALUES (1, 2)) AS t (a, b)";
      assertEqual(SqlRename.renameColumn(sql, "a", "x"), sql, "a column rename does not touch the values or their aliases");
      assertEqual(SqlRename.renameTable(sql, "b", "z"), sql, "a table rename does not touch the values or their aliases");
      const info = SqlRename.parse(sql).info;
      assertEqual(info.tables.size, 0, "the VALUES does not declare tables");
    });

    SelfTests.add("When_ValuesWithSubquery_Expect_SourcesAndRenames", () => {
      const sql = "SELECT * FROM (VALUES ((SELECT MAX(age) FROM employees))) AS t (n)";
      const project = buildSqlTestProject();
      project.queries.push({ name: "edades", description: "", sql, assert: null });
      const outcome = SqlEngine.runSafe(sql, project);
      assert(outcome.ok, "the query with a subquery inside VALUES runs: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.rows, [[50]], "the subquery is evaluated");
      const sources = ProjectGraph.sourcesOf(project, "query", "edades").map((ref) => `${ref.kind}:${ref.name}`);
      assert(sources.includes("table:employees"), "the subquery inside VALUES reads the table: " + sources.join(", "));
      const nested = "SELECT * FROM (VALUES (COALESCE((SELECT MAX(age) FROM employees), 0))) AS t (n)";
      const nestedParsed = SqlRename.parse(nested);
      assertEqual(
        [...nestedParsed.info.tables].map((index) => nestedParsed.tokens[index].value),
        ["employees"],
        "a subquery nested in a function inside VALUES is read too",
      );
      assertEqual(SqlRename.queriesUsingTable(project, "employees"), ["edades"], "the table usage is seen");
      assertEqual(SqlRename.queriesUsingField(project, "age"), ["edades"], "the column usage is seen");
      assertEqual(
        SqlRename.renameColumn(sql, "age", "years"),
        "SELECT * FROM (VALUES ((SELECT MAX(years) FROM employees))) AS t (n)",
        "the column inside VALUES follows the rename",
      );
      assertEqual(SqlRename.renameTableInProject(project, "employees", "staff"), 1, "the table is renamed");
      assertEqual(
        project.queries[0].sql,
        "SELECT * FROM (VALUES ((SELECT MAX(age) FROM staff))) AS t (n)",
        "the FROM inside VALUES follows the rename",
      );
    });

    SelfTests.add("When_ValuesWithSubqueryReadsQuery_Expect_ViewDependency", () => {
      const project = {
        name: "p",
        tables: [],
        queries: [
          { name: "lookup", description: "", sql: "SELECT 1 AS n", assert: null },
          { name: "reader", description: "", sql: "SELECT * FROM (VALUES ((SELECT n FROM lookup))) AS t (x)", assert: null },
        ],
        scripts: [],
      };
      const usage = SqlViews.usage(project);
      assertEqual(usage.lee.get("reader"), ["lookup"], "the query read inside VALUES is a view");
      assertEqual(usage.leen.get("lookup"), ["reader"], "and the reader is listed");
    });

    SelfTests.add("When_SubqueryBeforeComma_Expect_NoPhantomTables", () => {
      const cases = [
        "SELECT * FROM employees WHERE department IN (SELECT name FROM departments) AND COALESCE(name, surnames) = 'x'",
        "SELECT * FROM employees ORDER BY (SELECT MAX(age) FROM departments), name",
        "SELECT * FROM (SELECT (SELECT MAX(age) FROM employees) AS m, name, manager FROM departments) AS s",
      ];
      cases.forEach((sql) => {
        const parsed = SqlRename.parse(sql);
        const names = [...parsed.info.tables].map((index) => parsed.tokens[index].value);
        assertEqual(names, ["employees", "departments"], "only the real sources: " + sql);
      });
      const phantom = "SELECT * FROM employees WHERE department IN (SELECT name FROM departments) AND COALESCE(name, surnames) = 'x'";
      assertEqual(
        SqlRename.renameTable(phantom, "surnames", "last_names"),
        phantom,
        "a column written after a subquery is not a table",
      );
    });

    SelfTests.add("When_ValuesAliasCalledValues_Expect_AliasKept", () => {
      const sql = "SELECT values.a FROM (VALUES (1)) AS values (a)";
      assertEqual(SqlRename.renameTable(sql, "values", "v2"), sql, "the source alias named values is not a table reference");
      const parsed = SqlRename.parse(sql);
      assert(parsed.info.aliasFuente.has("values"), "the alias is registered as a source alias");
      assertEqual(parsed.info.tables.size, 0, "the VALUES source declares no tables");
    });

    SelfTests.add("When_SelectWithoutFromExactExamples_Expect_ExpressionsAndSlices", () => {
      const project = { name: "p", tables: [], queries: [] };
      const one = SqlEngine.runSafe("SELECT 1", project);
      assert(one.ok, "SELECT 1 runs: " + (one.error && one.error.message));
      assertEqual(one.result.columns, ["1"], "the header is the expression");
      assertEqual(one.result.rows, [[1]], "one row with the value");

      const math = SqlEngine.runSafe("SELECT 1+1", project);
      assert(math.ok, "SELECT 1+1 runs: " + (math.error && math.error.message));
      assertEqual(math.result.rows, [[2]], "arithmetic is evaluated");

      const coalesce = SqlEngine.runSafe("SELECT COALESCE(NULL, 'x')", project);
      assert(coalesce.ok, "SELECT COALESCE(…) runs: " + (coalesce.error && coalesce.error.message));
      assertEqual(coalesce.result.rows, [["x"]], "the function is evaluated");

      const sliced = SqlEngine.runSafe(
        "SELECT 1 AS n UNION ALL SELECT 2 UNION ALL SELECT 3 ORDER BY n DESC LIMIT 1 OFFSET 1",
        project,
      );
      assert(sliced.ok, "UNION + ORDER BY + LIMIT without FROM runs: " + (sliced.error && sliced.error.message));
      assertEqual(sliced.result.rows, [[2]], "the slice is taken from the ordered union");
    });

    SelfTests.add("When_ValuesAndNoFromQueriesAreViews_Expect_ReadableTables", () => {
      const project = {
        name: "p",
        tables: [],
        queries: [
          { name: "constants", description: "", sql: "SELECT 1 AS uno, 2 AS dos", assert: null },
          { name: "series", description: "", sql: "VALUES (1), (2), (3)", assert: null },
        ],
        scripts: [],
      };
      const constants = SqlEngine.runSafe("SELECT uno + dos AS total FROM constants", project);
      assert(constants.ok, "a query without FROM works as a view: " + (constants.error && constants.error.message));
      assertEqual(constants.result.rows, [[3]], "its columns are read as a table");

      const series = SqlEngine.runSafe("SELECT column1 FROM series WHERE column1 > 1 ORDER BY column1", project);
      assert(series.ok, "a VALUES query works as a view: " + (series.error && series.error.message));
      assertEqual(series.result.rows, [[2], [3]], "the generated column1 is usable from outside");
    });

    SelfTests.add("When_ValuesWithParametersAndSubqueries_Expect_EvaluatedRows", () => {
      const project = buildSqlTestProject();
      const params = SqlEngine.runSafe(
        "SELECT * FROM (VALUES ({{ 1..3 }}), ({{ 4..6 }})) AS t (n)",
        project,
      );
      assert(params.ok, "parameters inside VALUES run: " + (params.error && params.error.message));
      assertEqual(params.result.rows, [[1], [4]], "the default option of every parameter is used");

      const subqueries = SqlEngine.runSafe(
        "VALUES ((SELECT COUNT(*) FROM employees), UPPER('a'))",
        project,
      );
      assert(subqueries.ok, "subqueries and functions inside VALUES run: " + (subqueries.error && subqueries.error.message));
      assertEqual(subqueries.result.rows, [[4, "A"]], "the values are evaluated in order");

      const exists = SqlEngine.runSafe(
        "SELECT * FROM (VALUES (1)) AS t (n) WHERE EXISTS (SELECT 1 FROM employees)",
        project,
      );
      assert(exists.ok, "EXISTS over VALUES runs: " + (exists.error && exists.error.message));
      assertEqual(exists.result.rows, [[1]], "the values source is filtered like a table");
    });

    SelfTests.add("When_ValuesInLeftJoinWithoutMatch_Expect_NullExtendedRows", () => {
      const project = buildSqlTestProject();
      const result = SqlEngine.runSafe(
        "SELECT e.name, v.n FROM employees AS e LEFT JOIN (VALUES ('Sales', 1)) AS v (d, n) ON e.department = v.d ORDER BY e.name",
        project,
      );
      assert(result.ok, "LEFT JOIN with VALUES runs: " + (result.error && result.error.message));
      assertEqual(
        result.result.rows,
        [["Ana", 1], ["Luis", null], ["Marta", 1], ["Pep", null]],
        "the values columns are null-extended when there is no match",
      );
    });

    SelfTests.add("When_ValuesIsUsedAsTableNameOrAlias_Expect_NoConfusion", () => {
      const table = Model.createTable("values", [{ name: "id", type: "number" }]);
      table.rows = [{ id: 1 }, { id: 2 }];
      const project = { name: "p", tables: [table], queries: [], scripts: [] };
      const plain = SqlEngine.runSafe("SELECT values.id FROM values ORDER BY values.id", project);
      assert(plain.ok, "a table named values runs: " + (plain.error && plain.error.message));
      assertEqual(plain.result.rows, [[1], [2]], "the table named values is read normally");

      const aliasSame = SqlEngine.runSafe("SELECT values.id FROM values AS values ORDER BY values.id", project);
      assert(aliasSame.ok, "an alias named values runs: " + (aliasSame.error && aliasSame.error.message));
      assertEqual(aliasSame.result.rows, [[1], [2]], "the alias named values is read normally");

      assertEqual(
        SqlRename.renameTable("SELECT values.id FROM values", "values", "v2"),
        "SELECT v2.id FROM v2",
        "the table named values is renamed in the FROM and in the qualified column",
      );
      assertEqual(
        SqlRename.renameTable("SELECT values.id FROM values AS values", "values", "v2"),
        "SELECT values.id FROM v2 AS values",
        "a source alias named values is left alone while the table changes",
      );
    });

    SelfTests.add("When_NoFromAndValuesColumnsSafe_Expect_LabelsWithoutRunning", () => {
      const project = { name: "p", tables: [], queries: [] };
      const noFrom = SqlEngine.columnsSafe("SELECT 1 AS uno, 1 + 1 AS dos", project);
      assert(noFrom.ok, "columns of SELECT without FROM: " + (noFrom.error && noFrom.error.message));
      assertEqual(noFrom.columns, ["uno", "dos"], "the output aliases are the labels");

      const values = SqlEngine.columnsSafe("VALUES (1, 2), (3, 4)", project);
      assert(values.ok, "columns of a VALUES query: " + (values.error && values.error.message));
      assertEqual(values.columns, ["column1", "column2"], "the default column names are the labels");

      const derived = SqlEngine.columnsSafe("SELECT * FROM (VALUES (1)) AS t (a)", project);
      assert(derived.ok, "columns of a derived VALUES: " + (derived.error && derived.error.message));
      assertEqual(derived.columns, ["a"], "the alias list names the output column");
    });

    /* --- Cases T16: PIVOT, SqlParams and ScriptRunner coverage --------- */

    SelfTests.add("When_PivotHelpersAndAggregatesUsed_Expect_AccurateResults", () => {
      assert(PivotEngine.isPivot("/* c */ PIVOT FROM sales ROWS region COLUMNS fiscal_year VALUES SUM(revenue)"), "isPivot ignores leading comment");
      assert(!PivotEngine.isPivot("SELECT * FROM sales"), "isPivot false for SELECT");

      const staticCols = PivotEngine.staticColumns("PIVOT FROM sales ROWS region AS r, MEASURES COLUMNS fiscal_year VALUES SUM(revenue)");
      assert(staticCols.ok, "staticColumns succeeds");
      assertEqual(staticCols.columns[0], "r", "staticColumns keeps row alias");
      assertEqual(staticCols.columns.length, 2, "staticColumns adds the measure column when MEASURES is on the row axis");

      const invalidStatic = PivotEngine.staticColumns("PIVOT");
      assert(!invalidStatic.ok, "staticColumns returns ok:false on invalid PIVOT");

      const analyzed = PivotEngine.analyzeParams(
        "PIVOT FROM sales WHERE fiscal_year = {{ 2023..2024 | Year }} ROWS region COLUMNS city VALUES MEDIAN(revenue), STDDEV(orders)",
        buildPivotTestProject(),
      );
      assert(analyzed.ok && analyzed.params.length === 1, "analyzeParams detects parameter in PIVOT");
      assertEqual(analyzed.params[0].kind, "range", "PIVOT param kind is range");
      assertEqual(analyzed.params[0].label, "Year", "PIVOT param label parsed");

      const statsPivot = pivotRun("PIVOT FROM sales WHERE region IS NOT NULL ROWS region COLUMNS fiscal_year VALUES MEDIAN(revenue) AS med, STDDEV(orders) AS sd");
      assert(statsPivot.rows.every((row) => row[0] !== null), "the global WHERE removes the null region");
      assert(statsPivot.columns.some((col) => col.includes("med")) && statsPivot.columns.some((col) => col.includes("sd")), "MEDIAN and STDDEV columns present");
    });

    SelfTests.add("When_SqlParamsSplitLabelAndDescribeEdgeCases_Expect_AccurateParsing", () => {
      const splitConcat = SqlParams.splitLabel("SELECT a || '|' || b FROM t | My Label");
      assertEqual(splitConcat.source, "SELECT a || '|' || b FROM t", "ignores || and '|' inside quotes");
      assertEqual(splitConcat.label, "My Label", "splits on single | outside quotes");

      const descBracket = SqlParams.describe("[My Table]");
      assertEqual(descBracket.kind, "reference", "bracketed name is reference");
      assertEqual(descBracket.name, "My Table", "unwraps brackets");

      const descInvalid = SqlParams.describe("   | only label");
      assertEqual(descInvalid.kind, "invalid", "empty source is invalid");

      const descNegRange = SqlParams.describe("-5..5");
      assertEqual(descNegRange.kind, "range", "negative range supported");
      assertEqual([descNegRange.from, descNegRange.to], [-5, 5], "range bounds parsed");
    });

    SelfTests.add("When_ScriptRunnerMaterializesAndClonesTables_Expect_IsolationAndCycleCheck", () => {
      const project = buildSqlTestProject();
      const mutatingScript = {
        name: "mutator",
        code: "tables.employees.push({ name: 'Ghost', department: 'IT', age: 99 }); return [{ ok: 1 }];",
      };
      const cyclicA = { name: "cycA", code: "return queries.q_cycB;" };
      const cyclicQuery = { name: "q_cycB", sql: "SELECT * FROM cycA" };
      project.scripts = [mutatingScript, cyclicA];
      project.queries = [cyclicQuery];

      const state = SqlViews.newState();
      const origLen = project.tables[0].rows.length;
      const mat1 = ScriptRunner.materialize(mutatingScript, project, state);
      const mat2 = ScriptRunner.materialize(mutatingScript, project, state);
      assert(mat1 === mat2, "materialize caches script result in state");
      assertEqual(project.tables[0].rows.length, origLen, "mutating tables.employees in script does not mutate project table");

      const badScript = { name: "boom", code: "throw new Error('fail');" };
      const execBad = ScriptRunner.executeSync(badScript, project, state);
      assert(!execBad.ok && execBad.error.message.includes("fail"), "executeSync captures thrown error");
    });

    SelfTests.add("When_ScriptRunnerExposesSibyl_Expect_FluentAggregationAndAliases", () => {
      const project = buildSqlTestProject();
      const script = {
        name: "sibyl-script",
        code: [
          "return sibyl(tables[\"employees\"])",
          "  .filter((row) => row.active)",
          "  .group(",
          "    (row) => ({ department: row.department }),",
          "    {",
          "      people: (rows) => sibyl.count(rows),",
          "      totalAge: (rows) => Sibyl.sum(rows, (row) => row.age),",
          "    },",
          "  )",
          "  .orderBy([(row) => row.people, \"desc\"], [(row) => row.department, \"asc\"])",
          "  .toArray();",
        ].join("\n"),
      };
      project.scripts = [script];
      const outcome = ScriptRunner.executeSync(script, project);
      assert(outcome.ok, "the script runs with sibyl: " + (outcome.error && outcome.error.message));
      assertEqual(outcome.result.columns, ["department", "people", "totalAge"], "the group columns are kept");
      assertEqual(outcome.result.rows, [["Sales", 2, 59], [null, 1, 50]], "sibyl groups and aggregates");

      const aliasScript = {
        name: "from-alias",
        code: "return from(tables[\"employees\"]).take(1).toArray();",
      };
      const alias = ScriptRunner.executeSync(aliasScript, project);
      assert(alias.ok, "the from alias runs: " + (alias.error && alias.error.message));
      assertEqual(alias.result.columns, ["name", "department", "age", "active"], "the row keeps its columns");
      assertEqual(alias.result.rows, [["Ana", "Sales", 31, true]], "from is the callable Sibyl entry point");
    });

    /* --- Cases T17: Import helpers and JSON/CSV export UI --------------- */

    SelfTests.add("When_ImportUtilityHelpersCalled_Expect_AccurateResults", () => {
      assert(isPlainObject({ a: 1 }), "plain object is true");
      assert(!isPlainObject(null) && !isPlainObject([1]) && !isPlainObject("x"), "null/array/string are not plain objects");
      assertEqual(quoteList(["a", "b"]), '"a", "b"', "quoteList formats names");

      const csv = splitCsvRows('\uFEFFa,b\n"hello\nworld","x""y"\n', ",");
      assertEqual(csv.errors.length, 0, "no CSV parse errors");
      assertEqual(csv.rows.length, 2, "2 logical rows");
      assertEqual(csv.rows[1].cells, ["hello\nworld", 'x"y'], "multiline and escaped quote preserved");

      assertEqual(maxIdValue([{ id: 3 }, { id: "7" }, { id: null }], "id"), 3, "maxIdValue ignores non-numeric ids");
      assertEqual(computeNextId([{ id: 3 }, { id: 7 }], "id"), 8, "computeNextId returns max + 1");
      assertEqual(computeNextId([], "id"), 1, "computeNextId starts at 1 for empty rows");
    });

    SelfTests.add("When_UiJsonExportCalledWithoutAndWithResults_Expect_StatusOrDownload", () => {
      const origLastQuery = UiQueries.lastResult;
      const origLastScript = UiScripts.lastResult;
      const origDownload = UiJsonExport.download;
      const downloaded = [];
      UiJsonExport.download = (result, baseName) => {
        downloaded.push({ result, baseName });
      };
      try {
        UiQueries.lastResult = null;
        UiJsonExport.exportQuery();
        assertEqual(document.getElementById("status").textContent, I18n.t("queries.jsonRunBeforeExport"), "warns when no query result");

        UiScripts.lastResult = null;
        UiJsonExport.exportScript();
        assertEqual(document.getElementById("status").textContent, I18n.t("scripts.jsonRunBeforeExport"), "warns when no script result");

        UiQueries.lastResult = { columns: ["a"], rows: [[1]] };
        UiJsonExport.exportQuery();
        assertEqual(downloaded.length, 1, "exportQuery invokes download when result exists");
      } finally {
        UiQueries.lastResult = origLastQuery;
        UiScripts.lastResult = origLastScript;
        UiJsonExport.download = origDownload;
      }
    });

    SelfTests.add("When_ScriptJsonButtonClickedOnce_Expect_OneDownload", async () => {
      const originalChunks = Utils.downloadChunks;
      const originalRun = Busy.run;
      const originalResult = UiScripts.lastResult;
      const originalScript = Ui.state.activeScript;
      const files = [];
      Utils.downloadChunks = (fileName) => {
        files.push(fileName);
      };
      Busy.run = (message, task) => task();
      try {
        // A click must reach one listener only: two would download the same
        // file twice, which the browser shows as a duplicate save/download.
        UiScripts.lastResult = { columns: ["a"], rows: [[1]] };
        Ui.state.activeScript = null;
        document.getElementById("btn-script-export-json").click();
        await Promise.resolve();
        await Promise.resolve();
        assertEqual(files.length, 1, "one click downloads the script JSON once");
        assertEqual(files[0], "script.json", "the downloaded file is the script JSON");
      } finally {
        UiScripts.lastResult = originalResult;
        Ui.state.activeScript = originalScript;
        Busy.run = originalRun;
        Utils.downloadChunks = originalChunks;
      }
    });

    /* --- Cases T18: Uncovered UI modules (Dashboard, Global, Status) --- */

    SelfTests.add("When_UiDashboardRendersAndFormats_Expect_AccurateMetrics", () => {
      assertEqual(UiDashboard.formatBytes(NaN), "—", "non-finite bytes");
      assertEqual(UiDashboard.formatBytes(512), "512 B", "bytes under 1 KB");
      assertEqual(UiDashboard.formatBytes(1536), "1.5 KB", "kilobytes with 1 decimal");
      assert(typeof UiDashboard.formatDate(Date.UTC(2025, 0, 15, 12, 0)) === "string", "formatDate returns string");

      const prevProject = Store.project;
      try {
        Store.project = buildSqlTestProject();
        UiDashboard.render();
        assertEqual(document.getElementById("dashboard-project-name").textContent, Store.project.name, "dashboard shows project name");
        assertEqual(document.getElementById("dashboard-app-version").textContent, APP_VERSION, "dashboard shows APP_VERSION");
      } finally {
        Store.project = prevProject;
        UiDashboard.render();
      }
    });

    SelfTests.add("When_UiGlobalButtonsClickedAndSetStatusCalled_Expect_ViewAndStatusUpdated", () => {
      document.getElementById("btn-import").click();
      assertEqual(document.getElementById("status").textContent, I18n.t("global.importStatus"), "import button sets status");

      document.getElementById("mark").click();
      assertEqual(document.getElementById("status").textContent, I18n.t("global.homeStatus"), "brand mark returns home");

      setStatus("custom status test");
      assertEqual(document.getElementById("status").textContent, "custom status test", "setStatus updates #status");
    });


    /* --- Cases T19: Format button (SQL and JavaScript) --- */

    SelfTests.add("When_SqlFormatterFormatsQuery_Expect_VerticalStructureAndParsable", () => {
      const sql = "SELECT a.id, b.name FROM a INNER JOIN b ON b.id = a.id "
        + "WHERE a.x = 1 AND b.y BETWEEN 1 AND 2 ORDER BY b.name DESC, a.id LIMIT 5";
      const formatted = SqlFormatter.format(sql);
      assertEqual(
        formatted,
        "SELECT\n  a.id,\n  b.name\nFROM\n  a\n  INNER JOIN b\n    ON b.id = a.id\n"
          + "WHERE\n  a.x = 1\n  AND b.y BETWEEN 1 AND 2\nORDER BY\n  b.name DESC,\n  a.id\nLIMIT\n  5",
        "one clause per line, its content indented and BETWEEN kept on one line",
      );
      assertEqual(SqlFormatter.format(formatted), formatted, "formatting twice does not change the text");
      const ast = new SqlParser(formatted).parse();
      assert(ast, "the formatted SQL still parses");
    });

    SelfTests.add("When_SqlFormatterFormatsPivotAndComments_Expect_ClausesAndCommentsKept", () => {
      const sql = "PIVOT FROM ventas AS v -- origen\nROWS v.estado COLUMNS v.metodo VALUES COUNT(*) AS n TOTALS ALL";
      const formatted = SqlFormatter.format(sql);
      assertEqual(
        formatted,
        "PIVOT\nFROM\n  ventas AS v -- origen\nROWS\n  v.estado\nCOLUMNS\n  v.metodo\n"
          + "VALUES\n  COUNT(*) AS n\nTOTALS\n  ALL",
        "the PIVOT clauses are vertical and the line comment stays",
      );
      assertEqual(SqlFormatter.format(formatted), formatted, "formatting twice does not change the PIVOT");
      const ast = new PivotParser(formatted).parse();
      assert(ast, "the formatted PIVOT still parses");
    });

    SelfTests.add("When_SqlFormatterFormatsPivotConcat_Expect_MeasureWithCommasKept", () => {
      const sql = "PIVOT FROM ventas ROWS ventas.estado COLUMNS ventas.metodo "
        + "VALUES CONCAT('existen ', COUNT(*), ' ventas') AS frase, SUM(importe) AS total TOTALS ALL";
      const formatted = SqlFormatter.format(sql);
      assertEqual(
        formatted,
        "PIVOT\nFROM\n  ventas\nROWS\n  ventas.estado\nCOLUMNS\n  ventas.metodo\n"
          + "VALUES\n  CONCAT('existen ', COUNT(*), ' ventas') AS frase,\n  SUM(importe) AS total\nTOTALS\n  ALL",
        "the commas inside CONCAT do not split the measure",
      );
      assertEqual(SqlFormatter.format(formatted), formatted, "formatting twice does not change the PIVOT");
      const ast = new PivotParser(formatted).parse();
      assertEqual(ast.values[0].root.kind, "concat", "the formatted measure is still CONCAT");
      assertEqual(ast.values[1].root.fn, "SUM", "and the next measure is still SUM");
    });

    SelfTests.add("When_JsFormatterFormatsScript_Expect_IndentedBlocksAndSameCode", () => {
      const code = "const rows=tables[\"t\"];return rows.map((row)=>{if(row.x>1){return {x:row.x};}return null;}).filter(Boolean);";
      const formatted = JsFormatter.format(code);
      assertEqual(
        formatted,
        "const rows = tables[\"t\"];\nreturn rows\n  .map((row) => {\n    if (row.x > 1) {\n"
          + "      return {\n        x: row.x\n      };\n    }\n    return null;\n  })\n  .filter(Boolean);",
        "one statement per line, one block per line and the call chain vertical",
      );
      assertEqual(JsFormatter.format(formatted), formatted, "formatting twice does not change the script");
      assertEqual(
        JsFormatter.tokenize(formatted).filter((token) => token.type !== "comment")
          .map((token) => token.raw).join("\u0000"),
        JsFormatter.tokenize(code).filter((token) => token.type !== "comment")
          .map((token) => token.raw).join("\u0000"),
        "the tokens are the same, so the script does the same",
      );
      new Function(formatted); // throws if the formatted script is not valid JavaScript
    });

    SelfTests.add("When_FormatQueryAndScriptButtonsClicked_Expect_FormattedAndSaved", () => {
      const before = {
        project: Utils.cloneJson(Store.project),
        dirty: Store.dirty,
        view: Ui.state.view,
        table: Ui.state.activeTable,
        query: Ui.state.activeQuery,
        script: Ui.state.activeScript,
      };
      Store.replaceProject({
        name: "format",
        tables: [],
        queries: [{ name: "compact", description: "", sql: "SELECT a, b FROM t WHERE x = 1 AND y = 2" }],
        scripts: [{ name: "compact-script", description: "", code: "const x=1;if(x){return x;}" }],
        settings: Utils.cloneJson(DEFAULT_SETTINGS),
      });

      UiQueries.select("compact");
      const queryEditor = document.getElementById("query-sql");
      queryEditor.value = "SELECT a, b FROM t WHERE x = 1 AND y = 2";
      document.getElementById("btn-format-query").click();
      const expectedSql = SqlFormatter.format("SELECT a, b FROM t WHERE x = 1 AND y = 2");
      assertEqual(queryEditor.value, expectedSql, "the query editor shows the formatted SQL");
      assertEqual(Store.project.queries[0].sql, expectedSql, "the project keeps the formatted SQL");
      assertEqual(
        document.getElementById("status").textContent,
        I18n.t("format.queryDone", { name: "compact" }),
        "the status bar says which query was formatted",
      );
      assertEqual(Store.dirty, true, "formatting marks the project as changed");

      UiScripts.select("compact-script");
      const scriptEditor = document.getElementById("script-code");
      scriptEditor.value = "const x=1;if(x){return x;}";
      document.getElementById("btn-format-script").click();
      const expectedCode = JsFormatter.format("const x=1;if(x){return x;}");
      assertEqual(scriptEditor.value, expectedCode, "the script editor shows the formatted code");
      assertEqual(Store.project.scripts[0].code, expectedCode, "the project keeps the formatted code");
      assertEqual(
        document.getElementById("status").textContent,
        I18n.t("format.scriptDone", { name: "compact-script" }),
        "the status bar says which script was formatted",
      );

      Store.replaceProject(before.project);
      Ui.state.activeTable = before.table;
      Ui.state.activeQuery = before.query;
      Ui.state.activeScript = before.script;
      Ui.showView(before.view);
      Ui.renderAll();
      Store.dirty = before.dirty;
      UiProject.updateDirtyIndicator();
    });
