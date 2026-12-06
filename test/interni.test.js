import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src = readFileSync(new URL('../interni.js', import.meta.url), 'utf8');

function scena() {
  const box = { hidden: true };
  const ctx = new Proxy({}, { get: (_, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {} });
  const canvas = () => ({ width: 0, style: {}, addEventListener() {}, getContext: () => ctx,
    getBoundingClientRect: () => ({ width: 640, height: 360, left: 0, top: 0 }) });
  let cv, id = 0;
  const stage = { querySelector: () => null, insertBefore: (x) => { cv = x; }, appendChild() {} };
  const frames = new Map(), warnings = [];
  const I = { id: 'meet', phase: 'shop' };
  const game = { inside: I };
  const window = { nightRun: { game }, addEventListener() {} };
  runInNewContext(src, { window, performance: { now: () => 6000 },
    console: { warn: (...a) => warnings.push(a) },
    document: { createElement: canvas, getElementById: (s) => s === 'roadStage' ? stage : box },
    requestAnimationFrame: (fn) => { frames.set(++id, fn); return id; },
    cancelAnimationFrame: (n) => frames.delete(n),
  });
  const NI = window.NightInterni;
  NI.SCENE.meet = { static() {}, dyn() {}, grade: '0,0,0', gradeA: 0 };
  return { NI, game, I, warnings, frames, cv: () => cv, tick: () => {
    const entry = frames.entries().next().value;
    if (entry) { frames.delete(entry[0]); entry[1](6100); }
  } };
}

test('la scena del locale lascia libera la strada appena il gioco è fuori, anche senza close()', () => {
  const s = scena(); assert.equal(s.NI.open(s.I), true); s.tick();
  s.game.inside = null; s.tick();
  assert.equal(s.NI.current, null); assert.equal(s.NI.covers, false);
  assert.equal(s.cv().style.pointerEvents, 'none'); assert.equal(s.cv().style.visibility, 'hidden');
  assert.equal(s.frames.size, 0);
});

test('un errore del ritrovo libera la strada e non riapre il canvas nella stessa visita', () => {
  const s = scena();
  s.NI.SCENE.meet.dyn = () => { throw Error('sprite in errore'); };
  assert.equal(s.NI.open(s.I), true); s.tick();
  assert.equal(s.warnings.length, 1); assert.equal(s.NI.current, null);
  assert.equal(s.cv().style.pointerEvents, 'none'); assert.equal(s.NI.open(s.I), false);
  s.NI.close(); s.game.inside = { ...s.I }; s.NI.SCENE.meet.dyn = () => {};
  assert.equal(s.NI.open(s.game.inside), true); s.tick(); assert.equal(s.NI.current, 'meet');
});

test('un guasto nel fondale del Ritrovo non impedisce di aprire il pannello', () => {
  const s = scena();
  s.NI.SCENE.meet.static = () => { throw Error('fondale in errore'); };
  assert.equal(s.NI.open(s.I), false); assert.equal(s.warnings.length, 1);
  assert.equal(s.NI.current, null); assert.equal(s.frames.size, 0);
});

test('l’uscita lascia passare il puntatore durante la dissolvenza', () => {
  const s = scena(); s.NI.open(s.I); for (let i=0;i<20;i++) s.tick();
  s.I.phase = 'out'; s.NI.close();
  assert.equal(s.cv().style.pointerEvents, 'none'); assert.equal(s.NI.covers, false);
  s.tick(); assert.equal(s.NI.current, 'meet');
  for (let i=0;i<19;i++) s.tick();
  assert.equal(s.NI.current, null); assert.equal(s.frames.size, 0);
});

test('auto in scena: vano, ruote a misura e poi solo il bordo metallico', () => {
  const calls = [], s = scena();
  const g = {
    save() {}, restore() {}, drawImage: (...a) => calls.push(['draw', ...a]), beginPath() {},
    moveTo() {}, arc: (...a) => calls.push(['arc', ...a]), clip: () => calls.push(['clip']),
  };
  const border = { name: 'solo lamiera' }, bodyHD = { name: 'carrozzeria e vano', _bordoRuote: border };
  const wheel = { width: 30 }, wheelHD = { width: 60, _hd: 2 };
  const spr = { width: 200, height: 75, hd2: bodyHD, wheelImg: wheel, wheelHd: wheelHD };
  const geo = { ax: [40,160], wy: 59, wr: 15, scalaRuota: 0.9 };
  s.NI.kit.autoScena(g, spr, geo, 12, 4, .5, { wheelTop: 7 });
  const images = calls.filter(c => c[0] === 'draw');
  assert.deepEqual(images.map(c => c[1]), [bodyHD, wheelHD, wheelHD, border]);
  assert.deepEqual(images[0].slice(2), [12,4,100,37.5]);
  assert.deepEqual(images[1].slice(2), [25.25,29.75,13.5,13.5], 'mozzo a quota indipendente dalla scocca, diametro non raddoppiato');
  assert.deepEqual(images[2].slice(2), [85.25,29.75,13.5,13.5], 'seconda ruota sul suo asse');
  assert.equal(calls.findIndex(c => c[0] === 'clip'),calls.length-2);
});
