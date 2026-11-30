// Grafiche dei gadget di Night Run per il concorso (v0.217): carte delle auto (63×88 mm + 3 mm di abbondanza), retro,
// due spille (30 mm), portachiavi in acrilico (60 mm), tre adesivi col bordo bianco di taglio, deodorante per auto.
// Tutto a 300 dpi, coi caratteri e i colori del gioco; il disegno è in strumenti/gadget.html.
// Uso (dalla radice del repository):  node strumenti/gadget.js [cartella]   (di serie marketing/gadget)
// I nomi sulle carte sono INVENTATI (GADGET_NOMI): i nomi veri sono marchi delle case, sui gadget non si mettono.
// I dati (CV, Nm, cilindrata, peso, trazione, motore) sono quelli veri del gioco (schede.js, cars.js).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');

// le otto carte: id dell'auto nel gioco → nome inventato (proposte: si cambiano qui)
const GADGET_NOMI = {
  v40: 'NORDKAPP 40 SW', e30: 'BAVARIA S23', golf: 'FALCO GTI', p205: 'LIONE 1.9 GTI',
  r5: 'LOSANGA TURBO 2', uno: 'UNICA TURBO', a112: 'SCORPIONE 112', panda: 'ORSETTO 1.2',
};

function datiAuto() {
  const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js'].map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const E = new Function(src + ';return { CARS, SCHEDE };')();
  return Object.entries(GADGET_NOMI).map(([id, nome]) => {
    const c = E.CARS[id], s = E.SCHEDE[id], sp = c.sprite || {};
    const alim = /turbo/i.test(s.alim) ? 'turbo' : 'aspirato';
    return { id, nome, hp: s.hp, nm: s.nm, cc: s.cc, kg: Math.round(c.P.mass), trazione: s.trazione,
      sotto: `${(s.cc / 1000).toFixed(1).replace('.', ',')} ${s.cil} cilindri ${alim} · trazione ${s.trazione}`,
      motore: `${s.cc.toLocaleString('it-IT')} cc · ${s.hp} CV a ${s.hpRpm.toLocaleString('it-IT')} giri · ${s.cambio}`,
      img: '/' + (sp.imgHd || sp.img), ruota: '/' + (sp.wheelHd || sp.wheel), sp: { w: sp.w, wy: sp.wy, wr: sp.wr, ax: sp.ax } };
  });
}

if (require.main === module) (async () => {
  const out = path.resolve(process.argv[2] || path.join(ROOT, 'marketing', 'gadget'));
  fs.mkdirSync(out, { recursive: true });
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
  const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const port = server.address().port, browser = await chromium.launch(), page = await browser.newPage();
  const dati = { auto: datiAuto() };
  await page.addInitScript((d) => { window.GADGET = d; }, dati);
  page.on('pageerror', (e) => console.error('errore nella pagina:', e.message));
  await page.goto(`http://localhost:${port}/strumenti/gadget.html`);
  const files = await page.evaluate(() => window.FAI());
  for (const [nome, url] of Object.entries(files)) fs.writeFileSync(path.join(out, nome), Buffer.from(url.split(',')[1], 'base64'));
  await browser.close(); server.close();
  console.log(`${Object.keys(files).length} grafiche in ${path.relative(process.cwd(), out) || out}`);
})();
module.exports = { GADGET_NOMI, datiAuto };
