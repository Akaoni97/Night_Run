// Il calore negli alti giri (sim.js, SIM_TH.alti, v0.304, chiesto da Luca): un motore molto spinto senza raffreddamento,
// tenuto al limitatore, scalda anche se la potenza che esce lì è poca; con le precauzioni o di serie resta tranquillo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js', 'game.js', 'salute.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function('window', src + ';return { CARS, SupraSim }')(undefined);
const H = 1 / 60, FREDDI = ['radiatore', 'radolio', 'bendaggi', 'intercooler'];

// la V40 al limitatore in quarta per «sec» secondi; pot = quanto si spinge (0 serie, 0.5 medio, 1 massimo), fr = raffreddamento
function limitatore(pot, fr, sec) {
  const c = E.CARS.v40, sel = {};
  for (const k of Object.keys(c.tuning)) { const it = c.tuning[k].items, n = it.length - 1; sel[k] = it[Math.round((FREDDI.includes(k) ? fr : pot) * n)].id; }
  const s = new E.SupraSim(), s0 = new E.SupraSim();
  s.setCar(Object.assign({}, c.P)); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; s.setTune(c.params(sel).sim);
  s0.setCar(Object.assign({}, c.P)); s0.setTune(c.params(Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]))).sim);
  s.saluteP0 = s0.estimatePeak().cv * 0.7355; s.setIgnition(true);
  for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); s.events.length = 0; }
  s.waterT = 90; s.oilT = 95; s.shift(1);
  for (let t = 0; t < sec; t += H) { const g = s.gear; s.in.thr = 1; if (g >= 1 && g < 4 && !s.shiftSeq && s.rpm > s.P.limiter * 0.95) s.shift(g + 1); s.update(H); s.events.length = 0; }
  return { acqua: s.waterT, olio: s.oilT, egt: s.egt };
}

test('calore negli alti giri (v0.304): V40 al massimo senza raffreddamento al limitatore arriva sui 120 °C in tre minuti', () => {
  const a = limitatore(1, 0, 180);
  assert.ok(a.acqua > 114 && a.acqua < 126, `acqua ${a.acqua.toFixed(1)}`);
  assert.ok(a.olio > a.acqua + 15, `olio ${a.olio.toFixed(1)}`);
  assert.ok(a.egt > 1000, `scarico ${a.egt.toFixed(0)}`);
});

test('calore negli alti giri (v0.304): con le precauzioni, a metà o di serie resta tranquillo al limitatore', () => {
  const freddo = limitatore(1, 1, 180), medio = limitatore(0.5, 0.5, 180), serie = limitatore(0, 0, 180);
  assert.ok(freddo.acqua < 100, `massimo col raffreddamento ${freddo.acqua.toFixed(1)}`);
  assert.ok(medio.acqua < 100, `medio ${medio.acqua.toFixed(1)}`);
  assert.ok(serie.acqua < 96 && serie.olio < 120, `di serie ${serie.acqua.toFixed(1)} / ${serie.olio.toFixed(1)}`);
});
