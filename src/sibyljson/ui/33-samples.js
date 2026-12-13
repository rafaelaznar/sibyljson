/* sibyljson · ui · 33-samples */
"use strict";

    /* =====================================================================
       14 · EXAMPLE PROJECTS
       The example projects live under samples/ as plain files. Served over
       HTTP the page reads the chosen one with fetch; opened from file:// the
       browser cannot read it, so the system file window asks the user for the
       JSON. Loading one does not run its battery: the Tests button of the
       Samples & tests window starts it when the user asks for it.
       ===================================================================== */

    const UiSamples = {
      /** The three example projects, in the order of the buttons. */
      DOMAINS: ["education", "enterprise", "health"],

      /** The JSON file of each example, relative to the page. */
      FILES: {
        es: {
          education: "samples/es/educacion/pruebas-sql-educacion-es.json",
          enterprise: "samples/es/empresa/pruebas-sql-empresa-es.json",
          health: "samples/es/salud/pruebas-sql-salud-es.json",
        },
        en: {
          education: "samples/en/education/tests-sql-education-en.json",
          enterprise: "samples/en/enterprise/tests-sql-enterprise-en.json",
          health: "samples/en/health/tests-sql-health-en.json",
        },
      },

      /** The example of one domain in one language. */
      sampleFor(language, domain) {
        const path = UiSamples.FILES[language] && UiSamples.FILES[language][domain];
        if (!path) {
          return null;
        }
        return { language, domain, path, file: path.split("/").pop() };
      },

      /** Example of one domain, in the interface language when it exists. */
      sampleOf(domain) {
        const language = I18n.current === "en" ? "en" : "es";
        return UiSamples.sampleFor(language, domain) || UiSamples.sampleFor("es", domain);
      },

      /** The six examples: two languages and three domains. */
      all() {
        const samples = [];
        ["es", "en"].forEach((language) => {
          UiSamples.DOMAINS.forEach((domain) => {
            const sample = UiSamples.sampleFor(language, domain);
            if (sample) {
              samples.push(sample);
            }
          });
        });
        return samples;
      },

      /** True when the page is served over HTTP: only then can the browser
       *  read samples/ with fetch. From file:// it cannot. */
      isHttp() {
        return typeof location !== "undefined"
          && (location.protocol === "http:" || location.protocol === "https:");
      },

      /** Reads the JSON of an example from samples/. The request bypasses the
       *  HTTP cache: a sample edited in the repository must load its current
       *  version even when the browser still has an older copy. */
      async textOf(sample) {
        let response;
        try {
          response = await fetch(sample.path, { cache: "no-store" });
        } catch (err) {
          throw new Error(I18n.t("samples.fetchError", { file: sample.file, message: err.message }));
        }
        if (!response.ok) {
          throw new Error(I18n.t("samples.fetchError", {
            file: sample.file,
            message: "HTTP " + response.status,
          }));
        }
        return response.text();
      },

      /** Loads one example. Over HTTP it reads the file from samples/; from
       *  file:// the browser cannot read it, so the user chooses it in the
       *  system file window. */
      async load(domain) {
        const sample = UiSamples.sampleOf(domain);
        if (!sample) {
          await Dialogs.alert(I18n.t("samples.unavailable"));
          return false;
        }
        if (!UiSamples.isHttp()) {
          // There is no embedded copy: the user brings the JSON file.
          setStatus(I18n.t("samples.chooseFile", { file: sample.file }));
          await UiProject.open({ runTests: false });
          return false;
        }
        if (!(await UiProject.confirmDiscard(I18n.t("samples.loadAction")))) {
          setStatus(I18n.t("samples.loadCancelled"));
          return false;
        }
        try {
          return await Busy.run(I18n.t("busy.loadingSample"), async () => {
            const text = await UiSamples.textOf(sample);
            // A sample loads as a normal project but its battery is not run
            // yet: the user starts it from the Samples & tests window.
            const loaded = UiProject.openText(text, sample.file, { runTests: false });
            if (loaded) {
              // The sample is not a file the browser can overwrite: «Save
              // project» must ask for a destination again.
              UiProject.fileHandle = null;
              setStatus(I18n.t("samples.loaded", { name: Store.project.name }));
            }
            return loaded;
          });
        } catch (err) {
          await Dialogs.alert(I18n.t("samples.loadError", { name: sample.file, message: err.message }));
          return false;
        }
      },

      /** Wires the three example buttons of the Tests window. */
      bind() {
        UiSamples.DOMAINS.forEach((domain) => {
          document.getElementById("btn-sample-" + domain).addEventListener("click", () => UiSamples.load(domain));
        });
      },
    };
