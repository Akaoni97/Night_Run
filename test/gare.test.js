// Prove delle gare in strada (gare.js, v0.284): puntate mai a credito, solo nei tratti veloci, esito di sprint e stacco,
// fisica del rivale tarata su quella vera, una sfida intera (persa e vinta), incidente = persa, interruttore.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const files = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'usato.js', 'sfascio.js', 'garage.js', 'documenti.js', 'polizia.js', 'limiti.js', 'statistiche.js', 'gare.js'];
const src = files.map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { SupraSim, StreetGame, CARS, TUNING_PRESETS, tuningParams, GARA, garaAcc, garaLimiti, garaElastico, garaTetto, garaPuntate, garaPosto, garaEsito, limPiano, TRG_LIST, GAME_LOCS, VG };')();

// un viaggio in un tratto senza limite, senza traffico né polizia
const trip = () => {
  const sim = new E.SupraSim(), game = new E.StreetGame(sim, () => 0.5); game.startTrip(); game.s.money = 5000; game.s.vg.firstDone = true;
  game.nextSpawn = 1e9; game.trafficOn = false; game.nextRoadEvent = 1e9; game._garaKm = 1e9;
  const d = game.docs(); d.ass = d.bollo = d.rev = 1e6;
  const fuori = (x) => !(E.GAME_LOCS.find((l) => l.id === E.VG.locAt(x / 1000)) || {}).cap;   // non in una capitale
  const lib = E.limPiano(300000).find((t) => t.v === null && t.a > 30000 && t.b - t.a >= 6000 && fuori(t.a + 200) && fuori(t.b - 200));
  game.s.dist = game.s.far = lib.a + 200; sim.v = 30;
  if (game.polState) Object.assign(game.polState(), { ctl: [], nextKm: 1e9 });   // niente autovelox e controlli pianificati
  for (let i = 0; i < 30; i++) { game.update(1 / 60); if (game.prompt) { if (game.prompt.options && game.prompt.options.length) game.answer(0); game.prompt = null; } }   // capitolo del km 0, cambio di luogo
  sim.v = 30; game.ents = [];   // niente controlli della polizia piazzati qui davanti
  return { sim, game, lib };
};
const passi = (game, sec, fn) => { for (let t = 0; t < sec; t += 1 / 60) { fn?.(t); game.update(1 / 60); if (!game.gara && t > 0.1) return t; } return sec; };

test('gare: puntate mai a credito, tetto coi km, solo nei tratti veloci', () => {
  assert.equal(E.garaTetto(10), 150); assert.equal(E.garaTetto(45), 300); assert.equal(E.garaTetto(130), 1000);
  assert.deepEqual(E.garaPuntate(130, 5000), [250, 500, 1000]);
  assert.deepEqual(E.garaPuntate(130, 600), [250, 500], 'mai più dei soldi che hai');
  assert.deepEqual(E.garaPuntate(10, 20), [], 'senza soldi solo per l\'onore');
  assert.ok(E.garaPosto(null, false) && E.garaPosto(150, false) && E.garaPosto(160, false));
  assert.ok(!E.garaPosto(130, false) && !E.garaPosto(80, false) && !E.garaPosto(null, true), 'mai a 130, nei lavori o in città');
});

test('gare: esito dello sprint e dello stacco', () => {
  const S = { tipo: 'sprint', fine: 1000, x0: 0 };
  assert.equal(E.garaEsito(S, 990, 995, 980, 985), null);
  assert.equal(E.garaEsito(S, 1001, 995, 990, 985), 'io');
  assert.equal(E.garaEsito(S, 1004, 1001, 996, 990), 'io', 'tutti e due nello stesso passo: chi è arrivato prima (io a 4/8, lui a 10/11)');
  assert.equal(E.garaEsito(S, 1002, 1009, 999, 999), 'lui');
  const T = { tipo: 'stacco', x0: 0 };
  assert.equal(E.garaEsito(T, 500, 350, 0, 0), null);
  assert.equal(E.garaEsito(T, 560, 350, 0, 0), 'io');
  assert.equal(E.garaEsito(T, 350, 560, 0, 0), 'lui');
  assert.equal(E.garaEsito(T, 4100, 4050, 0, 0), 'io', 'oltre 4 km vince chi è davanti');
});

test('gare: la fisica del rivale sta entro il 4 % di quella vera, stessa potenza e peso (lanciati a 80, 1.500 m)', () => {
  const H = 1 / 240, drive = (s, sec, each) => { for (let t = 0; t < sec; t += H) { if (each?.(s, t) === false) return t; s.update(H); s.events.length = 0; } return sec; };
  for (const id of ['golf', 'e36', 'supra']) {
    const s = new E.SupraSim(), c = E.CARS[id];
    if (id === 'supra') s.setTune(E.tuningParams(E.TUNING_PRESETS.find((p) => p.id === 'stock').sel).sim);
    else { const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id])); s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; }
    s.cfg.tc = true; s.setIgnition(true); drive(s, 4, (x, t) => x.setStarter(t < 1.2)); s.shift(1);
    let boxT = 0.5, x = 0, t0 = null;
    const T = drive(s, 120, (q, t) => {
      q.in.thr = 1; boxT -= H;
      if (boxT <= 0 && !q.shiftSeq && q.gear >= 1) {
        const P = q.P, top = P.gears.length - 1, g = q.gear, rpmAt = (n) => Math.abs(q.wo * q.ratio(n)) * 9.5493, up = P.idle + (P.limiter - P.idle) * 0.91;
        if (g < top && q.rpm > up && rpmAt(g + 1) > P.idle + 350 && q.shift(g + 1)) boxT = 0.7;
      }
      if (t0 === null && q.v >= 80 / 3.6) t0 = t;
      if (t0 !== null) { x += q.v * H; if (x >= 1500) return false; }
    }) - t0;
    const R = { w: s.estimatePeak().cv * 735.5, kg: s.P.mass }; let v = 80 / 3.6, xr = 0, tr = 0;
    while (xr < 1500) { v += E.garaAcc(v, R) * H; xr += v * H; tr += H; }
    assert.ok(Math.abs(tr / T - 1) < 0.04, `${id}: vero ${T.toFixed(2)} s, rivale ${tr.toFixed(2)} s`);
  }
});

test('gare (v0.314): con 800-2000 CV il rivale alla pari non scappa più (punta, aderenza e aria della tua auto)', () => {
  const H = 1 / 240, drive = (s, sec, each) => { for (let t = 0; t < sec; t += H) { if (each?.(s, t) === false) return t; s.update(H); s.events.length = 0; } return sec; };
  for (const [id, pre] of [['supra', 'drag'], ['golf', 'max'], ['e36', 'max'], ['v40', 'max']]) {
    const s = new E.SupraSim(), c = E.CARS[id];
    if (id === 'supra') s.setTune(E.tuningParams(E.TUNING_PRESETS.find((p) => p.id === pre).sel).sim);
    else { const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[c.tuning[k].items.length - 1].id])); s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; }
    s.cfg.tc = true; s.setIgnition(true); drive(s, 4, (x, t) => x.setStarter(t < 1.2)); s.shift(1);
    let boxT = 0.5, x = 0, t0 = null, vMax = 0;
    const T = drive(s, 160, (q, t) => {
      q.in.thr = 1; boxT -= H; vMax = Math.max(vMax, q.v);
      if (boxT <= 0 && !q.shiftSeq && q.gear >= 1) {
        const P = q.P, top = P.gears.length - 1, g = q.gear, rpmAt = (n) => Math.abs(q.wo * q.ratio(n)) * 9.5493, up = P.idle + (P.limiter - P.idle) * 0.91;
        if (g < top && q.rpm > up && rpmAt(g + 1) > P.idle + 350 && q.shift(g + 1)) boxT = 0.7;
      }
      if (t0 === null && q.v >= 80 / 3.6) t0 = t;
      if (t0 !== null) { x += q.v * H; if (x >= 4000) return false; }
    }) - t0;
    const R = Object.assign({ w: s.estimatePeak().cv * 735.5, kg: s.P.mass }, E.garaLimiti(s)); let v = 80 / 3.6, xr = 0, tr = 0, vr = 0;
    while (xr < 4000 && tr < 200) { v += E.garaAcc(v, R) * H; xr += v * H; tr += H; vr = Math.max(vr, v); }
    assert.ok(s.estimatePeak().cv > 700, id);
    assert.ok(Math.abs(tr / T - 1) < 0.05, `${id}: vero ${T.toFixed(2)} s, rivale ${tr.toFixed(2)} s`);
    assert.ok(vr < vMax * 1.04, `${id}: punta vera ${(vMax * 3.6).toFixed(0)}, rivale ${(vr * 3.6).toFixed(0)} km/h`);
  }
  assert.ok(E.GARA.forza[1] <= 1.06 && (E.GARA.forza[0] + E.GARA.forza[1]) / 2 < 1, 'in media un filo sotto di te');
  assert.equal(E.garaElastico(0), 1); assert.ok(E.garaElastico(400) < 0.9 && E.garaElastico(-400) > 1 && E.garaElastico(-400) <= 1.06);
});

test('gare: lo sfidante arriva, sfanala e chiede; se non rispondi se ne va', () => {
  const { game } = trip();
  assert.ok(game.garaQui(), 'nel tratto libero a 108 km/h si può');
  const G = game.garaArriva(() => 0.3);
  assert.ok(G && G.e.racing && G.e.gara && G.e.lane !== game.lane);
  passi(game, 40);
  assert.equal(game.gara, null, 'senza risposta se ne va');
  assert.ok(game.out.some((o) => /se ne va/.test(o.text)));
  assert.equal(game.s.money, 5000);
});

test('gare: sfida persa (resti piano) e vinta (sei molto più veloce), soldi giusti', () => {
  // persa: lui accelera, tu resti a 108
  let { game, sim } = trip();
  game.garaArriva(() => 0.3);
  passi(game, 120, () => { if (game.prompt && game.prompt.kind === 'gara') game.answer(0); });
  let st = game.gare();
  assert.equal(st.perse, 1); assert.equal(game.s.money, 5000 - E.garaPuntate(game.s.dist / 1000, 5000)[0]);
  assert.ok(game.out.some((o) => /ti ha battuto/.test(o.text)));
  // vinta: tu vai fortissimo dopo il VIA
  ({ game, sim } = trip());
  game.garaArriva(() => 0.3);
  const p = E.garaPuntate(game.s.dist / 1000, 5000)[1];
  passi(game, 120, () => { if (game.prompt && game.prompt.kind === 'gara') game.answer(1); if (game.gara && game.gara.fase === 'corsa') sim.v = Math.min(90, sim.v + 0.3); });
  st = game.gare();
  assert.equal(st.vinte, 1, JSON.stringify(st)); assert.equal(game.s.money, 5000 + p);
  assert.ok(E.TRG_LIST.find((t) => t.id === 'gara1').check(game));
  assert.equal(game.stats().gareVinte, 1);
});

test('gare: incidente durante la gara = persa; falsa partenza; mai a 130 né in città; spente = niente sfide', () => {
  let { game, sim } = trip();
  game.garaArriva(() => 0.3);
  passi(game, 60, () => { if (game.prompt && game.prompt.kind === 'gara') game.answer(0); if (game.gara && game.gara.fase === 'corsa' && game.gara.t > 1) game.s.crashes = (game.s.crashes || 0) + 1; });
  assert.equal(game.gare().perse, 1); assert.ok(game.out.some((o) => /Incidente/.test(o.text)));
  // falsa partenza due volte: annullata, niente soldi spesi
  ({ game, sim } = trip());
  game.garaArriva(() => 0.3);
  passi(game, 60, () => { if (game.prompt && game.prompt.kind === 'gara') game.answer(0); if (game.gara && game.gara.fase === 'conto') game.s.dist += 0.5; });
  assert.equal(game.s.money, 5000); assert.ok(game.out.some((o) => /false partenze/.test(o.text)));
  // a 130 e in città no
  ({ game } = trip());
  const t130 = E.limPiano(300000).find((t) => t.v === 130 && t.a > 30000);
  game.s.dist = game.s.far = t130.a + 100; assert.ok(!game.garaQui());
  ({ game } = trip()); game.loc = E.GAME_LOCS.find((l) => l.cap); assert.ok(!game.garaQui());
  // spente
  ({ game } = trip()); game.garaOff = true; game._garaKm = 0;
  passi(game, 2); assert.ok(!game.gara);
  // accese: col contatore scaduto arriva da sola
  ({ game } = trip()); game._garaKm = 0; game.update(1 / 60);
  assert.ok(game.gara && game.gara.fase === 'arriva');
});
