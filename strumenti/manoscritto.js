// Rigenera "Il segreto dell'ottava punta - Manoscritto.docx" dai testi approvati elencati in testi/indice.txt
// Uso (dalla cartella strumenti):  node manoscritto.js
const fs = require('fs'); const path = require('path');
const { Packer, Paragraph, TextRun, AlignmentType } = require('docx'); const { chapter, makeDoc } = require('./common');
const root = path.join(__dirname, '..');
const righe = fs.readFileSync(path.join(root, 'testi', 'indice.txt'), 'utf8').trim().split('\n').filter(Boolean);
const frontespizio = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 4800, after: 240 }, children: [new TextRun({ text: "Il segreto dell'ottava punta", font: "Garamond", size: 52, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Romanzo", font: "Garamond", size: 28, italics: true })] }),
];
const children = [...frontespizio, ...righe.flatMap(r => { const [titolo, sotto, file] = r.split('|'); return chapter(titolo, sotto, fs.readFileSync(path.join(root, 'testi', file), 'utf8')); })];
Packer.toBuffer(makeDoc(children)).then(b => { fs.writeFileSync(path.join(root, "Il segreto dell'ottava punta - Manoscritto.docx"), b); require('./anteprima'); });
