/* sibylmarkdown · application (sibylmarkdown.html 15460-18933) */
/* ==========================================================================
   sibylmarkdown — reports in Markdown with sibyljson data
   Markdown editing, style templates, data embeds and export to Word / HTML.
   The SQL and script engines are the ones of sibyljson (embedded above).
   ========================================================================== */

(() => {
  'use strict';

  const TOAST_MS = 2200;
  const ENGINE = window.sibylmarkdownEngine || null;

  /* ------------------------------------------------------------------------
     Font stacks. Word and the browser both read the first available family.
     ------------------------------------------------------------------------ */

  const FONT_SERIF = 'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, "Times New Roman", serif';
  const FONT_GEORGIA = 'Georgia, "Times New Roman", serif';
  const FONT_GARAMOND = '"EB Garamond", Garamond, "Book Antiqua", "Palatino Linotype", serif';
  const FONT_CHARTER = 'Charter, "Bitstream Charter", "Sitka Text", Cambria, Georgia, serif';
  const FONT_HUMANIST = 'Optima, Candara, "Gill Sans", "Gill Sans MT", "Trebuchet MS", sans-serif';
  const FONT_GROTESK = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const FONT_VERDANA = 'Verdana, Geneva, Tahoma, sans-serif';
  const FONT_MONO = '"SFMono-Regular", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace';
  const FONT_CONSOLAS = 'Consolas, "Liberation Mono", Menlo, monospace';
  const FONT_COURIER = '"Courier New", Courier, monospace';
  const FONT_PLEX = '"IBM Plex Mono", "DejaVu Sans Mono", "Courier New", monospace';

  const FONT_OPTIONS = [
    { label: 'Georgia', css: FONT_GEORGIA },
    { label: 'Iowan / Palatino', css: FONT_SERIF },
    { label: 'Garamond', css: FONT_GARAMOND },
    { label: 'Charter / Cambria', css: FONT_CHARTER },
    { label: 'Optima / Candara', css: FONT_HUMANIST },
    { label: 'Helvetica / Arial', css: FONT_GROTESK },
    { label: 'Verdana', css: FONT_VERDANA },
  ];

  const MONO_OPTIONS = [
    { label: 'JetBrains / Menlo', css: FONT_MONO },
    { label: 'Consolas', css: FONT_CONSOLAS },
    { label: 'IBM Plex Mono', css: FONT_PLEX },
    { label: 'Courier', css: FONT_COURIER },
  ];

  /* Heading size ratios relative to the base size. */
  const HEADING_RATIOS = [2, 1.55, 1.28, 1.12, 1, 0.9];
  const HEADING_PT_RATIOS = [2, 1.55, 1.28, 1.12, 1, 0.92];

  /* Editor text size bounds, in pixels. */
  const EDITOR_FONT_MIN = 9;
  const EDITOR_FONT_MAX = 22;
  const EDITOR_FONT_STEP = 1;
  const EDITOR_FONT_DEFAULT = 12;

  const DEFAULT_TEMPLATE = Object.freeze({
    preset: 'minimal',
    bodyFont: FONT_SERIF,
    baseSize: 15,
    lineHeight: 1.55,
    paraSpacing: 0.7,
    textAlign: 'left',
    linkColor: '#1a4f8a',
    headingFont: 'inherit',
    headingColor: '#111111',
    headingWeight: 700,
    headingScale: 1,
    headingCase: 'normal',
    numberHeadings: false,
    numberDepth: 3,
    numberStyle: 'decimal',
    monoFont: FONT_MONO,
    codeBg: '#f2f2f2',
    tableSize: 0.95,
    tablePadding: 0.45,
    tableHeadBg: '#f2f2f2',
    tableHeadColor: '#111111',
    tableHeadWeight: 600,
    pageSize: 'A4',
    pageMargin: 22,
  });

  const PRESETS = {
    minimal: {
      bodyFont: FONT_SERIF, baseSize: 15, lineHeight: 1.55, paraSpacing: 0.7,
      textAlign: 'left', headingFont: 'inherit', headingWeight: 700, headingScale: 1,
      headingCase: 'normal', numberHeadings: false, numberDepth: 3, numberStyle: 'decimal', monoFont: FONT_MONO,
      pageSize: 'A4', pageMargin: 22,
    },
    report: {
      bodyFont: FONT_HUMANIST, baseSize: 14, lineHeight: 1.5, paraSpacing: 0.6,
      textAlign: 'justify', headingFont: 'inherit', headingWeight: 700, headingScale: 0.95,
      headingCase: 'normal', numberHeadings: true, numberDepth: 3, numberStyle: 'decimal', monoFont: FONT_CONSOLAS,
      pageSize: 'A4', pageMargin: 25,
    },
    book: {
      bodyFont: FONT_GARAMOND, baseSize: 16, lineHeight: 1.75, paraSpacing: 0.35,
      textAlign: 'justify', headingFont: FONT_GARAMOND, headingWeight: 600, headingScale: 1.05,
      headingCase: 'normal', numberHeadings: true, numberDepth: 2, numberStyle: 'decimal', monoFont: FONT_COURIER,
      pageSize: 'A4', pageMargin: 24,
    },
    modern: {
      bodyFont: FONT_GROTESK, baseSize: 15, lineHeight: 1.65, paraSpacing: 1,
      textAlign: 'left', headingFont: FONT_GROTESK, headingWeight: 800, headingScale: 1.1,
      headingCase: 'uppercase', numberHeadings: false, numberDepth: 3, numberStyle: 'decimal', monoFont: FONT_PLEX,
      pageSize: 'Letter', pageMargin: 20,
    },
  };

  /* ------------------------------------------------------------------------
     Interface translations.
     ------------------------------------------------------------------------ */

  const I18N = {
    es: {
      'mode.group': 'Modo de vista',
      'mode.editor': 'Editor',
      'mode.split': 'Dividida',
      'mode.preview': 'Vista previa',
      'sync.group': 'Sincronizar paneles',
      'sync.left': 'Fijar la izquierda y mostrar su texto en la derecha',
      'sync.right': 'Fijar la derecha y mostrar su texto en la izquierda',
      'toolbar.language': 'Idioma',
      'toolbar.data': 'Datos',
      'toolbar.outline': 'Índice',
      'toolbar.template': 'Plantilla',
      'toolbar.theme': 'Tema',
      'theme.heading': 'Apariencia de la interfaz',
      'theme.hint': 'Se aplica solo a esta sesión; no se guarda nada ni cambia el informe.',
      'toolbar.themeTip': 'Tema de color de la interfaz (se aplica a esta sesión)',
      'theme.light': 'Claro',
      'theme.dark': 'Oscuro',
      'theme.sepia': 'Sepia',
      'theme.ocean': 'Océano',
      'theme.forest': 'Bosque',
      'theme.changed': 'Tema: {name}.',
      'dialog.confirmTitle': 'Confirmar',
      'dialog.accept': 'Aceptar',
      'dialog.cancel': 'Cancelar',
      'action.open': 'Abrir informe',
      'action.save': 'Guardar',
      'action.saveAs': 'Guardar como',
      'action.bold': 'Negrita',
      'action.italic': 'Cursiva',
      'action.strikethrough': 'Tachado',
      'action.heading': 'Encabezado',
      'action.inlineCode': 'Código',
      'action.blockquote': 'Cita',
      'action.link': 'Enlace',
      'action.listUnordered': 'Lista con viñetas',
      'action.listOrdered': 'Lista numerada',
      'action.smartTable': 'Tabla inteligente',
      'action.fontDecrease': 'Menor',
      'action.fontIncrease': 'Mayor',
      'action.exportWord': 'Exportar a Word',
      'action.exportHtml': 'Exportar HTML',
      'action.exportMarkdown': 'Descargar .md',
      'editor.label': 'Editor de Markdown',
      'editor.placeholder': 'Escribe el informe en Markdown aquí…',
      'panel.title': 'Plantilla de estilo',
      'panel.close': 'Cerrar',
      'panel.preset': 'Ajuste predefinido',
      'panel.typography': 'Texto del cuerpo',
      'panel.bodyFont': 'Tipografía',
      'panel.baseSize': 'Tamaño base',
      'panel.lineHeight': 'Interlineado',
      'panel.paraSpacing': 'Espacio entre párrafos',
      'panel.textAlign': 'Alineación',
      'panel.alignLeft': 'Izquierda',
      'panel.alignJustify': 'Justificado',
      'panel.linkColor': 'Color de enlaces',
      'panel.headings': 'Títulos',
      'panel.headingFont': 'Tipografía',
      'panel.headingMatch': 'Igual que el cuerpo',
      'panel.headingColor': 'Color',
      'panel.headingWeight': 'Grosor',
      'panel.headingScale': 'Escala',
      'panel.headingCase': 'Mayúsculas',
      'panel.caseNormal': 'Normal',
      'panel.caseUpper': 'Mayúsculas',
      'panel.caseSmallCaps': 'Versalitas',
      'panel.numberHeadings': 'Numerar títulos',
      'panel.numberDepth': 'Profundidad',
      'panel.numberStyle': 'Estilo de numeración',
      'panel.code': 'Código',
      'panel.monoFont': 'Tipografía monoespaciada',
      'panel.codeBg': 'Fondo',
      'panel.tables': 'Tablas',
      'panel.tableHeadBg': 'Fondo de cabecera',
      'panel.tableHeadColor': 'Color de texto de cabecera',
      'panel.tableHeadWeight': 'Grosor de cabecera',
      'panel.tableSize': 'Tamaño de texto',
      'panel.tablePadding': 'Márgenes de celda',
      'panel.page': 'Página y exportación',
      'panel.pageSize': 'Tamaño de papel',
      'panel.pageMargin': 'Margen',
      'panel.reset': 'Restablecer plantilla',
      'outline.title': 'Índice',
      'outline.depth': 'Mostrar hasta nivel',
      'outline.empty': 'Aún no hay títulos',
      'status.words': 'palabras',
      'status.chars': 'caracteres',
      'status.reading': 'min de lectura',
      'status.template': 'Plantilla',
      'status.noData': 'sin datos',
      'data.title': 'Datos de sibyljson',
      'data.load': 'Cargar JSON de sibyljson',
      'data.clear': 'Quitar datos',
      'data.empty': 'Carga un archivo JSON de proyecto de sibyljson para poder insertar sus tablas, consultas y scripts en el informe.',
      'data.tables': 'Tablas',
      'data.queries': 'Consultas',
      'data.scripts': 'Scripts',
      'data.queriesAndScripts': 'Consultas y scripts',
      'data.searchPlaceholder': 'Buscar por nombre, descripción o palabras clave…',
      'data.helpIntro': 'Haz clic en un elemento para insertar su grid en el cursor:',
      'data.helpOptionsLead': 'Opciones:',
      'data.helpHeadersLead': 'Títulos de columnas:',
      'data.helpFormatLead': 'Formato:',
      'data.helpHighlightLead': 'Destacar:',
      'data.helpTotalsLead': 'Totales al pie:',
      'data.helpTotalsNote': 'Se calculan sobre las filas mostradas.',
      'data.noResults': 'Ningún elemento coincide con la búsqueda.',
      'data.noFolder': 'Sin carpeta',
      'toast.noSelection': 'Selecciona primero algo de texto',
      'toast.exported': 'Archivo exportado',
      'toast.word': 'Documento de Word exportado',
      'toast.saved': 'Documento guardado',
      'toast.opened': 'Archivo abierto',
      'toast.openError': 'No se pudo abrir el archivo. Consulta la consola para más detalles.',
      'toast.saveError': 'No se pudo guardar el documento. Consulta la consola para más detalles.',
      'toast.reset': 'Plantilla restablecida',
      'toast.dataLoaded': 'Datos cargados: {name}',
      'toast.dataCleared': 'Datos quitados',
      'toast.dataError': 'No se pudo cargar el proyecto de sibyljson',
      'toast.embedInserted': 'Grid insertado en el informe',
      'toast.exportError': 'No se pudo exportar. Consulta la consola para más detalles.',
      'confirm.tableHeader': '¿La primera línea contiene las cabeceras de columna?',
      'table.columnPrefix': 'Columna',
      'empty.preview': 'Empieza a escribir para ver la vista previa.',
      'preset.minimal': 'Minimalista',
      'preset.report': 'Informe',
      'preset.book': 'Libro',
      'preset.modern': 'Moderno',
      'preset.custom': 'Personalizada',
      'embed.loading': 'Cargando datos…',
      'embed.noDataTitle': 'Sin datos',
      'embed.noData': 'Carga un proyecto de sibyljson para resolver esta inserción.',
      'embed.notFoundTitle': 'No encontrado',
      'embed.notFound': 'No existe {kind} «{name}» en el proyecto cargado.',
      'embed.queryError': 'Error en la consulta',
      'embed.scriptError': 'Error en el script',
      'embed.errorTitle': 'No se pudo generar el grid',
      'embed.kindTable': 'Tabla',
      'embed.kindQuery': 'Consulta',
      'embed.kindScript': 'Script',
      'embed.showing': 'Mostrando {shown} de {total} filas.',
      'embed.total.sum': 'Suma',
      'embed.total.count': 'Recuento',
      'embed.total.avg': 'Media',
    },
    en: {
      'mode.group': 'View mode',
      'mode.editor': 'Editor',
      'mode.split': 'Split',
      'mode.preview': 'Preview',
      'sync.group': 'Sync panels',
      'sync.left': 'Keep the left panel fixed and show its text on the right',
      'sync.right': 'Keep the right panel fixed and show its text on the left',
      'toolbar.language': 'Language',
      'toolbar.data': 'Data',
      'toolbar.outline': 'Contents',
      'toolbar.template': 'Template',
      'toolbar.theme': 'Theme',
      'theme.heading': 'Interface appearance',
      'theme.hint': 'It applies to this session only; nothing is saved and the report is unchanged.',
      'toolbar.themeTip': 'Colour theme of the interface (applies to this session)',
      'theme.light': 'Light',
      'theme.dark': 'Dark',
      'theme.sepia': 'Sepia',
      'theme.ocean': 'Ocean',
      'theme.forest': 'Forest',
      'theme.changed': 'Theme: {name}.',
      'dialog.confirmTitle': 'Confirm',
      'dialog.accept': 'Accept',
      'dialog.cancel': 'Cancel',
      'action.open': 'Open report',
      'action.save': 'Save',
      'action.saveAs': 'Save as',
      'action.bold': 'Bold',
      'action.italic': 'Italic',
      'action.strikethrough': 'Strikethrough',
      'action.heading': 'Heading',
      'action.inlineCode': 'Code',
      'action.blockquote': 'Quote',
      'action.link': 'Link',
      'action.listUnordered': 'Bulleted list',
      'action.listOrdered': 'Numbered list',
      'action.smartTable': 'Smart table',
      'action.fontDecrease': 'Smaller',
      'action.fontIncrease': 'Larger',
      'action.exportWord': 'Export to Word',
      'action.exportHtml': 'Export HTML',
      'action.exportMarkdown': 'Download .md',
      'editor.label': 'Markdown editor',
      'editor.placeholder': 'Write the report in Markdown here…',
      'panel.title': 'Style template',
      'panel.close': 'Close',
      'panel.preset': 'Preset',
      'panel.typography': 'Body text',
      'panel.bodyFont': 'Font family',
      'panel.baseSize': 'Base size',
      'panel.lineHeight': 'Line height',
      'panel.paraSpacing': 'Paragraph spacing',
      'panel.textAlign': 'Alignment',
      'panel.alignLeft': 'Left',
      'panel.alignJustify': 'Justified',
      'panel.linkColor': 'Link color',
      'panel.headings': 'Headings',
      'panel.headingFont': 'Font family',
      'panel.headingMatch': 'Match body text',
      'panel.headingColor': 'Color',
      'panel.headingWeight': 'Weight',
      'panel.headingScale': 'Scale',
      'panel.headingCase': 'Letter case',
      'panel.caseNormal': 'Normal',
      'panel.caseUpper': 'Uppercase',
      'panel.caseSmallCaps': 'Small caps',
      'panel.numberHeadings': 'Number headings',
      'panel.numberDepth': 'Numbering depth',
      'panel.numberStyle': 'Numbering style',
      'panel.code': 'Code',
      'panel.monoFont': 'Monospace font',
      'panel.codeBg': 'Background',
      'panel.tables': 'Tables',
      'panel.tableHeadBg': 'Header background',
      'panel.tableHeadColor': 'Header text color',
      'panel.tableHeadWeight': 'Header weight',
      'panel.tableSize': 'Text size',
      'panel.tablePadding': 'Cell padding',
      'panel.page': 'Page & export',
      'panel.pageSize': 'Paper size',
      'panel.pageMargin': 'Margin',
      'panel.reset': 'Reset template',
      'outline.title': 'Contents',
      'outline.depth': 'Show up to level',
      'outline.empty': 'No headings yet',
      'status.words': 'words',
      'status.chars': 'characters',
      'status.reading': 'min read',
      'status.template': 'Template',
      'status.noData': 'no data',
      'data.title': 'sibyljson data',
      'data.load': 'Load sibyljson JSON',
      'data.clear': 'Clear data',
      'data.empty': 'Load a sibyljson project JSON file to insert its tables, queries and scripts into the report.',
      'data.tables': 'Tables',
      'data.queries': 'Queries',
      'data.scripts': 'Scripts',
      'data.queriesAndScripts': 'Queries and scripts',
      'data.searchPlaceholder': 'Search by name, description or keywords…',
      'data.helpIntro': 'Click an item to insert its grid at the cursor:',
      'data.helpOptionsLead': 'Options:',
      'data.helpHeadersLead': 'Column headers:',
      'data.helpFormatLead': 'Format:',
      'data.helpHighlightLead': 'Highlight:',
      'data.helpTotalsLead': 'Totals at the foot:',
      'data.helpTotalsNote': 'They are calculated over the rows shown.',
      'data.noResults': 'No item matches the search.',
      'data.noFolder': 'Unfiled',
      'toast.noSelection': 'Select some text first',
      'toast.exported': 'File exported',
      'toast.word': 'Word document exported',
      'toast.saved': 'Document saved',
      'toast.opened': 'File opened',
      'toast.openError': 'Could not open the file. Check the console for details.',
      'toast.saveError': 'Could not save the document. Check the console for details.',
      'toast.reset': 'Template reset',
      'toast.dataLoaded': 'Data loaded: {name}',
      'toast.dataCleared': 'Data cleared',
      'toast.dataError': 'Could not load the sibyljson project',
      'toast.embedInserted': 'Grid inserted into the report',
      'toast.exportError': 'Export failed. Check the console for details.',
      'confirm.tableHeader': 'Does the first line contain the column headers?',
      'table.columnPrefix': 'Column',
      'empty.preview': 'Start typing to see the preview.',
      'preset.minimal': 'Minimal',
      'preset.report': 'Report',
      'preset.book': 'Book',
      'preset.modern': 'Modern',
      'preset.custom': 'Custom',
      'embed.loading': 'Loading data…',
      'embed.noDataTitle': 'No data',
      'embed.noData': 'Load a sibyljson project to resolve this embed.',
      'embed.notFoundTitle': 'Not found',
      'embed.notFound': 'There is no {kind} “{name}” in the loaded project.',
      'embed.queryError': 'Query error',
      'embed.scriptError': 'Script error',
      'embed.errorTitle': 'Could not build the grid',
      'embed.kindTable': 'Table',
      'embed.kindQuery': 'Query',
      'embed.kindScript': 'Script',
      'embed.showing': 'Showing {shown} of {total} rows.',
      'embed.total.sum': 'Sum',
      'embed.total.count': 'Count',
      'embed.total.avg': 'Average',
    },
  };

  /* ------------------------------------------------------------------------
     Sample document.
     ------------------------------------------------------------------------ */

  const SAMPLE_MARKDOWN = `# Informe sibylmarkdown

**sibylmarkdown** sirve para escribir informes en Markdown y embeber en ellos los
resultados de las tablas, consultas y scripts de un proyecto de **sibyljson**.
El resultado se ve en la vista previa y se exporta a Word o HTML con el mismo
estilo de la plantilla.

## 1. Escribir el informe

Escribe a la izquierda. La vista previa se actualiza sola. Con la barra superior
puedes dar formato, cambiar la plantilla, numerar los títulos y exportar.

> Un informe debe poder leerse sin abrir el programa que lo generó.

## 2. Cargar los datos

1. Pulsa **Datos** en la barra superior.
2. Elige **Cargar JSON de sibyljson** y abre el archivo del proyecto.
3. Haz clic en una tabla, una consulta o un script para insertar su grid.

## 3. Insertar un grid

Cada inserción es una línea con esta forma:

\`\`\`markdown
{{table:Nombre de la tabla}}
{{query:Nombre de la consulta}}
{{script:Nombre del script}}
\`\`\`

Se pueden añadir opciones separadas por barras verticales:

\`\`\`markdown
{{query:Ventas por año|rows:20|title:Ventas del último año|format:total=#,##0.00 €|totals:sum(total)=Total facturado;avg(total)=Ticket medio}}
{{table:Clientes|columns:nombre,ciudad,fecha_alta|headers:nombre=Cliente;ciudad=Ciudad;fecha_alta=Alta|format:fecha_alta=dd/MM/yyyy|highlight:rows=1;cols=3|rows:0}}
\`\`\`

- \`rows:20\` muestra como máximo 20 filas (por defecto, 100).
- \`rows:0\` muestra todas las filas.
- \`title:…\` cambia el rótulo del grid; \`title:none\` lo oculta.
- \`columns:a,b\` muestra solo esas columnas, en ese orden.
- \`headers:columna=Título\` cambia el título visible de una columna en el informe.
- \`highlight:rows=1,3;cols=2,4\` resalta con color de fondo las filas y columnas indicadas (índices desde 1).
- \`format:columna=máscara\` formatea una columna: \`#,##0.00\`, \`#.##0,00\`, \`0.0 %\`, \`dd/MM/yyyy\`, etc.
- \`countFormat:máscara\` formatea los recuentos de los totales.
- \`totals:sum(columna)=Título;avg(columna)=Título\` añade filas de totales solo para las columnas indicadas, con su título y la función usada. \`totals\`, \`totals:sum\`, \`totals:count\`, \`totals:avg\` y \`totals:sum,count,avg\` siguen funcionando.

## 4. Exportar

Desde **Plantilla** puedes descargar el informe en Word, en HTML o en Markdown.
En Word y en HTML los grids se exportan como tablas normales del documento; el
archivo \`.md\` conserva las inserciones para poder seguir editándolo en
sibylmarkdown.
`;

  /* ------------------------------------------------------------------------
     Small utilities.
     ------------------------------------------------------------------------ */

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  /* ------------------------------------------------------------------------
     Colour themes and the program's own question window.
     The theme is a preference of the interface, not part of the report: it is
     kept in memory for the session and applied to the root. Nothing is stored.
     ------------------------------------------------------------------------ */

  const THEME_LIST = [
    { id: 'claro', label: 'theme.light' },
    { id: 'oscuro', label: 'theme.dark' },
    { id: 'sepia', label: 'theme.sepia' },
    { id: 'oceano', label: 'theme.ocean' },
    { id: 'bosque', label: 'theme.forest' },
  ];

  const Theme = {
    current: 'claro',

    isValid(id) {
      return THEME_LIST.some((theme) => theme.id === id);
    },

    load() {
      Theme.apply('claro', { quiet: true });
    },

    bind() {
      const select = $('#theme-select');
      if (!select) {
        return;
      }
      Theme.sync();
      select.addEventListener('change', () => Theme.apply(select.value));
    },

    sync() {
      const select = $('#theme-select');
      if (!select) {
        return;
      }
      const current = Theme.current;
      select.textContent = '';
      THEME_LIST.forEach((theme) => {
        const option = document.createElement('option');
        option.value = theme.id;
        option.textContent = t(theme.label);
        select.appendChild(option);
      });
      select.value = current;
    },

    apply(id, options) {
      Theme.current = Theme.isValid(id) ? id : 'claro';
      if (Theme.current === 'claro') {
        delete document.documentElement.dataset.theme;
      } else {
        document.documentElement.dataset.theme = Theme.current;
      }
      const select = $('#theme-select');
      if (select) {
        select.value = Theme.current;
      }
      if (options && options.quiet) {
        return;
      }
      const theme = THEME_LIST.find((item) => item.id === Theme.current);
      showToast(t('theme.changed', { name: t(theme.label) }));
    },
  };

  /** Confirmation window of the program: the browser's confirm is not used. */
  const Dialog = {
    pending: null,

    bind() {
      $('#dlg-ask-accept').addEventListener('click', () => Dialog.finish(true));
      $('#dlg-ask-cancel').addEventListener('click', () => Dialog.finish(false));
      $('#dlg-ask').addEventListener('cancel', (event) => {
        // Esc answers no and closes, as the browser's confirm did.
        event.preventDefault();
        Dialog.finish(false);
      });
    },

    confirm(message) {
      return new Promise((resolve) => {
        const dialog = $('#dlg-ask');
        if (dialog.open) {
          Dialog.finish(false);
        }
        Dialog.pending = resolve;
        $('#dlg-ask-titulo').textContent = t('dialog.confirmTitle');
        $('#dlg-ask-message').textContent = String(message);
        dialog.showModal();
        $('#dlg-ask-accept').focus();
      });
    },

    finish(accepted) {
      const dialog = $('#dlg-ask');
      const resolve = Dialog.pending;
      Dialog.pending = null;
      if (dialog.open) {
        dialog.close();
      }
      if (resolve) {
        resolve(accepted);
      }
    },
  };

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const round = (value, decimals = 2) => Number(value.toFixed(decimals));

  const debounce = (callback, wait = 150) => {
    let timer = 0;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => callback(...args), wait);
    };
  };

  const slugify = (text) =>
    (text || 'informe')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'informe';

  const escapeHtml = (text) =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const escapeAttr = (text) => escapeHtml(text).replace(/"/g, '&quot;');

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const t = (key, params) => {
    let message = I18N[state.lang] && I18N[state.lang][key];
    if (message === undefined) {
      message = I18N.en[key];
    }
    if (message === undefined) {
      return key;
    }
    if (!params) {
      return message;
    }
    return message.replace(/\{(\w+)\}/g, (whole, name) => (
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : whole
    ));
  };

  const rowsLabel = (count) => (state.lang === 'es'
    ? `${count} fila${count === 1 ? '' : 's'}`
    : `${count} row${count === 1 ? '' : 's'}`);

  /* ------------------------------------------------------------------------
     Markdown rendering and sanitisation.
     ------------------------------------------------------------------------ */

  const sanitizeHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const blocked = 'script,style,iframe,object,embed,form,link,meta,base';
    doc.querySelectorAll(blocked).forEach((node) => node.remove());
    doc.querySelectorAll('*').forEach((node) => {
      Array.from(node.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = attr.value.trim().toLowerCase();
        const isHandler = name.startsWith('on');
        const isScriptUrl = (name === 'href' || name === 'src') && value.startsWith('javascript:');
        if (isHandler || isScriptUrl) {
          node.removeAttribute(attr.name);
        }
      });
    });
    return doc.body.innerHTML;
  };

  const toRoman = (value) => {
    const table = [
      [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
      [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
    ];
    let remaining = value;
    let output = '';
    table.forEach(([amount, symbol]) => {
      while (remaining >= amount) {
        output += symbol;
        remaining -= amount;
      }
    });
    return output;
  };

  const toAlpha = (value) => {
    let remaining = value;
    let output = '';
    while (remaining > 0) {
      const rest = (remaining - 1) % 26;
      output = String.fromCharCode(65 + rest) + output;
      remaining = Math.floor((remaining - 1) / 26);
    }
    return output;
  };

  const NUMBER_STYLES = Object.freeze({
    decimal: (parts) => parts.join('.'),
    'decimal-trailing': (parts) => `${parts.join('.')}.`,
    paren: (parts) => `${parts.join('.')})`,
    outline: (parts) => parts
      .map((value, index) => {
        const level = index + 1;
        if (level === 1) {
          return toRoman(value);
        }
        if (level === 2) {
          return toAlpha(value);
        }
        if (level === 4) {
          return toAlpha(value).toLowerCase();
        }
        if (level === 5) {
          return toRoman(value).toLowerCase();
        }
        return String(value);
      })
      .join('.'),
  });

  const formatHeadingNumber = (counters, level, style) => {
    const parts = counters.slice(0, level);
    const formatter = NUMBER_STYLES[style] || NUMBER_STYLES.decimal;
    return formatter(parts);
  };

  const numberHeadings = (root, depth, style = 'decimal') => {
    const counters = [0, 0, 0, 0, 0, 0];
    root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
      const level = Number(heading.tagName.charAt(1));
      counters[level - 1] += 1;
      for (let i = level; i < counters.length; i += 1) {
        counters[i] = 0;
      }
      if (level > depth) {
        return;
      }
      const label = formatHeadingNumber(counters, level, style);
      const span = document.createElement('span');
      span.className = 'h-num';
      span.textContent = `${label}\u00a0\u00a0`;
      heading.prepend(span);
    });
  };

  const renderDocument = (markdown, template, withLines = false, lineMap = null) => {
    const tokens = marked.lexer(markdown || '');
    const parts = [];
    /* The preview markdown may have extra lines around embeds. `lineMap`
       translates its lines back to the lines of the document the user edits. */
    const sourceLine = (line) => {
      if (!lineMap) {
        return line;
      }
      if (line < lineMap.length) {
        return lineMap[line];
      }
      return lineMap.length > 0 ? lineMap[lineMap.length - 1] + 1 : 0;
    };
    let line = 0;
    tokens.forEach((token) => {
      const span = token.raw ? (token.raw.match(/\n/g) || []).length : 0;
      if (token.type !== 'space') {
        const block = document.createElement('div');
        block.innerHTML = sanitizeHtml(marked.parser([token]));
        const first = block.firstElementChild;
        if (first) {
          if (withLines) {
            const start = sourceLine(line);
            const end = Math.max(start + 1, sourceLine(line + Math.max(1, span)));
            first.dataset.line = String(start);
            first.dataset.lineEnd = String(end);
          }
          parts.push(block.innerHTML);
        }
      }
      line += span;
    });
    const holder = document.createElement('div');
    holder.innerHTML = parts.join('');
    if (template.numberHeadings) {
      numberHeadings(holder, template.numberDepth, template.numberStyle);
    }
    return holder.innerHTML;
  };

  /* ------------------------------------------------------------------------
     State.
     ------------------------------------------------------------------------ */

  const state = {
    content: SAMPLE_MARKDOWN,
    title: 'Informe',
    mode: 'split',
    lang: 'es',
    editorFontSize: EDITOR_FONT_DEFAULT,
    outlineDepth: 3,
    fileName: '',
    template: { ...DEFAULT_TEMPLATE },
    project: null,
    projectFile: '',
  };

  let toastTimer = 0;
  let currentFileHandle = null;
  /* Scroll position we have just set on a panel: its scroll event must not
     trigger the reverse alignment. Long documents can delay that event. */
  const programmaticScroll = { editor: null, preview: null };
  let renderGeneration = 0;
  let embedCache = new Map();

  /* ------------------------------------------------------------------------
     Persistence.
     The working session lives in memory only: the philosophy of the project
     forbids local storage. A report is kept with the Open/Save buttons.
     ------------------------------------------------------------------------ */

  /* ------------------------------------------------------------------------
     Cached elements.
     ------------------------------------------------------------------------ */

  const el = {};

  const cacheDom = () => {
    el.app = $('.app');
    el.editor = $('#editor');
    el.preview = $('#preview');
    el.previewPane = $('.pane-preview');
    el.syncLeft = $('#sync-left');
    el.syncRight = $('#sync-right');
    el.langSelect = $('#lang-select');
    el.templateToggle = $('#template-toggle');
    el.panel = $('#template-panel');
    el.panelClose = $('#panel-close');
    el.outlineToggle = $('#outline-toggle');
    el.outlinePanel = $('#outline-panel');
    el.outlineClose = $('#outline-close');
    el.outlineList = $('#outline-list');
    el.outlineDepth = $('#outline-depth');
    el.dataToggle = $('#data-toggle');
    el.dataPanel = $('#data-panel');
    el.dataClose = $('#data-close');
    el.dataLoad = $('#data-load');
    el.dataClear = $('#data-clear');
    el.dataEmpty = $('#data-empty');
    el.dataLoaded = $('#data-loaded');
    el.dataName = $('#data-name');
    el.dataCountTables = $('#data-count-tables');
    el.dataCountQueries = $('#data-count-queries');
    el.dataCountScripts = $('#data-count-scripts');
    el.dataSearch = $('#data-search');
    el.dataGroups = $('#data-groups');
    el.dataErrors = $('#data-errors');
    el.scrim = $('#scrim');
    el.toast = $('#toast');
    el.statWords = $('#stat-words');
    el.statChars = $('#stat-chars');
    el.statReading = $('#stat-reading');
    el.statTemplate = $('#stat-template');
    el.statFile = $('#stat-file');
    el.statData = $('#stat-data');
    el.controls = {
      preset: $('#tpl-preset'),
      bodyFont: $('#tpl-body-font'),
      headingFont: $('#tpl-heading-font'),
      monoFont: $('#tpl-mono-font'),
      baseSize: $('#tpl-base-size'),
      lineHeight: $('#tpl-line-height'),
      paraSpacing: $('#tpl-para-spacing'),
      align: $('#tpl-align'),
      linkColor: $('#tpl-link-color'),
      headingColor: $('#tpl-heading-color'),
      headingWeight: $('#tpl-heading-weight'),
      headingScale: $('#tpl-heading-scale'),
      headingCase: $('#tpl-heading-case'),
      numberHeadings: $('#tpl-number-headings'),
      numberDepth: $('#tpl-number-depth'),
      numberStyle: $('#tpl-number-style'),
      codeBg: $('#tpl-code-bg'),
      tableHeadBg: $('#tpl-table-head-bg'),
      tableHeadColor: $('#tpl-table-head-color'),
      tableHeadWeight: $('#tpl-table-head-weight'),
      tableSize: $('#tpl-table-size'),
      tablePadding: $('#tpl-table-padding'),
      pageSize: $('#tpl-page-size'),
      pageMargin: $('#tpl-page-margin'),
    };
    el.outputs = {
      baseSize: $('#out-base-size'),
      lineHeight: $('#out-line-height'),
      paraSpacing: $('#out-para-spacing'),
      headingWeight: $('#out-heading-weight'),
      headingScale: $('#out-heading-scale'),
      numberDepth: $('#out-number-depth'),
      tableHeadWeight: $('#out-table-head-weight'),
      tableSize: $('#out-table-size'),
      tablePadding: $('#out-table-padding'),
      pageMargin: $('#out-page-margin'),
    };
    el.exportWord = $('#export-word');
    el.exportHtml = $('#export-html');
    el.exportMd = $('#export-md');
    el.open = $('#open-document');
    el.openFileInput = $('#open-file-input');
    el.openDataInput = $('#open-data-input');
    el.save = $('#save-document');
    el.saveAs = $('#save-as-document');
    el.listUnordered = $('#list-unordered');
    el.listOrdered = $('#list-ordered');
    el.smartTable = $('#smart-table');
    el.mdBold = $('#md-bold');
    el.mdItalic = $('#md-italic');
    el.mdStrike = $('#md-strike');
    el.mdHeading = $('#md-heading');
    el.mdCode = $('#md-code');
    el.mdQuote = $('#md-quote');
    el.mdLink = $('#md-link');
    el.editorFontDecrease = $('#editor-font-decrease');
    el.editorFontIncrease = $('#editor-font-increase');
    el.reset = $('#tpl-reset');
  };

  /* ------------------------------------------------------------------------
     Localisation and view modes.
     ------------------------------------------------------------------------ */

  const applyLanguage = () => {
    document.documentElement.lang = state.lang;
    if (ENGINE && ENGINE.I18n) {
      ENGINE.I18n.current = state.lang;
    }
    $$('[data-i18n]').forEach((node) => {
      const value = t(node.dataset.i18n);
      const textNode = Array.from(node.childNodes).find((child) => child.nodeType === Node.TEXT_NODE);
      if (node.children.length > 0 && textNode) {
        textNode.textContent = `${value} `;
        return;
      }
      node.textContent = value;
    });
    $$('[data-i18n-placeholder]').forEach((node) => {
      node.placeholder = t(node.dataset.i18nPlaceholder);
    });
    $$('[data-i18n-title]').forEach((node) => {
      node.title = t(node.dataset.i18nTitle);
    });
    $$('[data-i18n-aria-label]').forEach((node) => {
      node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
    });
    Theme.sync();
    embedCache = new Map();
    renderStatus();
    renderDataGroups();
    if (el.outlinePanel.classList.contains('is-open')) {
      renderOutline();
    }
  };

  const applyMode = () => {
    el.app.dataset.mode = state.mode;
    $$('.seg-btn').forEach((button) => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };

  const applyEditorFontSize = () => {
    el.editor.style.setProperty('--editor-font-size', `${state.editorFontSize}px`);
    el.editorFontDecrease.disabled = state.editorFontSize <= EDITOR_FONT_MIN;
    el.editorFontIncrease.disabled = state.editorFontSize >= EDITOR_FONT_MAX;
    invalidateEditorLayout();
  };

  /* ------------------------------------------------------------------------
     Scroll syncing between the editor and the preview.
     ------------------------------------------------------------------------ */

  const previewBlocks = () => Array.from(el.preview.querySelectorAll('[data-line]'));

  let editorLayoutCache = null;

  const invalidateEditorLayout = () => {
    editorLayoutCache = null;
  };

  const buildEditorLayout = () => {
    if (editorLayoutCache) {
      return editorLayoutCache;
    }
    const editor = el.editor;
    const style = getComputedStyle(editor);
    const mirror = document.createElement('div');
    mirror.style.position = 'absolute';
    mirror.style.top = '0';
    mirror.style.left = '-9999px';
    mirror.style.visibility = 'hidden';
    mirror.style.pointerEvents = 'none';
    mirror.style.boxSizing = 'border-box';
    mirror.style.width = `${editor.clientWidth}px`;
    mirror.style.padding = style.padding;
    mirror.style.fontFamily = style.fontFamily;
    mirror.style.fontSize = style.fontSize;
    mirror.style.fontWeight = style.fontWeight;
    mirror.style.fontStyle = style.fontStyle;
    mirror.style.letterSpacing = style.letterSpacing;
    mirror.style.lineHeight = style.lineHeight;
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.overflowWrap = 'break-word';
    mirror.style.tabSize = style.tabSize;
    mirror.innerHTML = editor.value
      .split('\n')
      .map((text) => `<div>${escapeHtml(text) || '<br>'}</div>`)
      .join('');
    document.body.appendChild(mirror);
    const offsets = [];
    const heights = [];
    Array.from(mirror.children).forEach((child) => {
      offsets.push(child.offsetTop);
      heights.push(child.offsetHeight);
    });
    document.body.removeChild(mirror);
    editorLayoutCache = { offsets, heights };
    return editorLayoutCache;
  };

  const editorYForLine = (line) => {
    const { offsets, heights } = buildEditorLayout();
    if (offsets.length === 0) {
      return 0;
    }
    const value = clamp(line, 0, offsets.length);
    const index = Math.min(offsets.length - 1, Math.floor(value));
    return offsets[index] + (value - index) * heights[index];
  };

  const editorLineForY = (y) => {
    const { offsets, heights } = buildEditorLayout();
    if (offsets.length === 0) {
      return 0;
    }
    if (y <= offsets[0]) {
      return 0;
    }
    for (let i = 0; i < offsets.length; i += 1) {
      if (y < offsets[i] + heights[i]) {
        const fraction = heights[i] > 0 ? (y - offsets[i]) / heights[i] : 0;
        return i + fraction;
      }
    }
    return offsets.length;
  };

  let previewPointsCache = null;

  const invalidatePreviewPoints = () => {
    previewPointsCache = null;
  };

  const previewPoints = () => {
    if (previewPointsCache) {
      return previewPointsCache;
    }
    const pane = el.previewPane;
    const paneTop = pane.getBoundingClientRect().top - pane.scrollTop;
    const points = [];
    previewBlocks().forEach((block) => {
      const start = Number(block.dataset.line);
      const end = Number(block.dataset.lineEnd) || start + 1;
      const rect = block.getBoundingClientRect();
      const top = rect.top - paneTop;
      points.push({ line: start, y: top });
      points.push({ line: end, y: top + rect.height });
    });
    points.sort((a, b) => (a.line - b.line) || (a.y - b.y));
    previewPointsCache = points;
    return points;
  };

  const previewYForLine = (line) => {
    const points = previewPoints();
    if (points.length === 0) {
      return 0;
    }
    if (line <= points[0].line) {
      return points[0].y;
    }
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      if (line <= b.line) {
        const span = b.line - a.line;
        const fraction = span > 0 ? (line - a.line) / span : 0;
        return a.y + fraction * (b.y - a.y);
      }
    }
    return points[points.length - 1].y;
  };

  const previewLineForY = (y) => {
    const points = previewPoints();
    if (points.length === 0) {
      return 0;
    }
    if (y <= points[0].y) {
      return points[0].line;
    }
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      if (y <= b.y) {
        const span = b.y - a.y;
        const fraction = span > 0 ? (y - a.y) / span : 0;
        return a.line + fraction * (b.line - a.line);
      }
    }
    return points[points.length - 1].line;
  };

  const alignPreviewToEditor = () => {
    if (state.mode !== 'split' || previewPoints().length === 0) {
      return;
    }
    const topLine = editorLineForY(el.editor.scrollTop);
    const maxScroll = Math.max(0, el.previewPane.scrollHeight - el.previewPane.clientHeight);
    setScrollTop(el.previewPane, clamp(previewYForLine(topLine), 0, maxScroll), 'preview');
  };

  const alignEditorToPreview = () => {
    if (state.mode !== 'split' || previewPoints().length === 0) {
      return;
    }
    const line = previewLineForY(el.previewPane.scrollTop);
    const maxScroll = Math.max(0, el.editor.scrollHeight - el.editor.clientHeight);
    setScrollTop(el.editor, clamp(editorYForLine(line), 0, maxScroll), 'editor');
  };

  const setScrollTop = (panel, value, key) => {
    const before = panel.scrollTop;
    panel.scrollTop = value;
    if (Math.abs(panel.scrollTop - before) > 0.5) {
      programmaticScroll[key] = panel.scrollTop;
    }
  };

  const onPanelScroll = (source) => {
    const panel = source === 'editor' ? el.editor : el.previewPane;
    const expected = programmaticScroll[source];
    if (expected !== null) {
      programmaticScroll[source] = null;
      if (Math.abs(panel.scrollTop - expected) <= 1) {
        return;
      }
    }
    syncScrollPosition(source);
  };

  const syncScrollPosition = (source) => {
    if (source === 'editor') {
      alignPreviewToEditor();
    } else {
      alignEditorToPreview();
    }
  };

  const changeEditorFontSize = (delta) => {
    state.editorFontSize = clamp(round(state.editorFontSize + delta, 0), EDITOR_FONT_MIN, EDITOR_FONT_MAX);
    applyEditorFontSize();
  };

  /* ------------------------------------------------------------------------
     Style template.
     ------------------------------------------------------------------------ */

  const resolveHeadingFont = (template) =>
    template.headingFont === 'inherit' ? template.bodyFont : template.headingFont;

  const applyTemplateToPreview = () => {
    const template = state.template;
    const style = el.preview.style;
    const base = `${template.baseSize}px`;
    style.setProperty('--doc-body-font', template.bodyFont);
    style.setProperty('--doc-heading-font', resolveHeadingFont(template));
    style.setProperty('--doc-mono-font', template.monoFont);
    style.setProperty('--doc-base', base);
    style.setProperty('--doc-line', template.lineHeight);
    style.setProperty('--doc-para', `${template.paraSpacing}em`);
    style.setProperty('--doc-align', template.textAlign);
    style.setProperty('--doc-link', template.linkColor);
    style.setProperty('--doc-code-bg', template.codeBg);
    style.setProperty('--doc-heading-color', template.headingColor);
    style.setProperty('--doc-heading-weight', template.headingWeight);
    style.setProperty('--doc-heading-case', template.headingCase === 'small-caps' ? 'none' : template.headingCase);
    style.setProperty('--doc-heading-variant', template.headingCase === 'small-caps' ? 'small-caps' : 'normal');
    style.setProperty('--doc-table-size', `${template.tableSize}em`);
    style.setProperty('--doc-table-padding', `${template.tablePadding}em`);
    style.setProperty('--doc-table-head-bg', template.tableHeadBg);
    style.setProperty('--doc-table-head-color', template.tableHeadColor);
    style.setProperty('--doc-table-head-weight', template.tableHeadWeight);
    HEADING_RATIOS.forEach((ratio, index) => {
      style.setProperty(`--doc-h${index + 1}`, `calc(${base} * ${round(ratio * template.headingScale, 3)})`);
    });
    invalidatePreviewPoints();
  };

  const renderTemplateControls = () => {
    const template = state.template;
    const controls = el.controls;
    controls.preset.value = template.preset;
    controls.bodyFont.value = template.bodyFont;
    controls.headingFont.value = template.headingFont;
    controls.monoFont.value = template.monoFont;
    controls.baseSize.value = template.baseSize;
    controls.lineHeight.value = template.lineHeight;
    controls.paraSpacing.value = template.paraSpacing;
    controls.align.value = template.textAlign;
    controls.linkColor.value = template.linkColor;
    controls.headingColor.value = template.headingColor;
    controls.headingWeight.value = template.headingWeight;
    controls.headingScale.value = template.headingScale;
    controls.headingCase.value = template.headingCase;
    controls.numberHeadings.checked = template.numberHeadings;
    controls.numberDepth.value = template.numberDepth;
    controls.numberStyle.value = template.numberStyle;
    controls.codeBg.value = template.codeBg;
    controls.tableHeadBg.value = template.tableHeadBg;
    controls.tableHeadColor.value = template.tableHeadColor;
    controls.tableHeadWeight.value = template.tableHeadWeight;
    controls.tableSize.value = template.tableSize;
    controls.tablePadding.value = template.tablePadding;
    controls.pageSize.value = template.pageSize;
    controls.pageMargin.value = template.pageMargin;
    updateOutputs();
  };

  const updateOutputs = () => {
    const template = state.template;
    el.outputs.baseSize.value = `${template.baseSize}px`;
    el.outputs.lineHeight.value = template.lineHeight.toFixed(2);
    el.outputs.paraSpacing.value = `${template.paraSpacing.toFixed(1)}em`;
    el.outputs.headingWeight.value = template.headingWeight;
    el.outputs.headingScale.value = `${template.headingScale.toFixed(2)}×`;
    el.outputs.numberDepth.value = formatHeadingNumber(
      [1, 1, 1, 1, 1, 1],
      clamp(template.numberDepth, 1, 6),
      template.numberStyle
    );
    el.outputs.tableHeadWeight.value = template.tableHeadWeight;
    el.outputs.tableSize.value = `${template.tableSize.toFixed(2)}em`;
    el.outputs.tablePadding.value = `${template.tablePadding.toFixed(2)}em`;
    el.outputs.pageMargin.value = `${template.pageMargin}mm`;
  };

  const patchTemplate = (patch) => {
    state.template = { ...state.template, ...patch };
    if (!('preset' in patch)) {
      state.template.preset = 'custom';
    }
    renderTemplateControls();
    applyTemplateToPreview();
    renderStatus();
    if ('numberHeadings' in patch || 'numberDepth' in patch || 'numberStyle' in patch) {
      renderPreview();
    }
  };

  const applyPreset = (name) => {
    const preset = PRESETS[name];
    if (!preset) {
      return;
    }
    state.template = { ...state.template, ...preset, preset: name };
    renderTemplateControls();
    applyTemplateToPreview();
    renderPreview();
    renderStatus();
  };

  /* ------------------------------------------------------------------------
     Directives: {{table:Name}}, {{query:Name}}, {{script:Name}}
     ------------------------------------------------------------------------ */

  const findByName = (items, name) => {
    const wanted = String(name).trim().toLowerCase();
    return (items || []).find((item) => String(item.name).toLowerCase() === wanted) || null;
  };

  const parseOptions = (text) => {
    const options = {};
    String(text || '').split('|').forEach((chunk) => {
      const part = chunk.trim();
      if (!part) {
        return;
      }
      const colon = part.indexOf(':');
      const key = (colon === -1 ? part : part.slice(0, colon)).trim().toLowerCase();
      const value = colon === -1 ? '' : part.slice(colon + 1).trim();
      if (key) {
        options[key] = value;
      }
    });
    return options;
  };

  const parseDirective = (line) => {
    const match = /^\s*\{\{\s*(table|query|script)\s*:\s*([^{}|]+?)\s*(?:\|\s*([^{}]*?)\s*)?\}\}\s*$/i.exec(line);
    if (!match) {
      return null;
    }
    return {
      kind: match[1].toLowerCase(),
      name: match[2].trim(),
      options: parseOptions(match[3]),
    };
  };

  const scanDirectives = (markdown) => {
    const lines = String(markdown || '').split('\n');
    const found = [];
    let fence = null;
    lines.forEach((line, index) => {
      const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        if (!fence) {
          fence = { char: marker[0], length: marker.length };
        } else if (marker[0] === fence.char && marker.length >= fence.length) {
          fence = null;
        }
        return;
      }
      if (fence) {
        return;
      }
      const directive = parseDirective(line);
      if (directive) {
        found.push({ ...directive, index });
      }
    });
    return found;
  };

  const buildPreviewMarkdown = (markdown) => {
    const directives = scanDirectives(markdown);
    if (directives.length === 0) {
      return { markdown, directives, lineMap: null };
    }
    const lines = markdown.split('\n');
    const byIndex = new Map();
    directives.forEach((directive, id) => {
      directive.id = id;
      byIndex.set(directive.index, directive);
    });
    const out = [];
    /* Source line of every line of the preview markdown. The blank lines that
       surround an embed belong to the line of its directive, so the blocks of
       the preview keep the line numbers of the original document. */
    const lineMap = [];
    lines.forEach((line, index) => {
      if (byIndex.has(index)) {
        out.push('', `<div class="mk-embed" data-mk-embed="${byIndex.get(index).id}"></div>`, '');
        lineMap.push(index, index, index);
      } else {
        out.push(line);
        lineMap.push(index);
      }
    });
    return { markdown: out.join('\n'), directives, lineMap };
  };

  const buildResolvedMarkdown = (markdown, directives, results) => {
    const lines = markdown.split('\n');
    const byIndex = new Map();
    directives.forEach((directive, index) => {
      byIndex.set(directive.index, results[index]);
    });
    const out = [];
    lines.forEach((line, index) => {
      if (byIndex.has(index)) {
        out.push('', byIndex.get(index), '');
      } else {
        out.push(line);
      }
    });
    return out.join('\n');
  };

  const parseRowLimit = (value) => {
    if (value === undefined || value === null || String(value).trim() === '') {
      return 100;
    }
    const text = String(value).trim().toLowerCase();
    if (text === 'all' || text === 'todas' || text === 'todos' || text === '0' || text === '*') {
      return Infinity;
    }
    const number = Number(text);
    return Number.isInteger(number) && number > 0 ? number : 100;
  };

  const TOTAL_ALIASES = {
    sum: 'sum', suma: 'sum', total: 'sum',
    count: 'count', recuento: 'count', cuenta: 'count',
    avg: 'avg', average: 'avg', media: 'avg', promedio: 'avg', mean: 'avg',
  };

  const parseTotals = (value) => {
    if (value === undefined || value === null) {
      return [];
    }
    const text = String(value).trim();
    if (text === '') {
      return ['sum', 'count', 'avg'].map((kind) => ({ kind, columns: null, title: null }));
    }
    const lower = text.toLowerCase();
    if (lower === 'all' || lower === 'todas' || lower === 'todos' || lower === '*') {
      return ['sum', 'count', 'avg'].map((kind) => ({ kind, columns: null, title: null }));
    }
    if (/[();=]/.test(text)) {
      const entries = [];
      text.split(';').forEach((part) => {
        const piece = part.trim();
        if (!piece) {
          return;
        }
        const equals = piece.indexOf('=');
        const head = (equals === -1 ? piece : piece.slice(0, equals)).trim();
        const title = equals === -1 ? null : (piece.slice(equals + 1).trim() || null);
        const open = head.indexOf('(');
        const close = head.lastIndexOf(')');
        const functionText = (open === -1 ? head : head.slice(0, open)).trim().toLowerCase();
        const kind = TOTAL_ALIASES[functionText];
        if (!kind) {
          return;
        }
        let columns = null;
        if (open !== -1) {
          const list = close !== -1 ? head.slice(open + 1, close) : head.slice(open + 1);
          const names = list.split(',').map((name) => name.trim()).filter(Boolean);
          if (names.length > 0 && !(names.length === 1 && names[0] === '*')) {
            columns = names;
          }
        }
        entries.push({ kind, columns, title });
      });
      return entries;
    }
    const kinds = [];
    text.split(',').map((token) => token.trim().toLowerCase()).filter(Boolean).forEach((token) => {
      const kind = TOTAL_ALIASES[token];
      if (kind && !kinds.some((entry) => entry.kind === kind)) {
        kinds.push({ kind, columns: null, title: null });
      }
    });
    return kinds;
  };

  const MASK_CACHE = new Map();

  const isDateMask = (text) => !/[#0]/.test(text)
    && /(?:y{2,4}|M{1,4}|d{1,2}|H{1,2}|m{1,2}|s{1,2})/.test(text);

  const parseNumberMask = (text) => {
    const start = text.search(/[#0]/);
    if (start === -1) {
      return null;
    }
    let end = start;
    while (end < text.length && /[#0.,]/.test(text[end])) {
      end += 1;
    }
    const pattern = text.slice(start, end);
    const prefix = text.slice(0, start);
    let suffix = text.slice(end);
    let percent = false;
    if (suffix.startsWith('%')) {
      percent = true;
      suffix = suffix.slice(1);
    }

    const lastDot = pattern.lastIndexOf('.');
    const lastComma = pattern.lastIndexOf(',');
    let decimal = '';
    let grouping = '';
    if (lastDot !== -1 && lastComma !== -1) {
      decimal = lastDot > lastComma ? '.' : ',';
      grouping = decimal === '.' ? ',' : '.';
    } else if (lastDot !== -1 || lastComma !== -1) {
      const separator = lastDot !== -1 ? '.' : ',';
      const separatorIndex = pattern.lastIndexOf(separator);
      const after = pattern.slice(separatorIndex + 1).replace(/[^#0]/g, '');
      const before = pattern.slice(0, separatorIndex);
      if (after.length === 3 && before.includes('#')) {
        grouping = separator;
      } else {
        decimal = separator;
      }
    }
    let maxDecimals = 0;
    let minDecimals = 0;
    if (decimal) {
      const decimalIndex = pattern.lastIndexOf(decimal);
      const fraction = pattern.slice(decimalIndex + 1).replace(/[^#0]/g, '');
      maxDecimals = fraction.length;
      minDecimals = (fraction.match(/0/g) || []).length;
    }
    return {
      type: 'number',
      prefix,
      suffix,
      grouping,
      decimal: decimal || '.',
      maxDecimals,
      minDecimals,
      percent,
    };
  };

  const parseMask = (raw) => {
    if (raw === undefined || raw === null) {
      return null;
    }
    const text = String(raw).trim();
    if (text === '') {
      return null;
    }
    if (MASK_CACHE.has(text)) {
      return MASK_CACHE.get(text);
    }
    const lower = text.toLowerCase();
    let mask;
    if (lower === 'text' || lower === 'texto' || lower === 'string' || lower === 'auto') {
      mask = { type: 'text' };
    } else if (lower.startsWith('date:')) {
      mask = { type: 'date', pattern: text.slice(5).trim() || 'dd/MM/yyyy' };
    } else if (lower.startsWith('number:')) {
      mask = parseNumberMask(text.slice(7).trim());
    } else if (/[#0]/.test(text)) {
      mask = parseNumberMask(text);
    } else if (isDateMask(text)) {
      mask = { type: 'date', pattern: text };
    } else {
      mask = { type: 'text' };
    }
    MASK_CACHE.set(text, mask);
    return mask;
  };

  const parseFormats = (value) => {
    const masks = {};
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      String(value).split(';').forEach((entry) => {
        const piece = entry.trim();
        if (!piece) {
          return;
        }
        const equals = piece.indexOf('=');
        if (equals === -1) {
          return;
        }
        const column = piece.slice(0, equals).trim().toLowerCase();
        const mask = piece.slice(equals + 1).trim();
        if (column && mask) {
          masks[column] = mask;
        }
      });
    }
    return {
      for: (columnName) => {
        const key = String(columnName).toLowerCase();
        if (masks[key] !== undefined) {
          return parseMask(masks[key]);
        }
        return masks['*'] !== undefined ? parseMask(masks['*']) : null;
      },
    };
  };

  const parseHeaders = (value) => {
    const titles = new Map();
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      String(value).split(';').forEach((entry) => {
        const piece = entry.trim();
        if (!piece) {
          return;
        }
        const equals = piece.indexOf('=');
        if (equals === -1) {
          return;
        }
        const column = piece.slice(0, equals).trim().toLowerCase();
        const title = piece.slice(equals + 1).trim();
        if (column) {
          titles.set(column, title);
        }
      });
    }
    return titles;
  };

  const parseHighlight = (options) => {
    const rows = new Set();
    const cols = new Set();
    const add = (target, value) => {
      String(value === undefined || value === null ? '' : value)
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((number) => Number.isInteger(number) && number > 0)
        .forEach((number) => target.add(number));
    };
    if (options.highlight !== undefined) {
      String(options.highlight).split(';').forEach((entry) => {
        const piece = entry.trim();
        if (!piece) {
          return;
        }
        const equals = piece.indexOf('=');
        if (equals === -1) {
          return;
        }
        const key = piece.slice(0, equals).trim().toLowerCase();
        const value = piece.slice(equals + 1);
        if (['rows', 'row', 'filas', 'fila'].includes(key)) {
          add(rows, value);
        } else if (['cols', 'columns', 'columnas', 'columna'].includes(key)) {
          add(cols, value);
        }
      });
    }
    if (options.highlightrows !== undefined) {
      add(rows, options.highlightrows);
    }
    if (options.highlightcols !== undefined) {
      add(cols, options.highlightcols);
    }
    return { rows, cols };
  };

  const toNumber = (value) => {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value === 'string') {
      const text = value.trim();
      if (/^-?\d+(\.\d+)?$/.test(text)) {
        return Number(text);
      }
    }
    return null;
  };

  const toDate = (value) => {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? null : value;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      const fromNumber = new Date(value);
      return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
    }
    if (typeof value === 'string') {
      const text = value.trim();
      let match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(text);
      if (match) {
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4] || 0), Number(match[5] || 0), Number(match[6] || 0));
      }
      match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(text);
      if (match) {
        return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), Number(match[4] || 0), Number(match[5] || 0), Number(match[6] || 0));
      }
    }
    return null;
  };

  const pad2 = (value) => String(value).padStart(2, '0');

  const formatDateMask = (date, pattern) => String(pattern).replace(
    /yyyy|yy|MM|M|dd|d|HH|H|mm|ss/g,
    (token) => {
      switch (token) {
        case 'yyyy': return String(date.getFullYear());
        case 'yy': return pad2(date.getFullYear() % 100);
        case 'MM': return pad2(date.getMonth() + 1);
        case 'M': return String(date.getMonth() + 1);
        case 'dd': return pad2(date.getDate());
        case 'd': return String(date.getDate());
        case 'HH': return pad2(date.getHours());
        case 'H': return String(date.getHours());
        case 'mm': return pad2(date.getMinutes());
        case 'ss': return pad2(date.getSeconds());
        default: return token;
      }
    }
  );

  const formatNumberMask = (value, mask) => {
    let number = value;
    if (mask.percent) {
      number *= 100;
    }
    const negative = number < 0;
    const absolute = Math.abs(number);
    let text = absolute.toFixed(mask.maxDecimals);
    if (mask.minDecimals < mask.maxDecimals) {
      const dot = text.indexOf('.');
      if (dot !== -1) {
        let fraction = text.slice(dot + 1);
        while (fraction.length > mask.minDecimals && fraction.endsWith('0')) {
          fraction = fraction.slice(0, -1);
        }
        text = fraction ? `${text.slice(0, dot)}.${fraction}` : text.slice(0, dot);
      }
    }
    const pieces = text.split('.');
    let integer = pieces[0];
    const fraction = pieces[1];
    if (mask.grouping) {
      integer = integer.replace(/\B(?=(\d{3})+(?!\d))/g, mask.grouping);
    }
    let formatted = integer;
    if (fraction !== undefined) {
      formatted += mask.decimal + fraction;
    }
    if (mask.percent) {
      formatted += '%';
    }
    return `${mask.prefix}${negative ? '-' : ''}${formatted}${mask.suffix}`;
  };

  const applyMask = (value, mask) => {
    if (!mask) {
      return null;
    }
    if (mask.type === 'date') {
      const date = toDate(value);
      if (date) {
        return formatDateMask(date, mask.pattern);
      }
      return typeof value === 'object' ? JSON.stringify(value) : String(value);
    }
    if (mask.type === 'number') {
      const number = toNumber(value);
      if (number !== null) {
        return formatNumberMask(number, mask);
      }
      return typeof value === 'object' ? JSON.stringify(value) : String(value);
    }
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  };

  const valueToText = (value) => {
    if (typeof value === 'object') {
      try {
        return JSON.stringify(value);
      } catch (error) {
        return String(value);
      }
    }
    return String(value);
  };

  const formatTotal = (value, kind) => {
    if (kind === 'count') {
      return String(Math.round(value));
    }
    if (!Number.isFinite(value)) {
      return '';
    }
    return String(Number(value.toFixed(kind === 'avg' ? 4 : 6)));
  };

  const computeAggregates = (rows, visible, shown) => {
    const sums = visible.map(() => 0);
    const numeric = visible.map(() => 0);
    const nonNull = visible.map(() => 0);
    for (let rowIndex = 0; rowIndex < shown; rowIndex += 1) {
      const row = rows[rowIndex] || [];
      visible.forEach((column, columnIndex) => {
        const value = row[column.index];
        if (value !== null && value !== undefined) {
          nonNull[columnIndex] += 1;
        }
        if (typeof value === 'number' && Number.isFinite(value)) {
          sums[columnIndex] += value;
          numeric[columnIndex] += 1;
        }
      });
    }
    return { sums, numeric, nonNull };
  };

  const directiveKey = (directive) => JSON.stringify([
    directive.kind,
    directive.name.toLowerCase(),
    directive.options.rows || '',
    directive.options.columns || '',
    directive.options.title || '',
    directive.options.totals || '',
    directive.options.format || '',
    directive.options.countformat || '',
    directive.options.headers || '',
    directive.options.titles || '',
    directive.options.highlight || '',
    directive.options.highlightrows || '',
    directive.options.highlightcols || '',
  ]);

  const noticeHtml = (kind, title, message) => {
    const extra = kind === 'warn' ? ' mk-notice-warn' : '';
    return `<div class="mk-notice${extra}"><strong>${escapeHtml(title)}</strong>${escapeHtml(message)}</div>`;
  };

  const formatEngineError = (error) => {
    if (!error) {
      return t('embed.errorTitle');
    }
    const message = error.message || String(error);
    return error.hint ? `${message} — ${error.hint}` : message;
  };

  const cellHtml = (value, mask, extraClass) => {
    const classes = [];
    if (extraClass) {
      classes.push(extraClass);
    }
    if (value === null || value === undefined) {
      const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
      return `<td${cls}><span class="mk-null">null</span></td>`;
    }
    const formatted = applyMask(value, mask);
    const text = formatted === null ? valueToText(value) : formatted;
    const numeric = mask && mask.type === 'number' ? toNumber(value) !== null : typeof value === 'number';
    if (numeric) {
      classes.unshift('mk-number');
    }
    const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
    return `<td${cls} title="${escapeAttr(text)}">${escapeHtml(text)}</td>`;
  };

  const buildGridHtml = (directive, result, info) => {
    const columns = Array.isArray(result.columns) ? result.columns : [];
    const rows = Array.isArray(result.rows) ? result.rows : [];
    const options = directive.options || {};

    let visible = columns.map((name, index) => ({ name, index }));
    if (options.columns) {
      const wanted = options.columns.split(',').map((name) => name.trim().toLowerCase()).filter(Boolean);
      const filtered = wanted
        .map((name) => visible.find((column) => column.name.toLowerCase() === name))
        .filter(Boolean);
      if (filtered.length > 0) {
        visible = filtered;
      }
    }

    const total = rows.length;
    const limit = parseRowLimit(options.rows);
    const shown = Number.isFinite(limit) ? Math.min(limit, total) : total;
    const totals = parseTotals(options.totals);
    const formats = parseFormats(options.format);
    const headers = parseHeaders(options.headers !== undefined ? options.headers : options.titles);
    const highlight = parseHighlight(options);
    const countMask = parseMask(options.countformat);
    const countMaskDef = countMask && countMask.type === 'number' ? countMask : null;

    const kindLabels = {
      table: t('embed.kindTable'),
      query: t('embed.kindQuery'),
      script: t('embed.kindScript'),
    };
    const hiddenTitle = options.title && /^(none|no|oculto|oculta)$/i.test(options.title);
    const titleText = options.title && !hiddenTitle ? options.title : directive.name;
    const meta = rowsLabel(total);

    const parts = [];
    parts.push(`<div class="mk-data" data-kind="${escapeAttr(info.kind)}">`);
    if (!hiddenTitle) {
      parts.push('<div class="mk-data-head">');
      parts.push(`<span class="mk-data-kind">${escapeHtml(kindLabels[info.kind] || info.kind)}</span>`);
      parts.push(`<span class="mk-data-title">${escapeHtml(titleText)}</span>`);
      parts.push(`<span class="mk-data-meta">${escapeHtml(meta)}</span>`);
      parts.push('</div>');
    }
    parts.push('<div class="mk-grid-wrap"><table class="mk-grid"><thead><tr>');
    visible.forEach((column, columnIndex) => {
      const key = column.name.toLowerCase();
      const title = headers.has(key) ? headers.get(key) : column.name;
      const cls = highlight.cols.has(columnIndex + 1) ? ' class="mk-col-highlight"' : '';
      parts.push(`<th${cls}>${escapeHtml(title)}</th>`);
    });
    parts.push('</tr></thead><tbody>');
    for (let index = 0; index < shown; index += 1) {
      const row = rows[index] || [];
      const rowHighlight = highlight.rows.has(index + 1);
      parts.push(rowHighlight ? '<tr class="mk-row-highlight">' : '<tr>');
      visible.forEach((column, columnIndex) => {
        const colHighlight = highlight.cols.has(columnIndex + 1) ? 'mk-col-highlight' : '';
        parts.push(cellHtml(row[column.index], formats.for(column.name), colHighlight));
      });
      parts.push('</tr>');
    }
    parts.push('</tbody>');
    if (totals.length > 0) {
      const aggregates = computeAggregates(rows, visible, shown);
      parts.push('<tfoot>');
      totals.forEach((entry) => {
        const included = entry.columns
          ? new Set(entry.columns.map((name) => name.toLowerCase()))
          : null;
        const functionLabel = t(`embed.total.${entry.kind}`);
        const titleHtml = entry.title
          ? `<span class="mk-total-title">${escapeHtml(entry.title)}</span> <span class="mk-total-func">(${escapeHtml(functionLabel)})</span>`
          : `<span class="mk-total-title">${escapeHtml(functionLabel)}</span>`;
        parts.push('<tr class="mk-total-row">');
        visible.forEach((column, columnIndex) => {
          const colClass = highlight.cols.has(columnIndex + 1) ? 'mk-col-highlight' : '';
          const isIncluded = !included || included.has(column.name.toLowerCase());
          let display = null;
          if (isIncluded) {
            if (entry.kind === 'count') {
              display = countMaskDef
                ? formatNumberMask(aggregates.nonNull[columnIndex], countMaskDef)
                : String(Math.round(aggregates.nonNull[columnIndex]));
            } else if (aggregates.numeric[columnIndex] > 0) {
              const value = entry.kind === 'sum'
                ? aggregates.sums[columnIndex]
                : aggregates.sums[columnIndex] / aggregates.numeric[columnIndex];
              const columnMask = formats.for(column.name);
              display = columnMask && columnMask.type === 'number'
                ? formatNumberMask(value, columnMask)
                : formatTotal(value, entry.kind);
            }
          }
          if (columnIndex === 0) {
            const shownValue = display === null
              ? ''
              : ` <span class="mk-total-value">${escapeHtml(display)}</span>`;
            const labelClass = colClass ? `mk-total-label ${colClass}` : 'mk-total-label';
            parts.push(`<th class="${labelClass}">${titleHtml}${shownValue}</th>`);
          } else {
            const classes = [];
            if (display !== null) {
              classes.push('mk-number');
            }
            if (colClass) {
              classes.push(colClass);
            }
            const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
            parts.push(`<td${cls}>${display === null ? '' : escapeHtml(display)}</td>`);
          }
        });
        parts.push('</tr>');
      });
      parts.push('</tfoot>');
    }
    parts.push('</table></div>');
    if (shown < total) {
      parts.push(`<div class="mk-data-foot">${escapeHtml(t('embed.showing', { shown, total }))}</div>`);
    }
    parts.push('</div>');
    return parts.join('');
  };

  const computeEmbed = async (directive) => {
    if (!state.project) {
      return noticeHtml('warn', t('embed.noDataTitle'), t('embed.noData'));
    }
    if (!ENGINE) {
      return noticeHtml('error', t('embed.errorTitle'), 'sibyljson engine not available');
    }
    const kind = directive.kind;

    if (kind === 'table') {
      const table = findByName(state.project.tables, directive.name);
      if (!table) {
        return noticeHtml('warn', t('embed.notFoundTitle'), t('embed.notFound', { kind: t('data.tables'), name: directive.name }));
      }
      const columns = table.fields.map((field) => field.name);
      const rows = table.rows.map((row) => columns.map((column) => row[column]));
      return buildGridHtml(directive, { columns, rows }, { kind: 'table' });
    }

    if (kind === 'query') {
      const query = findByName(state.project.queries, directive.name);
      if (!query) {
        return noticeHtml('warn', t('embed.notFoundTitle'), t('embed.notFound', { kind: t('data.queries'), name: directive.name }));
      }
      const outcome = ENGINE.SqlEngine.runSafe(query.sql, state.project);
      if (!outcome.ok) {
        return noticeHtml('error', t('embed.queryError'), formatEngineError(outcome.error));
      }
      return buildGridHtml(directive, outcome.result, { kind: 'query' });
    }

    const script = findByName(state.project.scripts, directive.name);
    if (!script) {
      return noticeHtml('warn', t('embed.notFoundTitle'), t('embed.notFound', { kind: t('data.scripts'), name: directive.name }));
    }
    const outcome = await ENGINE.ScriptRunner.execute(script, state.project);
    if (!outcome.ok) {
      return noticeHtml('error', t('embed.scriptError'), formatEngineError(outcome.error));
    }
    return buildGridHtml(directive, outcome.result, { kind: 'script' });
  };

  const resolveEmbed = (directive) => {
    const key = directiveKey(directive);
    if (embedCache.has(key)) {
      return embedCache.get(key);
    }
    const promise = computeEmbed(directive).catch((error) => {
      console.error('sibylmarkdown: could not resolve an embed.', error);
      return noticeHtml('error', t('embed.errorTitle'), error && error.message ? error.message : String(error));
    });
    embedCache.set(key, promise);
    return promise;
  };

  const fillEmbeds = async (directives, generation) => {
    await Promise.all(directives.map(async (directive) => {
      const holder = el.preview.querySelector(`[data-mk-embed="${directive.id}"]`);
      if (!holder) {
        return;
      }
      holder.innerHTML = `<div class="mk-embed-loading">${escapeHtml(t('embed.loading'))}</div>`;
      const html = await resolveEmbed(directive);
      if (generation !== renderGeneration || !holder.isConnected) {
        return;
      }
      holder.innerHTML = html;
      invalidatePreviewPoints();
    }));
  };

  const clearEmbedCache = () => {
    embedCache = new Map();
  };

  /* ------------------------------------------------------------------------
     Rendering the preview and the status bar.
     ------------------------------------------------------------------------ */

  const renderPreview = () => {
    const generation = ++renderGeneration;
    if (!state.content.trim()) {
      el.preview.innerHTML = `<p class="preview-empty">${escapeHtml(t('empty.preview'))}</p>`;
      invalidatePreviewPoints();
      return;
    }
    const prepared = buildPreviewMarkdown(state.content);
    el.preview.innerHTML = renderDocument(prepared.markdown, state.template, true, prepared.lineMap);
    invalidatePreviewPoints();
    invalidateEditorLayout();
    if (prepared.directives.length > 0) {
      fillEmbeds(prepared.directives, generation).catch((error) => {
        console.error('sibylmarkdown: could not fill the embeds.', error);
      });
    }
    if (state.mode === 'split') {
      requestAnimationFrame(() => syncScrollPosition('editor'));
    }
    if (el.outlinePanel.classList.contains('is-open')) {
      renderOutline();
    }
  };

  const renderStatus = () => {
    const words = state.content.trim() ? state.content.trim().split(/\s+/).length : 0;
    const locale = state.lang === 'es' ? 'es' : 'en';
    el.statWords.textContent = words.toLocaleString(locale);
    el.statChars.textContent = state.content.length.toLocaleString(locale);
    el.statReading.textContent = String(Math.max(1, Math.ceil(words / 200)));
    const name = state.template.preset;
    el.statTemplate.textContent = name === 'custom' ? t('preset.custom') : t(`preset.${name}`);
    el.statFile.value = state.fileName || '';
    el.statFile.title = state.fileName || '';
    if (state.project) {
      const tables = (state.project.tables || []).length;
      const queries = (state.project.queries || []).length;
      const scripts = (state.project.scripts || []).length;
      const source = state.projectFile || state.project.name || '';
      el.statData.textContent = `${source} · ${tables} ${t('data.tables').toLowerCase()} · ${queries} ${t('data.queries').toLowerCase()} · ${scripts} ${t('data.scripts').toLowerCase()}`;
      el.statData.title = el.statData.textContent;
      el.statData.classList.remove('is-empty');
    } else {
      el.statData.textContent = t('status.noData');
      el.statData.title = t('data.empty');
      el.statData.classList.add('is-empty');
    }
  };

  /* ------------------------------------------------------------------------
     Data panel.
     ------------------------------------------------------------------------ */

  const renderDataPanel = () => {
    const loaded = Boolean(state.project);
    el.dataEmpty.hidden = loaded;
    el.dataLoaded.hidden = !loaded;
    el.dataClear.hidden = !loaded;
    if (!loaded) {
      el.dataName.textContent = '—';
      el.dataCountTables.textContent = '0';
      el.dataCountQueries.textContent = '0';
      el.dataCountScripts.textContent = '0';
      el.dataGroups.textContent = '';
      return;
    }
    el.dataName.textContent = state.projectFile || state.project.name || '—';
    el.dataName.title = el.dataName.textContent;
    el.dataCountTables.textContent = String((state.project.tables || []).length);
    el.dataCountQueries.textContent = String((state.project.queries || []).length);
    el.dataCountScripts.textContent = String((state.project.scripts || []).length);
    renderDataGroups();
  };

  const objectsInOrder = (project) => {
    const entries = [];
    const byKey = new Map();
    (project.queries || []).forEach((item) => {
      byKey.set(`query:${item.name}`, { kind: 'query', item });
    });
    (project.scripts || []).forEach((item) => {
      byKey.set(`script:${item.name}`, { kind: 'script', item });
    });
    const seen = new Set();
    const order = Array.isArray(project.objectOrder) ? project.objectOrder : [];
    order.forEach((key) => {
      if (typeof key === 'string' && byKey.has(key) && !seen.has(key)) {
        seen.add(key);
        entries.push(byKey.get(key));
      }
    });
    byKey.forEach((entry, key) => {
      if (!seen.has(key)) {
        entries.push(entry);
      }
    });
    return entries;
  };

  const dataItemHtml = (item, kind, badge) => {
    const keywords = Array.isArray(item.keywords) ? item.keywords.join(', ') : '';
    const hint = keywords || item.description || '';
    const parts = [];
    parts.push('<li>');
    parts.push(`<button type="button" data-insert-kind="${kind}" data-insert-name="${escapeAttr(item.name)}">`);
    parts.push(`<span class="kind-badge kind-${kind}">${badge}</span>`);
    parts.push(`<span class="data-name">${escapeHtml(item.name)}</span>`);
    if (hint) {
      parts.push(`<span class="data-hint" title="${escapeAttr(hint)}">${escapeHtml(hint)}</span>`);
    }
    parts.push('</button></li>');
    return parts.join('');
  };

  const renderDataGroups = () => {
    if (!state.project) {
      return;
    }
    const filter = String(el.dataSearch.value || '').trim().toLowerCase();
    const matches = (item) => {
      if (!filter) {
        return true;
      }
      const keywords = Array.isArray(item.keywords) ? item.keywords.join(' ') : '';
      const haystack = `${item.name || ''} ${item.description || ''} ${keywords}`.toLowerCase();
      return haystack.includes(filter);
    };
    const parts = [];
    let total = 0;

    const tables = (state.project.tables || []).filter(matches);
    if (tables.length > 0) {
      total += tables.length;
      parts.push(`<section class="data-group"><h3>${escapeHtml(t('data.tables'))} <span>${tables.length} / ${(state.project.tables || []).length}</span></h3>`);
      parts.push(`<ul class="data-list">${tables.map((item) => dataItemHtml(item, 'table', 'T')).join('')}</ul>`);
      parts.push('</section>');
    }

    const allEntries = objectsInOrder(state.project);
    const entries = allEntries.filter((entry) => matches(entry.item));
    if (allEntries.length > 0) {
      const folders = Array.isArray(state.project.folders) ? state.project.folders.slice() : [];
      const tree = Model.foldersInDisplayOrder(state.project, 'objects');
      const allByFolder = new Map(folders.map((name) => [name, []]));
      const visibleByFolder = new Map(folders.map((name) => [name, []]));
      let totalUnfiled = 0;
      allEntries.forEach((entry) => {
        const folder = entry.item.folder && String(entry.item.folder).trim();
        if (folder) {
          if (!allByFolder.has(folder)) {
            allByFolder.set(folder, []);
            visibleByFolder.set(folder, []);
            folders.push(folder);
          }
          allByFolder.get(folder).push(entry);
        } else {
          totalUnfiled += 1;
        }
      });
      const unfiled = [];
      entries.forEach((entry) => {
        const folder = entry.item.folder && String(entry.item.folder).trim();
        if (folder) {
          if (!visibleByFolder.has(folder)) {
            visibleByFolder.set(folder, []);
          }
          visibleByFolder.get(folder).push(entry);
        } else {
          unfiled.push(entry);
        }
      });
      const itemsHtml = (list) => list
        .map((entry) => dataItemHtml(entry.item, entry.kind, entry.kind === 'query' ? 'Q' : 'S'))
        .join('');
      const pathOf = (name) => Model.folderPath(state.project, name, 'objects');
      const stateOf = (node, ancestorMatches) => {
        const all = allByFolder.get(node.name) || [];
        const visible = visibleByFolder.get(node.name) || [];
        const path = pathOf(node.name);
        const pathMatches = filter !== '' && path.toLowerCase().includes(filter);
        const forced = ancestorMatches || pathMatches;
        const directAll = forced ? all : visible;
        const children = tree
          .filter((candidate) => candidate.parent === node.name)
          .map((candidate) => stateOf(candidate, forced));
        const totalCount = all.length
          + children.reduce((sum, child) => sum + child.totalCount, 0);
        const visibleCount = directAll.length
          + children.reduce((sum, child) => sum + child.visibleCount, 0);
        const anyVisible = filter === '' || forced || directAll.length > 0
          || children.some((child) => child.anyVisible);
        return {
          node, path, directAll, children, totalCount, visibleCount, anyVisible,
        };
      };
      const roots = tree
        .filter((node) => !node.parent)
        .map((node) => stateOf(node, false));
      const visibleFolders = roots.filter((state) => state.anyVisible);
      const visibleTotal = visibleFolders.reduce((sum, state) => sum + state.visibleCount, 0)
        + unfiled.length;
      if (visibleTotal > 0) {
        total += visibleTotal;
        parts.push(`<section class="data-group"><h3>${escapeHtml(t('data.queriesAndScripts'))} <span>${visibleTotal} / ${allEntries.length}</span></h3>`);
        const renderFolder = (state) => {
          const countText = filter
            ? `${state.visibleCount} / ${state.totalCount}`
            : String(state.totalCount);
          const label = state.node.depth === 0 ? state.node.name : state.path;
          const html = [];
          html.push(`<details class="data-folder data-depth-${state.node.depth}" open>`);
          html.push(`<summary><span class="folder-name">${escapeHtml(label)}</span><span class="folder-count">${countText}</span></summary>`);
          html.push(`<ul class="data-list">${itemsHtml(state.directAll)}</ul>`);
          const children = state.children.filter((child) => child.anyVisible);
          if (children.length > 0) {
            html.push('<div class="data-subfolders">');
            children.forEach((child) => html.push(renderFolder(child)));
            html.push('</div>');
          }
          html.push('</details>');
          return html.join('');
        };
        if (folders.length === 0) {
          parts.push(`<ul class="data-list">${itemsHtml(entries)}</ul>`);
        } else {
          visibleFolders.forEach((state) => {
            parts.push(renderFolder(state));
          });
          if (unfiled.length > 0) {
            const countText = filter ? `${unfiled.length} / ${totalUnfiled}` : String(unfiled.length);
            parts.push('<details class="data-folder" open>');
            parts.push(`<summary><span class="folder-name">${escapeHtml(t('data.noFolder'))}</span><span class="folder-count">${countText}</span></summary>`);
            parts.push(`<ul class="data-list">${itemsHtml(unfiled)}</ul>`);
            parts.push('</details>');
          }
        }
        parts.push('</section>');
      }
    }

    if (total === 0) {
      parts.push(`<p class="data-empty">${escapeHtml(t('data.noResults'))}</p>`);
    }
    el.dataGroups.innerHTML = parts.join('');
  };

  const showDataErrors = (errors) => {
    if (!errors || errors.length === 0) {
      el.dataErrors.hidden = true;
      el.dataErrors.textContent = '';
      return;
    }
    const max = 20;
    const lines = errors.slice(0, max).map((error) => `• ${error}`);
    if (errors.length > max) {
      lines.push(`• … (+${errors.length - max})`);
    }
    el.dataErrors.textContent = lines.join('\n');
    el.dataErrors.hidden = false;
  };

  const applyProjectResult = (result, fileName) => {
    if (!result.ok) {
      showDataErrors(result.errors);
      showToast(t('toast.dataError'));
      return result;
    }
    state.project = result.project;
    state.projectFile = fileName || '';
    clearEmbedCache();
    showDataErrors([]);
    renderDataPanel();
    renderStatus();
    renderPreview();
    showToast(t('toast.dataLoaded', { name: state.projectFile || state.project.name }));
    return result;
  };

  const loadProjectText = (text, fileName = 'sibyljson.json') => {
    if (!ENGINE) {
      showToast(t('toast.dataError'));
      return { ok: false, errors: ['sibyljson engine not available'] };
    }
    return applyProjectResult(ENGINE.Persistence.parseProject(String(text)), fileName);
  };

  const loadProjectFile = async (file) => {
    if (!file) {
      return;
    }
    if (!ENGINE) {
      showToast(t('toast.dataError'));
      return;
    }
    try {
      showToast(t('embed.loading'));
      const result = typeof file.stream === 'function' && ENGINE.Persistence.parseProjectStream
        ? await ENGINE.Persistence.parseProjectStream(file.stream())
        : ENGINE.Persistence.parseProject(await file.text());
      applyProjectResult(result, file.name || '');
    } catch (error) {
      console.error('sibylmarkdown: could not load the project.', error);
      showDataErrors([error && error.message ? error.message : String(error)]);
      showToast(t('toast.dataError'));
    }
  };

  const openDataFile = async () => {
    if (typeof window.showOpenFilePicker === 'function') {
      try {
        const [handle] = await window.showOpenFilePicker({
          multiple: false,
          types: [{ description: 'sibyljson project', accept: { 'application/json': ['.json'] } }],
        });
        const file = await handle.getFile();
        await loadProjectFile(file);
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') {
          return;
        }
      }
    }
    el.openDataInput.value = '';
    el.openDataInput.click();
  };

  const clearProject = () => {
    state.project = null;
    state.projectFile = '';
    clearEmbedCache();
    showDataErrors([]);
    renderDataPanel();
    renderStatus();
    renderPreview();
    showToast(t('toast.dataCleared'));
  };

  const insertEmbed = (kind, name) => {
    const directive = `{{${kind}:${name}}}`;
    const start = el.editor.selectionStart;
    const end = el.editor.selectionEnd;
    const value = el.editor.value;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const prefix = before.length === 0 || /\n\n$/.test(before)
      ? ''
      : (/\n$/.test(before) ? '\n' : '\n\n');
    const suffix = after.length === 0 || /^\n\n/.test(after)
      ? ''
      : (/^\n/.test(after) ? '\n' : '\n\n');
    const insertion = `${prefix}${directive}${suffix}`;
    const caret = start + prefix.length + directive.length;
    replaceEditorRange(start, end, insertion, caret, caret);
    state.content = el.editor.value;
    renderStatus();
    renderPreview();
    showToast(t('toast.embedInserted'));
  };

  /* ------------------------------------------------------------------------
     Panel handling.
     ------------------------------------------------------------------------ */

  const setScrim = (visible) => {
    if (visible) {
      el.scrim.hidden = false;
      requestAnimationFrame(() => el.scrim.classList.add('is-visible'));
    } else {
      el.scrim.classList.remove('is-visible');
      setTimeout(() => { el.scrim.hidden = true; }, 180);
    }
  };

  const closeDataPanel = () => {
    if (!el.dataPanel.classList.contains('is-open')) {
      return;
    }
    el.dataPanel.classList.remove('is-open');
    el.dataPanel.setAttribute('aria-hidden', 'true');
    el.dataToggle.setAttribute('aria-expanded', 'false');
    if (!el.panel.classList.contains('is-open') && !el.outlinePanel.classList.contains('is-open')) {
      setScrim(false);
    }
  };

  const closePanel = () => {
    if (!el.panel.classList.contains('is-open')) {
      return;
    }
    el.panel.classList.remove('is-open');
    el.panel.setAttribute('aria-hidden', 'true');
    el.templateToggle.setAttribute('aria-expanded', 'false');
    if (!el.dataPanel.classList.contains('is-open') && !el.outlinePanel.classList.contains('is-open')) {
      setScrim(false);
    }
  };

  const closeOutline = () => {
    if (!el.outlinePanel.classList.contains('is-open')) {
      return;
    }
    el.outlinePanel.classList.remove('is-open');
    el.outlinePanel.setAttribute('aria-hidden', 'true');
    el.outlineToggle.setAttribute('aria-expanded', 'false');
    if (!el.dataPanel.classList.contains('is-open') && !el.panel.classList.contains('is-open')) {
      setScrim(false);
    }
  };

  const closeAllPanels = () => {
    closeDataPanel();
    closePanel();
    closeOutline();
  };

  const openDataPanel = () => {
    closePanel();
    closeOutline();
    el.dataPanel.classList.add('is-open');
    el.dataPanel.setAttribute('aria-hidden', 'false');
    el.dataToggle.setAttribute('aria-expanded', 'true');
    setScrim(true);
    renderDataPanel();
    el.dataLoad.focus();
  };

  const openPanel = () => {
    closeDataPanel();
    closeOutline();
    el.panel.classList.add('is-open');
    el.panel.setAttribute('aria-hidden', 'false');
    el.templateToggle.setAttribute('aria-expanded', 'true');
    setScrim(true);
    el.controls.preset.focus();
  };

  const openOutline = () => {
    closeDataPanel();
    closePanel();
    el.outlinePanel.classList.add('is-open');
    el.outlinePanel.setAttribute('aria-hidden', 'false');
    el.outlineToggle.setAttribute('aria-expanded', 'true');
    setScrim(true);
    renderOutline();
    el.outlineDepth.focus();
  };

  /* ------------------------------------------------------------------------
     UI helpers.
     ------------------------------------------------------------------------ */

  const showToast = (message) => {
    el.toast.textContent = message;
    el.toast.hidden = false;
    requestAnimationFrame(() => el.toast.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove('is-visible');
      setTimeout(() => { el.toast.hidden = true; }, 200);
    }, TOAST_MS);
  };

  /* ------------------------------------------------------------------------
     Outline.
     ------------------------------------------------------------------------ */

  const outlineHeadingText = (token) => {
    const holder = document.createElement('div');
    holder.innerHTML = sanitizeHtml(marked.parser([token]));
    return (holder.textContent || '').replace(/\s+/g, ' ').trim();
  };

  const collectOutline = () => {
    const maxLevel = clamp(Number(el.outlineDepth.value) || state.outlineDepth, 1, 6);
    const tokens = marked.lexer(state.content || '');
    const items = [];
    let line = 0;
    tokens.forEach((token) => {
      if (token.type === 'heading' && token.depth <= maxLevel) {
        items.push({ level: token.depth, text: outlineHeadingText(token), line });
      }
      line += token.raw ? (token.raw.match(/\n/g) || []).length : 0;
    });
    return items;
  };

  const lineStartIndex = (text, line) => {
    let index = 0;
    for (let i = 0; i < line; i += 1) {
      const next = text.indexOf('\n', index);
      if (next === -1) {
        return text.length;
      }
      index = next + 1;
    }
    return index;
  };

  const jumpToHeading = (line) => {
    const start = lineStartIndex(state.content, line);
    el.editor.focus();
    el.editor.setSelectionRange(start, start);
    el.editor.scrollTop = Math.max(0, editorYForLine(line));
    const block = el.preview.querySelector(`[data-line="${line}"]`);
    if (block) {
      const paneTop = el.previewPane.getBoundingClientRect().top;
      el.previewPane.scrollTop += block.getBoundingClientRect().top - paneTop;
    }
  };

  const renderOutline = () => {
    el.outlineList.textContent = '';
    const items = collectOutline();
    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'outline-empty';
      empty.textContent = t('outline.empty');
      el.outlineList.appendChild(empty);
      return;
    }
    items.forEach((item) => {
      const link = document.createElement('button');
      link.type = 'button';
      link.className = 'outline-item';
      link.dataset.level = String(item.level);
      link.textContent = item.text;
      link.addEventListener('click', () => {
        closeOutline();
        jumpToHeading(item.line);
      });
      el.outlineList.appendChild(link);
    });
  };

  /* ------------------------------------------------------------------------
     Export.
     ------------------------------------------------------------------------ */

  const pageDimensions = (size) => (size === 'Letter' ? '21.59cm 27.94cm' : '21cm 29.7cm');

  const buildDocumentCss = (template, forWord) => {
    const basePt = round(template.baseSize * 0.75);
    const paraPt = round(template.paraSpacing * basePt);
    const headingTop = round(basePt * 1.5);
    const headingBottom = round(basePt * 0.55);
    const tablePadV = round(template.tablePadding * basePt * template.tableSize);
    const tablePadH = round(tablePadV * 1.4);
    const headingFont = resolveHeadingFont(template);
    const headingCase = template.headingCase === 'small-caps' ? 'none' : template.headingCase;
    const headingVariant = template.headingCase === 'small-caps' ? 'small-caps' : 'normal';
    const lines = [];

    if (forWord) {
      lines.push(
        `@page WordSection1 { size: ${pageDimensions(template.pageSize)}; margin: ${template.pageMargin}mm; }`,
        '.WordSection1 { page: WordSection1; }'
      );
    }
    lines.push(
      `body { font-family: ${template.bodyFont}; font-size: ${basePt}pt; line-height: ${template.lineHeight}; color: #1a1a1a; }`,
      `p { margin: 0 0 ${paraPt}pt; text-align: ${template.textAlign}; }`
    );
    HEADING_PT_RATIOS.forEach((ratio, index) => {
      const level = index + 1;
      const size = round(basePt * ratio * template.headingScale);
      const outline = forWord ? ` mso-outline-level: ${level};` : '';
      lines.push(
        `h${level} { font-family: ${headingFont}; font-size: ${size}pt; font-weight: ${template.headingWeight}; ` +
        `color: ${template.headingColor}; font-variant: ${headingVariant}; text-transform: ${headingCase}; ` +
        `line-height: 1.25; margin: ${headingTop}pt 0 ${headingBottom}pt;${outline} }`
      );
    });
    lines.push(
      '.h-num { margin-right: 0.5em; }',
      `a { color: ${template.linkColor}; text-decoration: underline; }`,
      `ul, ol { margin: 0 0 ${paraPt}pt; padding-left: 1.6em; }`,
      'li { margin-bottom: 2pt; }',
      'li > p { margin: 0; }',
      `blockquote { margin: 0 0 ${paraPt}pt; padding-left: 10pt; border-left: 3pt solid ${template.linkColor}; color: #55585e; font-style: italic; }`,
      `code { font-family: ${template.monoFont}; font-size: 0.9em; background: ${template.codeBg}; padding: 1pt 3pt; }`,
      `pre { font-family: ${template.monoFont}; font-size: 0.86em; background: ${template.codeBg}; padding: 8pt 10pt; white-space: pre-wrap; }`,
      'pre code { background: transparent; padding: 0; }',
      `table { border-collapse: collapse; width: 100%; margin-bottom: ${paraPt}pt; font-size: ${template.tableSize}em; }`,
      `th, td { border: 1pt solid #b9b9b4; padding: ${tablePadV}pt ${tablePadH}pt; text-align: left; }`,
      `th { background: ${template.tableHeadBg}; color: ${template.tableHeadColor}; font-weight: ${template.tableHeadWeight}; }`,
      `hr { border: 0; border-top: 1pt solid #b9b9b4; margin: 18pt 0; }`,
      'img { max-width: 100%; }',
      '.mk-data { margin: 0 0 10pt; border: 1pt solid #cccccc; }',
      '.mk-data-head { padding: 3pt 6pt; border-bottom: 1pt solid #e2e2e2; background: #fafafa; font-family: Arial, sans-serif; font-size: 9pt; }',
      '.mk-data-kind { margin-right: 6pt; color: #1a4f8a; font-weight: bold; text-transform: uppercase; }',
      '.mk-data-title { font-weight: bold; }',
      '.mk-data-meta { color: #777777; font-size: 8pt; }',
      '.mk-grid-wrap { overflow: visible; }',
      'table.mk-grid { width: 100%; margin: 0; border-collapse: collapse; font-family: Consolas, monospace; font-size: 8pt; }',
      'table.mk-grid th, table.mk-grid td { border: 0.5pt solid #dddddd; padding: 1pt 3pt; text-align: left; vertical-align: top; }',
      'table.mk-grid thead th { background: #f2f2f2; }',
      'table.mk-grid tfoot th, table.mk-grid tfoot td { border-top: 1pt solid #cccccc; background: #f7f7f7; font-weight: bold; }',
      'table.mk-grid tfoot .mk-total-func { color: #777777; font-weight: normal; }',
      'table.mk-grid tfoot .mk-total-value { margin-left: 6pt; color: #1a4f8a; }',
      'table.mk-grid thead th.mk-col-highlight, table.mk-grid tbody td.mk-col-highlight, table.mk-grid tfoot th.mk-col-highlight, table.mk-grid tfoot td.mk-col-highlight { background: #fff3cd; }',
      'table.mk-grid tbody tr.mk-row-highlight td { background: #fff3cd; }',
      'table.mk-grid tbody tr.mk-row-highlight td.mk-col-highlight { background: #ffe08a; }',
      'table.mk-grid td.mk-number { text-align: right; }',
      '.mk-null { color: #999999; }',
      '.mk-data-foot { padding: 2pt 6pt; border-top: 1pt solid #e2e2e2; background: #fafafa; color: #777777; font-size: 8pt; }',
      '.mk-notice { padding: 4pt 6pt; border: 1pt solid #e0c0c0; background: #fff6f6; color: #aa0000; font-size: 9pt; }'
    );
    if (!forWord) {
      lines.push(
        'body { max-width: 46rem; margin: 0 auto; padding: 3rem 2rem 6rem; background: #ffffff; }'
      );
    }
    return lines.join('\n');
  };

  const buildExportDocument = (contentHtml, template, title, forWord) => {
    const wordMeta = forWord
      ? '<\x21--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View>' +
        '<w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->'
      : '';
    const ns = forWord
      ? ' xmlns:o="urn:schemas-microsoft-com:office:office" ' +
        'xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"'
      : '';
    return [
      `<!doctype html><html${ns}><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>`,
      wordMeta,
      `<style>${buildDocumentCss(template, forWord)}</style>`,
      '<' + '/head><body>',
      `<div class="${forWord ? 'WordSection1' : 'doc'}">${contentHtml}</div>`,
      '<' + '/body></html>',
    ].join('\n');
  };

  const exportAs = async (kind) => {
    try {
      const base = slugify(state.title);
      if (kind === 'md') {
        downloadBlob(new Blob([state.content], { type: 'text/markdown;charset=utf-8' }), `${base}.md`);
        showToast(t('toast.exported'));
        return;
      }
      const directives = scanDirectives(state.content);
      const results = await Promise.all(directives.map(resolveEmbed));
      const markdown = buildResolvedMarkdown(state.content, directives, results);
      const html = renderDocument(markdown, state.template);
      if (kind === 'word') {
        const doc = buildExportDocument(html, state.template, state.title, true);
        downloadBlob(new Blob([`\ufeff${doc}`], { type: 'application/msword' }), `${base}.doc`);
        showToast(t('toast.word'));
        return;
      }
      const doc = buildExportDocument(html, state.template, state.title, false);
      downloadBlob(new Blob([doc], { type: 'text/html;charset=utf-8' }), `${base}.html`);
      showToast(t('toast.exported'));
    } catch (error) {
      console.error('sibylmarkdown: export failed.', error);
      showToast(t('toast.exportError'));
    }
  };

  /* ------------------------------------------------------------------------
     Saving and opening the Markdown document.
     ------------------------------------------------------------------------ */

  const saveToHandle = async (fileHandle) => {
    const writable = await fileHandle.createWritable();
    try {
      await writable.write(state.content);
      await writable.close();
    } catch (error) {
      try {
        await writable.abort();
      } catch (abortError) {
        console.warn('sibylmarkdown: could not abort the failed file write.', abortError);
      }
      throw error;
    }
  };

  const saveAsDocument = async () => {
    if (typeof window.showSaveFilePicker !== 'function') {
      const name = `${slugify(state.title)}.md`;
      downloadBlob(new Blob([state.content], { type: 'text/markdown;charset=utf-8' }), name);
      state.fileName = name;
      renderStatus();
      showToast(t('toast.saved'));
      return;
    }

    try {
      const fileHandle = await window.showSaveFilePicker({
        suggestedName: `${slugify(state.title)}.md`,
        types: [{
          description: 'Markdown document',
          accept: { 'text/markdown': ['.md'] },
        }],
        excludeAcceptAllOption: true,
      });
      await saveToHandle(fileHandle);
      currentFileHandle = fileHandle;
      state.fileName = fileHandle.name;
      state.title = fileHandle.name.replace(/\.[^.]+$/, '') || state.title;
      renderStatus();
      showToast(t('toast.saved'));
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      console.error('sibylmarkdown: save failed.', error);
      showToast(t('toast.saveError'));
    }
  };

  const saveDocument = async () => {
    if (!currentFileHandle) {
      await saveAsDocument();
      return;
    }
    try {
      await saveToHandle(currentFileHandle);
      showToast(t('toast.saved'));
    } catch (error) {
      console.error('sibylmarkdown: save failed.', error);
      showToast(t('toast.saveError'));
    }
  };

  const applyDocument = (name, text, handle = null) => {
    state.content = text;
    state.title = (name || '').replace(/\.[^.]+$/, '') || 'Informe';
    state.fileName = name || '';
    currentFileHandle = handle;
    el.editor.value = text;
    el.editor.scrollTop = 0;
    renderStatus();
    renderPreview();
  };

  const openDocument = async () => {
    if (typeof window.showOpenFilePicker !== 'function') {
      el.openFileInput.value = '';
      el.openFileInput.click();
      return;
    }

    try {
      const [fileHandle] = await window.showOpenFilePicker({
        multiple: false,
        types: [{
          description: 'Markdown document',
          accept: { 'text/markdown': ['.md', '.markdown'], 'text/plain': ['.txt'] },
        }],
      });
      const file = await fileHandle.getFile();
      const text = await file.text();
      applyDocument(file.name, text, fileHandle);
      showToast(t('toast.opened'));
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      console.error('sibylmarkdown: open failed.', error);
      showToast(t('toast.openError'));
    }
  };

  const openDocumentFromInput = async () => {
    const file = el.openFileInput.files && el.openFileInput.files[0];
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      applyDocument(file.name, text);
      showToast(t('toast.opened'));
    } catch (error) {
      console.error('sibylmarkdown: open failed.', error);
      showToast(t('toast.openError'));
    } finally {
      el.openFileInput.value = '';
    }
  };

  /* ------------------------------------------------------------------------
     Text transformations: lists and smart tables.
     ------------------------------------------------------------------------ */

  const LIST_MARKER_RE = /^(?:[-*+]|\d+[.)])\s+/;

  const extractListItems = (text) => text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.replace(LIST_MARKER_RE, '').trim());

  const toUnorderedList = (text) => {
    const items = extractListItems(text);
    if (items.length === 0) {
      return null;
    }
    return items.map((item) => `- ${item}`).join('\n');
  };

  const toOrderedList = (text) => {
    const items = extractListItems(text);
    if (items.length === 0) {
      return null;
    }
    return items.map((item, index) => `${index + 1}. ${item}`).join('\n');
  };

  const splitTableRowCells = (line) => {
    if (line.includes('\t')) {
      return line.split(/\t+/).map((cell) => cell.trim());
    }
    if (/\s{2,}/.test(line)) {
      return line.split(/\s{2,}/).map((cell) => cell.trim());
    }
    if (line.includes(',')) {
      return line.split(',').map((cell) => cell.trim());
    }
    if (line.includes(';')) {
      return line.split(';').map((cell) => cell.trim());
    }
    return [line.trim()];
  };

  const escapeTableCell = (cell) => cell.replace(/\|/g, '\\|');

  const buildSmartTable = (text, hasHeader, columnPrefix) => {
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) {
      return null;
    }

    const rows = lines.map(splitTableRowCells);
    const columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
    const normalizedRows = rows.map((row) => {
      const padded = row.slice();
      while (padded.length < columnCount) {
        padded.push('');
      }
      return padded;
    });

    const headerRow = hasHeader
      ? normalizedRows[0]
      : Array.from({ length: columnCount }, (_, index) => `${columnPrefix} ${index + 1}`);
    const bodyRows = hasHeader ? normalizedRows.slice(1) : normalizedRows;

    const formatRow = (cells) => `| ${cells.map(escapeTableCell).join(' | ')} |`;
    const separatorRow = `| ${Array(columnCount).fill('---').join(' | ')} |`;

    return [formatRow(headerRow), separatorRow, ...bodyRows.map(formatRow)].join('\n');
  };

  const replaceEditorRange = (start, end, replacement, caretStart, caretEnd) => {
    const value = el.editor.value;
    const nextValue = value.slice(0, start) + replacement + value.slice(end);
    const scrollTop = el.editor.scrollTop;
    el.editor.value = nextValue;
    const from = typeof caretStart === 'number' ? caretStart : start + replacement.length;
    const to = typeof caretEnd === 'number' ? caretEnd : from;
    el.editor.setSelectionRange(from, to);
    el.editor.scrollTop = scrollTop;
    el.editor.focus();
    invalidateEditorLayout();
  };

  const applySelectionTransform = async (transformFn) => {
    const start = el.editor.selectionStart;
    const end = el.editor.selectionEnd;
    if (start === end) {
      showToast(t('toast.noSelection'));
      return;
    }
    const selected = el.editor.value.slice(start, end);
    const result = await transformFn(selected);
    if (result === null) {
      showToast(t('toast.noSelection'));
      return;
    }
    replaceEditorRange(start, end, result);
    state.content = el.editor.value;
    renderStatus();
    scheduleRender();
  };

  const transformSelectionToUnorderedList = () => applySelectionTransform(toUnorderedList);

  const transformSelectionToOrderedList = () => applySelectionTransform(toOrderedList);

  const transformSelectionToSmartTable = () => applySelectionTransform(async (text) =>
    buildSmartTable(text, await Dialog.confirm(t('confirm.tableHeader')), t('table.columnPrefix'))
  );

  /* ------------------------------------------------------------------------
     Inline Markdown formatting.
     ------------------------------------------------------------------------ */

  const getSelectionRange = () => ({
    start: el.editor.selectionStart,
    end: el.editor.selectionEnd,
    text: el.editor.value.slice(el.editor.selectionStart, el.editor.selectionEnd),
  });

  const commitEditorEdit = (start, end, replacement, caretStart, caretEnd) => {
    replaceEditorRange(start, end, replacement, caretStart, caretEnd);
    state.content = el.editor.value;
    renderStatus();
    scheduleRender();
  };

  const toggleInlineMark = (marker, endMarker = marker) => {
    const { start, end, text } = getSelectionRange();
    const value = el.editor.value;
    const openLen = marker.length;
    const closeLen = endMarker.length;
    const wrappedInside = text.length >= openLen + closeLen
      && text.startsWith(marker) && text.endsWith(endMarker);
    const surroundedOutside = start >= openLen
      && value.slice(start - openLen, start) === marker
      && value.slice(end, end + closeLen) === endMarker;

    if (surroundedOutside) {
      const outerStart = start - openLen;
      const outerEnd = end + closeLen;
      const inner = value.slice(outerStart + openLen, outerEnd - closeLen);
      commitEditorEdit(outerStart, outerEnd, inner, outerStart, outerStart + inner.length);
      return;
    }

    if (wrappedInside) {
      const inner = text.slice(openLen, text.length - closeLen);
      commitEditorEdit(start, end, inner, start, start + inner.length);
      return;
    }

    const replacement = `${marker}${text}${endMarker}`;
    const caret = start + openLen;
    commitEditorEdit(start, end, replacement, caret, caret + text.length);
  };

  const transformSelectedLines = (transform) => {
    const { start, end } = getSelectionRange();
    const value = el.editor.value;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const nextBreak = value.indexOf('\n', end);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const lines = value.slice(lineStart, lineEnd).split('\n');
    const replacement = transform(lines).join('\n');
    commitEditorEdit(lineStart, lineEnd, replacement, lineStart, lineStart + replacement.length);
  };

  const toggleHeading = () => transformSelectedLines((lines) => lines.map((line) => {
    const match = line.match(/^(#{1,6})\s+(.*)$/);
    const level = match ? match[1].length : 0;
    const content = match ? match[2] : line;
    const nextLevel = level >= 3 ? 0 : level + 1;
    return nextLevel === 0 ? content : `${'#'.repeat(nextLevel)} ${content}`;
  }));

  const paragraphRangeAt = (value, position) => {
    let start = value.lastIndexOf('\n', position - 1) + 1;
    let end = value.indexOf('\n', position);
    if (end === -1) {
      end = value.length;
    }
    const isBlank = (from, to) => value.slice(from, to).trim() === '';
    while (start > 0) {
      const prevEnd = start - 1;
      const prevStart = value.lastIndexOf('\n', prevEnd - 1) + 1;
      if (isBlank(prevStart, prevEnd)) {
        break;
      }
      start = prevStart;
    }
    while (end < value.length) {
      const nextStart = end + 1;
      let nextEnd = value.indexOf('\n', nextStart);
      if (nextEnd === -1) {
        nextEnd = value.length;
      }
      if (isBlank(nextStart, nextEnd)) {
        break;
      }
      end = nextEnd;
    }
    return [start, end];
  };

  const toggleBlockquote = () => {
    if (el.editor.selectionStart === el.editor.selectionEnd) {
      const [start, end] = paragraphRangeAt(el.editor.value, el.editor.selectionStart);
      el.editor.setSelectionRange(start, end);
    }
    transformSelectedLines((lines) => {
      const quoted = lines.every((line) => /^>\s?/.test(line) || line.trim() === '');
      return lines.map((line) => (quoted ? line.replace(/^>\s?/, '') : `> ${line}`));
    });
  };

  const insertLink = () => {
    const { start, end, text } = getSelectionRange();
    if (text.length > 0) {
      const replacement = `[${text}](url)`;
      const urlStart = start + text.length + 3;
      commitEditorEdit(start, end, replacement, urlStart, urlStart + 3);
      return;
    }
    commitEditorEdit(start, end, '[](url)', start + 1, start + 1);
  };

  /* ------------------------------------------------------------------------
     Building selects for fonts.
     ------------------------------------------------------------------------ */

  const fillFontSelect = (select, options, extra) => {
    const entries = extra ? [extra, ...options] : options;
    entries.forEach((option) => {
      const node = document.createElement('option');
      node.value = option.css;
      node.textContent = option.label;
      if (option.i18n) {
        node.dataset.i18n = option.i18n;
      }
      select.appendChild(node);
    });
  };

  /* ------------------------------------------------------------------------
     Event wiring.
     ------------------------------------------------------------------------ */

  const bindEvents = () => {
    $$('.seg-btn').forEach((button) => {
      button.addEventListener('click', () => {
        state.mode = button.dataset.mode;
        applyMode();
        syncScrollPosition('editor');
      });
    });

    el.editor.addEventListener('scroll', () => onPanelScroll('editor'));
    el.previewPane.addEventListener('scroll', () => onPanelScroll('preview'));
    el.syncLeft.addEventListener('click', () => syncScrollPosition('editor'));
    el.syncRight.addEventListener('click', () => syncScrollPosition('preview'));
    window.addEventListener('resize', () => {
      invalidatePreviewPoints();
      invalidateEditorLayout();
    });

    el.langSelect.addEventListener('change', () => {
      state.lang = el.langSelect.value;
      applyLanguage();
      renderPreview();
    });

    el.templateToggle.addEventListener('click', openPanel);
    el.panelClose.addEventListener('click', closePanel);
    el.outlineToggle.addEventListener('click', openOutline);
    el.outlineClose.addEventListener('click', closeOutline);
    el.dataToggle.addEventListener('click', () => {
      if (el.dataPanel.classList.contains('is-open')) {
        closeDataPanel();
      } else {
        openDataPanel();
      }
    });
    el.dataClose.addEventListener('click', closeDataPanel);
    el.dataLoad.addEventListener('click', openDataFile);
    el.dataClear.addEventListener('click', clearProject);
    el.dataSearch.addEventListener('input', renderDataGroups);
    el.dataGroups.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-insert-kind]');
      if (!button) {
        return;
      }
      insertEmbed(button.dataset.insertKind, button.dataset.insertName);
    });
    el.outlineDepth.addEventListener('change', () => {
      state.outlineDepth = clamp(Number(el.outlineDepth.value) || state.outlineDepth, 1, 6);
      renderOutline();
    });
    el.scrim.addEventListener('click', closeAllPanels);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAllPanels();
      }
    });

    el.editor.addEventListener('input', () => {
      state.content = el.editor.value;
      renderStatus();
      invalidateEditorLayout();
      scheduleRender();
    });

    el.editor.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') {
        return;
      }
      event.preventDefault();
      const start = el.editor.selectionStart;
      const end = el.editor.selectionEnd;
      replaceEditorRange(start, end, '  ');
      state.content = el.editor.value;
      renderStatus();
      scheduleRender();
    });

    bindTemplateControls();
    el.open.addEventListener('click', openDocument);
    el.openFileInput.addEventListener('change', openDocumentFromInput);
    el.openDataInput.addEventListener('change', async () => {
      const file = el.openDataInput.files && el.openDataInput.files[0];
      el.openDataInput.value = '';
      if (file) {
        await loadProjectFile(file);
      }
    });
    el.save.addEventListener('click', saveDocument);
    el.saveAs.addEventListener('click', saveAsDocument);
    el.listUnordered.addEventListener('click', transformSelectionToUnorderedList);
    el.listOrdered.addEventListener('click', transformSelectionToOrderedList);
    el.smartTable.addEventListener('click', transformSelectionToSmartTable);
    el.mdBold.addEventListener('click', () => toggleInlineMark('**'));
    el.mdItalic.addEventListener('click', () => toggleInlineMark('*'));
    el.mdStrike.addEventListener('click', () => toggleInlineMark('~~'));
    el.mdHeading.addEventListener('click', toggleHeading);
    el.mdCode.addEventListener('click', () => toggleInlineMark('`'));
    el.mdQuote.addEventListener('click', toggleBlockquote);
    el.mdLink.addEventListener('click', insertLink);
    el.editorFontDecrease.addEventListener('click', () => changeEditorFontSize(-EDITOR_FONT_STEP));
    el.editorFontIncrease.addEventListener('click', () => changeEditorFontSize(EDITOR_FONT_STEP));
    el.exportWord.addEventListener('click', () => { exportAs('word'); });
    el.exportHtml.addEventListener('click', () => { exportAs('html'); });
    el.exportMd.addEventListener('click', () => { exportAs('md'); });
  };

  const bindTemplateControls = () => {
    const controls = el.controls;
    controls.preset.addEventListener('change', () => {
      if (controls.preset.value === 'custom') {
        return;
      }
      applyPreset(controls.preset.value);
    });
    controls.bodyFont.addEventListener('change', () => patchTemplate({ bodyFont: controls.bodyFont.value }));
    controls.headingFont.addEventListener('change', () => patchTemplate({ headingFont: controls.headingFont.value }));
    controls.monoFont.addEventListener('change', () => patchTemplate({ monoFont: controls.monoFont.value }));
    controls.baseSize.addEventListener('input', () => patchTemplate({ baseSize: Number(controls.baseSize.value) }));
    controls.lineHeight.addEventListener('input', () => patchTemplate({ lineHeight: Number(controls.lineHeight.value) }));
    controls.paraSpacing.addEventListener('input', () => patchTemplate({ paraSpacing: Number(controls.paraSpacing.value) }));
    controls.align.addEventListener('change', () => patchTemplate({ textAlign: controls.align.value }));
    controls.linkColor.addEventListener('input', () => patchTemplate({ linkColor: controls.linkColor.value }));
    controls.headingColor.addEventListener('input', () => patchTemplate({ headingColor: controls.headingColor.value }));
    controls.headingWeight.addEventListener('input', () => patchTemplate({ headingWeight: Number(controls.headingWeight.value) }));
    controls.headingScale.addEventListener('input', () => patchTemplate({ headingScale: Number(controls.headingScale.value) }));
    controls.headingCase.addEventListener('change', () => patchTemplate({ headingCase: controls.headingCase.value }));
    controls.numberHeadings.addEventListener('change', () => patchTemplate({ numberHeadings: controls.numberHeadings.checked }));
    controls.numberDepth.addEventListener('input', () => patchTemplate({ numberDepth: Number(controls.numberDepth.value) }));
    controls.numberStyle.addEventListener('change', () => patchTemplate({ numberStyle: controls.numberStyle.value }));
    controls.codeBg.addEventListener('input', () => patchTemplate({ codeBg: controls.codeBg.value }));
    controls.tableHeadBg.addEventListener('input', () => patchTemplate({ tableHeadBg: controls.tableHeadBg.value }));
    controls.tableHeadColor.addEventListener('input', () => patchTemplate({ tableHeadColor: controls.tableHeadColor.value }));
    controls.tableHeadWeight.addEventListener('input', () => patchTemplate({ tableHeadWeight: Number(controls.tableHeadWeight.value) }));
    controls.tableSize.addEventListener('input', () => patchTemplate({ tableSize: Number(controls.tableSize.value) }));
    controls.tablePadding.addEventListener('input', () => patchTemplate({ tablePadding: Number(controls.tablePadding.value) }));
    controls.pageSize.addEventListener('change', () => patchTemplate({ pageSize: controls.pageSize.value }));
    controls.pageMargin.addEventListener('input', () => patchTemplate({ pageMargin: Number(controls.pageMargin.value) }));
    el.reset.addEventListener('click', () => {
      state.template = { ...DEFAULT_TEMPLATE };
      renderTemplateControls();
      applyTemplateToPreview();
      renderPreview();
      renderStatus();
      showToast(t('toast.reset'));
    });
  };

  const scheduleRender = debounce(renderPreview, 120);

  /* ------------------------------------------------------------------------
     Bootstrap.
     ------------------------------------------------------------------------ */

  const init = () => {
    cacheDom();
    marked.use({ gfm: true, breaks: false });
    Dialog.bind();
    Theme.load();
    Theme.bind();

    fillFontSelect(el.controls.bodyFont, FONT_OPTIONS);
    fillFontSelect(el.controls.headingFont, FONT_OPTIONS, {
      label: 'Match body text',
      css: 'inherit',
      i18n: 'panel.headingMatch',
    });
    fillFontSelect(el.controls.monoFont, MONO_OPTIONS);


    el.editor.value = state.content;
    el.langSelect.value = state.lang;
    el.outlineDepth.value = String(state.outlineDepth);

    renderTemplateControls();
    applyTemplateToPreview();
    applyLanguage();
    applyMode();
    applyEditorFontSize();
    renderDataPanel();
    renderStatus();
    renderPreview();
    bindEvents();
  };

  /* Small self-test battery for the nested folder support. It is run by hand
     from the console (sibylmarkdown.selfTest()) and does not need any window. */
  const selfTest = () => {
    const results = [];
    const assert = (condition, message) => {
      if (!condition) {
        throw new Error(message);
      }
    };
    const check = (name, body) => {
      try {
        body();
        results.push({ name: name, ok: true, detail: '' });
      } catch (error) {
        results.push({ name: name, ok: false, detail: String((error && error.message) || error) });
      }
    };
    const nested = {
      format: 'sibyljson',
      version: 2,
      name: 'nested',
      folders: ['Ventas', '2026', 'Compras'],
      folderParents: { '2026': 'Ventas' },
      tables: [],
      queries: [
        { name: 'q1', description: '', sql: 'SELECT 1 AS one', folder: 'Ventas' },
        { name: 'q2', description: '', sql: 'SELECT 1 AS one', folder: '2026' },
        { name: 'q3', description: '', sql: 'SELECT 1 AS one', folder: 'Compras' },
      ],
      scripts: [],
      settings: {},
    };
    const before = { project: state.project, file: state.projectFile, search: el.dataSearch.value };
    check('When_NestedProject_Expect_Parsed', () => {
      const result = ENGINE.Persistence.parseProject(JSON.stringify(nested));
      assert(result.ok, 'the nested project parses: ' + JSON.stringify(result.errors || []));
      assert(result.project.folderParents && result.project.folderParents['2026'] === 'Ventas', 'the parent map is kept');
      assert(ENGINE.Model.folderPath(result.project, '2026', 'objects') === 'Ventas / 2026', 'the path is rebuilt');
    });
    check('When_FlatProject_Expect_StillRead', () => {
      const flat = { ...nested, version: 1, folderParents: undefined };
      delete flat.folderParents;
      const result = ENGINE.Persistence.parseProject(JSON.stringify(flat));
      assert(result.ok, 'a flat version 1 project still loads: ' + JSON.stringify(result.errors || []));
    });
    check('When_InvalidParent_Expect_Rejected', () => {
      const broken = { ...nested, folders: ['A', 'B'], folderParents: { 'B': 'Z' } };
      assert(!ENGINE.Persistence.parseProject(JSON.stringify(broken)).ok, 'an unknown parent is rejected');
    });
    check('When_NestedProject_Expect_TwoLevelPanel', () => {
      const result = loadProjectText(JSON.stringify(nested), 'nested.json');
      assert(result.ok, 'the project loads');
      renderDataGroups();
      assert(document.querySelectorAll('.data-folder').length === 3, 'two roots and their child are painted');
      assert(document.querySelector('.data-folder.data-depth-1') !== null, 'the child has its depth class');
      assert(document.querySelector('[data-insert-name="q2"]') !== null, 'the nested query is in the panel');
    });
    check('When_ThreeLevelProject_Expect_AllLevels', () => {
      const deep = {
        ...nested,
        name: 'deep',
        folders: ['Ventas', '2026', 'Enero', 'Compras'],
        folderParents: { '2026': 'Ventas', 'Enero': '2026' },
        queries: nested.queries.concat([
          { name: 'q4', description: '', sql: 'SELECT 1 AS one', folder: 'Enero' },
        ]),
      };
      const result = loadProjectText(JSON.stringify(deep), 'deep.json');
      assert(result.ok, 'the three-level project loads: ' + JSON.stringify(result.errors || []));
      assert(ENGINE.Model.folderPath(state.project, 'Enero', 'objects') === 'Ventas / 2026 / Enero', 'the third-level path is rebuilt');
      renderDataGroups();
      assert(document.querySelectorAll('.data-folder').length === 4, 'every folder of the tree is painted');
      assert(document.querySelector('.data-folder.data-depth-2') !== null, 'the third level has its depth class');
      assert(document.querySelector('[data-insert-name="q4"]') !== null, 'the third-level query is in the panel');
    });
    check('When_SearchChildPath_Expect_ParentKept', () => {
      loadProjectText(JSON.stringify(nested), 'nested.json');
      el.dataSearch.value = '2026';
      renderDataGroups();
      assert(document.querySelector('[data-insert-name="q2"]') !== null, 'the matching child is shown');
      assert(document.querySelector('[data-insert-name="q1"]') === null, 'its parent is shown without the items that do not match');
      assert(document.querySelector('[data-insert-name="q3"]') === null, 'and the unrelated root is left out');
      assert(document.querySelectorAll('.data-folder').length === 2, 'the parent and the child are painted');
    });
    check('When_SyncButtons_Expect_LeftAndRightAroundTheDivider', () => {
      const left = document.querySelector('#sync-left');
      const right = document.querySelector('#sync-right');
      assert(left && right, 'the two sync buttons exist');
      const group = left.closest('.sync-buttons');
      assert(group && group === right.closest('.sync-buttons'), 'the buttons share one group');
      assert(group.closest('.app-bar'), 'the group lives in the top bar');
      assert(left.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING, 'the left button comes first');
      assert(left.dataset.i18nTitle === 'sync.left', 'the left button is translated');
      assert(right.dataset.i18nTitle === 'sync.right', 'the right button is translated');
      const savedMode = state.mode;
      try {
        state.mode = 'split';
        applyMode();
        const bar = document.querySelector('.app-bar').getBoundingClientRect();
        const box = group.getBoundingClientRect();
        const centre = (bar.left + bar.right) / 2;
        if (getComputedStyle(group).position === 'absolute') {
          assert(Math.abs((box.left + box.right) / 2 - centre) <= 1, 'the group is centred above the divider');
          assert(Math.abs((box.top + box.bottom) / 2 - (bar.top + bar.bottom) / 2) <= 1, 'the group sits in the top bar');
          assert(left.getBoundingClientRect().right <= centre + 0.5, 'the left button sits left of the divider');
          assert(right.getBoundingClientRect().left >= centre - 0.5, 'the right button sits right of the divider');
        } else {
          assert(box.top >= bar.top - 1 && box.bottom <= bar.bottom + 1, 'the group sits in the top bar');
        }
      } finally {
        state.mode = savedMode;
        applyMode();
      }
    });
    check('When_LongDocumentWithEmbeds_Expect_PreviewKeepsTheSourceLines', () => {
      const saved = {
        content: state.content,
        value: el.editor.value,
        editorScroll: el.editor.scrollTop,
        previewScroll: el.previewPane.scrollTop,
        mode: state.mode,
      };
      try {
        state.mode = 'split';
        applyMode();
        const lines = [];
        for (let i = 0; i < 120; i += 1) {
          lines.push(`## Section ${i}`, '', `Text of paragraph ${i}.`, '', `{{query:missing-${i}}}`, '', `Text after ${i}.`, '');
        }
        state.content = lines.join('\n');
        el.editor.value = state.content;
        renderPreview();
        const first = el.preview.querySelector('[data-mk-embed="0"]');
        const later = el.preview.querySelector('[data-mk-embed="60"]');
        assert(first, 'the first embed is rendered');
        assert(later, 'the embed after sixty directives is rendered');
        assert(Number(first.dataset.line) === 4, 'the first embed keeps the source line of its directive');
        assert(Number(later.dataset.line) === 484, 'the later embed keeps the source line of its directive');
        const editorMax = el.editor.scrollHeight - el.editor.clientHeight;
        if (editorMax <= 0) {
          return;
        }
        el.editor.scrollTop = Math.round(editorMax * 0.5);
        el.syncLeft.click();
        const topLine = Math.round(editorLineForY(el.editor.scrollTop));
        const paneRect = el.previewPane.getBoundingClientRect();
        const top = previewBlocks().find((block) => block.getBoundingClientRect().bottom > paneRect.top + 1);
        assert(top, 'the preview has a visible block');
        assert(
          Math.abs(Number(top.dataset.line) - topLine) <= 8,
          'the preview top line follows the editor top line after many embeds',
        );
      } finally {
        state.content = saved.content;
        el.editor.value = saved.value;
        state.mode = saved.mode;
        applyMode();
        renderPreview();
        el.editor.scrollTop = saved.editorScroll;
        el.previewPane.scrollTop = saved.previewScroll;
      }
    });
    check('When_SyncButtonsPressed_Expect_SourceFixedAndTargetAligned', () => {
      const saved = {
        content: state.content,
        value: el.editor.value,
        editorScroll: el.editor.scrollTop,
        previewScroll: el.previewPane.scrollTop,
        mode: state.mode,
      };
      try {
        state.mode = 'split';
        applyMode();
        const lines = [];
        for (let i = 0; i < 240; i += 1) {
          lines.push(`## Section ${i}`, '', `Text of paragraph ${i}.`, '');
        }
        state.content = lines.join('\n');
        el.editor.value = state.content;
        renderPreview();
        const editorMax = el.editor.scrollHeight - el.editor.clientHeight;
        const previewMax = el.previewPane.scrollHeight - el.previewPane.clientHeight;
        if (editorMax <= 0 || previewMax <= 0) {
          return;
        }
        const editorTop = Math.round(editorMax * 0.4);
        el.editor.scrollTop = editorTop;
        const editorBefore = el.editor.scrollTop;
        el.syncLeft.click();
        assert(Math.abs(el.editor.scrollTop - editorBefore) <= 2, 'the left panel stays fixed');
        const previewExpected = clamp(previewYForLine(editorLineForY(editorBefore)), 0, previewMax);
        assert(
          Math.abs(el.previewPane.scrollTop - previewExpected) <= 2,
          'the right panel shows at its top the text at the top of the left panel',
        );

        const previewTop = Math.round(previewMax * 0.6);
        el.previewPane.scrollTop = previewTop;
        const previewBefore = el.previewPane.scrollTop;
        el.syncRight.click();
        assert(Math.abs(el.previewPane.scrollTop - previewBefore) <= 2, 'the right panel stays fixed');
        const editorExpected = clamp(editorYForLine(previewLineForY(previewBefore)), 0, editorMax);
        assert(
          Math.abs(el.editor.scrollTop - editorExpected) <= 2,
          'the left panel shows at its top the text at the top of the right panel',
        );
      } finally {
        state.content = saved.content;
        el.editor.value = saved.value;
        state.mode = saved.mode;
        applyMode();
        renderPreview();
        el.editor.scrollTop = saved.editorScroll;
        el.previewPane.scrollTop = saved.previewScroll;
      }
    });
    check('When_IntersectAndExcept_Expect_SetOperationRows', () => {
      const table = ENGINE.Model.createTable('t', [{ name: 'id' }, { name: 'v' }]);
      table.rows = [{ id: 1, v: 1 }, { id: 2, v: 2 }, { id: 3, v: 2 }];
      const project = { name: 'setop', tables: [table], queries: [] };
      const run = (sql) => ENGINE.SqlEngine.runSafe(sql, project);
      const intersect = run('SELECT v FROM t INTERSECT SELECT v FROM t');
      assert(intersect.ok, 'INTERSECT runs: ' + (intersect.error && intersect.error.message));
      assert(JSON.stringify(intersect.result.rows) === JSON.stringify([[1], [2]]), 'INTERSECT keeps each common value once');
      const exceptAll = run('SELECT v FROM t EXCEPT ALL SELECT v FROM t WHERE id = 2');
      assert(exceptAll.ok, 'EXCEPT ALL runs: ' + (exceptAll.error && exceptAll.error.message));
      assert(JSON.stringify(exceptAll.result.rows) === JSON.stringify([[1], [2]]), 'EXCEPT ALL removes one occurrence of the right side');
    });
    const commaRightProject = () => {
      const table = (name, rows) => {
        const created = ENGINE.Model.createTable(name, [{ name: 'k', type: 'number' }, { name: 'val', type: 'string' }]);
        created.rows = rows.map(([k, val]) => ({ k, val }));
        return created;
      };
      return {
        name: 'comma-right',
        tables: [
          table('a', [[1, 'a1'], [2, 'a2']]),
          table('b', [[1, 'b1']]),
          table('c', [[1, 'c1'], [9, 'c9']]),
        ],
        queries: [],
      };
    };
    check('When_CommaJoinBeforeRightJoin_Expect_CommaTablesKeepTheirRows', () => {
      const outcome = ENGINE.SqlEngine.runSafe(
        'SELECT a.val AS av, b.val AS bv, c.val AS cv FROM a, b RIGHT JOIN c ON b.k = c.k ORDER BY cv, av',
        commaRightProject(),
      );
      assert(outcome.ok, 'the query runs: ' + (outcome.error && outcome.error.message));
      assert(
        JSON.stringify(outcome.result.rows)
          === JSON.stringify([['a1', 'b1', 'c1'], ['a2', 'b1', 'c1'], ['a1', null, 'c9'], ['a2', null, 'c9']]),
        'JOIN binds more tightly than the comma: c9 keeps every row of a and only b is null',
      );
    });
    check('When_CommaJoinBeforeRightJoinWhereEquality_Expect_FilterAfterJoin', () => {
      const outcome = ENGINE.SqlEngine.runSafe(
        'SELECT a.val AS av, b.val AS bv, c.val AS cv FROM a, b RIGHT JOIN c ON b.k = c.k WHERE a.k = b.k ORDER BY cv, av',
        commaRightProject(),
      );
      assert(outcome.ok, 'the query runs: ' + (outcome.error && outcome.error.message));
      assert(
        JSON.stringify(outcome.result.rows) === JSON.stringify([['a1', 'b1', 'c1']]),
        'the WHERE equality runs after the RIGHT JOIN, so the null-extended c9 row is discarded',
      );
    });
    const subqueryProject = () => {
      const table = (name, fields, rows) => {
        const created = ENGINE.Model.createTable(name, fields.map((field) => ({ name: field })));
        created.rows = rows.map((row) => {
          const object = {};
          fields.forEach((field, index) => {
            object[field] = row[index];
          });
          return object;
        });
        return created;
      };
      return {
        name: 'subqueries',
        tables: [
          table('a', ['id', 'c_id'], [[1, 10], [2, 10], [3, 20]]),
          table('c', ['id'], [[10], [20]]),
          table('b', ['id', 'a_id', 'c_id'], [[1, 1, 10], [2, 1, 10], [3, 2, 20], [4, 3, 20]]),
        ],
        queries: [],
      };
    };
    const runSubquery = (sql) => {
      const outcome = ENGINE.SqlEngine.runSafe(sql, subqueryProject());
      assert(outcome.ok, 'the query runs: ' + (outcome.error && outcome.error.message));
      return outcome.result.rows;
    };
    check('When_PushedFilterSubqueryCorrelatedToJoin_Expect_OuterRowKept', () => {
      const rows = runSubquery('SELECT a.id FROM a JOIN c ON c.id = a.c_id WHERE a.id = (SELECT MAX(b.a_id) FROM b WHERE b.a_id = a.id AND b.c_id = c.id) ORDER BY a.id');
      assert(JSON.stringify(rows) === JSON.stringify([[1], [3]]), 'the filter waits for the join that gives the subquery its outer row');
    });
    check('When_PushedNotExistsCorrelatedToJoin_Expect_InvalidRowsDropped', () => {
      const rows = runSubquery('SELECT a.id FROM a JOIN c ON c.id = a.c_id WHERE a.id = 2 OR NOT EXISTS (SELECT 1 FROM b WHERE b.a_id = a.id AND b.c_id = c.id) ORDER BY a.id');
      assert(JSON.stringify(rows) === JSON.stringify([[2]]), 'NOT EXISTS is not evaluated before the join, so it does not let every row through');
    });
    check('When_JoinOnSubqueryCorrelatedToRight_Expect_RowsPaired', () => {
      const rows = runSubquery('SELECT a.id AS aid, c.id AS cid FROM a JOIN c ON a.id = (SELECT MAX(b.a_id) FROM b WHERE b.a_id = a.id AND b.c_id = c.id) ORDER BY a.id, c.id');
      assert(JSON.stringify(rows) === JSON.stringify([[1, 10], [2, 20], [3, 20]]), 'a subquery of an ON runs with the merged row, not as a constant of one side');
    });
    check('When_PivotHasSeveralParameters_Expect_EachSelectionInItsPlace', () => {
      const sales = ENGINE.Model.createTable('sales', [
        { name: 'region' },
        { name: 'year', type: 'number' },
        { name: 'amount', type: 'number' },
      ]);
      sales.rows = [
        { region: 'N', year: 2023, amount: 10 },
        { region: 'N', year: 2024, amount: 20 },
        { region: 'S', year: 2023, amount: 30 },
      ];
      const project = { name: 'pivot', tables: [sales], queries: [] };
      const sql = 'PIVOT FROM sales WHERE year = {{ 2023..2024 | Y }} ROWS region COLUMNS year VALUES SUM(amount + {{ 0..0 | M }}) AS total';
      const outcome = ENGINE.SqlEngine.runSafe(sql, project, null, [1, 0]);
      assert(outcome.ok, 'the PIVOT with two parameters runs: ' + (outcome.error && outcome.error.message));
      assert(JSON.stringify(outcome.result.columns) === JSON.stringify(['region', '2024']), 'the column axis uses its own selection');
      assert(JSON.stringify(outcome.result.rows) === JSON.stringify([['N', 20]]), 'the cells use the same selections');

      project.queries.push({ name: 'years', description: '', sql: 'SELECT DISTINCT year FROM sales ORDER BY year' });
      const inSql = 'PIVOT FROM sales WHERE year IN {{ years | Y }} ROWS region COLUMNS year VALUES SUM(amount) AS total';
      const analysis = ENGINE.SqlParams.analyze(inSql, project);
      assert(analysis.params[0].listContext === true, 'an IN parameter is a list');
      const inRun = ENGINE.SqlEngine.runSafe(inSql, project, null, [1]);
      assert(JSON.stringify(inRun.result.rows) === JSON.stringify([['N', 10], ['S', 30]]), 'the chosen value of the list is the one that runs');
    });
    const grouping = ENGINE.Model.createTable('g', [
      { name: 'a', type: 'number' },
      { name: 'b', type: 'number' },
      { name: 'c' },
    ]);
    grouping.rows = [
      { a: 1, b: 2, c: 'x' },
      { a: 2, b: 1, c: 'y' },
      { a: 2, b: 2, c: 'z' },
      { a: 3, b: 3, c: 'w' },
    ];
    const groupingProject = { name: 'grouping', tables: [grouping], queries: [] };
    const runGrouping = (sql) => ENGINE.SqlEngine.runSafe(sql, groupingProject);
    check('When_StarWithGroupBy_Expect_GroupedFieldsOnly', () => {
      const bad = runGrouping('SELECT * FROM g GROUP BY a');
      assert(!bad.ok && bad.error.message.indexOf('GROUP BY') !== -1, 'the star cannot hide ungrouped columns: ' + (bad.ok ? 'accepted' : bad.error.message));
      const all = runGrouping('SELECT * FROM g GROUP BY a, b, c');
      assert(all.ok, 'every field grouped: ' + (all.error && all.error.message));
      assert(all.result.rows.length === 4, 'one row per field combination');
    });
    check('When_ColumnOnlyInsideGroupExpression_Expect_Error', () => {
      const bad = runGrouping('SELECT a, COUNT(*) FROM g GROUP BY a + b');
      assert(!bad.ok && bad.error.message.indexOf('GROUP BY') !== -1, 'a column inside a grouping expression is not a grouping key: ' + (bad.ok ? 'accepted' : bad.error.message));
      const same = runGrouping('SELECT a + b, COUNT(*) FROM g GROUP BY a + b');
      assert(same.ok, 'the expression itself is a grouping key: ' + (same.error && same.error.message));
      const having = runGrouping('SELECT COUNT(*) FROM g GROUP BY a + b HAVING b > 0');
      assert(!having.ok, 'HAVING cannot read an ungrouped column');
    });
    check('When_HavingWithoutGroupBy_Expect_GlobalGroup', () => {
      const bad = runGrouping('SELECT a FROM g HAVING a > 0');
      assert(!bad.ok, 'HAVING that reads a column needs grouping');
      const one = runGrouping('SELECT 1 AS one FROM g HAVING 1 = 1');
      assert(one.ok && JSON.stringify(one.result.rows) === JSON.stringify([[1]]), 'HAVING without GROUP BY forms one global group: ' + (one.ok ? JSON.stringify(one.result.rows) : one.error.message));
    });
    check('When_GroupConcat_Expect_ConcatenatedValues', () => {
      const all = runGrouping("SELECT GROUP_CONCAT(c ORDER BY c DESC SEPARATOR '|') AS values FROM g");
      assert(all.ok, 'GROUP_CONCAT runs: ' + (all.error && all.error.message));
      assert(JSON.stringify(all.result.rows) === JSON.stringify([['z|y|x|w']]), 'ORDER BY and SEPARATOR inside the call: ' + JSON.stringify(all.result.rows));
      const grouped = runGrouping("SELECT a, GROUP_CONCAT(c ORDER BY c SEPARATOR ', ') AS values FROM g GROUP BY a ORDER BY a");
      assert(grouped.ok, 'GROUP_CONCAT with GROUP BY runs: ' + (grouped.error && grouped.error.message));
      assert(JSON.stringify(grouped.result.rows) === JSON.stringify([[1, 'x'], [2, 'y, z'], [3, 'w']]), 'one concatenation per group: ' + JSON.stringify(grouped.result.rows));
      const combo = runGrouping("SELECT GROUP_CONCAT(DISTINCT c TOP 2 ORDER BY c DESC SEPARATOR '/') AS values FROM g");
      assert(combo.ok, 'the options run: ' + (combo.error && combo.error.message));
      assert(JSON.stringify(combo.result.rows) === JSON.stringify([['z/y']]), 'DISTINCT, TOP and ORDER BY together: ' + JSON.stringify(combo.result.rows));
      const empty = runGrouping('SELECT GROUP_CONCAT(c) AS values FROM g WHERE a = 99');
      assert(empty.ok, 'an empty group runs: ' + (empty.error && empty.error.message));
      assert(JSON.stringify(empty.result.rows) === JSON.stringify([[null]]), 'an empty group gives null: ' + JSON.stringify(empty.result.rows));
    });
    check('When_CorrelatedSubqueryReadsUngroupedOuterColumn_Expect_Error', () => {
      const bad = runGrouping('SELECT a, (SELECT u.a FROM g AS u WHERE u.a = g.b LIMIT 1) AS x FROM g GROUP BY a');
      assert(!bad.ok && bad.error.message.indexOf('GROUP BY') !== -1, 'an ungrouped outer column is rejected: ' + (bad.ok ? 'accepted' : bad.error.message));
      const good = runGrouping('SELECT a, (SELECT u.a FROM g AS u WHERE u.a = g.a LIMIT 1) AS x FROM g GROUP BY a');
      assert(good.ok, 'the grouped outer column is visible: ' + (good.error && good.error.message));
      const before = runGrouping('SELECT a, COUNT(*) FROM g WHERE EXISTS (SELECT 1 FROM g AS u WHERE u.a = g.b) GROUP BY a');
      assert(before.ok, 'a subquery in WHERE runs before grouping: ' + (before.error && before.error.message));
    });
    state.project = before.project;
    state.projectFile = before.file;
    el.dataSearch.value = before.search;
    renderDataPanel();
    renderStatus();
    const failed = results.filter((item) => !item.ok);
    return { total: results.length, passed: results.length - failed.length, failed: failed.length, results };
  };

  /* Public API for automation and tests. */
  window.sibylmarkdown = {
    get state() {
      return state;
    },
    get project() {
      return state.project;
    },
    engine: ENGINE,
    loadProjectText,
    clearProject,
    setContent(text) {
      state.content = String(text);
      el.editor.value = state.content;
      el.editor.scrollTop = 0;
      renderStatus();
      renderPreview();
    },
    render: renderPreview,
    selfTest,
    resolveEmbed,
    exportAs,
    theme: Theme,
    dialog: Dialog,
  };

  document.addEventListener('DOMContentLoaded', init);
})();
