// Genera "Il segreto dell'ottava punta - Lettura.html": il libro impaginato come un volume pronto per la stampa,
// con due schede: il Manoscritto (solo le parti approvate, da testi/indice.txt) e la Bozza in lavorazione
// (lavoro/bozza.json, scritto da bozza.js). Viene rigenerato in automatico da manoscritto.js e bozza.js.
// Uso manuale (dalla cartella strumenti):  node anteprima.js
const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..');
const OUT = path.join(root, "Il segreto dell'ottava punta - Lettura.html");
const font = f => fs.readFileSync(path.join(__dirname, 'font', f)).toString('base64');

const leggi = (titolo, sotto, file) => ({ titolo, sotto: sotto || '', testo: fs.readFileSync(file, 'utf8').trim() });
const manoscritto = fs.readFileSync(path.join(root, 'testi', 'indice.txt'), 'utf8').trim().split('\n').filter(Boolean)
  .map(r => { const [t, s, f] = r.split('|'); return leggi(t, s, path.join(root, 'testi', f)); });
const bozzaFile = path.join(root, 'lavoro', 'bozza.json');
const bozza = fs.existsSync(bozzaFile) ? JSON.parse(fs.readFileSync(bozzaFile, 'utf8')).map(b => leggi(b.titolo, b.sotto, path.join(root, b.file))) : [];
const parole = arr => arr.reduce((n, c) => n + c.testo.split(/\s+/).filter(w => w !== '*').length, 0);
const dati = { manoscritto, bozza, paroleM: parole(manoscritto), paroleB: parole(bozza),
  aggiornato: new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'long', timeStyle: 'short' }) };

const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Il segreto dell'ottava punta</title>
<style>
@font-face{font-family:"EBG";font-style:normal;font-weight:400 800;src:url(data:font/woff2;base64,${font('latin-normal-400.woff2')}) format("woff2")}
@font-face{font-family:"EBG";font-style:italic;font-weight:400;src:url(data:font/woff2;base64,${font('latin-italic-400.woff2')}) format("woff2")}
:root{--pw:567px;--ph:794px}
*{box-sizing:border-box}
html,body{margin:0;background:#e9e6df;color:#1c1b19}
body{font-family:"EBG",Garamond,"Times New Roman",serif}
nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:10px 14px;background:#2b2925;color:#eee;font-family:system-ui,sans-serif;font-size:14px}
nav button{font:inherit;border:0;border-radius:6px;padding:7px 14px;background:transparent;color:#cfcac0;cursor:pointer}
nav button.on{background:#f3efe6;color:#1c1b19;font-weight:600}
nav .badge{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:10px;background:#b4542f;color:#fff;font-size:11px;font-weight:600}
nav .info{margin-left:auto;color:#a9a397;font-size:12.5px}
.vista{display:none;padding:28px 0 60px}
.vista.on{display:block}
.vuota{max-width:420px;margin:80px auto;text-align:center;font-style:italic;font-size:20px;color:#6b665d}
.libro{display:flex;flex-direction:column;align-items:center;gap:26px}
.pagina{position:relative;width:var(--pw);height:var(--ph);background:#fffdf8;box-shadow:0 1px 3px rgba(0,0,0,.12),0 8px 24px rgba(0,0,0,.08);overflow:hidden}
.bozza .pagina::after{content:"BOZZA";position:absolute;top:22px;right:-34px;transform:rotate(45deg);background:#b4542f;color:#fff;font:600 10px/1 system-ui,sans-serif;letter-spacing:2px;padding:5px 40px}
.testata{position:absolute;top:40px;left:68px;right:68px;text-align:center;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:#7a746a}
.numero{position:absolute;bottom:38px;left:0;right:0;text-align:center;font-size:12px;color:#4a463f}
.corpo{position:absolute;top:76px;bottom:74px;left:68px;right:68px;font-size:15.4px;line-height:1.47;hyphens:auto;-webkit-hyphens:auto;text-rendering:optimizeLegibility;font-kerning:normal}
.pari .corpo{left:62px;right:74px}.dispari .corpo{left:74px;right:62px}
.corpo p{margin:0;text-align:justify;text-indent:1.4em;orphans:1;widows:1}
.corpo p.primo,.corpo p.cont,.corpo p.dopo-stacco{text-indent:0}
.corpo p.spezzato{text-align-last:justify}
.corpo p.stacco{text-align:center;text-indent:0;margin:.75em 0;letter-spacing:.6em;color:#57524a}
.capolettera{float:left;font-size:2.95em;line-height:.86;padding:.04em .08em 0 0;font-weight:500}
.corpo p.primo + p{clear:left}
.maiuscoletto{font-variant:small-caps;letter-spacing:.04em}
.apertura{height:205px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;padding-bottom:34px}
.apertura .etichetta{font-size:12px;letter-spacing:.32em;text-transform:uppercase;color:#7a746a;margin-bottom:10px}
.apertura .titolo{font-size:46px;line-height:1;font-weight:500}
.apertura .sotto{margin-top:14px;font-style:italic;font-size:15.5px;color:#4a463f;max-width:340px}
.apertura .fregio{margin-top:16px;width:46px;height:1px;background:#a49d90}
.frontespizio{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 60px}
.frontespizio h1{font-weight:500;font-size:38px;line-height:1.15;margin:0 0 22px}
.frontespizio .romanzo{font-style:italic;font-size:17px;color:#4a463f}
.frontespizio .fregio{margin:26px auto;width:60px;height:1px;background:#a49d90}
@media print{
  @page{size:150mm 210mm;margin:0}
  html,body{background:#fff}
  nav,.vista:not(.on),.bozza .pagina::after{display:none!important}
  .vista{padding:0}.libro{gap:0;display:block;zoom:1!important}
  .pagina{box-shadow:none;width:150mm;height:210mm;page-break-after:always;break-after:page}
}
</style></head><body>
<nav>
  <button data-v="m">Manoscritto</button>
  <button data-v="b">Bozza<span class="badge" id="badge" hidden>da approvare</span></button>
  <span class="info" id="info"></span>
</nav>
<div class="vista" id="v-m"><div class="libro" id="libro-m"></div></div>
<div class="vista bozza" id="v-b"><div class="libro" id="libro-b"></div></div>
<script id="dati" type="application/json">${JSON.stringify(dati).replace(/</g, '\\u003c')}</script>
<script>
const D = JSON.parse(document.getElementById('dati').textContent);
const TITOLO = "Il segreto dell'ottava punta";
const NUMERI = ['','Uno','Due','Tre','Quattro','Cinque','Sei','Sette','Otto','Nove','Dieci','Undici','Dodici','Tredici','Quattordici','Quindici','Sedici','Diciassette','Diciotto','Diciannove','Venti'];
function nomeCapitolo(t){ const m = t.match(/^Capitolo\\s+(\\d+)$/i); return m ? {etichetta:'Capitolo', titolo: m[1]} : {etichetta:'', titolo:t}; }

// Un paragrafo diventa una lista di parole, ognuna con il suo stato corsivo.
function parole(p){
  // ogni parola è una lista di pezzi {t, c}: c = corsivo; gli asterischi possono cadere dentro una parola
  const out = []; let corsivo = false;
  p.replace(/\\s*\\n\\s*/g,' ').split(' ').forEach(w => {
    if (!w) return;
    const pezzi = [];
    w.split('*').forEach((t, k) => { if (k > 0) corsivo = !corsivo; if (t) pezzi.push({t, c: corsivo}); });
    if (pezzi.length) out.push(pezzi);
  });
  return out;
}
function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/'/g,'\u2019'); }
const html1 = pz => pz.map(x => x.c ? '<em>'+esc(x.t)+'</em>' : esc(x.t)).join('');
function riempi(el, toks, apertura){
  let h = '', i = 0;
  if (apertura && toks.length) {
    const pz = toks[0].map(x => ({...x})), ch = pz[0].t[0];
    if (/[A-Za-zÀ-ÿ]/.test(ch)) { h += '<span class="capolettera">'+esc(ch)+'</span>'; pz[0].t = pz[0].t.slice(1); }
    h += '<span class="maiuscoletto">'+html1(pz)+'</span>'; i = 1;
    if (toks.length > 1) h += ' ';
  }
  for (; i < toks.length; i++) h += html1(toks[i]) + (i < toks.length-1 ? ' ' : '');
  el.innerHTML = h;
}

function impagina(contenitore, capitoli, conFrontespizio){
  contenitore.innerHTML = '';
  let n = 0, corpo = null, testata = '';
  function nuovaPagina(senzaTestata){
    n++;
    const pg = document.createElement('div');
    pg.className = 'pagina ' + (n % 2 ? 'dispari' : 'pari');
    if (!senzaTestata) { const t = document.createElement('div'); t.className = 'testata'; t.textContent = (n % 2 ? testata : TITOLO).replace(/'/g,'\u2019'); pg.appendChild(t); }
    const num = document.createElement('div'); num.className = 'numero'; num.textContent = n; pg.appendChild(num);
    corpo = document.createElement('div'); corpo.className = 'corpo'; pg.appendChild(corpo);
    contenitore.appendChild(pg);
    return pg;
  }
  const pieno = () => corpo.scrollHeight > corpo.clientHeight + 1;
  if (conFrontespizio) {
    n++;
    const pg = document.createElement('div'); pg.className = 'pagina dispari';
    pg.innerHTML = '<div class="frontespizio"><h1>'+esc(TITOLO).replace(' dell','<br>dell')+'</h1><div class="fregio"></div><div class="romanzo">Romanzo</div></div>';
    contenitore.appendChild(pg);
    n++; const v = document.createElement('div'); v.className = 'pagina pari'; contenitore.appendChild(v);
  }
  capitoli.forEach(cap => {
    const nc = nomeCapitolo(cap.titolo);
    testata = cap.titolo;
    nuovaPagina(true);
    const ap = document.createElement('div'); ap.className = 'apertura';
    ap.innerHTML = (nc.etichetta ? '<div class="etichetta">'+nc.etichetta+'</div>' : '') +
      '<div class="titolo">'+esc(nc.titolo)+'</div>' + (cap.sotto ? '<div class="sotto">'+esc(cap.sotto)+'</div>' : '') + '<div class="fregio"></div>';
    corpo.appendChild(ap);
    let primo = true, dopoStacco = false;
    cap.testo.split(/\\n\\s*\\n/).forEach(par => {
      par = par.trim(); if (!par) return;
      if (par === '*') {
        const s = document.createElement('p'); s.className = 'stacco'; s.textContent = '*  *  *';
        corpo.appendChild(s);
        if (pieno() || corpo.children.length === 1) { s.remove(); }
        dopoStacco = true; return;
      }
      let toks = parole(par), cont = false;
      while (toks.length) {
        const p = document.createElement('p');
        if (cont) p.className = 'cont'; else if (primo) p.className = 'primo'; else if (dopoStacco) p.className = 'dopo-stacco';
        corpo.appendChild(p);
        riempi(p, toks, primo && !cont);
        if (!pieno()) break;
        // non entra tutto: cerca quante parole stanno in questa pagina
        let lo = 0, hi = toks.length - 1;
        while (lo < hi) { const mid = Math.ceil((lo+hi)/2); riempi(p, toks.slice(0, mid), primo && !cont); if (pieno()) hi = mid - 1; else lo = mid; }
        const vuota = corpo.children.length === 1;
        if (lo < 6 && !vuota) { p.remove(); } // evita righe isolate in fondo alla pagina
        else {
          lo = Math.max(lo, 1); riempi(p, toks.slice(0, lo), primo && !cont);
          // giustifica l'ultima riga solo se è quasi piena (altrimenti le parole si allargano troppo)
          const m = document.createElement('span'); p.appendChild(m);
          const rm = m.getBoundingClientRect(), rp = p.getBoundingClientRect(); if (rm.left - rp.left > rp.width * 0.8) p.classList.add('spezzato');
          m.remove(); toks = toks.slice(lo); cont = true;
        }
        nuovaPagina(false);
      }
      primo = false; dopoStacco = false;
    });
  });
  return n;
}

let pagine = {m:0, b:0};
function scala(){
  const z = Math.min(1, (window.innerWidth - 24) / 567);
  document.querySelectorAll('.libro').forEach(l => l.style.zoom = z);
}
function mostra(v){
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  document.getElementById('v-m').classList.toggle('on', v === 'm');
  document.getElementById('v-b').classList.toggle('on', v === 'b');
  const fmt = x => x.toLocaleString('it-IT');
  document.getElementById('info').textContent = v === 'm'
    ? D.manoscritto.length + ' sezioni approvate · ' + fmt(D.paroleM) + ' parole · ' + pagine.m + ' pagine · aggiornato il ' + D.aggiornato
    : (D.bozza.length ? D.bozza.map(c => c.titolo).join(', ') + ' · ' + fmt(D.paroleB) + ' parole · in attesa di approvazione' : 'Nessun capitolo in lavorazione');
  history.replaceState(null, '', '#' + (v === 'm' ? 'manoscritto' : 'bozza'));
  window.scrollTo(0, 0);
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => mostra(b.dataset.v));
Promise.all([document.fonts.load('15px EBG'), document.fonts.load('italic 15px EBG'), document.fonts.load('600 15px EBG')]).catch(() => {}).then(() => document.fonts.ready).then(() => {
  // l'impaginazione si misura a scala 1, poi si adatta alla larghezza del pannello
  document.getElementById('v-m').classList.add('on'); document.getElementById('v-b').classList.add('on');
  pagine.m = impagina(document.getElementById('libro-m'), D.manoscritto, true);
  if (D.bozza.length) { pagine.b = impagina(document.getElementById('libro-b'), D.bozza, false); document.getElementById('badge').hidden = false; }
  else document.getElementById('libro-b').innerHTML = '<div class="vuota">Nessun capitolo in lavorazione.<br>La bozza è vuota, pronta per il prossimo pezzo.</div>';
  scala(); window.addEventListener('resize', scala);
  const h = location.hash.slice(1);
  mostra(h === 'manoscritto' ? 'm' : h === 'bozza' ? 'b' : (D.bozza.length ? 'b' : 'm'));
});
</script></body></html>`;
fs.writeFileSync(OUT, html);
