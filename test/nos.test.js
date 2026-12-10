// Il NOS (nos.js, v0.305): bombole da 5 kg, erogazione da durata a potenza, spurgo, cavalli veri in sim.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { NOS, nosDurata, nosColpo, nosFinestra, nosTempo, nosBombole, nosPosti, NOS_VISTA } = require('../nos.js');
const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js', 'salute.js', 'nos.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { CARS, SupraSim }')();

test('NOS: più cavalli = meno secondi, bombole da 5 kg, al massimo due', () => {
  assert.equal(NOS.bombola, 5);
  const s100 = nosDurata(100, 5), s200 = nosDurata(200, 5);
  assert.ok(s100 > 100 && s100 < 140, `100 CV con 5 kg: ${s100.toFixed(0)} s`);
  assert.ok(Math.abs(s200 - s100 / 2) < 1e-9 && Math.abs(nosDurata(100, 10) - 2 * s100) < 1e-9);
  assert.equal(nosColpo(99), NOS.colpi.length - 1); assert.equal(nosColpo(-3), 0); assert.equal(nosColpo(undefined), NOS.colpo0);
  assert.equal(nosFinestra(1000), 0); assert.equal(nosFinestra(5000), 1); assert.equal(nosTempo(125), '2:05');
  for (let i = 1; i < NOS.colpi.length; i++) assert.ok(NOS.colpi[i] > NOS.colpi[i - 1]);
});

test('NOS: reparti su tutte le auto e cavalli veri nella fisica', () => {
  for (const [id, c] of Object.entries(E.CARS)) {
    if (!c.tuning || typeof c.params !== 'function') continue;
    assert.equal(c.tuning.nos.items.length, 3, id); assert.equal(c.tuning.nosspurgo.items.length, 2, id);
    const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
    assert.equal(c.params(sel).sim.nosKg, 0);
    assert.equal(c.params(Object.assign({}, sel, { nos: 'b2', nosspurgo: 'spurgo' })).sim.nosKg, 10);
  }
  // a giri fissi, la coppia in più è quella dei kW del NOS
  const c = E.CARS.e36, sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  const giro = (kw) => {
    const s = new E.SupraSim(); s.setCar(Object.assign({}, c.P)); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; s.setTune(c.params(sel).sim);
    s.setIgnition(true); for (let t = 0; t < 2; t += 1 / 60) { s.setStarter(t < 1.2); s.update(1 / 60); s.events.length = 0; }
    s.shift(2); s.nosKW = kw; let v0 = 0;
    for (let t = 0; t < 3; t += 1 / 120) { s.in.thr = 1; s.update(1 / 120); s.events.length = 0; if (t < 1 / 120) v0 = s.v; }
    return s.v - v0;
  };
  const senza = giro(0), con = giro(150 * 0.7355);
  assert.ok(con > senza * 1.15, `in 3 s: senza ${senza.toFixed(1)} m/s, con 150 CV di NOS ${con.toFixed(1)}`);
});

test('NOS: SPAZIO col NOS montato, frizione su MAIUSC; fiamma a sé in effetti2d; riquadro nel gruppo NOS di Luca', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes("NightNos.tasto(nosM && k(' '))") && html.includes("nosM ? k('shift') : k(' ')"));
  assert.ok(html.indexOf('src="nos.js"') > html.indexOf('src="salute.js"') && html.indexOf('src="nos.js"') < html.indexOf('src="tachimetro.js"'));
  const fx = readFileSync(new URL('../effetti2d.js', import.meta.url), 'utf8');
  assert.ok(fx.includes('S.fxNos = function') && fx.includes("k: 'nos'"));
  const off = readFileSync(new URL('../officina.js', import.meta.url), 'utf8');
  assert.ok(off.includes("id: 'nos', nome: 'NOS'") && off.includes('NightNos.html(ctx)') && off.includes('[data-nos-colpo]'));
});

test('NOS: le bombole si vedono dietro (v0.329): una o due cunette dentro il vetro, se ne vede un quarto', () => {
  assert.equal(nosBombole(0), 0); assert.equal(nosBombole(5), 1); assert.equal(nosBombole(10), 2);
  const P1 = nosPosti(20, 60, 1), P2 = nosPosti(20, 60, 2);
  assert.equal(P1.length, 1); assert.equal(P2.length, 2);
  for (const x of [...P1, ...P2]) assert.ok(x - NOS_VISTA.w / 2 >= 20 && x + NOS_VISTA.w / 2 <= 60, 'dentro il vetro');
  assert.ok(P2[1] - P2[0] >= NOS_VISTA.w, 'due bombole affiancate, non una sopra l\'altra');
  assert.deepEqual(nosPosti(20, 24, 1), [], 'vetro troppo stretto: niente');
  assert.ok(NOS_VISTA.alt >= 0.2 && NOS_VISTA.alt <= 0.25, 'se ne vede un quarto o un quinto');
});
