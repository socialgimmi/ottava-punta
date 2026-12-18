// Genera "Il segreto dell'ottava punta - Manoscritto (anteprima).html": copia di sola lettura
// delle parti approvate (testi/indice.txt), da tenere aperta a lato durante il lavoro.
// Uso (dalla cartella strumenti):  node anteprima.js
const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const para = p => '<p>' + esc(p.replace(/\s*\n\s*/g, ' ')).replace(/\*([^*]+)\*/g, '<em>$1</em>') + '</p>';
const righe = fs.readFileSync(path.join(root, 'testi', 'indice.txt'), 'utf8').trim().split('\n').filter(Boolean);
let parole = 0;
const capitoli = righe.map(r => {
  const [titolo, sotto, file] = r.split('|');
  const testo = fs.readFileSync(path.join(root, 'testi', file), 'utf8').trim();
  parole += testo.split(/\s+/).length;
  const corpo = testo.split(/\n\s*\n/).map(p => p.trim() === '*' ? '<p class="stacco">*</p>' : para(p.trim())).join('\n');
  return `<section><h2>${esc(titolo)}</h2>${sotto ? `<p class="sotto">${esc(sotto)}</p>` : ''}\n${corpo}</section>`;
}).join('\n');
const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Il segreto dell'ottava punta – Manoscritto</title>
<style>
body{font-family:Garamond,"EB Garamond","Times New Roman",serif;font-size:19px;line-height:1.6;color:#1d1d1d;background:#faf8f3;margin:0}
main{max-width:640px;margin:0 auto;padding:48px 24px 96px}
h1{text-align:center;font-size:2em;margin:1.5em 0 .2em}
.info{text-align:center;font-style:italic;color:#777;margin-bottom:3em}
h2{text-align:center;font-size:1.4em;margin:3.5em 0 .3em}
.sotto{text-align:center;font-style:italic;text-indent:0;margin-bottom:2em}
p{text-align:justify;text-indent:1.5em;margin:0;hyphens:auto}
.stacco{text-align:center;text-indent:0;margin:1.2em 0}
section+section{border-top:1px solid #e3ded2}
</style></head><body><main>
<h1>Il segreto dell'ottava punta</h1>
<p class="info">Parti approvate · ${righe.length} sezioni · circa ${parole.toLocaleString('it-IT')} parole</p>
${capitoli}
</main></body></html>`;
fs.writeFileSync(path.join(root, "Il segreto dell'ottava punta - Manoscritto (anteprima).html"), html);
