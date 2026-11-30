// Le classifiche online (classifiche.js, v0.215): soprannome, record possibili, cosa si manda, richieste a Supabase,
// limiti uguali tra gioco e database, permessi del database, eccezione di rete del programma per Windows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const C = createRequire(import.meta.url)(path.join(R, 'classifiche.js'));

test('classifiche: soprannome pulito, record possibili, solo i miglioramenti partono', () => {
  assert.equal(C.clNome('  Nico  la   Volpe '), 'Nico la Volpe');
  assert.equal(C.clNome('<b>x</b>'), 'bxb');
  assert.equal(C.clNome('a'), '');
  assert.equal(C.clNome('Supercalifragilistico'), 'Supercalifragili');
  assert.ok(C.clValido('vmax', 250)); assert.ok(!C.clValido('vmax', 999)); assert.ok(!C.clValido('m400', 3)); assert.ok(!C.clValido('km', NaN));
  const g = { s: { far: 123456, dist: 120000, stat: { vmax: 251.4 }, rec: { m400: 12.345 }, vg: { casino: { best: 5000 } } } };
  assert.deepEqual(C.clRecordDi(g), { km: 123.5, vmax: 251, m400: 12.35, casino: 5000 });
  const da = C.clDaMandare({ km: 123.5, vmax: 251, m400: 12.35 }, { km: 100, vmax: 260, m400: 13 });
  assert.deepEqual(da, [{ cat: 'km', valore: 123.5 }, { cat: 'm400', valore: 12.35 }], 'la velocità non è migliorata, il 400 m sì (tempo più basso)');
});

test('classifiche: le richieste a Supabase (scrivere, leggere in ordine, contare chi sta davanti)', () => {
  const cfg = { url: 'https://abc.supabase.co/', chiave: 'K', versione: 'v0' };
  const w = C.clRichiestaInvio(cfg, { id: 'u', tag: 'abc123', nome: 'Nico', auto: 'V40' }, [{ cat: 'km', valore: 10 }]);
  assert.equal(w.url, 'https://abc.supabase.co/rest/v1/record'); assert.equal(w.opt.method, 'POST'); assert.equal(w.opt.headers.apikey, 'K');
  assert.deepEqual(JSON.parse(w.opt.body), [{ giocatore: 'u', tag: 'abc123', nome: 'Nico', cat: 'km', valore: 10, auto: 'V40', versione: 'v0' }]);
  assert.match(C.clRichiestaLettura(cfg, 'vmax', 20).url, /classifica\?.*cat=eq\.vmax&order=valore\.desc.*limit=20/);
  assert.match(C.clRichiestaLettura(cfg, 'm400', 20).url, /order=valore\.asc/);
  assert.match(C.clRichiestaPosizione(cfg, 'm400', 12.5).url, /valore=lt\.12\.5/);
  assert.equal(C.clNumeroDa('*/42'), 42); assert.equal(C.clNumeroDa(''), null);
  assert.equal(C.CL.url, '', 'finché il proprietario non crea il progetto il gioco non chiama nessuno');
});

test('classifiche: i limiti del gioco sono quelli del database, che fa solo aggiungere e leggere; Windows apre solo Supabase', () => {
  const sql = fs.readFileSync(path.join(R, 'strumenti/classifiche.sql'), 'utf8');
  for (const c of C.CL_CAT) assert.ok(sql.includes(`(cat = '${c.id}' and valore between ${c.min} and ${c.max})`), `limiti di ${c.id}`);
  assert.match(sql, /enable row level security/); assert.match(sql, /for insert to anon/); assert.doesNotMatch(sql, /for (update|delete)/);
  assert.match(sql, /grant select on public\.classifica to anon/);
  const main = fs.readFileSync(path.join(R, 'desktop/main.js'), 'utf8');
  const re = new RegExp(/const CLASSIFICHE = \/(.+)\/;/.exec(main)[1]);
  assert.ok(re.test('https://abcd1234.supabase.co/rest/v1/record'));
  for (const u of ['https://example.com/', 'http://abcd.supabase.co/rest/v1/x', 'https://abcd.supabase.co.evil.com/rest/v1/', 'https://abcd.supabase.co/auth/v1/']) assert.ok(!re.test(u), u);
});
