// I freni (v0.208): reparto comune a tutte le auto (freniCat in tuning.js), letto dalla fisica (tune.brakes in sim.js).
// Di serie tutto come prima; a pedale pieno il limite resta la gomma (guadagno piccolo, dall'ABS più fine), a metà pedale
// l'impianto sportivo morde di più, coi dischi bollenti quello di serie va in fading e quello da gara no, le pastiglie da
// gara fredde mordono meno.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { CARS, SupraSim, TUNING_SUPRA }')();
const H = 1 / 240;
const run = (s, sec, each) => { for (let t = 0; t < sec; t += H) { if (each && each(s, t) === false) return; s.update(H); s.events.length = 0; } };

function crea(id, freni, senzaReparto) {
  const s = new E.SupraSim(), c = E.CARS[id];
  const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  if (freni) sel.brakes = freni;
  const t = c.params(sel).sim; if (senzaReparto) delete t.brakes;
  s.setCar(Object.assign({}, c.P)); s.setTune(t); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW;
  s.setIgnition(true); let ok = 0; run(s, 4, (x) => { ok = x.running ? ok + H : 0; x.setStarter(ok < 0.4); });
  return s;
}
// lanciata oltre v0 km/h, poi frena col pedale p fino a v1: metri percorsi (disco: temperatura dei dischi all'inizio)
function frenata(s, v0, v1, p, disco) {
  if (!s.gear) s.shift(1);
  run(s, 60, (x) => { x.in.brake = 0; x.in.thr = 1; if (!x.shiftSeq && x.gear < 5 && x.rpm > x.P.limiter * 0.9) x.shift(x.gear + 1); if (x.v * 3.6 > v0) return false; });
  s.in.thr = 0; if (disco) s.brakeT = disco;
  let d = 0; run(s, 30, (x) => { x.in.brake = p; d += x.v * H; if (x.v * 3.6 < v1) return false; });
  s.in.brake = 0; return d;
}

test('freni: ogni auto ha il reparto con cinque livelli, e quello di serie lascia la frenata come prima', () => {
  for (const id of Object.keys(E.CARS)) {
    const cat = E.CARS[id].tuning.brakes;
    assert.ok(cat && cat.items.length === 5, `${id}: manca il reparto Freni`);
    assert.deepEqual(cat.items.map((x) => x.id), ['oem', 'pastiglie', 'sport', 'race', 'carbo']);
    assert.deepEqual(cat.items[0].sim, {}, `${id}: i freni di serie non cambiano niente`);
    for (let i = 1; i < 5; i++) assert.ok(cat.items[i].price > cat.items[i - 1].price && cat.items[i].km >= cat.items[i - 1].km, `${id}: prezzi e km in salita`);
  }
  for (const id of ['v40', 'e36']) {
    const a = frenata(crea(id), 102, 1, 1), b = frenata(crea(id, 'oem', true), 102, 1, 1);
    assert.ok(Math.abs(a - b) < 0.05, `${id}: di serie ${a.toFixed(2)} m, senza reparto ${b.toFixed(2)} m`);
  }
});

test('freni: a pedale pieno ogni impianto si ferma un po\' più corto, a metà pedale lo sportivo morde molto di più', () => {
  for (const id of ['v40', 'e36']) {
    const d = {}; for (const f of ['oem', 'pastiglie', 'sport', 'race', 'carbo']) d[f] = frenata(crea(id, f), 102, 1, 1);
    const ord = ['oem', 'pastiglie', 'sport', 'race', 'carbo'];
    for (let i = 1; i < ord.length; i++) assert.ok(d[ord[i]] <= d[ord[i - 1]] + 0.05, `${id}: ${ord[i]} ${d[ord[i]].toFixed(1)} m dopo ${ord[i - 1]} ${d[ord[i - 1]].toFixed(1)} m`);
    assert.ok(d.oem - d.race > 0.8 && d.oem - d.race < 4, `${id}: da gara ${d.race.toFixed(1)} m contro ${d.oem.toFixed(1)} di serie (la gomma resta il limite)`);
    const mOem = frenata(crea(id, 'oem'), 102, 1, 0.5), mSport = frenata(crea(id, 'sport'), 102, 1, 0.5);
    assert.ok(mSport < mOem * 0.92, `${id}: a metà pedale sportivo ${mSport.toFixed(1)} m, di serie ${mOem.toFixed(1)} m`);
  }
});

test('freni: coi dischi bollenti quelli di serie vanno in fading, quelli da gara tengono', () => {
  const oemC = frenata(crea('v40', 'oem'), 102, 1, 1, 200), oemH = frenata(crea('v40', 'oem'), 102, 1, 1, 580);
  const raceC = frenata(crea('v40', 'race'), 102, 1, 1, 200), raceH = frenata(crea('v40', 'race'), 102, 1, 1, 580);
  assert.ok(oemH > oemC * 1.12, `di serie: ${oemC.toFixed(1)} m freddi, ${oemH.toFixed(1)} m bollenti`);
  assert.ok(raceH < raceC * 1.02, `da gara: ${raceC.toFixed(1)} m, ${raceH.toFixed(1)} m bollenti`);
});

test('freni: le pastiglie da gara fredde mordono meno, e i dischi grossi scaldano meno', () => {
  const fredde = frenata(crea('e36', 'race'), 102, 1, 0.5, 30), calde = frenata(crea('e36', 'race'), 102, 1, 0.5, 300);
  assert.ok(fredde > calde * 1.08, `da gara a metà pedale: ${fredde.toFixed(1)} m fredde, ${calde.toFixed(1)} m calde`);
  const so = crea('e36', 'oem'), sr = crea('e36', 'race');
  frenata(so, 132, 30, 1); frenata(sr, 132, 30, 1);
  assert.ok(sr.brakeT < so.brakeT - 20, `dopo una frenata da 130: dischi di serie ${so.brakeT.toFixed(0)} °C, da gara ${sr.brakeT.toFixed(0)} °C`);
});
