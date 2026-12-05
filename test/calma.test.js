// Avvisi uno alla volta (leggibile.js, v0.250): NightCalma.occupato dice se a schermo c'è già una scritta da leggere
// (striscia gialla, avviso a destra, avviso del telefono, pensiero), così telefono e pensieri aspettano il loro turno.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../leggibile.js', import.meta.url), 'utf8');

test('calma: occupato solo quando c’è davvero una scritta, e chi chiede non aspetta se stesso', () => {
  const el = { msg: { classList: { contains: () => false }, textContent: '' }, toasts: { children: [] } };
  const tel = { style: { opacity: '0' } };
  const win = { nightRun: { game: { thought: null } }, innerHeight: 720 };
  const doc = { createElement: () => ({}), head: { appendChild() {} }, getElementById: (id) => el[id] || null, querySelector: () => tel };
  new Function('window', 'document', 'setInterval', 'getComputedStyle', src)(win, doc, () => 0, () => ({}));
  const C = win.NightCalma;
  assert.equal(C.occupato(), false);
  el.msg.classList.contains = (c) => c === 'show'; el.msg.textContent = 'Benzina bassa';
  assert.equal(C.occupato(), true); assert.equal(C.occupato('msg'), false);
  el.msg.classList.contains = () => false; tel.style.opacity = '1';
  assert.equal(C.occupato(), true); assert.equal(C.occupato('tel'), false);
  tel.style.opacity = '0'; win.nightRun.game.thought = { left: 3 };
  assert.equal(C.occupato(), true); assert.equal(C.occupato('pens'), false);
  win.nightRun.game.thought.left = 0; el.toasts.children = [{}];
  assert.equal(C.occupato('tel'), true);
});
