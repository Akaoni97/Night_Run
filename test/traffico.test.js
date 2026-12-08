// Prove del traffico: chi arriva da dietro rallenta, il distratto (circa 1 su 12) può tamponarti, le gomme stridono.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { SupraSim, StreetGame } = new Function(src + ';return { SupraSim, StreetGame };')();

const setup = () => { const sim = new SupraSim(), game = new StreetGame(sim, () => 0.5); game.startTrip(); game.s.vg.firstDone = true; game.s.dist = 9000; game.ents = []; return { sim, game }; };
const car = (game, dx, v, t) => {
  const e = { id: 900 + Math.floor(Math.random() * 99), kind: 'traffic', vt: 'polo', len: 4, lane: game.lane, x: game.s.dist + dx, v, vT: v, vBase: v };
  e.drv = { t, T: t === 'aggressivo' ? 0.75 : 1.5, a: 1.6, b: 3 }; game.ents.push(e); return e;
};
// fa avanzare solo l'auto dietro (il giocatore resta alla sua velocità) e dice la distanza minima
const corri = (game, e, vMe, secs) => {
  const dt = 1 / 60; let min = Infinity, maxB = 0;
  game.sim.v = vMe;
  for (let i = 0; i < secs * 60; i++) {
    const F = game.trafficAccel(e, game.s.dist, dt);
    e.v = Math.max(0, e.v + F.acc * dt); e.x += e.v * dt; game.s.dist += vMe * dt;
    maxB = Math.max(maxB, -F.acc);
    min = Math.min(min, game.s.dist - e.x - (e.len + 4.5) / 2);
  }
  return { min, maxB };
};

test('traffico: un guidatore normale che arriva forte da dietro rallenta e non tampona', () => {
  for (const [dx, vE, vMe] of [[-150, 33, 0], [-80, 36, 15], [-60, 30, 22], [-200, 40, 8]]) {
    const { game } = setup(), e = car(game, dx, vE, 'normale');
    const r = corri(game, e, vMe, 25);
    assert.ok(r.min > 0.5, `da ${-dx} m a ${vE} m/s contro ${vMe} m/s resta a ${r.min.toFixed(1)} m`);
  }
});

test('traffico: dietro una frenata vera si inchioda, le gomme stridono e le luci dei freni si accendono (ciclo vero del gioco)', () => {
  const { sim, game } = setup(); game.trafficOn = false; game.nextRoadEvent = 1e9;
  const e = car(game, -40, 30, 'normale');
  sim.v = 0; game.fx = [];
  let skid = false, brk = false;
  for (let i = 0; i < 90; i++) { sim.v = 0; game.update(1 / 60); if (game.fx.some((f) => f.k === 'skid')) skid = true; if (e.acc < -1.3) brk = true; game.fx = []; }
  assert.ok(skid, 'gomme che stridono'); assert.ok(brk, 'luci dei freni');
  assert.ok(!sim.events.some((x) => x.type === 'crash'), 'e non ti prende');
});

test('traffico: il distratto si accorge tardi e ti tampona; il normale nella stessa situazione no', () => {
  const run = (t) => { const { game } = setup(), e = car(game, -120, 33, t); return corri(game, e, 14, 25); };
  assert.ok(run('normale').min > 0.5);
  assert.ok(run('distratto').min <= 0, 'il distratto arriva addosso');
});

test('traffico: i distratti sono circa uno su dodici, i pesanti mai', () => {
  const { game } = setup(); let dis = 0, n = 6000;
  for (let i = 0; i < n; i++) { const e = { len: 4, vBase: 30 }; if (game.trafficDriver(e).t === 'distratto') dis++; }
  assert.ok(dis / n > 0.06 && dis / n < 0.11, `distratti: ${(dis / n * 100).toFixed(1)} %`);
  for (let i = 0; i < 300; i++) assert.notEqual(game.trafficDriver({ len: 12, vBase: 25 }).t, 'distratto');
});

test('traffico: dietro un\'altra auto più lenta si accoda alla sua velocità senza toccarla', () => {
  const { game } = setup(), lead = car(game, 60, 22, 'normale'), e = car(game, 0, 33, 'aggressivo');
  game.sim.v = 0; game.laneZ = 99;                                   // il giocatore è altrove
  const dt = 1 / 60; let min = Infinity;
  for (let i = 0; i < 40 * 60; i++) {
    const F = game.trafficAccel(e, game.s.dist, dt); e.v = Math.max(0, e.v + F.acc * dt); e.x += e.v * dt; lead.x += lead.v * dt;
    min = Math.min(min, lead.x - e.x - 4);
  }
  assert.ok(min > 0.5, `distanza minima ${min.toFixed(1)} m`);
  assert.ok(Math.abs(e.v - 22) < 1, `si accoda a ${e.v.toFixed(1)} m/s`);
  const gap = lead.x - e.x - 4; assert.ok(gap > 10 && gap < 30, `attaccato ma non troppo: ${gap.toFixed(1)} m`);
});

// ---- dinamiche: curiosi agli incidenti, uscite alle tappe, pesanti che si sorpassano
const passo = (game, secs, me = { lane: 3, v: 0 }) => { for (let i = 0; i < secs * 30; i++) { game.lane = me.lane; game.laneZ = GAME_LANE_Z[me.lane]; game.sim.v = me.v; game.update(1 / 30); game.fx = []; } };
const { GAME_LANE_Z } = new Function(src + ';return { GAME_LANE_Z };')();

test('traffico: accanto a un incidente tutti rallentano a guardare, poi ripartono', () => {
  const { game } = setup(); game.trafficOn = false; game.nextRoadEvent = 1e9;
  const X = game.s.dist + 400;
  game.ents.push({ id: 5001, kind: 'traffic', vt: 'punto', len: 4.2, lane: 1, x: X, v: 0, vT: 0, vBase: 0, hazard: true, still: true });
  const a = car(game, 150, 33, 'normale'); a.lane = 2;
  let min = 99;
  for (let i = 0; i < 40 * 30; i++) { game.lane = 3; game.laneZ = GAME_LANE_Z[3]; game.sim.v = 0; game.update(1 / 30); game.fx = []; if (Math.abs(a.x - X) < 10) min = Math.min(min, a.v); }
  assert.ok(min < 17, `passa accanto a ${(min * 3.6).toFixed(0)} km/h`);
  assert.ok(a.v > 25, 'e poi riparte');
});

test('traffico: chi esce alla tappa frena con calma e si ferma a parcheggiare davanti al locale', () => {
  const { game } = setup(); game.trafficOn = false; game.nextRoadEvent = 1e9;
  const e = car(game, 150, 30, 'aggressivo'); e.lane = 1; e.exitN = 1e6; e.exitX = game.s.dist + 450;
  let maxB = 0;
  for (let i = 0; i < 40 * 30 && !e.parked; i++) { game.lane = 3; game.laneZ = GAME_LANE_Z[3]; game.sim.v = 0; game.update(1 / 30); game.fx = []; maxB = Math.max(maxB, -(e.acc || 0)); }
  assert.ok(e.parked && e.lane === 0 && e.v === 0, 'parcheggiata in corsia 0');
  assert.ok(maxB < 4, `frenata massima ${maxB.toFixed(1)} m/s²: niente inchiodate per uscire`);
  assert.ok(Math.abs(e.x - (game.s.dist + 450)) < 10, 'davanti al locale');
});

test('traffico: un pesante dietro un altro pesante appena più lento lo sorpassa in seconda, mai in terza', () => {
  let seconda = 0;
  for (let k = 0; k < 6; k++) {
    const { game } = setup(); game.trafficOn = false; game.nextRoadEvent = 1e9;
    const b1 = car(game, 120, 24, 'normale'), b2 = car(game, 80, 25, 'normale');
    for (const b of [b1, b2]) { b.vt = 'bus'; b.len = 12; b.lane = 1; b.drv.a = 0.8; b.drv.b = 2; }
    b2.vT = b2.vBase = 25;
    for (let i = 0; i < 60 * 30; i++) { game.lane = 3; game.laneZ = GAME_LANE_Z[3]; game.sim.v = 40; game.s.dist = Math.min(game.s.dist, b2.x - 400); game.update(1 / 30); game.fx = []; if (b2.lane === 2) seconda++; assert.notEqual(b2.lane, 3); assert.notEqual(b1.lane, 3); }
  }
  assert.ok(seconda > 0, 'prima o poi va in seconda a sorpassare');
});

test('eventi tra le tappe: uno ogni 8-10 km; foratura lenta e uno che ha fretta da dietro', () => {
  const { game } = setup(); game.nextRoadEvent = 9; const km = [];
  game.spawnRoadEvent = function () { km.push(this.s.dist / 1000); };
  for (let i = 0; i < 400; i++) { game.s.dist += 250; game.update(1 / 60); }
  for (let i = 1; i < km.length; i++) { const g = km[i] - km[i - 1]; assert.ok(g >= 8 && g <= 10.3, 'distanza ' + g); }
  const b = setup().game; b.spawnRoadEvent('gomma'); assert.ok(b.tyres().leak.some((l) => l > 0), 'una gomma perde');
  b.sim.v = 30; b.spawnRoadEvent('fretta');
  const f = b.ents.find((e) => e.fretta); assert.ok(f && f.x < b.s.dist && f.lane === b.lane && f.v > b.sim.v && f.drv.t === 'aggressivo');
});

test('soldi in rosso: benzina e cibo a credito fino a 500 €, oltre no', () => {
  const { game, sim } = setup(); game.s.money = -100; sim.fuel = 0.2;
  game.inside = { id: 'fuel', x: game.s.dist };
  assert.ok(game.startFill(20).ok, 'benzina a credito'); game.inside.fill = null;
  assert.ok(game.vgPay(10, 'Panino').ok); assert.equal(game.s.money, -110);
  game.s.money = -495; assert.equal(game.vgPay(10, 'Panino').ok, false, 'oltre il credito no');
  assert.equal(game.startFill(20).ok, true, 'quel poco che resta del credito'); game.inside.fill = null;
  game.s.money = -600; assert.equal(game.startFill(20).ok, false);
});

test('pioggia: meno aderenza, di più sopra i 130 (aquaplaning); il traffico frena meno; asciutto come prima', () => {
  const { sim, game } = setup(); sim.v = 20; const asc = sim.tireGrip();
  sim.wet = 1; const lento = sim.tireGrip(); sim.v = 50; const forte = sim.tireGrip();
  assert.ok(lento < asc * 0.82 && forte < lento * 0.95, `${asc} ${lento} ${forte}`);
  sim.wet = 0; assert.equal(sim.tireGrip(), asc, 'asciutto: niente cambia anche veloce');
  const e = car(game, 20, 30, 'normale'); game.ents.push({ id: 5, kind: 'traffic', vt: 'polo', len: 4, lane: e.lane, x: e.x + 6, v: 0, vT: 0, vBase: 0, still: true });
  const dry = game.trafficAccel(e, game.s.dist).acc; sim.wet = 1; const wet = game.trafficAccel(e, game.s.dist).acc;
  assert.ok(wet > dry && dry <= -8, `${dry} ${wet}`);
});

test('traffico: la quantità scelta in Sviluppatori (trafficK) va da strada vuota a come il gioco, mai di più (v0.297)', () => {
  const conta = (k) => {
    let seme = 5; const rnd = () => { seme = (seme * 1103515245 + 12345) % 2147483648; return seme / 2147483648; };
    const sim = new SupraSim(), game = new StreetGame(sim, rnd); game.trafficK = k;
    game.track = 'city'; game.trafficOn = true; game.nextSpawn = 1e9; game.loc = Object.assign({}, game.loc, { traffic: 2 });
    let nati = 0; const sp = game.spawnTraffic.bind(game); game.spawnTraffic = (...a) => { nati++; return sp(...a); };
    for (let t = 0; t < 60; t += 1 / 30) { sim.v = 30; game.s.dist += 1; game.update(1 / 30); }
    return nati;
  };
  assert.equal(new StreetGame(new SupraSim()).trafficK, 1, 'di serie come il gioco');
  const n0 = conta(0), n1 = conta(0.01), n50 = conta(0.5), n100 = conta(1);
  assert.equal(n0, 0, 'a 0 nessuna auto');
  assert.ok(n1 < n100 * 0.15, `all'1 % pochissime: ${n1} contro ${n100}`);
  assert.ok(n50 < n100 && n50 > n1, `a metà in mezzo: ${n50}`);
});
