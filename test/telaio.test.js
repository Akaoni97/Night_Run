// Telaio e trazione veri delle auto da disegno (v0.85): passo, baricentro, peso sull'asse motore, gomme e ruote di ogni
// auto al posto dei valori uguali per tutte; velocità massima e 0-100 vicini a quelli veri. Supra e V40 restano com'erano.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'suoni.js', 'cars.js', 'samples.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { CARS, GEN_NEW, GEN_TELAIO, GEN_CAMBI, SupraSim, TUNING_PRESETS, tuningParams }')();
const H = 1 / 240;
const drive = (s, sec, each) => { for (let t = 0; t < sec; t += H) { if (each?.(s, t) === false) return; s.update(H); s.events.length = 0; } };

function corsa(id) {
  const s = new E.SupraSim(), c = E.CARS[id];
  const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW;
  s.cfg.tc = true; s.setIgnition(true); drive(s, 4, (x, t) => x.setStarter(t < 1.2)); s.shift(1);
  let boxT = 0.5, t100 = 0, vmax = 0, tv = 0;
  drive(s, 150, (x, t) => {
    x.in.thr = 1; boxT -= H;
    if (boxT <= 0 && !x.shiftSeq && x.gear >= 1) {
      const P = x.P, g = x.gear, rpmAt = (n) => Math.abs(x.wo * x.ratio(n)) * 9.5493;
      if (g < P.gears.length - 1 && x.rpm > P.idle + (P.limiter - P.idle) * 0.91 && rpmAt(g + 1) > P.idle + 350 && x.shift(g + 1)) boxT = 0.7;
    }
    const k = x.v * 3.6; if (!t100 && k >= 100) t100 = t;
    if (k > vmax + 0.05) { vmax = k; tv = t; } else if (t - tv > 12) return false;
  });
  return { t100, vmax };
}

test('ogni auto da disegno ha il suo telaio, non quello comune', () => {
  for (const q of E.GEN_NEW) {
    const id = q[0], T = E.GEN_TELAIO[id], P = E.CARS[id].P;
    assert.ok(T, id + ' senza telaio');
    assert.equal(P.wb, T.wb, id + ' passo'); assert.equal(P.cgH, T.cgH, id + ' baricentro');
    assert.equal(E.CARS[id].driveW, T.dw, id + ' peso sull\'asse motore'); assert.equal(E.CARS[id].mu, T.mu, id + ' gomme');
    // le integrali (awd, v0.321) hanno in dw la quota dietro: 40-45 %
    const dwOk = E.CARS[id].awd ? T.dw > 0.35 && T.dw < 0.5 : T.dw > 0.45 && T.dw < 0.7;
    assert.ok(dwOk && T.cgH > 0.45 && T.wb > 2 && T.mu >= 0.88 && T.mu <= 1.05, id + ' valori fuori misura');
  }
  // le ruote seguono la misura: una Panda 141 non gira con le ruote della Supra
  assert.ok(E.CARS.panda141.P.Iw < 2 && E.CARS.panda141.P.Iwf < 1.4, 'ruote della Panda 141 leggere');
  assert.ok(E.CARS.v850.P.Iwf > E.CARS.panda141.P.Iwf * 1.5, 'ruote da 17 della 850 R più pesanti');
});

test('i rapporti veri del cambio arrivano all\'auto', () => {
  for (const [id, c] of Object.entries(E.GEN_CAMBI)) {
    assert.deepEqual(E.CARS[id].P.gears, [0, ...c.g], id + ' marce'); assert.equal(E.CARS[id].P.fd, c.fd, id + ' finale');
    for (let i = 1; i < c.g.length; i++) assert.ok(c.g[i] < c.g[i - 1], id + ' marce in ordine');
  }
  assert.equal(E.CARS.e30.P.fd, 3.25, 'M3 E30 col finale europeo');
  // la gomma di serie dà il raggio: 175/65 R14 della Panda = 0,283 m
  assert.equal(E.CARS.panda.P.r, 0.283, 'raggio dalla gomma');
  assert.ok(Object.keys(E.GEN_CAMBI).length >= 20, 'quasi tutte le auto da disegno col cambio vero');
});

test('Supra e V40 restano come prima', () => {
  const v = E.CARS.v40.P;
  assert.equal(v.wb, 2.56); assert.equal(v.cgH, 0.52); assert.equal(v.Iwf, 1.6); assert.equal(v.lossK, undefined); assert.equal(v.Iw, undefined);
  assert.equal(E.CARS.v40.driveW, 0.61); assert.equal(new E.SupraSim().P.lossK, undefined);
});

test('velocità massima e 0-100 vicini ai dati veri', () => {
  // [0-100 min, max, velocità massima min, max] dalle prove su strada (con un margine: il modello è semplice)
  // v0.280: la cambiata di serie con la frizione automatica dura ~0,4 s (come chiesto da Luca), l'M3 prende qualche decimo
  const att = { e30: [6.3, 7.6, 228, 245], panda: [13, 15.5, 152, 170], polo: [14.5, 18, 155, 176], ax: [11, 14, 155, 168], aygo: [12, 15, 150, 168], uno: [7.9, 9.4, 192, 212], punto1: [11, 13.5, 162, 180], golf: [7.8, 9.2, 178, 192], p205: [7.4, 8.6, 198, 214], williams: [7.4, 8.6, 205, 220], v850: [6.5, 7.6, 235, 260] };
  for (const [id, [a, b, c, d]] of Object.entries(att)) {
    const r = corsa(id);
    assert.ok(r.t100 > a && r.t100 < b, `${id}: 0-100 in ${r.t100.toFixed(1)} s, atteso tra ${a} e ${b}`);
    assert.ok(r.vmax > c && r.vmax < d, `${id}: ${r.vmax.toFixed(0)} km/h, attesi tra ${c} e ${d}`);
  }
});
