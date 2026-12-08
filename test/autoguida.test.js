// AUTO 1 che segue i limiti (autoguida.js, v0.317) e il traffico senza destra-sinistra-destra (game.js, strada.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const dir = new URL('../', import.meta.url);
const leggi = (fs) => fs.map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const A = new Function(leggi(['autoguida.js']) + ';return { AUTO, autoMeta, autoLimite }')();

const giro = (lim, v, secs, seme = 0.5) => {
  const st = {}, out = []; let x = 0;
  for (let t = 0; t < secs; t += 0.1) { const k = A.autoMeta(st, { lim, x, v }, 0.1, () => seme); out.push(k); x += v * 0.1; }
  return out;
};

test('AUTO 1: col limite gira tra il limite e 5 km/h sotto, mai sopra', () => {
  for (const L of [80, 130, 160]) {
    for (const seme of [0, 0.3, 0.99]) {
      const o = giro(() => L, L / 3.6, 60, seme);
      for (const k of o) assert.ok(k <= L + 1e-9 && k >= L - 5 - 1e-9, `${L}: ${k}`);
    }
  }
});

test('AUTO 1: libero tra 200 e 220, e rallenta per tempo prima di un limite più basso', () => {
  const o = giro(() => null, 55, 30, 0.5);
  assert.ok(o.every((k) => k >= 200 && k <= 220));
  // lavori a 80 tra 1000 m: andando a 210 km/h deve già chiedere meno di 210 a 600 m e arrivare sotto gli 80 all'inizio dei lavori
  const lim = (x) => (x >= 1000 ? 80 : null), st = {};
  const at = (x, v) => A.autoMeta(st, { lim, x, v: v / 3.6 }, 0.1, () => 0.5);
  assert.ok(at(0, 210) > 199);
  assert.ok(at(400, 210) < 200, 'a 600 m dai lavori comincia a rallentare');
  assert.ok(at(1000, 80) <= 80);
});

test('traffico: dopo un cambio di corsia resta lì, niente destra-sinistra-destra', () => {
  const G = new Function(leggi(['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js']) + ';return { SupraSim, StreetGame };')();
  const sim = new G.SupraSim(), game = new G.StreetGame(sim, () => 0.5); game.startTrip(); game.s.vg.firstDone = true; game.s.dist = 9000; game.nextRoadEvent = 1e9; game.lane = 1;
  const hist = new Map(), dt = 1 / 30; let t = 0, cambi = 0, zig = 0;
  for (let i = 0; i < 200 * 30; i++) {
    t += dt; sim.v = 30; game.update(dt); game.prompt = null;
    for (const e of game.ents) {
      if (e.kind !== 'traffic') continue;
      let h = hist.get(e); if (!h) { h = { l: e.lane, ch: [] }; hist.set(e, h); }
      if (e.lane !== h.l) { h.ch.push({ t, from: h.l, to: e.lane }); h.l = e.lane; }
    }
  }
  for (const h of hist.values()) { cambi += h.ch.length; for (let k = 1; k < h.ch.length; k++) if (h.ch[k].to === h.ch[k - 1].from && h.ch[k].t - h.ch[k - 1].t < 5) zig++; }
  assert.ok(cambi > 5, `qualche sorpasso c'è: ${cambi}`);
  assert.ok(zig === 0, `zig-zag entro 5 s: ${zig}`);
});
