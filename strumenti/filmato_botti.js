// Filmato dei botti: un video MP4 col suono del gioco vero, per far vedere e sentire scoppi e fiamme a chi non ha il computer
// sotto mano (v0.268, chiesto da Luca). Come strumenti/teaser.js: il gioco gira col tempo finto del browser (30 fotogrammi
// al secondo esatti), l'auto la guida un pilota a copione con la fisica vera; a ogni passo si salvano i parametri del motore,
// gli eventi di after-fire (fiamma e botto chiesto, afterfire.js) e lo stato per i campioni dei pezzi. Poi il suono si rifà
// fuori tempo reale con la stessa catena del gioco (dsp.js col botto pulito + campioni.js + compressore, in un
// OfflineAudioContext di Chromium) e si unisce al video. In basso a sinistra marcia, giri e km/h, così si vede il limitatore.
//
// Uso (dalla radice, serve Playwright con Chromium e ffmpeg):
//   node strumenti/filmato_botti.js uscita.mp4 [auto] ['{"pezzo":"id",...}']
//   di serie: Peugeot 106 Rallye con centralina pop & bang, scarico da gara, decat, limitatore MSD (taglio d'accensione)
// Copione (GUIDA): prima a gas 60 % cambiata bassa, seconda al 70 % tirata di più, terza a fondo fino al limitatore e un
// attimo lì, quarta a fondo e tenuta al limitatore, poi si molla (scoppi in rilascio). KM, NOTTE, AMB qui sotto.
// RITMI=mitraglia,dembow,... : invece della guida, da fermo in folle, gas a fondo al limitatore con il limitatore a ritmo della
// centralina (centralina.js, ECU_RITMI), un ritmo dopo l'altro (SEC secondi ciascuno, poi un secondo a gas mollato).
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const [OUT = 'filmato_botti.mp4', CAR = 'p106', PEZZI_J = '{"ecu":"popbang","exhaust":"race","cat":"decat","limiter":"msd"}'] = process.argv.slice(2);
const FPS = 30, W = 1280, H = 720, PREP = 1.0, MAXSEC = 40, KM = 1.5, AMB = 1, VISTA = 1;   // Tokyo di notte: città (eco dei palazzi)
const GUIDA = { g1: { thr: 0.6, a: 3200 }, g2: { thr: 0.7, a: 5600 }, g3lim: 1.2, g4lim: 3.0, molla: 2.6 };
const RITMI = (process.env.RITMI || '').split(',').filter(Boolean), SEC = +process.env.SEC || 3.4;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.css': 'text/css', '.woff2': 'font/woff2' };
const RESA = '<!doctype html><meta charset="utf-8">' + ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js', 'campioni.js'].map((f) => `<script src="/${f}"></script>`).join('');
const server = http.createServer((req, res) => {
  if (req.url.startsWith('/__resa__')) { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(RESA); }
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});

// ------------------------------------------------ nella pagina del gioco: auto, pezzi, pilota, registro
function regia(o) {
  const v2 = nightRun.view2d, c = v2.canvas, sim = nightRun.sim, g = nightRun.game, G = o.guida;
  g.s.vg.firstDone = true;
  if (window.NightDev && NightDev.polizia) NightDev.polizia(true);                 // a 160 in città: niente volanti
  if (window.telefono) telefono.setAtto(0);
  { const b = document.getElementById('tBox'); if (b && b.checked) { b.checked = false; b.dispatchEvent(new Event('change')); } }   // cambio manuale: le marce le mette il pilota
  // l'auto e i pezzi come li monterebbe Luca: auto del gioco, S.tune, applySettings (fisica, suono, disegno, eventi di after-fire)
  g.s.carId = o.car; nightRun.applySettings();
  const sel = nightRun.sel; for (const k in sel) sel[k] = TUNING[k].items[0].id;
  Object.assign(sel, o.pezzi); nightRun.applySettings();
  // la tela da sola a tutto schermo, senza interfaccia
  document.body.appendChild(c); c.hidden = false;
  c.style.cssText = `position:fixed;left:0;top:0;width:${o.w}px;height:${o.h}px;z-index:99999`;
  v2.resize(); v2.laneRadar = false; v2.drawTripFx = null; v2.districtBanner = null; v2.quality = 'alta'; v2.slow = false;
  v2.setDaylight = function () {}; v2.setRain = function () {};
  const R = window.__R = { t: 0, log: [], fe: [], q: [], seq: [], fase: 'fermo', done: false, nome: '' };
  // limitatore a ritmo: ogni pezzo SEC s a gas pieno da fermo + 1 s mollato; il ritmo si cambia nella centralina vera (game.s.ecu)
  const RIT = (o.ritmi || []).map((id) => ECU_RITMI.find((q) => q.id === id)).filter(Boolean), pezzo = o.sec + 1.0;
  R.metti = (i) => {
    const Q = RIT[i]; g.s.ecu = g.s.ecu || {}; g.s.ecu[o.car] = Object.assign(g.s.ecu[o.car] || {}, { rit: { on: true, passi: Q.passi, ms: Q.ms, sw: Q.sw || 0, dove: 'entrambi' } });
    nightRun.applySettings(); R.nome = `${Q.nome} · ${Q.passi.replace(/0/g, '·').replace(/1/g, 'x').replace(/2/g, 'X')} · ${Q.ms} ms${Q.sw ? ' · swing' : ''}`;
    R.seq.push({ t: Math.max(0, R.t - o.prep), seq: sim.P.limSeq });
  };
  const lim = () => sim.P.limiter;
  R.drive = (t) => {
    let thr = 0;
    if (RIT.length) {   // da fermo in folle: SEC s a fondo, 1 s mollato, poi il ritmo dopo
      const i = Math.floor(t / pezzo), dentro = t - i * pezzo;
      if (i >= RIT.length) { R.done = true; sim.in.thr = 0; return; }
      if (i !== R.ri && dentro > 0.6) { R.ri = i; R.cambia = i; }   // il cambio lo fa il timer della pagina (applySettings fuori dalla fisica)
      sim.in.thr = dentro > 0.15 && dentro < o.sec ? 1 : 0; sim.in.brake = 0; sim.in.clutch = 0;
      return;
    }
    if (sim.shiftSeq) { sim.in.thr = 0; return; }                                   // durante la cambiata il gas è su (frizione giù)
    if (t < 0.4) thr = 0;
    else if (sim.gear === 0) sim.shift(1);
    else if (sim.gear === 1) { thr = G.g1.thr; if (sim.rpm > G.g1.a) { sim.shift(2); thr = 0; } }
    else if (sim.gear === 2) { thr = G.g2.thr; if (sim.rpm > G.g2.a) { sim.shift(3); thr = 0; } }
    else if (sim.gear === 3) { thr = 1; if (R.l3 === undefined && sim.rpm > lim() - 120) R.l3 = t; if (R.l3 !== undefined && t > R.l3 + G.g3lim) { sim.shift(4); thr = 0; } }
    else if (sim.gear === 4) {
      if (R.l4 === undefined && sim.rpm > lim() - 120) R.l4 = t;
      thr = R.l4 !== undefined && t > R.l4 + G.g4lim ? 0 : 1;
      if (R.l4 !== undefined && t > R.l4 + G.g4lim + G.molla) R.done = true;
    }
    sim.in.thr = thr; sim.in.brake = 0; sim.in.clutch = 0;
  };
  const upd = sim.update.bind(sim);
  sim.update = function (dt) {
    R.t += dt; this.wet = 0; this.tyreK = 1; this.cfg.tc = true;
    if (R.t >= o.prep) R.drive(R.t - o.prep); else { this.in.thr = 0; this.in.brake = 0.3; }
    const r = upd(dt);
    if (R.t >= o.prep) {
      const tt = +(R.t - o.prep).toFixed(4), ratio = this.ratio(this.gear);
      R.log.push({ t: tt, p: this.audioParams(), ev: this.events.map((e) => Object.assign({}, e)) });
      R.q.push({ t: tt, q: { running: this.running, rpm: this.rpm, thr: this.thr, cut: this.cut, v: this.v, tur: this.tur, wg: this.wg, gear: this.gear, ww: this.ww, ovr: this.ovr, cfg: { pops: this.cfg.pops }, shiftSeq: this.shiftSeq ? 1 : null, launchArmed: this.launchArmed, kmh: this.kmh, ratio } });
    }
    return r;
  };
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F24', bubbles: true }));   // un tasto premuto: la guida automatica del gioco non parte
  let nEv = null;
  setInterval(() => {
    g.siren = false; v2.day = 0; v2.sunset = 0; v2.slow = false; v2.tAvg = 0; v2.rainOn = false;
    sim.fuel = Math.max(sim.fuel, 0.7); sim.damage = 0; sim.tireWear = 0; g.lane = 2; g.ap = null; g.blocked = false;
    if (g.prompt) try { g.answer(0); } catch (e) { /* niente */ }
    if (g.ents) g.ents = g.ents.filter((e) => e.kind === 'place' || e.kind === 'station' || (e.kind === 'traffic' && !e.hazard && !(e.lane === g.lane && e.x > g.s.dist - 30 && e.x < g.s.dist + 220)));
    // eventi di after-fire nuovi (fiamma + botto chiesto al DSP): il suono li rifà allo stesso istante
    const tel = nightRun.feTel(); if (nEv === null) nEv = tel.eventi;
    if (tel.eventi > nEv && R.t >= o.prep) { for (let k = nEv; k < tel.eventi; k++) R.fe.push({ t: +(R.t - o.prep).toFixed(4), big: !!(tel.ultimo && tel.ultimo.big), sound: !!(tel.ultimo && tel.ultimo.sound), rit: !!(tel.ultimo && tel.ultimo.kind === 'limiter' && sim.seqT > 0) }); }
    nEv = tel.eventi;
    if (R.cambia !== undefined) { const i = R.cambia; R.cambia = undefined; R.metti(i); }
  }, 4);
  // prepara: in città di notte, fermi in folle col motore acceso
  g.s.dist = o.km * 1000; { const lid = VG.locAt(o.km); if (!g.loc || g.loc.id !== lid) g.setLoc(lid); }
  v2.st.t = 40; g.laneZ = GAME_LANE_Z[2]; v2.st.lz = g.laneZ; v2.st.lzV = 0;
  sim.v = 0; sim.ww = 0; sim.wo = 0; sim.gear = 0; sim.setIgnition(true); sim.running = true; sim.starter = false; sim.we = 900 / 9.5493;
  // quello che serve per rifare il suono come nel gioco (dspCfg di index.html)
  const TP = nightRun.tp, s2 = JSON.parse(JSON.stringify(sel));
  const tune = Object.assign({}, TP.dsp, { cat: Object.assign({}, TP.dsp.cat, { pop: scoppiPop(TUNING, sel, TP.sim) * (TP.sim.ecuPopK ?? 1) }) });
  if (RIT.length) R.metti(0);
  return JSON.parse(JSON.stringify({ sel: s2, tune, pops: TP.sim.ecuPops ? 1 : 0, seq: sim.P.limSeq || null, lim: sim.P.limiter, nome: CARS[o.car].name }));
}

// un fotogramma: la tela del gioco più una riga con marcia, giri e km/h (barra dei giri rossa vicino al limitatore)
function fotogramma(o) {
  const v2 = nightRun.view2d, sim = nightRun.sim, src = v2.canvas;
  const cv = window.__fc || (window.__fc = document.createElement('canvas')); cv.width = o.w; cv.height = o.h;
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(src, 0, 0, o.w, o.h);
  const lim = sim.P.limiter, f = Math.max(0, Math.min(1.02, sim.rpm / lim)), gr = sim.shiftSeq ? '-' : sim.gear === 0 ? 'N' : sim.gear + 'ª';
  x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(18, o.h - 74, 380, 56);
  x.fillStyle = '#fff'; x.font = 'bold 30px monospace'; x.fillText(gr, 30, o.h - 36);
  x.font = 'bold 20px monospace'; x.fillText(`${String(Math.round(sim.rpm)).padStart(4)} giri  ${String(Math.round(sim.kmh)).padStart(3)} km/h`, 92, o.h - 46);
  x.fillStyle = '#333'; x.fillRect(92, o.h - 36, 290, 10);
  x.fillStyle = f > 0.97 ? '#ff2a2a' : f > 0.85 ? '#ffb020' : '#3ad06a'; x.fillRect(92, o.h - 36, 290 * Math.min(1, f), 10);
  if (sim.cut === 2 || (sim.rpm > lim - 150 && sim.in.thr > 0.5)) { x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(18, o.h - 104, 150, 26); x.fillStyle = '#ff2a2a'; x.font = 'bold 18px monospace'; x.fillText('LIMITATORE', 26, o.h - 85); }
  x.font = '13px monospace'; x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillText(o.titolo, 22, 26);
  if (window.__R.nome) { x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(18, 40, 560, 34); x.fillStyle = '#ff5c8a'; x.font = 'bold 20px monospace'; x.fillText('RITMO  ' + window.__R.nome, 28, 64); }
  return cv.toDataURL('image/png').slice(22);
}

// ------------------------------------------------ nella pagina della resa: il suono come nel gioco, fuori tempo reale
async function resa(o) {
  const SR = 48000, car = o.car, sel = o.cfg.sel;
  setActiveCar(car);
  const TP = tuningParams(sel), info = cmpInfo(TUNING, sel, TP, car), res = cmpRisolvi({ mode: 'free', s: {} }, car, info);
  const dsp = new EngineDSP(SR), B = 128, N = Math.round(o.sec * SR), L = new Float32Array(N), Rr = new Float32Array(N);
  dsp.msg({ cfg: { tune: o.cfg.tune, view: o.vista, vol: 0.8, pops: o.cfg.pops, seq: o.cfg.seq || null, popVol: cmpVolSlot('scoppi'), limPopVol: cmpLimG(), fx: Object.assign(cmpFx(res), { popClean: 1 }) } }); dsp.msg({ env: o.amb });
  const log = o.log, fe = o.fe.filter((e) => e.sound && !e.rit);   // col limitatore a ritmo il gioco non chiede il botto dell'evento: lo suona la sequenza
  let k = 0, j = 0, js = 0;
  if (log.length) for (let i = 0; i < 60; i++) { dsp.msg({ p: log[0].p, ev: [] }); dsp.render(L.subarray(0, B), Rr.subarray(0, B), B); }
  L.fill(0); Rr.fill(0);
  const bl = new Float32Array(B), br = new Float32Array(B);
  for (let i = 0; i < N; i += B) {
    const tEnd = (i + B) / SR + o.t0, ev = []; let p = null;
    while (k < log.length && log[k].t <= tEnd) { p = log[k].p; ev.push(...log[k].ev); k++; }
    if (p || ev.length) dsp.msg(p ? { p, ev } : { ev });
    while (j < fe.length && fe[j].t <= tEnd) { dsp.msg({ pop: fe[j].big ? 1 : 0 }); j++; }
    while (o.seq && js < o.seq.length && o.seq[js].t <= tEnd) { dsp.msg({ cfg: { seq: o.seq[js].seq } }); js++; }
    dsp.render(bl, br, B); const n = Math.min(B, N - i); L.set(bl.subarray(0, n), i); Rr.set(br.subarray(0, n), i);
  }
  const ctx = new OfflineAudioContext(2, N, SR), comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -8; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.12;   // come ensureAudio
  comp.connect(ctx.destination);
  { const b = ctx.createBuffer(2, N, SR); b.copyToChannel(L, 0); b.copyToChannel(Rr, 1); const s = ctx.createBufferSource(); s.buffer = b; s.connect(comp); s.start(0); }
  const pl = new CampioniPlayer(ctx, comp); pl.setKits(res, info);
  await Promise.all(Object.values(res).filter(Boolean).map((id) => pl.load(id)));
  for (let m = 0; m < o.q.length; m++) {
    const f = o.q[m], t = f.t - o.t0; if (t < 0) continue;
    const q = Object.assign({}, f.q, { ratio: () => f.q.ratio }), dt = m ? f.t - o.q[m - 1].t : 1 / 60;
    pl.clock = t; pl.tick(q, o.log[m] ? o.log[m].ev : [], dt, { view: o.vista, env: o.amb, vol: 0.8, exh: 1 });
  }
  const b = await ctx.startRendering(), A = b.getChannelData(0), Z = b.getChannelData(1);
  const pcm = new Int16Array(N * 2); let sat = 0;
  for (let i = 0; i < N; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, A[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, Z[i])) * 32767; if (Math.abs(A[i]) > 0.985) sat++; }
  const u8 = new Uint8Array(pcm.buffer); let bin = ''; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return { b64: btoa(bin), SR, N, sat: sat / N, kit: Object.entries(res).filter(([, v]) => v).map(([a, v]) => a + '=' + v).join(' ') };
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'filmato-'));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**cdn.jsdelivr.net**', (r) => r.abort());
  await page.clock.install({ time: new Date('2027-01-01T21:00:00') });
  await page.addInitScript(() => { window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 1000 / 60); window.cancelAnimationFrame = (id) => clearTimeout(id); });
  await page.clock.pauseAt(new Date('2027-01-01T21:00:01'));
  await page.goto(base + '/index.html');
  const run = (ms) => page.clock.runFor(ms);
  await run(1500);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) { /* niente */ } const g = document.getElementById('goBtn'); g && g.click(); });
  await run(2500);
  await page.evaluate(() => { if (window.NightPrologo && NightPrologo.playing) NightPrologo.finish(); });
  await run(800);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => { const g = nightRun.game; if (g.prompt) try { g.answer(0); } catch (e) { /* niente */ } }); await run(150); }
  const cfg = await page.evaluate(regia, { car: CAR, pezzi: JSON.parse(PEZZI_J), guida: GUIDA, w: W, h: H, km: KM, prep: PREP, ritmi: RITMI, sec: SEC });
  const titolo = `${cfg.nome} · ${Object.entries(JSON.parse(PEZZI_J)).map(([k, v]) => k + ' ' + v).join(' · ')}`;
  await run(PREP * 1000);
  const video = path.join(tmp, 'video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', video], { stdio: ['pipe', 'inherit', 'inherit'] });
  const step = 1000 / FPS, tv = []; let fine = null;
  for (let i = 0; i < MAXSEC * FPS; i++) {
    await run(step);
    const st = await page.evaluate(() => ({ t: window.__R.t, done: window.__R.done }));
    tv.push(st.t - PREP);
    const buf = Buffer.from(await page.evaluate(fotogramma, { w: W, h: H, titolo }), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
    if (st.done && fine === null) fine = i + Math.round(0.4 * FPS);                 // un attimo di coda dopo l'ultimo rilascio
    if (fine !== null && i >= fine) break;
  }
  ff.stdin.end(); await new Promise((ok) => ff.on('close', ok));
  const dati = await page.evaluate(() => ({ log: window.__R.log, fe: window.__R.fe, q: window.__R.q, seq: window.__R.seq, l3: window.__R.l3, l4: window.__R.l4 }));
  const sec = tv.length / FPS, t0 = tv[0] - step / 1000;
  console.log(`video: ${tv.length} fotogrammi (${sec.toFixed(1)} s) · ${dati.log.length} passi del motore · ${dati.fe.length} eventi di after-fire (${dati.fe.filter((e) => e.sound).length} col botto) · limitatore in 3ª a ${dati.l3 && dati.l3.toFixed(1)} s, in 4ª a ${dati.l4 && dati.l4.toFixed(1)} s`);
  // il suono, nella pagina della resa
  const p2 = await b.newPage(); p2.on('pageerror', (e) => errs.push(e.message));
  await p2.goto(base + '/__resa__');
  const r = await p2.evaluate(resa, { car: CAR, cfg, log: dati.log, fe: dati.fe, q: dati.q, seq: dati.seq, sec, t0, vista: VISTA, amb: AMB });
  const data = Buffer.from(r.b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(r.SR, 24); h.writeUInt32LE(r.SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  const wav = path.join(tmp, 'suono.wav'); fs.writeFileSync(wav, Buffer.concat([h, data]));
  console.log(`suono: kit ${r.kit || 'nessuno'} · saturati ${(r.sat * 100).toFixed(3)} %`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.resolve(OUT)]);
  console.log('salvato', path.resolve(OUT), errs.length ? '· errori: ' + [...new Set(errs)].join(' | ') : '· nessun errore in console');
  await b.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
})().catch((e) => { console.error('filmato fermo:', e); server.close(); process.exit(1); });
