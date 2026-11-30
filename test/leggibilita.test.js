// Leggibilità da pilota (leggibilita.js, v0.193): limite, barra dei giri, scelte salvate; caricato prima di leggibile.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const { LEG, legLimite, legGiri, legScelte } = createRequire(import.meta.url)(path.join(R, 'leggibilita.js'));

test('leggibilità: il cartello del limite si accende oltre il limite e diventa rosso dove scatta la multa', () => {
  assert.equal(legLimite(120, 130), 0);
  assert.equal(legLimite(130, 130), 0);
  assert.equal(legLimite(134, 130), 1);
  assert.equal(legLimite(137, 130), 2);      // speedFine di game.js: dai 137 km/h
  assert.equal(legLimite(200, 130), 2);
});

test('leggibilità: barra dei giri con la zona della cambiata e il limitatore', () => {
  assert.equal(legGiri(3000, 7000).zona, 'normale');
  assert.equal(legGiri(6000, 7000).zona, 'alto');
  assert.equal(legGiri(6700, 7000).zona, 'cambia');
  assert.equal(legGiri(6990, 7000).zona, 'taglio');
  assert.equal(legGiri(5000, 7000, true).zona, 'taglio');
  assert.equal(legGiri(9000, 7000).k, 1);
});

test('leggibilità: scelte salvate con i valori di serie, e il quadro di prima sempre disponibile', () => {
  assert.deepEqual(legScelte(null), LEG.def);
  assert.deepEqual(legScelte('{rotto'), LEG.def);
  const s = legScelte('{"tach":"vecchio","btn":"grandi","scala":1.3,"radio":"x"}');
  assert.equal(s.tach, 'vecchio'); assert.equal(s.btn, 'grandi'); assert.equal(s.scala, 1.3); assert.equal(s.radio, 'auto');
  assert.equal(legScelte({ scala: 7 }).scala, 1);
  const src = fs.readFileSync(path.join(R, 'leggibilita.js'), 'utf8');
  assert.ok(/'vecchio', 'quadranti, come prima'/.test(src), 'si torna al contachilometri di prima');
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const script = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(script.indexOf('leggibilita.js') > script.indexOf('radar.js') && script.indexOf('leggibilita.js') === script.indexOf('leggibile.js') - 1);
});

test('v0.197: telefono con l\'ora del gioco, personaggi ad alta definizione da vicino, nebbia leggera di giorno', () => {
  const tel = fs.readFileSync(path.join(R, 'telefono.js'), 'utf8');
  assert.match(tel, /G\.hour/, 'il telefono legge l\'ora del gioco');
  const pg = fs.readFileSync(path.join(R, 'personaggio.js'), 'utf8');
  assert.match(pg, /PG_HD = /); assert.match(pg, /function pgSprite\(look, pose, f, blink, light, q = 1\)/);
  const me = fs.readFileSync(path.join(R, 'meteo2d.js'), 'utf8');
  assert.match(me, /fitta = night > 0\.5 \|\| M\.horror/);
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  assert.match(html, /chiudibile\(mr, 'portavia', false\)/);
  assert.match(html, /if \(c\.offsetParent === null\) return;/);
});

test('v0.212: la zona dei comandi e la strada non si possono scorrere (la colonna in alto a sinistra non finisce sotto la barra)', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), menu = fs.readFileSync(path.join(R, 'menu.js'), 'utf8');
  assert.match(html, /^\.hud \{[^}]*overflow: clip;/m);
  assert.match(html, /^html\.game \.road \{[^}]*overflow: clip;/m);
  assert.match(menu, /const fermi = \(\) =>/);
  assert.match(menu, /function adatta\(\) \{\s*fermi\(\);/);
});
