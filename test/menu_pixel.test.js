// Menu «Racing pixel» (v0.213): le pagine del menu rifatte nello stile del gioco (menu_pixel.css) con le icone a pixel (menu_pixel.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const M = createRequire(import.meta.url)(path.join(R, 'menu_pixel.js'));
const prem = fs.readFileSync(path.join(R, 'premium.js'), 'utf8');
const piNomi = new Set([...prem.slice(prem.indexOf('const PI_PIXEL'), prem.indexOf('function pixelPath')).matchAll(/^\s+([a-z]+):/gm)].map((m) => m[1]));

test('menu pixel: ogni icona è uno sprite 10×10 e ogni nome usato esiste (qui o in premium.js)', () => {
  for (const [n, s] of Object.entries(M.MP_PIXEL)) {
    const righe = s.split(' ');
    assert.equal(righe.length, 10, `${n}: 10 righe`);
    for (const r of righe) assert.match(r, /^[.#+]{10}$/, `${n}: riga «${r}»`);
    assert.match(M.mpSvg(n), /^<svg[^>]+crispEdges/);
  }
  const usati = [...M.MP_TITOLI, ...M.MP_STAT, ...M.MP_SERVIZI, ...M.MP_TELE].map((x) => x[1]).concat(Object.values(M.MP_IMPOSTA));
  for (const n of usati) assert.ok(M.MP_PIXEL[n] || piNomi.has(n), `icona ${n} mancante`);
  assert.equal(M.mpScegli('Ore al volante', M.MP_STAT), 'clock');
  assert.equal(M.mpScegli('Tagliando: olio e filtro', M.MP_SERVIZI), 'drop');
  assert.equal(M.mpScegli('Limitatore e launch di serie', M.MP_TITOLI), 'launch');
  assert.equal(M.mpScegli('', M.MP_STAT), null);
});

test('menu pixel: tutte le regole stanno sotto il tema Racing pixel, i fogli e lo script sono caricati dopo pixel.css e menu.js', () => {
  const css = fs.readFileSync(path.join(R, 'menu_pixel.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const regole = css.replace(/@media[^{]+\{/g, '').split('}').map((r) => r.split('{')[0].trim()).filter((sel) => sel && !/^[\d%]/.test(sel));
  for (const sel of regole) for (const parte of sel.split(',').map((x) => x.trim()).filter(Boolean)) {
    if (parte === '.mpi') continue;                          // fuori dal tema le icone sono nascoste
    assert.ok(parte.startsWith(':root.pixel:not(.classico) .gamemenu'), `regola fuori dal tema: ${parte}`);
  }
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  assert.ok(html.indexOf('href="menu_pixel.css"') > html.indexOf('href="pixel.css"'));
  assert.ok(html.indexOf('src="menu_pixel.js"') > html.indexOf('src="menu.js"'));
  // le icone non sono <i>: chi disegna le barre dei servizi prende il primo <i> del riquadro
  assert.match(fs.readFileSync(path.join(R, 'menu_pixel.js'), 'utf8'), /createElement\('mp-i'\)/);
});
