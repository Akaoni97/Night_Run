// Trailer da 0,3 secondi (Instagram, TikTok, Shorts), v0.225: riprende il gioco vero, senza interfaccia, a 60 fotogrammi al
// secondo con il tempo finto del browser (come strumenti/reel/riprese.js, da cui deriva) e salva tutti i fotogrammi di una
// fiammata allo scarico: dopo `trailer03.py` sceglie i 18 fotogrammi (0,3 s a 60 fps) con la fiammata più bella e li monta in
// verticale 9:16 con scritte in italiano e inglese, ripetuti 10 volte (= 3 s, il minimo di Instagram Reels).
//
// Uso (dalla radice, serve Playwright con Chromium):
//   node strumenti/reel/trailer03.js CARTELLA [--km 8] [--t0 40] [--kit gruppob] [--col blu] [--car supra] [--preset single]
//        [--gear 3] [--rpm0 4300] [--sec 2.6] [--pattern "0:1,0.7:0,1.6:1,2.3:0"]
//   --pattern = gas (0 o 1) da quel secondo in poi; la prima ripresa comincia a --rpm0 giri nella marcia --gear.
//   --limiter 1 = gas sempre a fondo, l'auto rimbalza sul limitatore (ratatata); --neon '#b07bff' --neonon 6 = neon sotto la scocca (Russian Kùstòm) che
//   si accende al fotogramma 6 (prima è spento).
//   --sel '{"ecu":"popbang","limiter":"msd"}' = pezzi in più sopra la preparazione; --ritmo cuore = limitatore a ritmo della
//   centralina (centralina.js, ECU_RITMI) e CARTELLA/log.json col registro del motore per il suono a tempo (reel della centralina, v0.270).
// Scrive CARTELLA/frames/f0000.png... e CARTELLA/meta.json (giri, gas, eventi di after-fire a ogni fotogramma).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2);
const OUT = path.resolve(argv[0] && !argv[0].startsWith('--') ? argv[0] : '.');
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const FPS = +opt('fps', 60), W = 1920, H = 1080, PREP = 1.0, JPG = opt('jpg', '0') === '1';   // 07/12/2026: --fps 30 --jpg 1 per le riprese lunghe
const MARCE = opt('marce', '');   // 07/12/2026: copione con le marce, "secondo:marcia:gas,..." (es. "0:3:1,6.8:3:0,7:4:0,7.5:4:1"): il pilota cambia quando la marcia del copione cambia
const NEON = opt('neon', ''), NEON_ON = +opt('neonon', 6), LIMITATORE = opt('limiter', '0') === '1';   // v0.226: neon (colore, fotogramma in cui si accende) e limitatore a gas fisso
const SHOT = {
  name: 'trailer', km: +opt('km', 8), t0: +opt('t0', 40), lane: 2, env: 1, tc: false,
  car: { id: opt('car', 'supra'), preset: opt('preset', 'single'), paint: opt('paint', '#c81d11') },
  sel: JSON.parse(opt('sel', '{}')), ritmo: opt('ritmo', ''),
  kit: opt('kit', 'gruppob'), col: opt('col', 'blu'), sec: +opt('sec', 2.6),
  drive: { mode: 'lift', gear: +opt('gear', 3), rpm0: +opt('rpm0', 4300),
    pattern: opt('pattern', '0:1,0.7:0,1.6:1,2.3:0').split(',').map((p) => p.split(':').map(Number)) },
};
if (MARCE) SHOT.drive = { mode: 'marce', gear: +opt('gear', 3), rpm0: +opt('rpm0', 3500), pattern: MARCE.split(',').map((p) => p.split(':').map(Number)) };

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});

// ---------------------------------------------------------------- nella pagina: pilota, regia degli eventi, registro del motore
function regia([w, h]) {
  const v2 = nightRun.view2d, c = v2.canvas, sim = nightRun.sim, g = nightRun.game;
  g.s.vg.firstDone = true;                                             // tutorial del primo pacco già fatto: si può andare ovunque
  document.body.appendChild(c); c.hidden = false; c.dataset.teaser = '1';
  { const st = document.createElement('style'); st.textContent = 'body.teaserPh > *:not(#telefonoHost):not([data-teaser]){visibility:hidden!important}'; document.head.appendChild(st); }
  c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:99999`;
  v2.resize(); v2.laneRadar = false; v2.drawTripFx = null; v2.districtBanner = null; v2.quality = 'alta'; v2.slow = false;
  v2.setDaylight = function () {}; v2.setRain = function () {};
  const R = window.__R = { shot: null, t: 0, log: [] };
  { const oF = v2.fxCar; v2.fxCar = function (g, dt, st, ...a) { R.marm = st.marmitta || 0; R.sotto = st.marmSotto || 0; return oF.call(this, g, dt, st, ...a); }; }   // 07/12/2026: quanto è rovente lo scarico (meta.json)
  const lim = () => sim.P.limiter || 6500;
  const top = () => sim.topGear();
  // velocità → marcia sensata (giri tra 1800 e 3200) e ruote in presa, per cominciare una ripresa già in movimento
  R.setSpeed = (v) => {
    sim.v = v; sim.ww = v / sim.P.r; sim.wo = sim.ww;
    if (v < 0.5) { sim.gear = 0; return; }
    let gr = 1; for (let k = 1; k <= top(); k++) { const rpm = sim.ww * sim.ratio(k) * 9.5493; if (rpm > 1700) gr = k; }
    sim.gear = gr;
  };
  // pilota a copione: gas, freno, cambiate (come farebbe un giocatore)
  const shiftUp = (at) => { if (sim.gear > 0 && sim.gear < top() && !sim.shiftSeq && sim.rpm > at) sim.shift(sim.gear + 1); };
  const shiftDown = () => { if (sim.gear > 1 && !sim.shiftSeq && sim.rpm < 1350) sim.shift(sim.gear - 1); };
  const hold = (vt, t) => {                                            // tiene una velocità: gas proporzionale, freno se serve
    const v = sim.v; let thr = Math.max(0, Math.min(0.7, 0.18 + (vt - v) * 0.35)), br = 0;
    if (v > vt + 1.2) { thr = 0; br = Math.min(0.6, (v - vt) * 0.12); }
    if (sim.gear === 0 && vt > 0.5) sim.shift(1);
    shiftUp(3000); shiftDown();
    return [thr, br];
  };
  R.drive = (t) => {
    const s = R.shot, d = s.drive; let thr = 0, br = 0;
    if (d.mode === 'cruise') [thr, br] = hold(d.v, t);
    else if (d.mode === 'start') {
      if (sim.running && sim.rpm > 600 && R.runAt === undefined) R.runAt = t;
      if (t < d.ign) { sim.setIgnition(false); R.runAt = undefined; }
      else if (t < d.go || R.runAt === undefined || t < R.runAt + 0.5) { sim.setStarter(R.runAt === undefined && t < d.ign + 3); thr = R.runAt !== undefined && t > R.runAt + 0.15 && t < R.runAt + 0.35 ? 0.45 : 0; br = 0.3; }   // avviamento, una sgasata e via
      else { sim.setStarter(false); if (sim.gear === 0) sim.shift(1); if (sim.v < d.vmax - 0.5) { thr = Math.min(1, d.thr + Math.max(0, t - R.runAt - 1.5) * 0.25); shiftUp(lim() * (thr > 0.9 ? 0.85 : 0.62)); } else [thr, br] = hold(d.vmax, t); }
    } else if (d.mode === 'drag') {
      if (t < d.go) { if (sim.gear !== 0 && !sim.shiftSeq) sim.shift(0); br = 1; thr = (t % 0.9) > 0.45 && (t % 0.9) < 0.62 && t > 0.6 ? 0.75 : 0.12; }   // al rosso: in folle, sgasate
      else {
        if (sim.gear === 0) sim.shift(1);
        if (d.wet) {
          // sul bagnato: gas dosato come un pilota, per tenere lo slittamento lì (le ruote pattinano e schizzano, l'auto va)
          const dt = Math.max(0, t - (R.tPrev ?? t)), slip = sim.slipNow || 0;
          R.thr = Math.max(0.3, Math.min(1, (R.thr ?? 0.85) + (slip < d.wet ? 2.2 : -5) * dt));
          thr = sim.shiftSeq ? 0 : R.thr; shiftUp(lim() * 0.93);
        } else { thr = 1; shiftUp(lim() * 0.95); }
      }
    } else if (d.mode === 'pull') {
      // a fondo nella marcia di partenza fino al limitatore, lo si tiene `hold` secondi, poi marcia dopo e via; poco dopo la
      // cambiata la telecamera si ferma e l'auto esce dallo schermo
      thr = t < 0 ? 0.12 : 1;                                          // prima della ripresa tiene i giri, poi a fondo
      if (t >= 0 && R.limAt === undefined && sim.rpm > lim() - 150) R.limAt = t;
      if (R.limAt !== undefined && !R.shifted && t > R.limAt + d.hold) { sim.shift(d.gear + 1); R.shifted = t; }
      if (R.shifted && R.camAt === undefined && t > R.shifted + 0.3) R.camAt = t;
      if (R.shifted && !sim.shiftSeq) shiftUp(lim() * 0.95);
    } else if (d.mode === 'lift') {
      // gas a fondo e rilasci a tempo (d.pattern: [secondo, gas]), sempre nella stessa marcia: ogni rilascio è una fiammata
      thr = 0.12; for (const [ts, v] of d.pattern) if (t >= ts) thr = v;
      if (!window.__LIMITATORE && sim.rpm > lim() - 120) thr = Math.min(thr, 0.3);   // mai oltre il limitatore: si vuole il rilascio, non il taglio
      if (window.__LIMITATORE) thr = 1;                                    // al limitatore: gas a fondo, i tagli ritmici sono la fiammata
    } else if (d.mode === 'marce') {
      // 07/12/2026: copione con le marce: [secondo, marcia, gas]; il limitatore lo fa il gioco (nessun tetto ai giri)
      let gr = d.gear; thr = 0.12; for (const [ts, gg, v] of d.pattern) if (t >= ts) { gr = gg; thr = v; }
      if (t >= 0 && gr !== sim.gear && !sim.shiftSeq) sim.shift(gr);
    } else if (d.mode === 'pass') {
      const u = Math.max(0, Math.min(1, (t - d.at) / d.dur)), vt = t < d.back ? d.v0 + (d.vlow - d.v0) * (u * u * (3 - 2 * u)) : d.vlow + (t - d.back) * 2.2;
      [thr, br] = hold(vt, t);
    }
    if (d.mode !== 'start' && !sim.running) sim.setStarter(true); else if (d.mode !== 'start' && sim.starter) sim.setStarter(false);
    sim.in.thr = thr; sim.in.brake = br; sim.in.clutch = 0; R.tPrev = t;
  };
  // ogni passo della fisica: prima il pilota, dopo si salva quello che serve al suono
  const upd = sim.update.bind(sim);
  sim.update = function (dt) {
    const s = R.shot;
    if (s) { R.t += dt; this.cfg.tc = s.tc !== false; this.wet = s.rain ? 1 : 0; this.tyreK = 1; R.drive(R.t - PREP_S); }   // gomme gonfie (l'auto ereditata le ha sgonfie)
    const r = upd(dt);
    if (s && R.t >= PREP_S) R.log.push({ t: +(R.t - PREP_S).toFixed(4), p: this.audioParams(), ev: this.events.map((e) => Object.assign({}, e)), far: R.far || 0, cn: this.cutN | 0 });   // far: metri da cui la telecamera si è fermata
    return r;
  };
  const PREP_S = window.__PREP;
  // la guida automatica del gioco (dopo 3 s senza tasti) cambierebbe marcia da sola: un tasto che il gioco non usa resta premuto
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F24', bubbles: true }));
  if (window.telefono) telefono.setAtto(0);                            // niente chiamate della storia durante le riprese (si vede solo il messaggio voluto)
  // ogni momento: niente cartelloni e oggetti della storia, niente polizia che ti insegue, la scena come la vuole la ripresa
  setInterval(() => {
    const s = R.shot; if (!s) return;
    g.siren = false; v2.day = s.day || 0; v2.sunset = s.sunset || 0; v2.slow = false; v2.tAvg = 0; v2.rainOn = !!s.rain;
    sim.fuel = Math.max(sim.fuel, 0.7); sim.damage = 0; sim.tireWear = 0; g.lane = s.lane; g.ap = null; g.blocked = false;
    if (g.prompt) try { g.answer(0); } catch (e) { /* niente */ }
    if (g.ents) g.ents = g.ents.filter((e) => e.kind === 'place' || e.kind === 'station' || e._teaser
      || (e.kind === 'traffic' && !e.hazard && !(e.lane === g.lane && e.x > g.s.dist - 30 && e.x < g.s.dist + 160)));
    const tt = R.t - PREP_S;
    if (s.phone && window.telefono) {
      // il telefono sale da sotto a destra, grande, con la notifica sullo schermo bloccato
      const host = document.getElementById('telefonoHost');
      if (tt >= s.phone.at && !R.phoneOn) { R.phoneOn = true; telefono.open(); }
      if (host && R.phoneOn) {
        const u = Math.min(1, (tt - s.phone.at) / 0.5), e = 1 - Math.pow(1 - u, 3);
        const nt = host.shadowRoot && host.shadowRoot.querySelector('.notif');
        if (nt && !nt.dataset.tz) { nt.dataset.tz = '1'; nt.innerHTML = `<b>${s.phone.from}<small>ora</small></b><p>${s.phone.text}</p>`; }
        host.style.right = Math.round(w * 0.14) + 'px'; host.style.bottom = '0px'; host.style.transformOrigin = 'bottom right';
        const k = h * 0.84 / 620, up = (h - 620 * k) / 2;              // intero sullo schermo, centrato in altezza
        host.style.transform = `translateY(${Math.round((1 - e) * h * 0.95 - up)}px) scale(${k.toFixed(3)}) rotate(${(-4 * e).toFixed(2)}deg)`;
      }
    }
    if (R.camAt !== undefined && s.drive.mode === 'pull') {
      // la telecamera rallenta in 1,6 s fino a fermarsi: l'auto si stacca e se ne va verso destra
      if (R.cam0 === undefined) { R.cam0 = v2.st.cam; R.camX = g.s.dist; R.camT = tt; v2.camHold = (c, dist, W) => R.cam0 + (dist - R.camX) * 30 / W; }
      const f = Math.max(0, 1 - (tt - R.camAt) / 1.6); R.camX += sim.v * f * Math.max(0, tt - R.camT); R.camT = tt;
      R.far = g.s.dist - R.camX;
    }
    if (R.rival) { R.rival.lane = s.rival.lane; R.rival.v = R.t - PREP_S < s.drive.go + 0.12 ? 0 : sim.v * s.rival.k; R.rival.vT = R.rival.v; }
  }, 4);
}

// ripresa: prepara il posto, gli eventi e l'auto, poi lascia che la scena si assesti per PREP secondi
function prepara(s) {
  const g = nightRun.game, v2 = nightRun.view2d, sim = nightRun.sim, R = window.__R;
  g.s.dist = s.km * 1000; { const lid = VG.locAt(s.km); if (!g.loc || g.loc.id !== lid) g.setLoc(lid); }   // il luogo giusto subito (cambiandolo il gioco svuota la strada)
  v2.rainOn = !!s.rain; v2.st.t = s.t0; v2.day = s.day || 0; v2.sunset = s.sunset || 0; v2._deb = []; v2.marks = [];
  g.lane = s.lane; g.laneZ = GAME_LANE_Z[s.lane]; v2.st.lz = g.laneZ; v2.st.lzV = 0; g.ents = g.ents.filter((e) => e.kind === 'place' || e.kind === 'station');
  R.rival = null; R.t = 0; R.log = []; R.limAt = R.shifted = R.camAt = R.cam0 = R.camX = R.camT = R.thr = R.tPrev = undefined; R.far = 0; R.phoneOn = false; v2.camHold = null;
  // auto della ripresa: di serie la V40 (l'auto del viaggio), oppure quella chiesta con la sua preparazione
  { const id = (s.car && s.car.id) || 'v40', C = CARS[id], pr = (s.car && C.presets.find((q) => q.id === s.car.preset)) || C.presets[0];
    g.s.carId = id; setActiveCar(id);
    const sel = Object.assign({}, pr.sel, s.sel || {}), TPs = C.params ? C.params(sel) : tuningParams(sel); sim.setCar(id === 'supra' ? null : Object.assign({}, C.P));
    if (TPs.sim.boostK === undefined) TPs.sim.boostK = 1; if (!TPs.sim.clutchMax) TPs.sim.clutchMax = sim.P.clutchMax;
    sim.setTune(TPs.sim); g.applyMass(TPs.sim.dm || 0, TPs.sim.rearOff); R.car = { id, preset: pr.id, sel };
    if (s.ritmo) { const Q = ECU_RITMI.find((q) => q.id === s.ritmo); sim.P.limSeq = ecuRitmo({ on: true, passi: Q.passi, ms: Q.ms }, true); }   // limitatore a ritmo (centralina.js)
    // disegno dell'auto: quella chiesta coi pezzi che si vedono, oppure di nuovo l'auto del viaggio com'era
    if (!R.car0) R.car0 = { id: v2.carId, look: v2.carLook, paint: v2.carId === 'supra' ? v2.paintHex : v2.v40Paint };
    if (s.car) v2.setCar(id, TPs.look, s.car.paint); else v2.setCar(R.car0.id, R.car0.look, R.car0.paint); }
  // telefono: per la sua ripresa il messaggio è l'ultimo arrivato; la tela resta sotto il telefono e il resto della pagina sparisce
  const ph = document.getElementById('telefonoHost');
  if (window.telefono) telefono.close();
  document.body.classList.toggle('teaserPh', !!s.phone); v2.canvas.style.zIndex = s.phone ? '59' : '99999';
  if (ph) { ph.style.right = '16px'; ph.style.bottom = '16px'; ph.style.transform = ''; ph.style.transformOrigin = 'bottom right'; }
  if (s.phone) TEL_SMS.push({ from: s.phone.from, text: s.phone.text, km: s.km + 0.001, bad: 1 });
  sim.setIgnition(true); sim.setStarter(false);
  if (s.light) {
    // semaforo: ci si ferma col muso sulla linea d'arresto, il rosso diventa verde proprio al "via"
    const m = Math.floor((g.s.dist - 130) / 260) * 260 + 130 + 260;
    g.s.dist = m - 4.2;
    const tGo = window.__PREP + s.drive.go;                             // da qui al via
    v2.st.t = ((14 - ((tGo + m * 0.013) % 14)) % 14) + 14 * 3 + 0.05;   // fase del semaforo 0 (verde) proprio al via
  }
  if (s.drive.mode !== 'start') { sim.setIgnition(true); sim.running = true; sim.starter = false; sim.we = 900 / 9.5493; }
  R.setSpeed(s.drive.mode === 'cruise' ? s.drive.v : s.drive.mode === 'pass' ? s.drive.v0 : 0);
  if (s.drive.mode === 'lift' || s.drive.mode === 'marce') { const v = s.drive.rpm0 / 9.5493 / sim.ratio(s.drive.gear) * sim.P.r; R.setSpeed(v); sim.gear = s.drive.gear; sim.we = sim.ww * sim.ratio(s.drive.gear); }
  if (s.drive.mode === 'pull') { const v = s.drive.rpm0 / 9.5493 / sim.ratio(s.drive.gear) * sim.P.r; R.setSpeed(v); sim.gear = s.drive.gear; sim.we = sim.ww * sim.ratio(s.drive.gear); }   // motore già ai giri della marcia
  if (s.drive.mode === 'start') { sim.setIgnition(false); sim.running = false; sim.we = 0; }
  if (s.rival) { const e = { id: g.id++, kind: 'traffic', vt: s.rival.vt, len: 4.4, lane: s.rival.lane, x: g.s.dist + 0.6, v: 0, vT: 0, vBase: 0, color: 'orig', _teaser: true }; g.ents.push(e); R.rival = e; }
  if (s.block) {
    // posto di blocco in prima corsia: volante coi lampeggianti dietro a un'auto ferma con le quattro frecce
    const x = g.s.dist + s.block;
    g.ents.push({ id: g.id++, kind: 'traffic', vt: 'clio', len: 4.2, lane: 1, x: x + 6.5, v: 0, vT: 0, vBase: 0, hazard: true, still: true, color: 'orig', _teaser: true });
    g.ents.push({ id: g.id++, kind: 'police', lane: 1, x, v: 0, busy: true, still: true, hazard: true, _teaser: true });
  }
  R.shot = s;
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const URL = `http://127.0.0.1:${server.address().port}/index.html?sigla=0`;
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**cdn.jsdelivr.net**', (r) => r.abort());
  await page.clock.install({ time: new Date('2027-01-01T21:00:00') });
  await page.addInitScript(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 1000 / 60); window.cancelAnimationFrame = (id) => clearTimeout(id); });
  await page.clock.pauseAt(new Date('2027-01-01T21:00:01'));
  await page.goto(URL);
  const run = (ms) => page.clock.runFor(ms);
  await run(1500);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* niente */ } const b = document.getElementById('goBtn'); b && b.click(); });
  await run(2500);
  await page.evaluate(() => { if (window.NightPrologo && NightPrologo.playing) NightPrologo.finish(); });
  await run(800);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => { const g = nightRun.game; if (g.prompt) try { g.answer(0); } catch (e) { /* niente */ } }); await run(150); }
  await page.evaluate((p) => { window.__PREP = p; }, PREP);
  await page.evaluate(regia, [W, H]);
  await page.evaluate(() => { const c = document.getElementById('tBox'); if (c) { c.checked = false; c.dispatchEvent(new Event('change')); } });   // cambio manuale: il gioco non cambia marcia da solo
  await page.evaluate(([lim, neon]) => {
    window.__LIMITATORE = lim; window.__NEON = neon;
    if (neon) { const v2 = nightRun.view2d, o = v2.setCosmetics.bind(v2); v2.setCosmetics = (c) => o(Object.assign({}, c, { glow: window.__NEON })); v2.setCosmetics({}); }   // il gioco rimette l'estetica ogni tanto: il neon resta
  }, [LIMITATORE, NEON]);
  await page.evaluate(prepara, SHOT);
  await page.evaluate((s) => {                                         // tipo e colore della fiamma, gratis (è una prova)
    const g = nightRun.game, id = s.car.id;
    if (s.kit && s.kit !== 'nessuno') fiammeMonta(g.s, id, s.kit, true);
    if (s.col && s.col !== 'naturale') fiammeColoreMonta(g.s, id, s.col, true);
    try { nightRun.audioOn && 0; } catch (e) { /* niente */ }
  }, SHOT);
  await run(PREP * 1000);
  const n = Math.round(SHOT.sec * FPS), meta = [];
  for (let i = 0; i < n; i++) {
    if (NEON) await page.evaluate((on) => { nightRun.view2d.neonOff = !on; }, i >= NEON_ON);
    await run(1000 / FPS);
    const m = await page.evaluate(() => { const R = window.__R, s = nightRun.sim, t = nightRun.feTel ? nightRun.feTel() : {}; return { lim: Math.round(s.P.limiter || 0), cut: s.cut, t: +(R.t - window.__PREP).toFixed(4), rpm: Math.round(s.rpm), gear: s.gear, marm: +(R.marm || 0).toFixed(3), sotto: +(R.sotto || 0).toFixed(3), thr: +s.in.thr.toFixed(2), kmh: Math.round(s.v * 3.6), ev: t.eventi || 0, vis: t.visibili || 0, id: t.ultimo ? t.ultimo.id : 0, kind: t.ultimo ? t.ultimo.kind : '', forza: t.ultimo ? +t.ultimo.strength.toFixed(2) : 0 }; });
    meta.push(m);
    const durl = await page.evaluate((j) => nightRun.view2d.canvas.toDataURL(j ? 'image/jpeg' : 'image/png', 0.92), JPG);
    fs.writeFileSync(path.join(OUT, 'frames', 'f' + String(i).padStart(4, '0') + (JPG ? '.jpg' : '.png')), Buffer.from(durl.slice(durl.indexOf(',') + 1), 'base64'));
    if (process.env.PROVA && i >= +process.env.PROVA) break;
  }
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ fps: FPS, shot: SHOT, frames: meta }));
  if (SHOT.ritmo || MARCE || Object.keys(SHOT.sel).length) fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(await page.evaluate(() => ({ car: window.__R.car, log: window.__R.log }))));   // per il suono a tempo
  const nm = meta.length; console.log('fotogrammi', nm, '· eventi', meta[nm - 1].ev, '· visibili', meta[nm - 1].vis, '· giri', meta[0].rpm, '→', Math.max(...meta.map((q) => q.rpm)));
  console.log(errs.length ? 'errori: ' + errs.join(' | ') : 'nessun errore in console');
  await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
