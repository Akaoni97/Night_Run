// Prove delle forature (forature.js, v0.281): un guaio ogni 75-150 km, lento o scoppio a caso, solo in movimento;
// lo scoppio porta la gomma a terra (sul cerchione) e lascia l'evento per suono, scritta e pezzi di gomma.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'forature.js', 'missioni.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, FOR, forProssimo, forPasso, forScegli, forBecco } = new Function(src + ';return { SupraSim, StreetGame, FOR, forProssimo, forPasso, forScegli, forBecco };')();

test('forature: un guaio ogni 75-150 km, a volte lento a volte scoppio', () => {
  let sc = 0;
  for (let i = 0; i < 4000; i++) {
    const p = forProssimo();
    assert.ok(p.km >= 75 && p.km <= 150, 'km ' + p.km);
    assert.ok(p.tipo === 'lenta' || p.tipo === 'scoppio');
    if (p.tipo === 'scoppio') sc++;
  }
  assert.ok(sc > 1800 && sc < 2200, 'metà e metà: scoppi ' + sc);
  assert.deepEqual(forProssimo(() => 0.5), { km: 112.5, tipo: 'lenta' }, 'centro del range');
});

test('forature: un conto solo, in 10.000 km tra 70 e 100 guai (prima erano ~80 ogni 1.000)', () => {
  const st = {}; let L = 0, S = 0, prima = null, ultimo = 0, minGap = 1e9;
  for (let km = 0; km < 10000; km += 0.05) for (const e of forPasso(st, 0.05, 30)) {
    e === 'lenta' ? L++ : S++;
    if (prima !== null) minGap = Math.min(minGap, km - ultimo); prima = prima ?? km; ultimo = km;
  }
  assert.ok(L + S >= 70 && L + S <= 100, 'guai ' + (L + S));
  assert.ok(L > 20 && S > 20, `di tutti e due i tipi: ${L} lente, ${S} scoppi`);
  assert.ok(minGap >= 74.9, 'mai due a meno di 75 km: ' + minGap.toFixed(1));
});

test('forature: da fermi non succede niente, lo scoppio aspetta i 40 km/h', () => {
  const st = { km: 0.1, tipo: 'scoppio' };
  assert.deepEqual(forPasso(st, 0.2, 0), []);
  assert.deepEqual(forPasso(st, 0, 6), [], 'a 22 km/h lo scoppio non arriva');
  assert.deepEqual(forPasso(st, 0, 20), ['scoppio']);
  assert.ok(st.km >= 75, 'conto ripartito');
  const lt = { km: 0.01, tipo: 'lenta' };
  assert.deepEqual(forPasso(lt, 0.02, 6), ['lenta'], 'la lenta sì, anche piano');
});

test('forature: i salvataggi coi due conti vecchi ripartono da un guaio nuovo', () => {
  const st = { lenta: 0.5, scoppio: 3 };
  assert.deepEqual(forPasso(st, 1, 30), [], 'niente subito, anche se il vecchio conto era scaduto');
  assert.ok(st.km >= 74 && st.lenta === undefined && st.scoppio === undefined);
});

test('forature: la cassa pende verso la gomma a terra', () => {
  assert.equal(forBecco([2.3, 2.3, 2.3, 2.3]), 0);
  assert.ok(forBecco([0.3, 2.3, 2.3, 2.3]) < -0.02, 'davanti a terra: muso giù');
  assert.ok(forBecco([2.3, 2.3, 2.3, 0.3]) > 0.02, 'dietro a terra: coda giù');
});

test('forature: la scelta della gomma salta quelle già bucate', () => {
  const T = { p: [2.3, 0.3, 2.3, 2.3], leak: [0.01, 0.25, 0, 0] };
  for (let i = 0; i < 50; i++) { const k = forScegli(T, 'lenta'); assert.ok(k === 2 || k === 3, 'lenta ' + k); }
  for (let i = 0; i < 50; i++) assert.notEqual(forScegli(T, 'scoppio'), 1);
  assert.equal(forScegli({ p: [0.3, 0.3, 0.3, 0.3], leak: [1, 1, 1, 1] }, 'scoppio'), -1);
});

test('forature: nel viaggio lo scoppio mette la gomma a terra e lascia l\'evento per suono e scritta', () => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.vg.firstDone = true;
  game.s.forat = { km: 0.01, tipo: 'scoppio' }; sim.v = 30;
  game.tyreUpdate(1 / 60, 0.02);
  const T = game.tyres();
  assert.ok(T.p.some((p) => p <= FOR.aTerra + 1e-9), 'una gomma a terra');
  assert.ok(game.fx.some((f) => f.k === 'scoppio'), 'evento scoppio');
  assert.ok(game.s.forat.km >= 75, 'prossimo guaio tra 75 e 150 km');
  assert.ok(game.foraBecco() !== 0, 'la cassa pende');
  // la lenta
  game.fx.length = 0; game.s.forat = { km: 0.01, tipo: 'lenta' }; game.tyreUpdate(1 / 60, 0.02);
  assert.ok(game.fx.some((f) => f.k === 'gommaLenta'), 'evento foratura lenta');
  assert.equal(T.leak.filter((l) => l > 0 && l < 0.05).length, 1, 'una gomma che perde piano');
});

test('forature: tra gli eventi a caso della strada non c\'è più la gomma', () => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip();
  const T = game.tyres(), r0 = Math.random;
  try { for (let i = 0; i < 200; i++) { Math.random = () => (i % 100) / 100; game.ents = []; game.spawnRoadEvent(); } } finally { Math.random = r0; }
  assert.ok(T.leak.every((l) => !l), 'nessuna gomma bucata dagli eventi a caso');
});

test('forature: sopra gli 83 km/h lo scoppio ti butta in una corsia accanto, sotto no', () => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.vg.firstDone = true;
  game.lane = 2; sim.v = 30; game.ap = null; game.free = false;
  const d = game.foraSbanda();
  assert.ok(d === 1 || d === -1, 'cambia corsia'); assert.equal(game.lane, 2 + d);
  game.lane = 3; sim.v = 30; assert.equal(game.foraSbanda(), -1, 'dalla terza può andare solo a destra'); assert.equal(game.lane, 2);
  game.lane = 2; sim.v = 22; assert.equal(game.foraSbanda(), 0, 'a 79 km/h resta in corsia'); assert.equal(game.lane, 2);
});
