// Genera l'edizione in formato libro (14x21 cm) dai testi approvati:
//   "Il segreto dell'ottava punta - Libro 14x21.docx"
// Uso (dalla cartella strumenti):  node libro.js [pagine.json]
// pagine.json (facoltativo) = numeri di pagina d'inizio dei capitoli, per l'Indice finale
// (lo produce libro_pdf.sh dopo una prima conversione in PDF).
const fs = require('fs'); const path = require('path');
const { Document, Packer, Paragraph, TextRun, AlignmentType, Header, Footer, PageNumber,
  SectionType, VerticalAlignSection, LineRuleType, TabStopType, TabStopPosition, MultiplePagesType } = require('docx');

const root = path.join(__dirname, '..');
const TITOLO = "Il segreto dell'ottava punta";
const FONT = "Garamond";
const CM = 567;                       // twip per centimetro
const CORPO = 23;                     // 11,5 pt (mezzi punti)
const INTERLINEA = { line: 290, lineRule: LineRuleType.EXACT };   // 14,5 pt esatti
const RIENTRO = 340;                  // 0,6 cm
const LARGHEZZA_TESTO = 7938 - Math.round(2.2 * CM) - Math.round(1.6 * CM);

const run = (text, o = {}) => new TextRun({ text, font: FONT, size: CORPO, language: { value: 'it-IT' }, ...o });
const corsivi = (s, o = {}) => s.split(/(\*[^*]+\*)/).filter(Boolean)
  .map(p => p.startsWith('*') && p.endsWith('*') && p.length > 2 ? run(p.slice(1, -1), { italics: true, ...o }) : run(p, o));

const para = (s, rientra) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { ...INTERLINEA, before: 0, after: 0 },
  indent: { firstLine: rientra ? RIENTRO : 0 }, widowControl: true, children: corsivi(s) });
const stacco = () => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { ...INTERLINEA, before: 290, after: 290 }, children: [run('*')] });
const vuoto = (before = 0) => new Paragraph({ spacing: { before, after: 0 }, children: [run('')] });

const piede = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
  children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] });
const testatina = (s) => new Header({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
  children: [run(s, { italics: true, size: 19 })] })] });
const nulla = () => new Header({ children: [new Paragraph({ children: [] })] });
const nullaPiede = () => new Footer({ children: [new Paragraph({ children: [] })] });

const pagina = {
  size: { width: 7938, height: 11906 },
  margin: { top: Math.round(1.9 * CM), bottom: Math.round(2.0 * CM), left: Math.round(2.2 * CM), right: Math.round(1.6 * CM),
    header: Math.round(1.1 * CM), footer: Math.round(1.0 * CM), gutter: 0 },
};

// --- Pagine iniziali: occhietto, bianca, frontespizio, colophon
const iniziali = {
  properties: { page: pagina },
  headers: { default: nulla(), even: nulla() }, footers: { default: nullaPiede(), even: nullaPiede() },
  children: [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: Math.round(5 * CM) }, children: [run(TITOLO, { size: 26 })] }),
    new Paragraph({ pageBreakBefore: true, children: [] }),
    new Paragraph({ pageBreakBefore: true, alignment: AlignmentType.CENTER, spacing: { before: Math.round(5.5 * CM), after: 360 },
      children: [run(TITOLO, { size: 40, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run('Romanzo', { size: 24, italics: true })] }),
  ],
};

const colophon = {
  properties: { type: SectionType.NEXT_PAGE, page: pagina, verticalAlign: VerticalAlignSection.BOTTOM },
  headers: { default: nulla(), even: nulla() }, footers: { default: nullaPiede(), even: nullaPiede() },
  children: [
    ...Array.from({ length: 23 }, () => new Paragraph({ spacing: { ...INTERLINEA }, children: [run('')] })),
    new Paragraph({ spacing: { ...INTERLINEA }, alignment: AlignmentType.LEFT,
      children: [run("Questa è un'opera di fantasia. Nomi, personaggi, organizzazioni, luoghi ed eventi sono frutto dell'immaginazione o usati in modo fittizio. Il Sovrano Militare Ordine di Malta, la Santa Sede, l'Arma dei Carabinieri e le altre istituzioni reali citate non hanno alcun legame con le fazioni e i fatti narrati.", { size: 18 })] }),
    new Paragraph({ spacing: { before: 240, ...INTERLINEA }, children: [run('© 2026 – Tutti i diritti riservati.', { size: 18 })] }),
  ],
};

// --- Capitoli
const righe = fs.readFileSync(path.join(root, 'testi', 'indice.txt'), 'utf8').trim().split('\n').filter(Boolean)
  .map(r => { const [titolo, sotto, file] = r.split('|'); return { titolo, sotto, file }; });

const capitolo = ({ titolo, sotto, file }) => {
  const testo = fs.readFileSync(path.join(root, 'testi', file), 'utf8').trim().split(/\n\s*\n/).map(p => p.trim().replace(/\s*\n\s*/g, ' '));
  const children = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: Math.round(4.2 * CM), after: sotto ? 200 : Math.round(1.6 * CM) },
      keepNext: true, children: [run(titolo, { size: 32, bold: true })] }),
  ];
  if (sotto) children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: Math.round(1.4 * CM) }, keepNext: true,
    children: [run(sotto, { italics: true })] }));
  let primo = true;
  for (const p of testo) {
    if (p === '*') { children.push(stacco()); primo = true; continue; }
    children.push(para(p, !primo)); primo = false;
  }
  return {
    properties: { type: SectionType.ODD_PAGE, titlePage: true, page: pagina },
    headers: { default: testatina(titolo), even: testatina(TITOLO), first: nulla() },
    footers: { default: piede(), even: piede(), first: piede() },
    children,
  };
};

// --- Indice finale (numeri di pagina dalla prima conversione, se disponibili)
const fileNumeri = process.argv[2];
const numeri = fileNumeri && fs.existsSync(fileNumeri) ? JSON.parse(fs.readFileSync(fileNumeri, 'utf8')) : {};
const indice = {
  properties: { type: SectionType.ODD_PAGE, titlePage: true, page: pagina },
  headers: { default: testatina('Indice'), even: testatina(TITOLO), first: nulla() },
  footers: { default: piede(), even: piede(), first: piede() },
  children: [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: Math.round(4.2 * CM), after: Math.round(1.2 * CM) }, children: [run('Indice', { size: 32, bold: true })] }),
    ...righe.map(r => new Paragraph({ spacing: { line: 300, lineRule: LineRuleType.EXACT, before: 0, after: 0 },
      tabStops: [{ type: TabStopType.RIGHT, position: LARGHEZZA_TESTO, leader: 'dot' }],
      children: [run(r.titolo), run('\t' + (numeri[r.titolo] || '000'))] })),
  ],
};

const doc = new Document({
  creator: '', title: TITOLO,
  evenAndOddHeaderAndFooters: true,
  multiplePages: { type: MultiplePagesType.MIRROR_MARGINS },
  hyphenation: { autoHyphenation: true, consecutiveHyphenLimit: 2, hyphenationZone: 284 },
  styles: { default: { document: { run: { font: FONT, size: CORPO, language: { value: 'it-IT' } } } } },
  sections: [iniziali, colophon, ...righe.map(capitolo), indice],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(root, "Il segreto dell'ottava punta - Libro 14x21.docx"), b); console.log('ok'); });
