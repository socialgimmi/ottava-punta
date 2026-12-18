// Scrive "Il segreto dell'ottava punta - Bozza.docx".
// Uso:  node bozza.js "Capitolo 5||../lavoro/cap05.txt"   (titolo|sottotitolo|file, anche più di uno)
//       node bozza.js            (senza argomenti: svuota la Bozza)
const fs = require('fs'); const path = require('path');
const { Packer, Paragraph } = require('docx'); const { chapter, makeDoc } = require('./common');
const root = path.join(__dirname, '..');
const specs = process.argv.slice(2);
const children = specs.length ? specs.flatMap(s => { const [t, sub, f] = s.split('|'); return chapter(t, sub, fs.readFileSync(path.resolve(f), 'utf8')); }) : [new Paragraph('')];
// Memorizza quale pezzo è in bozza, per la pagina di lettura (Lettura.html)
fs.writeFileSync(path.join(root, 'lavoro', 'bozza.json'), JSON.stringify(specs.map(sp => { const [titolo, sotto, f] = sp.split('|'); return { titolo, sotto, file: path.relative(root, path.resolve(f)) }; }), null, 1));
Packer.toBuffer(makeDoc(children)).then(b => { fs.writeFileSync(path.join(root, "Il segreto dell'ottava punta - Bozza.docx"), b); require('./anteprima'); });
