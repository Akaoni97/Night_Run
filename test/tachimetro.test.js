// Il contachilometri in basso al centro (tachimetro.js, v0.264): fondo scala, LED, colori, benzina; la mappa in basso non c'è più.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { TACH, tachScala, tachLed, tachColore, tachBenzina } = require('../tachimetro.js');

test('contachilometri: fondo scala, LED accesi, colori dell\'arco e benzina a tacche', () => {
  assert.equal(tachScala(7000), 8000); assert.equal(tachScala(4500), 6000); assert.equal(tachScala(8800), 10000);
  assert.equal(tachLed(0, 8000), 0); assert.equal(tachLed(8000, 8000), TACH.seg); assert.equal(tachLed(9000, 8000), TACH.seg);
  assert.equal(tachLed(4000, 8000), TACH.seg / 2);
  const rosso = 7000 / 8000;
  assert.equal(tachColore(0.1, rosso), '#5fe3ff'); assert.equal(tachColore(0.6, rosso), '#f4f8ff');
  assert.equal(tachColore(0.8, rosso), '#ffb02e'); assert.equal(tachColore(0.9, rosso), '#ff2f45');
  const B = tachBenzina(0.5, 60); assert.equal(B.on, 5); assert.equal(B.litri, 30); assert.equal(B.riserva, false);
  assert.equal(tachBenzina(0.2, 60).riserva, true); assert.equal(tachBenzina(0, 60).on, 0);
});

test('contachilometri: caricato prima di leggibilita.js, e la mappa a barra in basso è tolta (le tappe stanno nel radar)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.indexOf('src="tachimetro.js"') > 0 && html.indexOf('src="tachimetro.js"') < html.indexOf('src="leggibilita.js"'));
  assert.ok(!html.includes('id="miniMap"') && !html.includes('renderMiniMap'));
  const radar = readFileSync(new URL('../radar.js', import.meta.url), 'utf8');
  assert.ok(radar.includes('game.polMap') && radar.includes('game.placesBetween') && radar.includes('vgGoal'));
});

test('contachilometri: spie delle mensole (prova delle lampade, regole del quadro, fari e frecce) e autonomia', () => {
  const { TACH_SPIE, tachSpie, tachAutonomia } = require('../tachimetro.js');
  const ids = TACH_SPIE.map((s) => s.id);
  // quadro spento: tutto spento; prova delle lampade: tutto acceso
  assert.ok(Object.values(tachSpie({ lit: false, prova: true })).every((v) => v === false));
  assert.ok(ids.every((id) => tachSpie({ lit: true, prova: true })[id] === true));
  // le spie del quadro (spie() di index.html), con quella che lampeggia accesa solo nel suo mezzo giro
  const spie = [{ id: 'olio', on: true }, { id: 'temp', on: true, blink: true }, { id: 'motore', on: false }];
  let on = tachSpie({ lit: true, spie, lampeggio: false, luci: 1 });
  assert.equal(on.olio, true); assert.equal(on.temp, false); assert.equal(on.motore, false);
  assert.equal(tachSpie({ lit: true, spie, lampeggio: true }).temp, true);
  // fari: di partenza anabbaglianti, spenti con luci 0, abbaglianti con luci 2 o sfanalando
  assert.equal(on.anabbaglianti, true); assert.equal(on.abbaglianti, false);
  assert.equal(tachSpie({ lit: true, luci: 0 }).anabbaglianti, false);
  assert.equal(tachSpie({ lit: true, luci: 1, flash: true }).abbaglianti, true);
  // frecce e aiuti
  on = tachSpie({ lit: true, freccia: 'R', frecciaOn: true, tc: true, launch: true });
  assert.equal(on.frecciaD, true); assert.equal(on.frecciaS, false); assert.equal(on.trc, true); assert.equal(on.abs, false); assert.equal(on.launch, true);
  // autonomia
  assert.equal(tachAutonomia(42.4, false, 386.2), '42 L · 386 KM');
  assert.equal(tachAutonomia(42, false, null), '42 L');
  assert.equal(tachAutonomia(9, true, 61), 'RIS. 9 L · 61 KM');
  assert.equal(tachAutonomia(9, true, null), 'RISERVA · 9 L');
  // il quadro dà le spie al contachilometri
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('window.nightRun.tachSpie'));
});
