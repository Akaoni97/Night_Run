// Prove della frenata (frenata.js, v0.286): stridio quando blocchi o pattini, ABS a impulsi, bagnato che diventa fruscio,
// fischio delle pastiglie solo a volte e sotto i 20 km/h, cigolio una volta al fermo, dischi roventi che ticchettano;
// con le auto vere: la Golf GTI (senza ABS) stride, la V40 fa l'ABS, la fisica non cambia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js', 'frenata.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { CARS, SupraSim, FREN, frenGomme, frenFreni, frenStato }')();
const H = 1 / 240;

test('frenata: stridio quando blocchi o pattini, ABS a impulsi, bagnato = fruscio, niente nei locali', () => {
  assert.deepEqual(E.frenGomme({ v: 20 }), { stridio: 0, tono: 0, abs: 0, fruscio: 0 }, 'frenata normale: niente');
  const b = E.frenGomme({ v: 20, locked: true }), lento = E.frenGomme({ v: 4, locked: true });
  assert.ok(b.stridio === 1 && b.tono > lento.tono && lento.stridio > 0 && lento.stridio < 1, 'il tono scende con la velocità');
  assert.equal(E.frenGomme({ v: 0.5, locked: true }).stridio, 0, 'quasi fermi non stride');
  assert.ok(E.frenGomme({ v: 2, spin: 0.9 }).stridio > 0.6, 'sgommata in partenza');
  const a = E.frenGomme({ v: 25, abs: true });
  assert.ok(a.abs > 0.9 && a.stridio === 0);
  const w = E.frenGomme({ v: 20, locked: true, wet: 1 });
  assert.ok(Math.abs(w.stridio - E.FREN.bagnato.tono) < 1e-9 && w.fruscio > 0.9, 'sul bagnato più fruscio che stridio');
  assert.equal(E.frenGomme({ v: 20, locked: true, rulli: true }).stridio, 0, 'sui rulli niente');
  assert.equal(E.frenGomme({ v: 20, spin: 1, inside: true }).stridio, 0);
});

test('frenata: fischio solo a volte e piano, cigolio una volta al fermo, soffio forte in velocità, tic dei dischi roventi', () => {
  const m = {}, fren = (v, brake, extra, r = 0.1) => E.frenFreni(Object.assign({ v, brake, brakeT: 120, pads: 1, kit: 'serie' }, extra), m, () => r);
  assert.equal(fren(20, 0.5).fischio, 0, 'in velocità non fischia');
  assert.ok(fren(25, 1).soffio > 0.7, 'a fondo in velocità soffia');
  assert.ok(fren(3, 0.5).fischio > 0.5, 'piano fischia (pescato 0,1 < 0,22)');
  fren(0.1, 0.5); assert.equal(fren(0, 0.5).fischio, 0, 'fermi non fischia');
  // un'altra frenata, pescato 0,5: di serie no, sportive sì
  fren(10, 0); assert.equal(fren(3, 0.5, {}, 0.5).fischio, 0);
  fren(10, 0); assert.ok(fren(3, 0.5, { kit: 'sport' }, 0.5).fischio > 0);
  fren(10, 0); assert.ok(fren(3, 0.5, { kit: 'gara', cold: true, brakeT: 60 }, 0.9).fischio > 0, 'da gara fredde quasi sempre');
  // cigolio: una volta sola quando ci si ferma col freno, arrivando da più di 2 m/s
  const m2 = {}, c = (v, b) => E.frenFreni({ v, brake: b }, m2, () => 0.9).cigolio;
  let n = 0; for (let v = 15; v >= 0; v -= 0.1) n += c(Math.max(0, v), 0.6) ? 1 : 0;
  for (let i = 0; i < 30; i++) n += c(0, 0.6) ? 1 : 0;
  assert.equal(n, 1);
  const m3 = {}; let n3 = 0; for (let v = 1.5; v >= 0; v -= 0.05) n3 += E.frenFreni({ v: Math.max(0, v), brake: 0.6 }, m3).cigolio ? 1 : 0;
  assert.equal(n3, 0, 'manovra lenta: niente cigolio');
  assert.equal(E.frenFreni({ v: 0, brake: 0, brakeT: 200 }, {}).tic, 0);
  assert.ok(E.frenFreni({ v: 0, brake: 0, brakeT: 650 }, {}).tic >= E.FREN.tic.max - 1e-9);
  assert.equal(E.frenFreni({ v: 20, brake: 0, brakeT: 650 }, {}).tic, 0, 'in corsa il tic non si sente');
});

// 100-0 a fondo con la fisica vera; restituisce i massimi dello stato della frenata e i metri
function frena(id) {
  const s = new E.SupraSim(), c = E.CARS[id], sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW;
  s.setIgnition(true); for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); s.events.length = 0; }
  s.v = 100 / 3.6; s.ww = s.v / s.P.r; s.in.thr = 0; s.in.brake = 1;
  const m = {}, max = { stridio: 0, abs: 0, soffio: 0, cigolio: 0 }; let x = 0;
  for (let t = 0; t < 12 && s.v > 0.05; t += H) {
    s.update(H); s.events.length = 0; x += s.v * H;
    const st = E.frenStato(s, {}, m, () => 0.9);
    for (const k of ['stridio', 'abs', 'soffio']) max[k] = Math.max(max[k], st[k]);
    if (st.cigolio) max.cigolio++;
  }
  for (let i = 0; i < 20; i++) { s.update(H); if (E.frenStato(s, {}, m).cigolio) max.cigolio++; }
  return Object.assign(max, { m: x });
}

test('frenata: con le auto vere la Golf GTI stride, la V40 fa l\'ABS; gli spazi di frenata non cambiano', () => {
  const golf = frena('golf'), v40 = frena('v40');
  assert.ok(golf.stridio > 0.9 && golf.abs === 0, JSON.stringify(golf));
  assert.ok(v40.abs > 0.9 && v40.stridio < 0.2, JSON.stringify(v40));
  assert.ok(golf.soffio > 0.5 && v40.soffio > 0.5);
  assert.ok(golf.cigolio === 1 && v40.cigolio === 1, 'un cigolio al fermo');
  assert.ok(golf.m > 50 && golf.m < 58 && v40.m > 42 && v40.m < 48, `golf ${golf.m.toFixed(1)} m, v40 ${v40.m.toFixed(1)} m`);
});
