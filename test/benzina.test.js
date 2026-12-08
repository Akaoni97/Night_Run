// Serbatoio maggiorato da Luca (benzina.js, v0.315) e controllo del consumo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js', 'benzina.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { SupraSim, CARS, BENZ_SERBATOIO, benzSerbatoio }')();

test('serbatoio: reparto su tutte le auto, prezzi in salita, tankK nei parametri', () => {
  let n = 0;
  for (const [id, c] of Object.entries(E.CARS)) {
    if (!c.tuning || typeof c.params !== 'function') continue;
    n++;
    const it = c.tuning.serbatoio.items;
    assert.equal(it.length, 4, id); assert.equal(it[0].price, 0);
    for (let i = 1; i < it.length; i++) assert.ok(it[i].price > it[i - 1].price && it[i].sim.tankK > it[i - 1].sim.tankK, id);
  }
  assert.ok(n > 20);
  assert.equal(E.benzSerbatoio('rally'), 1.7); assert.equal(E.benzSerbatoio('boh'), 1);
});

test('serbatoio: più litri, i litri che hai restano quelli, il pieno pesa di più', () => {
  const c = E.CARS.golf, s = new E.SupraSim();
  const sel = (t) => Object.assign(Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id])), { serbatoio: t });
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel('oem')).sim);
  const base = s.P.tank; s.fuel = 0.5; const litri = s.fuel * s.P.tank, m0 = s.massNow();
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel('endurance')).sim);
  assert.equal(s.P.tank, base * 2);
  assert.ok(Math.abs(s.fuel * s.P.tank - litri) < 0.01, 'stessi litri dopo il cambio');
  assert.ok(Math.abs(s.massNow() - m0) < 0.5, 'stessa benzina, stesso peso');
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel('endurance')).sim);
  assert.ok(Math.abs(s.fuel * s.P.tank - litri) < 0.01, 'riapplicare non toglie benzina');
  s.fuel = 1; assert.ok(s.massNow() > m0 + base * 0.74, 'il pieno grande pesa');
});
