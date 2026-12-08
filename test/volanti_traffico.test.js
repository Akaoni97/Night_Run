// Le volanti e il traffico (POL.traffico) e il BECCATO 3-2-1 (POL.beccato), v0.291.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'usato.js', 'sfascio.js', 'garage.js', 'documenti.js', 'polizia.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, POL } = new Function(src + ';return { SupraSim, StreetGame, POL };')();
const dt = 1 / 30;
// in fuga con una volante che ti insegue; niente traffico che nasce da solo
const fuga = (rnd = () => 0.9) => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.money = 100000; game.s.vg.firstDone = true;
  game.polRnd = rnd; game.autoLane = false; game.nextSpawn = 1e9; game.trafficOn = false; game.nextRoadEvent = 1e9;
  const d = game.docs(); d.ass = d.bollo = d.rev = 1e6;
  game.s.dist = 20000; game.s.far = 20000;
  for (let i = 0; i < 6; i++) { game.update(dt); if (game.prompt) game.answer(0); }
  game.prompt = null; game.polState().nextKm = 1e9; game.ents = [];
  game.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } }); game.ap.onStop(); game.answer(2);
  game.pol.rinfT = 1e9; game.pol.grazia = 0; game.polState().stelle = 1; game.s.heat = 1;   // ritmo di base a 1 stella (v0.315 si parte da 3)   // la grazia dopo il fermo si prova a parte
  const C = game.pol.cs[0]; C.t = 10;
  return { game, sim, C };
};
const auto = (game, lane, rel, v) => { const o = { id: 5000 + game.ents.length, kind: 'traffic', vt: 'punto', len: 4.2, lane, x: game.s.dist + rel, v, vT: v, vBase: v, color: 'orig', drv: { tipo: 'normale' } }; game.ents.push(o); return o; };
const metti = (game, C, lane, rel, v) => { const e = C.e; e.lane = lane; e.x = game.s.dist + rel; e.v = C.vP = v; C.gap = -rel; if (!game.ents.includes(e)) game.ents.push(e); };

test('volanti: dietro a un\'auto lenta nella sua corsia rallenta e si accoda, non ci passa attraverso', () => {
  const { game, sim, C } = fuga(); game.pol.schN = 1e9;      // niente schianti in questa prova
  game.lane = 3; sim.v = 30; metti(game, C, 1, -40, 33);
  const o = auto(game, 1, -10, 18);                           // lenta in prima, davanti alla volante
  game.ents.push({ id: 6000, kind: 'traffic', vt: 'polo', len: 4.2, lane: 2, x: o.x - 2, v: 18, vT: 18, vBase: 18, color: 'orig', drv: { tipo: 'normale' } });   // e una accanto: non può scartare
  let min = 1e9;
  for (let t = 0; t < 8; t += dt) { sim.v = 18; game.update(dt); if (C.e.lane === o.lane && C.e.x < o.x + 3) min = Math.min(min, o.x - C.e.x - (4.2 + 4.6) / 2); }
  assert.ok(min > 0, 'mai attraverso: distanza minima ' + min.toFixed(2));
  assert.ok(C.e.lane !== o.lane || C.e.x < o.x, 'resta dietro (o ha cambiato corsia)');
});

test('volanti: se le sei di fianco e lei ha un\'auto davanti, rallenta e ti va dietro (non scarta in una corsia che non c\'è)', () => {
  const { game, sim, C } = fuga(); game.pol.schN = 1e9;
  game.lane = 2; sim.v = 25; metti(game, C, 1, 0, 25); C.fase = 'segue';
  auto(game, 1, 14, 15);                                      // davanti alla volante, in prima
  for (let t = 0; t < 6; t += dt) { sim.v = 25; game.update(dt); }
  assert.ok(C.e.x < game.s.dist - 4, 'ora è dietro di te: ' + (C.e.x - game.s.dist).toFixed(1));
  let dietro = false;
  for (let t = 0; t < 4; t += dt) { sim.v = 25; game.update(dt); if (C.e.lane === 2 && C.e.x < game.s.dist - 4) dietro = true; }
  assert.ok(dietro, 'e si mette nella tua corsia, dietro di te');
});

test('volanti: una frenata vera su 15-20 finisce con lo schianto: volante scassata ferma con l\'auto, fuori dall\'inseguimento', () => {
  const { game, sim, C } = fuga(); game.pol.schN = 1;          // la prossima frenata è quella
  game.lane = 3; sim.v = 30; metti(game, C, 1, -40, 33);
  const o = auto(game, 1, -10, 15);
  game.ents.push({ id: 6001, kind: 'traffic', vt: 'polo', len: 4.2, lane: 2, x: o.x, v: 15, vT: 15, vBase: 15, color: 'orig', drv: { tipo: 'normale' } });
  let fx = null;
  for (let t = 0; t < 6 && !fx; t += dt) { sim.v = 30; game.update(dt); fx = (game.fx || []).find((f) => f.k === 'polCrash') || fx; }
  assert.ok(fx, 'schianto');
  assert.ok(C.e.wreck && C.e.still && C.e.dent && !C.e.pursuit, 'volante scassata e ferma');
  assert.ok(o.still && o.hazard && o.dent && o.v === 0, 'auto del traffico ferma coi danni');
  assert.equal(game.pol.cs.length, 0); assert.equal(game.polState().fuga, true, 'resti ricercato');
  assert.ok(game.pol.schN >= POL.traffico.schianto[0] && game.pol.schN <= POL.traffico.schianto[1], 'il prossimo tra 15 e 20: ' + game.pol.schN);
  // la volante scassata non si rimette a inseguirti quando la passi
  for (let t = 0; t < 3; t += dt) { sim.v = 30; game.update(dt); }
  assert.equal(game.pol.cs.length, 0);
});

test('volanti: il conto degli schianti cala solo con le frenate vere, una per auto davanti', () => {
  const { game, sim, C } = fuga(); game.pol.schN = 18;
  game.lane = 3; sim.v = 30; metti(game, C, 1, -40, 33);
  const o = auto(game, 1, -10, 15);
  game.ents.push({ id: 6002, kind: 'traffic', vt: 'polo', len: 4.2, lane: 2, x: o.x, v: 15, vT: 15, vBase: 15, color: 'orig', drv: { tipo: 'normale' } });
  for (let t = 0; t < 6; t += dt) { sim.v = 30; game.update(dt); }
  assert.equal(game.pol.schN, 17, 'una frenata, un passo');
});

test('BECCATO: sotto i 60 con una volante vicina parte il 3-2-1 e ti prendono; se acceleri il conto torna indietro', () => {
  const { game, sim, C } = fuga();
  game.lane = 2; metti(game, C, 2, -15, 14);
  const visti = new Set();
  for (let t = 0; t < 1.5; t += dt) { sim.v = 14; game.update(dt); visti.add(game.pol.beccato); }
  assert.ok(visti.has(3) && visti.has(2), 'conto 3, 2: ' + [...visti]);
  for (let t = 0; t < 2; t += dt) { sim.v = 30; metti(game, C, 2, -15, 30); game.update(dt); }
  assert.equal(game.pol.beccato, 0, 'accelerando il conto sparisce'); assert.ok(!game.pol.stop);
  for (let t = 0; t < 4 && !game.pol.stop; t += dt) { sim.v = 12; game.update(dt); }
  assert.ok(game.pol.stop && game.pol.stop.why === 'fuga', 'beccato');
  // da lontano niente conto
  const b = fuga(); b.game.lane = 2; metti(b.game, b.C, 2, -80, 10);
  for (let t = 0; t < 1; t += dt) { b.sim.v = 10; b.game.update(dt); if (b.C.gap < 60) metti(b.game, b.C, 2, -80, 10); }
  assert.equal(b.game.pol.beccato, 0);
});

test('grazia: appena scappato dal fermo hai 10 s (SCAPPA 10…1) in cui non ti prende nessuno, poi torna il BECCATO', () => {
  const { game, sim, C } = fuga(); game.pol.grazia = POL.beccato.grazia;
  game.lane = 2; metti(game, C, 2, -10, 8);
  for (let t = 0; t < POL.beccato.grazia - 0.2; t += dt) { sim.v = 8; metti(game, C, 2, -10, 8); game.update(dt); assert.ok(!game.pol.stop, 'preso durante la grazia a ' + t.toFixed(1) + ' s'); assert.equal(game.pol.beccato, 0); }
  assert.ok(game.pol.grazia > 0 && game.pol.grazia < 0.5);
  let preso = false;
  for (let t = 0; t < 4 && !preso; t += dt) { sim.v = 8; game.update(dt); preso = !!game.pol.stop; }
  assert.ok(preso, 'finita la grazia, lento con la volante vicina: beccato');
});
