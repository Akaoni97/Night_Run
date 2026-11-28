// Effetti della schermata principale (titolo_fx.js, v0.191): caricato dopo titolo_vivo.js, solo CSS e una copia del titolo;
// e sotto il titolo il gioco non disegna la strada (index.html: `sottoTitolo`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
test('titolo_fx.js viene dopo titolo_vivo.js e non disegna a ogni fotogramma; la strada non si disegna sotto il titolo', () => {
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const script = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(script[script.indexOf('titolo_vivo.js') + 1], 'titolo_fx.js');
  const src = fs.readFileSync(path.join(R, 'titolo_fx.js'), 'utf8');
  assert.ok(!/getContext\('2d'\)[\s\S]*requestAnimationFrame\(\s*disegna/.test(src), 'niente disegno a ogni fotogramma');
  assert.ok(/prefers-reduced-motion/.test(src), 'rispetta il movimento ridotto');
  assert.ok(/sottoTitolo[\s\S]{0,120}if \(!sottoTitolo\) garage\.update/.test(html), 'sotto il titolo niente disegno della strada');
});
