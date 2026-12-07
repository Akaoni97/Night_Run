// Prove delle stelle del ricercato (POL.stelle, v0.289) e della volante a 4-5 m al fermo (POL.agente.dist).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'usato.js', 'sfascio.js', 'garage.js', 'documenti.js', 'polizia.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame, POL } = new Function(src + ';return { SupraSim, StreetGame, POL };')();
const trip = (rnd = () => 0.9) => {
  const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.money = 100000; game.s.vg.firstDone = true;
  game.polRnd = rnd; game.nextSpawn = 1e9; game.trafficOn = false; game.nextRoadEvent = 1e9;
  const d = game.docs(); d.ass = d.bollo = d.rev = 1e6;
  game.s.dist = 20000; game.s.far = 20000;
  for (let i = 0; i < 6; i++) { game.update(1 / 30); if (game.prompt) game.answer(0); }
  game.prompt = null; game.polState().nextKm = 1e9;
  return { sim, game };
};
const scappa = (game) => { game.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } }); game.ap.onStop(); game.answer(2); };

test('stelle: pagare la multa le azzera; scappando parti da una e niente sale da solo fuori dalla fuga', () => {
  const { game } = trip(); game.s.heat = 4;                       // un vecchio salvataggio con le stelle alte
  game.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } }); game.ap.onStop(); game.answer(0);
  game.update(1 / 30); assert.equal(game.s.heat, 0, 'pagato: a posto con la legge');
  const b = trip().game; scappa(b); b.update(1 / 30);
  assert.equal(b.polState().fuga, true); assert.equal(b.s.heat, POL.stelle.fuga); assert.equal(b.polAgg(), 0);
});

test('stelle: salgono col tempo dell\'inseguimento e per ogni volante bruciata, fino a cinque; l\'aggressività le segue', () => {
  const { game } = trip(); scappa(game);
  const e = { id: 950, kind: 'police', lane: 2, x: game.s.dist - 30, v: 0 }; game.ents.push(e); game.polJoin(e, 30, 0);
  assert.equal(game.s.heat, 2, 'volante bruciata: una stella in più');
  const ep = game.polEpisodio(); ep.mode = 'pressione'; ep.st = POL.stelle.ogni - 0.01; game.sim.v = 30; game.update(1 / 30);
  assert.equal(game.s.heat, 3, 'inseguimento lungo: un\'altra');
  for (let i = 0; i < 5; i++) game.polStelleSu('prova');
  assert.equal(game.s.heat, POL.stelle.max); assert.equal(game.polAgg(), 1);
  // più stelle = volanti più veloci e recuperi più corti
  const C = game.pol.cs[0]; game.update(1 / 30);
  assert.ok(C.vmax >= POL.fuga.vmax + POL.stelle.vmax + POL.stelle.vmaxAgg, 'vmax ' + C.vmax);
  // presi a cinque stelle: la multa della fuga cresce con le stelle; pagato, si torna a zero
  game.polPresa(C.e); const tot = game.pol.stop.tot;
  assert.ok(tot >= POL.fuga.multa + 4 * POL.fuga.aStella, 'multa ' + tot);
  game.ap.onStop(); game.answer(0); game.update(1 / 30); assert.equal(game.s.heat, 0); assert.equal(game.polState().fuga, false);
});

test('stelle: a quattro stelle la volante in azione ti segue UNA volta nella corsia dove scappi, con la freccia; a una stella no', () => {
  const prova = (n) => {
    const { game } = trip(); scappa(game); game.polStelle(n);
    const C = game.pol.cs[0], d = game.s.dist, ep = game.polEpisodio(); game.lane = 2; game.laneZ = 0;
    C.t = 10; C.fase = 'azione'; C.mira = 2; C.tz = 0; C.tdur = 2; C.fuori = 0; C.gap = -12; C.vP = 25; C.e.x = d + 12; C.e.lane = 2; C.e.v = 25;
    ep.cur = C; ep.mode = 'pressione'; game.sim.v = 25;
    if (!game.ents.includes(C.e)) game.ents.push(C.e);
    game.lane = 1; const giri = [];
    for (let t = 0; t < 1.5; t += 1 / 30) { game.sim.v = 25; game.polChase(1 / 30); if (C.mira !== giri[giri.length - 1]) giri.push(C.mira); if (ep.cur !== C) break;
      if (C.girato && game.lane === 1) game.lane = 2; }   // scappi di nuovo: non ti segue più
    return { C, giri, ep };
  };
  const a = prova(1); assert.deepEqual(a.giri, [2], 'a una stella resta nella sua corsia'); assert.equal(a.ep.cur, null, 'tentativo sventato');
  const b = prova(4); assert.deepEqual(b.giri, [2, 1], 'a quattro stelle cambia corsia una volta sola'); assert.ok(b.C.girato);
});

test('fermo: la volante che ti ha tagliato la strada si porta a 4-5 m davanti, quella dietro a 4-5 m dietro', () => {
  const { game } = trip(); scappa(game);
  const C = game.pol.cs[0]; C.e.x = game.s.dist + 24; C.gap = -24; if (!game.ents.includes(C.e)) game.ents.push(C.e);
  game.sim.v = 10; game.polPresa(C.e);
  for (let t = 0; t < 4; t += 1 / 30) { game.sim.v = Math.max(0, game.sim.v - 4 / 30); game.update(1 / 30); }
  assert.ok(Math.abs(C.e.x - game.s.dist - POL.agente.dist) < 0.6, 'davanti a ' + (C.e.x - game.s.dist).toFixed(1) + ' m');
  const b = trip().game; b.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } });
  for (let t = 0; t < 4; t += 1 / 30) { b.sim.v = 0; b.update(1 / 30); }
  const e = b.pol.stop.e; assert.ok(Math.abs(b.s.dist - e.x - POL.agente.dist) < 0.6, 'dietro a ' + (b.s.dist - e.x).toFixed(1) + ' m');
});
