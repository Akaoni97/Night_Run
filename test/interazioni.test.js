// Lavaggio, gomme e bar fatti a mano (interazioni.js, v0.181): la logica pura.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'interazioni.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, INTER } = new Function(src + ';return { SupraSim, StreetGame, INTER };')();
const nuovo = () => { const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.money = 500; game.prompt = null; return { sim, game }; };

test('gomme: tenendo premuto la pressione sale, sfiatando scende; una gomma forata non passa 1,9 bar', () => {
  const { game } = nuovo(), T = game.tyres();
  T.p = [1.5, 2.3, 2.3, 2.3]; T.leak = [0, 0, 0, 0.2];
  for (let i = 0; i < 60; i++) game.gommeAria(0, 1 / 30, 1);
  assert.ok(Math.abs(T.p[0] - (1.5 + INTER.gonfia * 2)) < 1e-9, 'due secondi di compressore');
  assert.equal(game.gommaStato(T.p[0]), 'giusta');
  for (let i = 0; i < 30; i++) game.gommeAria(0, 1 / 30, -1);
  assert.equal(game.gommaStato(T.p[0]), 'bassa');
  for (let i = 0; i < 600; i++) game.gommeAria(1, 1 / 30, 1);
  assert.equal(T.p[1], INTER.pMax, 'il compressore ha un massimo'); assert.equal(game.gommaStato(T.p[1]), 'alta');
  T.p[3] = 1; for (let i = 0; i < 900; i++) game.gommeAria(3, 1 / 30, 1);
  assert.ok(T.p[3] <= INTER.forataMax + 1e-9, 'forata: non tiene l\'aria');
});

test('gomme troppo gonfie tengono meno (viaggio.js), quelle giuste no', () => {
  const { game, sim } = nuovo(), T = game.tyres();
  T.p = [2.3, 2.3, 2.3, 2.3]; game.tyreUpdate(0.01, 0); const giusta = sim.tyreK;
  T.p = [3.3, 3.3, 3.3, 3.3]; game.tyreUpdate(0.01, 0);
  assert.ok(Math.abs(giusta - 1) < 1e-9); assert.ok(sim.tyreK < 0.9 && sim.tyreK > 0.75, 'gonfia: ' + sim.tyreK);
});

test('lavaggio: si paga prima; quello che non lavi resta sporco; lavata quasi tutta = pulita', () => {
  const { game } = nuovo(), m = game.maint(); m.dirt = 0.8;
  const soldi = game.s.money, r = game.lavaggioPaga();
  assert.ok(r.ok); assert.equal(soldi - game.s.money, r.prezzo); assert.equal(r.dirt0, 0.8);
  game.lavaggioFine(r.dirt0, 0.5, false); assert.ok(Math.abs(m.dirt - 0.4) < 1e-9);
  game.lavaggioFine(0.8, 0.95, true); assert.equal(m.dirt, 0);
  game.s.money = 0; assert.equal(game.lavaggioPaga().ok, false, 'senza soldi Nico non lava');
});

test('bar: si prende un po\' alla volta, e quello che lasci non conta', () => {
  const { game } = nuovo(), N = game.s.vg.needs; N.food = 0.2;
  game.barConsuma({ food: 0.5 }, 0.5); assert.ok(Math.abs(N.food - 0.45) < 1e-9);
  game.barConsuma({ food: 0.5 }, 0.5); assert.ok(Math.abs(N.food - 0.7) < 1e-9);
  assert.ok(INTER.caffe.resaScotta < 1 && INTER.caffe.t0 > INTER.caffe.scotta, 'il caffè appena fatto scotta e rende meno');
});
