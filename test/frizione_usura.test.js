// La frizione che si consuma (frizione.js, v0.320).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { FRIZ, frizCap, frizPasso } = require('../frizione.js');
const dir = new URL('../', import.meta.url);
const E = new Function(['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n') + ';return { SupraSim, CARS }')();

test('frizione: regge come nuova fino al 60 %, poi sempre meno fino al 30 %', () => {
  assert.equal(frizCap(1), 1); assert.equal(frizCap(0.6), 1);
  assert.ok(frizCap(0.3) < 1 && frizCap(0.3) > FRIZ.minCap);
  assert.equal(frizCap(0), FRIZ.minCap);
  // 66 kW di slittamento (V40 da 467 CV con la frizione di serie) la consumano in circa 2 minuti
  let v = 1, t = 0; while (v > 0 && t < 600) { v = frizPasso(v, 66, 0.5); t += 0.5; }
  assert.ok(t > 100 && t < 160, `${t} s`);
  assert.equal(frizPasso(0.5, 0, 10), 0.5, 'senza slittare non si consuma');
});

test('frizione: consumata in sim.js la macchina spinge meno', () => {
  const c = E.CARS.golf, sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  const giro = (k) => {
    const s = new E.SupraSim(); s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; s.frizK = k; s.cfg.tc = true;
    const H = 1 / 240; s.setIgnition(true); for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); } s.shift(1);
    let box = 0; for (let t = 0; t < 12; t += H) { s.in.thr = 1; box -= H; const P = s.P, g = s.gear, rpmAt = (n) => Math.abs(s.wo * s.ratio(n)) * 9.5493; if (box <= 0 && !s.shiftSeq && g >= 1 && g < P.gears.length - 1 && Math.min(s.rpm, rpmAt(g) + 150) > P.limiter * 0.93 && s.shift(g + 1)) box = 0.7; s.update(H); s.events.length = 0; }
    return s.v * 3.6;
  };
  const nuova = giro(1), bruciata = giro(frizCap(0.02));
  assert.ok(bruciata < nuova * 0.85, `nuova ${nuova.toFixed(0)} km/h, bruciata ${bruciata.toFixed(0)} km/h`);
});

test('frizione: servizio da Nico, codice in DIAGNOSI, tasti in Sviluppatori', () => {
  const leggi = (f) => readFileSync(new URL(f, dir), 'utf8');
  assert.equal(FRIZ.servizio.id, 'friz');
  assert.match(leggi('sim.js'), /P\.clutchMax \* \(this\.frizK \?\? 1\)/);
  assert.match(leggi('diagnosi.js'), /add\('P0810'/);
  assert.match(leggi('sviluppatori.js'), /devFrizGiu/);
  assert.ok(leggi('index.html').includes('<script src="frizione.js">'));
});
