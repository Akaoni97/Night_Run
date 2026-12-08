// Motore fuso e polizia insieme (v0.311, Luca: «si è bloccato tutto»), e da Nico si esce a motore freddo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'usato.js', 'sfascio.js', 'garage.js', 'documenti.js', 'polizia.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, GAME_LANE_Z } = new Function(src + ';return { SupraSim, StreetGame, GAME_LANE_Z };')();
const dt = 1 / 30;
const trip = () => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.money = 100000; game.s.vg.firstDone = true;
  game.polRnd = () => 0.9; game.nextSpawn = 1e9; game.trafficOn = false; game.nextRoadEvent = 1e9;
  const d = game.docs(); d.ass = d.bollo = d.rev = 1e6; game.s.dist = 20000; game.s.far = 20000;
  for (let i = 0; i < 6; i++) { game.update(dt); if (game.prompt) game.answer(0); }
  game.prompt = null; game.polState().nextKm = 1e9; game.ents = [];
  return { sim, game };
};
const multa = (game) => game.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } });

test('fermo col motore fuso: niente accostata della polizia sopra quella del guasto; l\'agente arriva a scena finita', () => {
  const { sim, game } = trip(); sim.rotto = true; sim.running = false;
  const rot = { atX: null, onStop: () => {}, stopped: false, t: 0, rottura: true }; game.ap = rot; game.lane = 0;
  sim.v = 8; multa(game);
  assert.equal(game.ap, rot, 'la scena del motore resta sua'); assert.ok(game.pol.stop.rotto);
  for (let t = 0; t < 3; t += dt) { sim.v = Math.max(0, sim.v - 4 * dt); game.update(dt); }
  assert.ok(!game.prompt, 'durante la scena niente domanda della polizia'); assert.equal(game.pol.stop.e.lane, 0, 'la volante si mette dietro in corsia d\'emergenza');
  game.ap = null;                                                // il pilota ha finito di guardare il motore
  game.update(dt);
  assert.equal(game.prompt && game.prompt.kind, 'police', 'arriva l\'agente');
});

test('Scappa col motore fuso non ti fa scappare: messaggio e la domanda torna; pagato, tutto chiuso', () => {
  const { sim, game } = trip(); sim.rotto = true; sim.running = false; sim.v = 0;
  multa(game); game.update(dt);
  const i = game.prompt.options.findIndex((o) => o.label === 'Scappa'); assert.ok(i >= 0, 'l\'opzione c\'è');
  game.answer(i);
  assert.ok(!game.polState().fuga, 'non sei ricercato');
  for (let t = 0; t < 2; t += dt) game.update(dt);
  assert.equal(game.prompt && game.prompt.kind, 'police', 'la domanda torna');
  assert.match(game.prompt.text, /motore/);
  game.answer(0); for (let t = 0; t < 1; t += dt) game.update(dt);
  assert.equal(game.pol.stop, null);
});

test('mai una corsia che non c\'è: una corsia sbagliata torna dentro e niente posizioni NaN', () => {
  const { game } = trip(); game.free = false; game.lane = -1; game.laneZ = NaN;
  game.update(dt);
  assert.ok(game.lane >= 0 && game.lane <= 3); assert.ok(Number.isFinite(game.laneZ));
});

test('uscendo da Nico tutte le temperature sono quelle di un\'auto rimasta spenta', () => {
  const { sim, game } = trip(); Object.assign(sim, { waterT: 121, oilT: 138, egt: 950, brakeT: 480, tireT: 120 });
  game.inside = { id: 'niko', phase: 'shop', x: game.s.dist, t: 0 }; game.exitPlace();
  for (const k of ['waterT', 'oilT', 'egt', 'brakeT', 'tireT']) assert.ok(sim[k] <= 25, `${k} ${sim[k]}`);
  Object.assign(sim, { waterT: 121 }); game.inside = { id: 'bar', phase: 'shop', x: game.s.dist, t: 0 }; game.exitPlace();
  assert.equal(sim.waterT, 121, 'dal bar no: lì l\'auto non l\'hanno toccata');
});
