// Il tasto DIAGNOSI (diagnosi.js, v0.313) e la presa OBD con la sua app (obd.js, v0.313).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { diagCodici, diagSalute } = require('../diagnosi.js');
const { OBD, obdFiamma } = require('../obd.js');
const leggi = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('diagnosi: auto sana a motore caldo, nessun codice', () => {
  assert.deepEqual(diagCodici({ running: true, waterT: 90, oilT: 100, egt: 600, m: { oil: 0.8, plugs: 0.9, pads: 0.7 }, tyres: [2.3, 2.3, 2.3, 2.3], dmg: 0, fuel: 0.6 }), []);
});

test('diagnosi: il botto spiega fumo e spia, i codici rossi vengono prima', () => {
  const c = diagCodici({ running: true, waterT: 90, oilT: 100, m: { oil: 0.2 }, tyres: [2.3, 1.4, 2.3, 2.3], dmg: 0.7, fuel: 0.5 });
  const id = c.map((x) => x.cod);
  assert.ok(id.includes('B1001') && id.includes('C0751') && id.includes('P0520'), id.join());
  assert.match(c.find((x) => x.cod === 'B1001').txt, /fumo dal cofano e la spia del motore/);
  for (let i = 1; i < c.length; i++) assert.ok(c[i - 1].sev >= c[i].sev, 'ordinati per gravità');
  assert.equal(c[0].sev, 2);
});

test('diagnosi: temperature e motore fuso', () => {
  assert.equal(diagCodici({ waterT: 115 })[0].cod, 'P0217');
  assert.equal(diagCodici({ waterT: 106 })[0].sev, 1);
  assert.equal(diagCodici({ egt: 1020, turbo: true })[0].cod, 'P0544');
  assert.equal(diagCodici({ m: { rotto: true } })[0].cod, 'P0000');
  const s = diagSalute({ m: { rotto: true }, dmg: 0.25, tyres: [2.3, 2.3, 2.3, 2.3] });
  assert.equal(s.motore, 0); assert.ok(Math.abs(s.carrozzeria - 0.75) < 1e-9); assert.ok(s.gomme > 0.999);
});

test('diagnosi: segnala le candele usurate quando il minimo è basso', () => {
  const d = { running: true, waterT: 90, m: { plugs: 0.35 } };
  assert.ok(!diagCodici(d).some((c) => c.cod === 'P0301'));
  const candele = diagCodici({ ...d, minimoBasso: true }).find((c) => c.cod === 'P0301');
  assert.match(candele.txt, /Minimo irregolare/);
});

test('diagnosi: il tasto ha preso il posto di MAPPA (la mappa resta sul T)', () => {
  const h = leggi('index.html');
  assert.match(h, /id="dbDiag"[^>]*>DIAGNOSI</);
  assert.ok(!h.includes('id="dbMap"') && !h.includes("$('dbMap')"));
  assert.ok(h.indexOf('<script src="diagnosi.js">') > h.indexOf('<script src="nos.js">'));
  assert.ok(h.indexOf('<script src="obd.js">') > h.indexOf('<script src="centralina.js">') || h.includes('<script src="obd.js">'));
  assert.match(leggi('diagnosi.js'), /html\.diag-on \.hud-l\{display:none/);
});

test('OBD: presa da 250 €, fiammata solo di lunghezza', () => {
  assert.equal(OBD.prezzo, 250);
  assert.deepEqual(OBD.fiamme.map((f) => f.id), ['p', 'm', 'g']);
  assert.equal(obdFiamma({}, 'supra'), 1);
  assert.equal(obdFiamma({ obd: { on: true, fiamma: { supra: 'g' } } }, 'supra'), 1.6);
  assert.equal(obdFiamma({ obd: { on: true, fiamma: { supra: 'p' } } }, 'e30'), 1, 'per auto');
  assert.match(leggi('effetti2d.js'), /scala: \(s\.fLen \|\| 1\)/);
  assert.match(leggi('index.html'), /fLen: window\.NightObd \? NightObd\.fiamma : 1/);
  assert.match(leggi('officina.js'), /\[data-ecu-obd\]/);
  assert.match(leggi('centralina.js'), /NightObd\.carta\(ctx\)/);
});

test('diagnosi (v0.318): frizione che slitta e cambio finito in ultima', () => {
  const c = diagCodici({ friz: true, frizNm: 410, finito: false });
  assert.equal(c[0].cod, 'P0811'); assert.equal(c[0].sev, 2); assert.match(c[0].txt, /410 Nm/);
  const f = diagCodici({ finito: true, finitoKmh: 258 });
  assert.equal(f[0].cod, 'P0219'); assert.match(f[0].txt, /258 km\/h/);
  assert.match(leggi('index.html'), /const rg = Math\.min\(sim\.rpm, rpmAt\(g\) \+ 150\)/, 'il cambio automatico decide sui giri della marcia');
});

test('diagnosi (v0.319): barra del rischio di rottura e codice P1300', () => {
  const { diagRischio } = require('../diagnosi.js');
  assert.deepEqual(diagRischio({ t: 10, soglia: 0 }, false, 45).oltre, false);
  assert.ok(Math.abs(diagRischio({ t: 30, soglia: 60 }, false).k - 0.5) < 1e-9);
  assert.equal(diagRischio({ t: 70, soglia: 60 }, false).oltre, true);
  assert.equal(diagRischio({ t: 70, soglia: 60 }, true).k, 0, 'con la protezione non si accumula');
  assert.ok(!diagCodici({ rischio: { k: 0.4, oltre: false } }).some((c) => c.cod === 'P1300'));
  assert.equal(diagCodici({ rischio: { k: 0.7, oltre: false } })[0].cod, 'P1300');
  assert.match(diagCodici({ rischio: { k: 1, oltre: true } })[0].tit, /oltre il limite/);
});
