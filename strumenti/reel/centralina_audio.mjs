// Reel della centralina (v0.270): il suono delle riprese su strada col limitatore a ritmo, a tempo coi fotogrammi.
// Legge CARTELLA/log.json di strumenti/reel/trailer03.js (--ritmo, --sel) e lo rifà col motore audio vero del gioco
// (EngineDSP), con i pezzi della ripresa (centralina pop & bang, limitatore), il botto pulito e, come nel gioco, un botto
// chiesto a ogni taglio del limitatore (popBus.askPop degli eventi di after-fire). Scrive CARTELLA/suono.wav (48 kHz).
// Uso: node strumenti/reel/centralina_audio.mjs CARTELLA [secondi] [vista 1] [ambiente 1] [guadagno 0.5]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js'].map((f) => readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const { EngineDSP, CARS, scoppiPop } = new Function(src + ';return { EngineDSP, CARS, scoppiPop };')();
const [dir, secA = '4', vista = '1', amb = '1', gainA = '0.5'] = process.argv.slice(2);
if (!dir) { console.error('uso: node strumenti/reel/centralina_audio.mjs CARTELLA [secondi] [vista] [ambiente] [guadagno]'); process.exit(1); }
const SR = 48000, B = 128, sec = +secA, GAIN = +gainA;
const { car, log } = JSON.parse(readFileSync(path.join(dir, 'log.json'), 'utf8'));
const c = CARS[car.id], tp = c.params(car.sel);
// 07/12/2026 (reel della Panda): CATPOP=1 mette gli scoppi dello scarico come dspCfg nel gioco; EVENTI=1 chiede un botto per ogni evento
// di after-fire udibile registrato in CARTELLA/meta.json (come popBus.askPop nel gioco)
if (process.env.CATPOP) tp.dsp = Object.assign({}, tp.dsp, { cat: Object.assign({}, tp.dsp.cat, { pop: scoppiPop(c.tuning, car.sel, tp.sim) }) });
const evT = [];
if (process.env.EVENTI) { const M = JSON.parse(readFileSync(path.join(dir, 'meta.json'), 'utf8')); let e0 = M.frames[0] ? M.frames[0].ev : 0; for (const f of M.frames) { if (f.ev > e0) evT.push({ t: f.t, big: f.forza > 0.6 ? 1 : 0 }); e0 = f.ev; } }
let ek = 0;
const dsp = new EngineDSP(SR);
dsp.msg({ cfg: { tune: tp.dsp, view: +vista, vol: 1, pops: car.sel.ecu === 'popbang' ? 1 : 0, fx: { popClean: 1 } } }); dsp.msg({ env: +amb });
const N = Math.round(sec * SR), L = new Float32Array(N), R = new Float32Array(N), bl = new Float32Array(B), br = new Float32Array(B);
const scintille = /msd|2step|3step|stutter/.test(String(car.sel.limiter || '')) || car.sel.ecu === 'popbang';   // solo col taglio d'accensione un taglio fa il botto (di serie la benzina: niente)
let k = 0, cn = log.length ? log[0].cn : 0, botti = 0;
if (log[0]) for (let i = 0; i < 60; i++) { dsp.msg({ p: log[0].p, ev: [] }); dsp.render(bl, br, B); }   // riscaldamento: niente partenza dal silenzio
for (let i = 0; i < N; i += B) {
  const tEnd = (i + B) / SR, ev = []; let p = null;
  while (k < log.length && log[k].t <= tEnd) {
    p = log[k].p; ev.push(...log[k].ev);
    if (log[k].cn !== cn && scintille) { cn = log[k].cn; dsp.msg({ pop: 0 }); botti++; }   // un taglio = un botto, come nel gioco
    k++;
  }
  while (ek < evT.length && evT[ek].t <= tEnd) { dsp.msg({ pop: evT[ek].big }); botti++; ek++; }
  if (p || ev.length) dsp.msg(p ? { p, ev } : { ev });
  dsp.render(bl, br, B);
  L.set(bl.subarray(0, Math.min(B, N - i)), i); R.set(br.subarray(0, Math.min(B, N - i)), i);
}
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
let peak = 0;
for (let i = 0; i < N; i++) {
  const l = L[i] * GAIN, r = R[i] * GAIN; peak = Math.max(peak, Math.abs(l), Math.abs(r));
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r)) * 32767), 46 + i * 4);
}
writeFileSync(path.join(dir, 'suono.wav'), buf);
console.log(`${car.id} · ${sec} s · ${botti} botti a tempo · picco ${(20 * Math.log10(peak || 1e-9)).toFixed(1)} dB → ${path.join(dir, 'suono.wav')}`);
