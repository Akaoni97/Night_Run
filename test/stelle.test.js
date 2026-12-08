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

test('stelle: pagare la multa le azzera; scappando parti da tre (v0.315)', () => {
  const { game } = trip(); game.s.heat = 4;                       // un vecchio salvataggio con le stelle alte
  game.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } }); game.ap.onStop(); game.answer(0);
  game.update(1 / 30); assert.equal(game.s.heat, 0, 'pagato: a posto con la legge');
  const b = trip().game; scappa(b); b.update(1 / 30);
  assert.equal(b.polState().fuga, true); assert.equal(b.s.heat, POL.stelle.fuga); assert.equal(b.polAgg(), 0.5);
});

test('stelle: salgono solo bruciando volanti, scendono scappando (tentativo sventato, ti perdono, ti cercano); a zero sei libero', () => {
  const { game } = trip(); scappa(game);
  const e = { id: 950, kind: 'police', lane: 2, x: game.s.dist - 30, v: 0 }; game.ents.push(e); game.polJoin(e, 30, 0);
  assert.equal(game.s.heat, 4, 'volante bruciata: una stella in più');
  const ep = game.polEpisodio(); ep.mode = 'pressione'; game.sim.v = 30;
  for (let t = 0; t < 60; t += 1 / 30) { game.sim.v = 30; game.pol.cs.forEach((C) => { C.gap = Math.max(C.gap, 5); }); ep.mode = 'pressione'; ep.van = 0; ep.rec = 1e6; game.update(1 / 30); }
  assert.equal(game.s.heat, 4, 'il tempo da solo non le alza più');
  game.polRicerca(); assert.equal(game.s.heat, 3, 'ti perdono di vista: −1');
  const ep2 = game.polEpisodio(); ep2.giuT = POL.stelle.calaRicerca - 0.02; game.update(1 / 30);
  assert.equal(game.s.heat, 2, 'mentre ti cercano: −1 ogni tanto');
  game.polStelleGiu('prova'); assert.equal(game.s.heat, 1);
  const C = game.pol.cs[0];
  game.polStelleGiu('prova');
  assert.equal(game.polState().fuga, false, 'a zero non sei più ricercato'); assert.equal(game.s.heat, 0); assert.equal(game.pol.cs.length, 0);
  if (C) assert.ok(!C.e.pursuit && C.e.checkedFuga, 'le volanti mollano senza sparire di colpo');
  for (let t = 0; t < 2; t += 1 / 30) game.update(1 / 30);
  assert.equal(game.s.heat, 0, 'a zero si resta a zero'); assert.equal(game.pol.cs.length, 0);
});

test('stelle: presi a cinque stelle la multa della fuga cresce; le volanti sono più veloci', () => {
  const { game } = trip(); scappa(game); game.polStelle(5);
  const C = game.pol.cs[0]; C.t = 10; game.sim.v = 30; game.update(1 / 30);
  assert.ok(C.vmax >= POL.fuga.vmax + POL.stelle.vmax + POL.stelle.vmaxAgg, 'vmax ' + C.vmax);
  game.polPresa(C.e); const tot = game.pol.stop.tot;
  assert.ok(tot >= POL.fuga.multa + 4 * POL.fuga.aStella, 'multa ' + tot);
  game.ap.onStop(); game.answer(0); game.update(1 / 30); assert.equal(game.s.heat, 0); assert.equal(game.polState().fuga, false);
});

test('tenaglia: dalle quattro stelle, con due volanti, la seconda si affianca alla prima e frenano insieme; libera resta una corsia', () => {
  const { game } = trip(); game.autoLane = false; scappa(game); game.polStelle(4); game.pol.rinfT = 1e9; game.pol.grazia = 0;
  const d = game.s.dist; game.lane = 2;
  const C = game.pol.cs[0]; Object.assign(C, { t: 10, fase: 'avvicina', side: 3, ta: 0, gap: -14, vP: 33 }); Object.assign(C.e, { lane: 3, x: d + 14, v: 33 });
  const e2 = { id: 951, kind: 'police', lane: 2, x: d - 9, v: 30 }; game.ents.push(e2); const C2 = game.polJoin(e2, 9, 0, false, 'prova'); Object.assign(C2, { t: 10, vP: 30, fase: 'segue' });
  game.polStelle(4); const ep = game.polEpisodio(); ep.cur = C; ep.mode = 'pressione'; ep.rec = 0;
  if (!game.ents.includes(C.e)) game.ents.push(C.e);
  let visto = null;
  for (let t = 0; t < 4; t += 1 / 30) { game.sim.v = 30; game.lane = 2; game.update(1 / 30); if (C2.fase === 'socio' && (C.fase === 'azione' || C.fase === 'chiusa')) { const dx = Math.abs(C2.e.x - C.e.x); if (!visto || dx < visto.dx) visto = { L: C2.socL, mira: C.mira, l2: C2.e.lane, dx }; } }
  assert.ok(visto, 'tenaglia partita'); assert.equal(visto.mira, 2); assert.notEqual(visto.L, 2); assert.equal(visto.l2, visto.L, 'affiancata nella corsia accanto');
  assert.ok(visto.dx < 6, 'fianco a fianco: ' + visto.dx.toFixed(1));
  // a una stella niente tenaglia
  const b = trip().game; b.autoLane = false; scappa(b); b.polState().stelle = 1; b.s.heat = 1; b.pol.rinfT = 1e9; b.pol.grazia = 0; const db = b.s.dist; b.lane = 2;
  const B1 = b.pol.cs[0]; Object.assign(B1, { t: 10, fase: 'avvicina', side: 3, ta: 0, gap: -14, vP: 33 }); Object.assign(B1.e, { lane: 3, x: db + 14, v: 33 });
  const f2 = { id: 952, kind: 'police', lane: 2, x: db - 20, v: 30 }; b.ents.push(f2); const B2 = b.polJoin(f2, 20, 0, false, 'prova'); Object.assign(B2, { t: 10, vP: 30, fase: 'segue' });
  b.polState().stelle = 1; b.s.heat = 1; const ebp = b.polEpisodio(); ebp.cur = B1; ebp.mode = 'pressione'; ebp.rec = 0; if (!b.ents.includes(B1.e)) b.ents.push(B1.e);
  for (let t = 0; t < 3; t += 1 / 30) { b.sim.v = 30; b.lane = 2; b.update(1 / 30); assert.notEqual(B2.fase, 'socio'); }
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
