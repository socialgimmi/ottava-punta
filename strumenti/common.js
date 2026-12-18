// Impaginazione comune: A4, Garamond 12, interlinea 1,5, giustificato, rientro prima riga,
// titoli con stile Titolo 1 di Word, ogni capitolo su pagina nuova, numeri di pagina in basso.
const { Paragraph, TextRun, HeadingLevel, AlignmentType, Footer, PageNumber, Document } = require('docx');
const FONT = "Garamond";
const t = (s, o = {}) => new TextRun({ text: s, font: FONT, size: 24, ...o });
const body = (s) => {
  // *testo* = corsivo
  const parts = s.split(/(\*[^*]+\*)/).filter(Boolean).map(p => p.startsWith('*') ? t(p.slice(1, -1), { italics: true }) : t(p));
  return new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 425 }, spacing: { line: 360, before: 0, after: 0 }, children: parts });
};
const sep = () => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360, before: 240, after: 240 }, children: [t("*")] });
const heading = (title, sub) => {
  const out = [new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun({ text: title, font: FONT })] })];
  if (sub) out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360, before: 0, after: 480 }, children: [t(sub, { italics: true })] }));
  return out;
};
// Testo: paragrafi separati da una riga vuota; una riga con solo "*" = stacco di scena
const chapter = (title, sub, text) => [...heading(title, sub), ...text.trim().split(/\n\s*\n/).map(p => p.trim() === '*' ? sep() : body(p.trim().replace(/\s*\n\s*/g, ' ')))];
const makeDoc = (children) => new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [{ id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: FONT, size: 36, bold: true },
      paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 1440, after: 240, line: 360 }, keepNext: true, outlineLevel: 0 } }]
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })] })] }) },
    children
  }]
});
module.exports = { chapter, makeDoc };
