// Reel della centralina (v0.270): fotografa la scheda Centralina di Da Luca Tuning passo per passo, come la userebbe un
// giocatore: compra la Haltech con la mappa pop & bang, carica le mappe pronte (Strada, Pista, Raduno), spinge l'anticipo
// fino al battito in testa, apre gli scoppi, sceglie le melodie del limitatore a ritmo. A densità doppia (1920×1080 × 2).
// Per ogni passo salva il pannello del negozio (NOME.png) e dove ha toccato (passi.json), così il montaggio
// (strumenti/reel/centralina.py) mette il dito al posto giusto. Le sequenze del ritmo hanno anche un fotogramma per passo
// (la casella che si accende, come «▶ Ascolta»).
//
// Uso (dalla radice, serve Playwright con Chromium): node strumenti/reel/centralina_ui.js CARTELLA [--car supra] [--lingua en]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2);
const OUT = path.resolve(argv[0] && !argv[0].startsWith('--') ? argv[0] : '.');
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const CAR = opt('car', 'supra'), LINGUA = opt('lingua', '');   // --lingua en: la scheda in inglese (lingua.js)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**cdn.jsdelivr.net**', (r) => r.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?sigla=0${LINGUA ? '&lingua=' + LINGUA : ''}`); await page.waitForTimeout(1200);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* niente */ } });
  // avvio come strumenti/prova.js: partenza, personaggio, prologo saltato, domande con la prima risposta
  await page.evaluate(() => { const b = document.getElementById('goBtn'); b && b.click(); }); await page.waitForTimeout(2500);
  await page.evaluate(() => { const b = document.querySelector('.pged .pg-go'); if (b) b.click(); }); await page.waitForTimeout(1500);
  await page.evaluate(() => { if (window.NightPrologo && NightPrologo.playing) NightPrologo.finish(); }); await page.waitForTimeout(800);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => { const g = nightRun.game; if (g.prompt) try { g.answer(0); } catch (e) { /* niente */ } }); await page.waitForTimeout(150); }
  // l'auto del reel, tutti i suoi pezzi già tuoi (si vede «Tuo · monta», non il prezzo), soldi, davanti a Da Luca Tuning
  await page.evaluate((car) => {
    const g = nightRun.game; g.s.vg.firstDone = true; g.s.money = 250000; if (window.telefono) telefono.setAtto(0);
    g.s.dist = 20000; g.sim.v = 0; if (!g.s.vg.garage.includes(car)) g.s.vg.garage.push(car); nightRun.swapCar(car); NightDev.unlock(car);
    let n = Math.ceil((g.s.dist + 20 - VG_STOP0) / VG_STEP); while (VG.stop(n).id !== 'shop') n++;
    g.s.dist = VG.stopX(n) - 2; g.sim.v = 0;
  }, CAR);
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const g = nightRun.game, q = g.nearPlace(); if (q) g.enterPlace(q); });
  await page.waitForFunction(() => { const I = nightRun.game.inside; return I && I.phase === 'shop'; }, null, { timeout: 20000 });
  await page.waitForTimeout(2500);
  // pulizia per il video: niente avvisi sopra la scena, lo schermo dei numeri della centralina resta in vista scorrendo
  await page.addStyleTag({ content: '#toasts,.msg,#msg,.tel-toast,.nr-sugg{display:none!important} .ecu-scr{position:sticky;top:0;z-index:6;background:#100d17;box-shadow:0 10px 18px rgba(0,0,0,.55)}' });
  await page.evaluate(() => { const t = document.querySelector('[data-tab="ecu"]'); t && t.click(); });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, 'garage.png') });

  const passi = [];
  const box = () => page.evaluate(() => { const r = document.getElementById('placeBox').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  // scorre il pannello perché `sel` stia appena sotto lo schermo dei numeri (o in cima se non c'è)
  const scorri = (sel, k = 0) => page.evaluate(([s, k]) => {
    const el = document.querySelector(s); if (!el) return false;
    let sc = el.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc) return false;
    const scr = document.querySelector('.ecu-scr'), hs = scr && s !== '.ecu-scr' && s !== '.of-tabs' ? scr.getBoundingClientRect().height : 0;
    sc.scrollTop += el.getBoundingClientRect().top - sc.getBoundingClientRect().top - hs - 10 + k; return true;
  }, [sel, k]);
  const dove = (sel) => page.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
  const foto = async (nome, tocca, nota) => {
    const B = await box(), d = tocca ? await dove(tocca) : null;
    await page.screenshot({ path: path.join(OUT, nome + '.png'), clip: { x: B.x, y: B.y, width: B.w, height: B.h } });
    passi.push({ nome, tocca: d ? { x: Math.round((d.x - B.x) * 2), y: Math.round((d.y - B.y) * 2) } : null, nota: nota || '' });
    console.log('foto', nome, d ? 'tocca ' + tocca : '');
  };
  const clic = async (sel) => { const ok = await page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel); if (!ok) console.log('non trovato:', sel); await page.waitForTimeout(700); };
  const numeri = () => page.evaluate(() => [...document.querySelectorAll('.ecu-scr b')].map((q) => q.textContent.replace(/\s+/g, ' ').trim()));

  // 1. la scheda e l'acquisto della centralina
  await scorri('.of-tabs');
  await foto('c01', '[data-ecu-buy="popbang"]', 'compra la Haltech con la mappa pop & bang');
  await clic('[data-ecu-buy="popbang"]'); await scorri('.of-tabs');
  await foto('c02', null, 'montata');
  // 2. la mappa: di serie, poi le mappe pronte
  await scorri('[data-ecu-mappa]', -60);
  await foto('m00', '[data-ecu-mappa="strada"]', 'di serie');
  for (const [m, dopo] of [['strada', 'pista'], ['pista', 'show'], ['show', null]]) {
    await clic(`[data-ecu-mappa="${m}"]`); await scorri('[data-ecu-mappa]', -60);
    await foto('m_' + m, dopo ? `[data-ecu-mappa="${dopo}"]` : null, JSON.stringify(await numeri()));
  }
  // 3. a mano: si torna a Pista, anticipo al massimo (battito in testa), poi giù di uno
  await clic('[data-ecu-mappa="pista"]'); await scorri('[data-ecu-k="adv"]', -40);
  await foto('k00', '[data-ecu-k="adv"][data-v="4"]', 'pista');
  await clic('[data-ecu-k="adv"][data-v="4"]'); await scorri('[data-ecu-k="adv"]', -40);
  await foto('k01', '[data-ecu-k="adv"][data-v="2"]', 'anticipo al massimo: ' + JSON.stringify(await numeri()));
  await clic('[data-ecu-k="adv"][data-v="2"]'); await clic('[data-ecu-k="pop"][data-v="2"]'); await scorri('[data-ecu-k="vvt"]', -40);
  await foto('k02', null, 'scoppi folli: ' + JSON.stringify(await numeri()));
  // 4. il limitatore a ritmo: il taglio d'accensione, poi le melodie, con una foto per ogni passo della sequenza
  await scorri('[data-ecu-rit]', -330);
  const spark = await page.evaluate(() => !!(nightRun.sim.tune && nightRun.sim.tune.sparkCut));
  if (!spark) { await foto('r00', '[data-lim-buy="msd"]', 'serve il taglio d\'accensione'); await clic('[data-lim-buy="msd"]'); await scorri('[data-ecu-rit]', -330); }
  for (const r of ['cuore', 'galoppo', 'mitraglia']) {
    await foto('r_' + r + '_prima', `[data-ecu-rit="${r}"]`, 'scegli ' + r);
    await clic(`[data-ecu-rit="${r}"]`); await scorri('[data-ecu-rit]', -330);
    for (let i = 0; i < 16; i++) {
      await page.evaluate((i) => { const bs = document.querySelectorAll('[data-ecu-step]'); bs.forEach((q, j) => q.classList.toggle('pl', j === i)); }, i);
      await foto(`r_${r}_${String(i).padStart(2, '0')}`, null, 'passo ' + i);
    }
    await page.evaluate(() => document.querySelectorAll('[data-ecu-step]').forEach((q) => q.classList.remove('pl')));
  }
  if (LINGUA) console.log('frasi senza traduzione:', JSON.stringify(await page.evaluate(() => window.NightLingua ? NightLingua.mancanti().filter((q) => !/^[\d\s.,%+−-]+$/.test(q)).slice(0, 80) : [])));
  fs.writeFileSync(path.join(OUT, 'passi.json'), JSON.stringify({ box: await box(), passi }, null, 1));
  console.log(errs.length ? 'errori: ' + [...new Set(errs)].join(' | ') : 'nessun errore in console');
  await b.close(); server.close();
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
