// Estetica premium: ogni icona usata in premium.css esiste in premium.js e diventa una maschera valida.
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(R, 'premium.js'), 'utf8'), css = fs.readFileSync(path.join(R, 'premium.css'), 'utf8');
const P = new Function(src + ';return { PI, piUrl, piCss, piDoc }')();

test('ogni var(--pi-...) del CSS ha la sua icona', () => {
  const usate = [...new Set([...css.matchAll(/--pi-([a-zA-Z]+)/g)].map((m) => m[1]))].filter((n) => n !== 'place');
  for (const n of usate) assert.ok(P.PI[n], 'manca l\'icona ' + n);
});
test('le icone sono svg ben chiusi e diventano url codificati', () => {
  for (const n of Object.keys(P.PI)) {
    const d = P.piDoc(n);
    assert.ok(d.startsWith('<svg') && d.endsWith('</svg>'), n);
    assert.strictEqual((d.match(/<(path|circle|rect)\b/g) || []).length, (d.match(/\/>/g) || []).length, 'elemento non chiuso in ' + n);
    assert.ok(!/class=/.test(d), 'classe rimasta in ' + n);
    assert.ok(!/[<>#"]/.test(P.piUrl(n).slice(5, -2).replace(/^"|"$/g, '')), 'url non codificato in ' + n);
  }
  assert.ok(P.piCss().includes('--p-emblem:'));
});
test('tutte le regole del CSS stanno sotto :root:not(.classico) (o sono keyframes)', () => {
  const sel = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{([^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
    .replace(/@media[^{]+\{/g, '').match(/[^{}]+(?=\{)/g).map((s) => s.trim()).filter(Boolean);
  for (const s of sel) for (const part of s.split(',')) assert.ok(/^:root[.:]/.test(part.trim()), 'regola fuori dal premium: ' + part.trim());
});

// v0.211: interfaccia Racing pixel (pixel.css, html.pixel). Regole tutte sotto :root.pixel:not(.classico), icone esistenti,
// caratteri a pixel dichiarati nei caratteri locali e caricati dopo premium.css, tre scelte nell'interruttore.
const pcss = fs.readFileSync(path.join(R, 'pixel.css'), 'utf8');
test('Racing pixel: tutte le regole stanno sotto :root.pixel:not(.classico) (o sono keyframes)', () => {
  const sel = pcss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{([^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
    .replace(/@media[^{]+\{/g, '').match(/[^{}]+(?=\{)/g).map((s) => s.trim()).filter(Boolean);
  assert.ok(sel.length > 80, 'poche regole: ' + sel.length);
  for (const s of sel) for (const part of s.split(',')) assert.ok(/^:root\.pixel:not\(\.classico\)/.test(part.trim()), 'regola fuori dal Racing pixel: ' + part.trim());
  for (const n of new Set([...pcss.matchAll(/--pi-([a-zA-Z]+)/g)].map((m) => m[1]))) assert.ok(P.PI[n], 'manca l\'icona ' + n);
  const fonts = fs.readFileSync(path.join(R, 'vendor/fonts/fonts.css'), 'utf8');
  for (const f of ['Pixelify Sans', 'Silkscreen', 'VT323']) {
    assert.ok(fonts.includes(`font-family: '${f}'`), 'manca il carattere ' + f);
    for (const m of fonts.split('@font-face').filter((b) => b.includes(`'${f}'`))) assert.ok(fs.existsSync(path.join(R, 'vendor/fonts', m.match(/url\(([^)]+)\)/)[1])), 'file mancante per ' + f);
  }
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  assert.ok(html.indexOf('href="pixel.css"') > html.indexOf('href="premium.css"'), 'pixel.css va caricato dopo premium.css');
  for (const v of ['pixel', 'street', 'classico']) assert.ok(src.includes(`data-v="${v}"`), 'manca la scelta ' + v);
});
