// Ascolto "a orecchio spento": fa girare la fisica vera di un'auto (SupraSim) e il motore audio vero (EngineDSP)
// fuori dal browser, salva un file WAV da ascoltare e stampa i numeri che contano (volume, picchi, saturazione,
// giri e frequenza degli scoppi). Serve agli assistenti, che nel browser di prova non hanno l'audio.
//
// BANG=1: i botti dalla libreria audio/bang/ come nel gioco (bang.js); BANG=<id> forza un botto. PULITO=1: il botto pulito (come nel gioco dalla v0.262).
// Uso (dalla radice del repository):
//   node strumenti/ascolta.mjs <auto> <copione> <file.wav> [vista] [ambiente]
//   auto:     id di CARS (supra, v40, e30, panda...)
//   copione:  minimo (8 s al minimo) | sgasate (in folle, colpi di gas) | allungo (da fermo, gas a fondo, cambia
//             marcia vicino al limitatore) | crociera (in 4ª a velocità costante, gas parziale) | limitatore (in folle sul limitatore) | rilascio (in 3ª gas a fondo e poi gas mollato: borbottio)
//             | urti (a 100 km/h: tamponamento forte a 2 s, strisciata a 5 s, colpetto a 8 s, tamponamento leggero a 10 s)
//   vista:    0 abitacolo (predefinita), 1 esterno, 2 vano motore
//   ambiente: 0 strada aperta (predefinito), 1 città, 2 galleria
// Esempio: node strumenti/ascolta.mjs e30 allungo /tmp/e30.wav 1
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js'].map((f) => readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const { EngineDSP, SupraSim, CARS, scoppiPop } = new Function(src + ';return { EngineDSP, SupraSim, CARS, scoppiPop };')();

const [id = 'v40', copione = 'allungo', out = 'ascolto.wav', vista = '0', amb = '0'] = process.argv.slice(2);
const c = CARS[id];
if (!c) { console.error('auto sconosciuta: ' + id + '\nauto: ' + Object.keys(CARS).join(', ')); process.exit(1); }

const SR = 48000, B = 128, dt = B / SR;
// PRESET=<id> sceglie la preparazione (es. single per la Supra), POPS=1 accende la mappa pop & bang
const pr = (process.env.PRESET && c.presets.find((q) => q.id === process.env.PRESET)) || c.presets[0];
// EX=<scarico> CAT=<catalizzatore> cambiano quei due pezzi (gli scoppiettii al rilascio dipendono da loro, v0.157)
const sel = Object.assign({}, pr.sel, process.env.EX ? { exhaust: process.env.EX } : {}, process.env.CAT ? { cat: process.env.CAT } : {}, process.env.SEL ? JSON.parse(process.env.SEL) : {});   // SEL='{"ecu":"popbang"}': qualunque pezzo (v0.253)
const tp = c.params(sel);
tp.dsp = Object.assign({}, tp.dsp, { cat: Object.assign({}, tp.dsp.cat, { pop: scoppiPop(c.tuning, sel, tp.sim) }) });   // come dspCfg nel gioco
const sim = new SupraSim();
sim.setCar(id === 'supra' ? null : Object.assign({}, c.P));
sim.setTune(tp.sim); sim.P.mass = c.mass; sim.P.fwd = c.fwd; sim.P.rearW = c.driveW;
const dsp = new EngineDSP(SR);
dsp.msg({ cfg: { tune: tp.dsp, view: +vista, vol: 1, pops: process.env.POPS ? 1 : 0, fx: Object.assign(process.env.BANG ? { bang: 1 } : {}, process.env.PULITO ? { popClean: 1 } : {}) } });   // PULITO=1: il botto pulito del gioco (v0.262)
sim.cfg.pops = !!process.env.POPS; dsp.msg({ env: +amb });

// RITMO=<id> (centralina.js, v0.260): limitatore a ritmo con una melodia pronta; con BANG=1 un botto della libreria a ogni taglio (come gli eventi di after-fire nel gioco)
let ritmoN = 0;
if (process.env.RITMO) {
  const Cm = createRequire(import.meta.url)('../centralina.js'), Q = Cm.ECU_RITMI.find((q) => q.id === process.env.RITMO);
  if (!Q) { console.error('ritmo sconosciuto: ' + process.env.RITMO + ' (' + Cm.ECU_RITMI.map((q) => q.id).join(', ') + ')'); process.exit(1); }
  sim.P.limSeq = Cm.ecuRitmo({ on: true, passi: Q.passi, ms: Q.ms, sw: Q.sw }, true);
  if (!process.env.BANG) dsp.msg({ cfg: { seq: sim.P.limSeq } });   // v0.272: i colpi della sequenza li suona dsp.js col suo orologio, come nel gioco
}
const lim = tp.sim.limiter || 7000, cyl = (tp.dsp && tp.dsp.cyl) || 6;
// copioni: (t, sim) → gas, e intanto cambiano marcia; durata in secondi
const COP = {
  minimo: { T: 8, f: () => 0 },
  sgasate: { T: 10, f: (t) => (t % 2.5 > 1 && t % 2.5 < 1.45 ? 1 : 0) },
  limitatore: { T: 6, f: (t) => (t > 1 ? 1 : 0) },
  rilascio: { T: 14, f: (t, s) => { if (s.gear !== 3 && !s.shiftSeq) { s.gear = 3; s.v = 100 / 3.6; s.ww = s.v / s.P.r; s.wo = s.ww; } return t % 7 < 2.2 ? 1 : 0; } },   // in 3ª: gas a fondo 2 s, poi si molla per 5 s, due volte (borbottio al rilascio)
  scoppi: { T: 12, f: (t) => (t % 3 > 0.6 && t % 3 < 1.5 ? 1 : 0) },        // in folle: sgasata fino in alto e rilascio, quattro volte (scoppi in rilascio)
  allungo: { T: 16, f: (t, s) => {
    if (t < 1) return 0;
    if (s.gear === 0) { s.shift(1); }
    if (s.rpm > lim * 0.96 && s.gear > 0 && s.gear < s.topGear() && !s.shiftSeq) s.shift(s.gear + 1);
    return 1;
  } },
  // urti a 100 km/h in 4ª: tamponamento forte (2 s), strisciata di fianco (5 s), colpetto (8 s), tamponamento leggero (10 s)
  urti: { T: 12, ev: [[2, { type: 'crash', I: 1.4, kind: 'front' }], [5, { type: 'crash', I: 0.5, kind: 'side' }], [8, { type: 'bump', I: 0.4, hit: true }], [10, { type: 'crash', I: 0.5, kind: 'rear' }]],
    f: (t, s) => { if (s.gear !== 4 && !s.shiftSeq) { s.gear = 4; s.v = 100 / 3.6; s.ww = s.v / s.P.r; s.wo = s.ww; } return 0.3; } },
  crociera: { T: 10, f: (t, s) => { if (s.gear !== 4 && !s.shiftSeq) { s.gear = 4; s.v = 100 / 3.6; s.ww = s.v / s.P.r; s.wo = s.ww; } return 0.3; } },
};
const C = COP[copione];
if (!C) { console.error('copione sconosciuto: ' + copione + ' (' + Object.keys(COP).join(', ') + ')'); process.exit(1); }

if (process.env.SOLO) dsp.solo = process.env.SOLO;   // un componente da solo (turbo, fischio, aria, aspirazione, cambio, valvola)
// avviamento a parte (non si registra), poi il copione
sim.setIgnition(true);
for (let t = 0; t < 4; t += 1 / 60) { sim.setStarter(t < 1.2); sim.update(1 / 60); sim.events.length = 0; }

// BANG=1 (progetto bang, v0.253): i botti non li suona dsp.js ma la libreria audio/bang/, come nel gioco (bang.js);
// BANG=<id> forza quel botto (pieno, secco, cannone, schiocco, doppio)
const bangLib = process.env.BANG ? (() => {
  const req = createRequire(import.meta.url), Bm = req('../bang.js');
  const info = { cyl, exLv: sel.exhaust && sel.exhaust !== 'oem' ? 1 : 0, exId: String(sel.exhaust || '').split(':').pop(), decat: String(sel.cat || '').endsWith('decat'), limId: String(sel.limiter || 'oem').split(':').pop() };
  const leggi = (f) => { const b = readFileSync(f); let o = 12; while (b.toString('ascii', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4); const n = b.readUInt32LE(o + 4) / 2, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(o + 8 + 2 * i) / 32768; return x; };
  const cache = {}, file = (id, n) => (cache[id + n] = cache[id + n] || leggi(new URL('../audio/bang/' + id + '/' + n + '.wav', import.meta.url)));
  const vg = Bm.BANG.vista.g[Math.max(0, Math.min(2, +vista))];
  return { Bm, info, file, vg, last: -1, wait: 0, pn: 0, n: 0 };
})() : null;
let nPop = 0; const _ap = dsp.addPop.bind(dsp), _ab = dsp.addBurble ? dsp.addBurble.bind(dsp) : null; dsp.addPop = (...a) => { nPop++; return _ap(...a); }; if (_ab) dsp.addBurble = (...a) => { nPop++; return _ab(...a); };
const N = Math.round(C.T * SR), L = new Float32Array(N), R = new Float32Array(N), bl = new Float32Array(B), br = new Float32Array(B);
const rpmAt = new Float32Array(Math.ceil(N / B)), gearAt = new Int8Array(rpmAt.length);
let k = 0;
for (let i = 0; i < N; i += B, k++) {
  const t = i / SR;
  sim.in.thr = C.f(t, sim); sim.in.clutch = 0; sim.in.brake = 0;
  sim.update(dt);
  const evs = sim.events.splice(0);
  if (C.ev) for (const [te, e] of C.ev) if (te >= t && te < t + dt) evs.push(Object.assign({}, e));
  dsp.msg({ p: sim.audioParams(), ev: evs });
  dsp.render(bl, br, B);
  // ritmo senza libreria (v0.272): i botti li suona dsp.js sulla sequenza (cfg.seq), il gioco non chiede quelli degli eventi del limitatore
  if (bangLib && sim.P.limSeq && (sim.cutN | 0) !== ritmoN) {     // ritmo: un botto per taglio, gli scoppi a caso del limitatore no
    ritmoN = sim.cutN | 0; const x = bangLib.file('secco', 1 + (bangLib.n++ % 4)); bangLib.mix = bangLib.mix || []; bangLib.mix.push({ i, x, g: bangLib.Bm.bangGain(1.1, false) * bangLib.vg });
  }
  if (bangLib && sim.P.limSeq && (dsp.popN | 0) !== bangLib.pn && (dsp.popC === 2 || dsp.popC === 3)) bangLib.pn = dsp.popN | 0;
  if (bangLib && (dsp.popN | 0) !== bangLib.pn) {
    bangLib.pn = dsp.popN | 0;
    if (dsp.popK !== 'bur' && t - bangLib.last >= bangLib.wait) {
      const lim2 = dsp.popC === 2 || dsp.popC === 3, big = !!dsp.popBig, F = process.env.BANG;
      const id = bangLib.Bm.BANG_LIB[F] ? F : bangLib.Bm.bangScegli(bangLib.info, lim2 ? 'limitatore' : 'rilascio', big);
      const x = bangLib.file(id, 1 + (bangLib.n++ % bangLib.Bm.BANG_LIB[id].n)), g = bangLib.Bm.bangGain(dsp.popA, big) * bangLib.vg;
      bangLib.mix = bangLib.mix || []; bangLib.mix.push({ i, x, g }); bangLib.last = t; bangLib.wait = bangLib.Bm.BANG.gap + bangLib.Bm.BANG.gapCaso * ((bangLib.n * 0.618) % 1);
    }
  }
  L.set(bl.subarray(0, Math.min(B, N - i)), i); R.set(br.subarray(0, Math.min(B, N - i)), i);
  rpmAt[k] = sim.rpm; gearAt[k] = sim.gear;
}

if (bangLib && bangLib.mix) for (const m of bangLib.mix) for (let j = 0; j < m.x.length && m.i + j < N; j++) { L[m.i + j] += m.x[j] * m.g; R[m.i + j] += m.x[j] * m.g; }
if (bangLib) console.log(`botti della libreria (BANG): ${bangLib.mix ? bangLib.mix.length : 0}`);
// WAV 16 bit stereo, senza guadagno: quello che esce dal motore audio
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
let clip = 0;
const GAIN = +process.env.GAIN || 1;   // GAIN=0.5: abbassa il WAV prima di scriverlo (per i video: niente picchi tagliati)
if (GAIN !== 1) for (let i = 0; i < N; i++) { L[i] *= GAIN; R[i] *= GAIN; }
for (let i = 0; i < N; i++) {
  if (Math.abs(L[i]) > 1 || Math.abs(R[i]) > 1) clip++;
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
}
writeFileSync(out, buf);

// frequenza fondamentale con l'autocorrelazione (25-600 Hz) su un pezzo mono
function fund(a, b) {
  const n = Math.min(b - a, 8192), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = (L[a + i] + R[a + i]) / 2;
  let best = 0, lag = 0;
  for (let l = Math.floor(SR / 600); l < SR / 25; l++) { let s = 0; for (let i = 0; i + l < n; i++) s += x[i] * x[i + l]; if (s > best) { best = s; lag = l; } }
  return lag && lag > Math.floor(SR / 600) ? SR / lag : 0;   // al bordo = rumore, nessuna nota chiara
}
const db = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : '-inf');
console.log(`${c.name || id} · ${copione} · vista ${vista} · ambiente ${amb} · ${cyl} cilindri, limitatore ${lim} giri → ${out}`);
console.log('  s     giri  marcia  RMS dB  picco dB  scoppi attesi Hz  fondamentale Hz');
const seg = Math.round(SR * (C.T > 10 ? 1 : 0.5));
let rmsAll = 0, peakAll = 0;
for (let a = 0; a < N; a += seg) {
  const b = Math.min(N, a + seg); let s = 0, p = 0;
  for (let i = a; i < b; i++) { const m = (L[i] + R[i]) / 2; s += m * m; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); }
  rmsAll += s; peakAll = Math.max(peakAll, p);
  const kk = Math.min(rpmAt.length - 1, Math.floor((a + b) / 2 / B)), rpm = rpmAt[kk];
  console.log(`${(a / SR).toFixed(1).padStart(4)}  ${String(Math.round(rpm)).padStart(6)}  ${String(gearAt[kk]).padStart(6)}  ${db(Math.sqrt(s / (b - a))).padStart(6)}  ${db(p).padStart(8)}  ${(rpm / 60 * cyl / 2).toFixed(0).padStart(16)}  ${(fund(a, b) ? fund(a, b).toFixed(0) : '—').padStart(15)}`);
}
console.log(`schiocchi contati (scoppi, borbottii): ${nPop} in ${C.T} s`);
console.log(`totale: RMS ${db(Math.sqrt(rmsAll / N))} dB, picco ${db(peakAll)} dB, campioni saturati ${clip} (${(clip / N * 100).toFixed(2)} %)`);
if (clip / N > 0.001) console.log('ATTENZIONE: il suono satura (oltre lo 0,1 % dei campioni fuori scala)');
