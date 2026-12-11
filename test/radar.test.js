// Il radar delle corsie (radar.js, v0.192): corsia libera o occupata, tempo all'urto con chi sta davanti, colore per velocità.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../radar.js', import.meta.url), 'utf8');
const { RAD, radCorsiaLibera, radTtc, radColore, radPortata, radTacche } = new Function(src + ';return { RAD, radCorsiaLibera, radTtc, radColore, radPortata, radTacche };')();
const Z = { 1: 3.5, 2: 0, 3: -3.5 }, zOf = (l) => Z[l] ?? 0;
const auto = (rel, lane, v, extra) => Object.assign({ kind: 'traffic', x: 1000 + rel, lane, v, len: 4.4 }, extra);

test('radar: corsia occupata da chi ti sta accanto o arriva forte da dietro, libera se è lontano o più lento dietro', () => {
  const v = 30;
  assert.equal(radCorsiaLibera([auto(-2, 2, 30)], 1000, v, 2, zOf), false, 'angolo cieco');
  assert.equal(radCorsiaLibera([auto(-40, 2, 45)], 1000, v, 2, zOf), false, 'arriva da dietro a +54 km/h');
  assert.equal(radCorsiaLibera([auto(-40, 2, 25)], 1000, v, 2, zOf), true, 'dietro e più lento');
  assert.equal(radCorsiaLibera([auto(60, 2, 30)], 1000, v, 2, zOf), true, 'lontano davanti');
  assert.equal(radCorsiaLibera([auto(-2, 3, 30)], 1000, v, 2, zOf), true, 'nell\'altra corsia');
  assert.equal(radCorsiaLibera([auto(-2, 0, 0, { still: true })], 1000, v, 1, zOf), true, 'la corsia d\'emergenza non conta');
});

test('radar: tempo all\'urto con chi sta davanti nella tua corsia, avviso solo se ti avvicini', () => {
  const T = radTtc([auto(60, 1, 10), auto(20, 2, 0)], 1000, 30, Z[1], zOf);
  assert.ok(T && Math.abs(T.gap - (60 - (4.4 + 4.5) / 2)) < 1e-9);
  assert.ok(Math.abs(T.ttc - T.gap / 20) < 1e-9);
  assert.ok(T.ttc < RAD.ttcGiallo && T.ttc > RAD.ttcRosso);
  assert.equal(radTtc([auto(40, 1, 35)], 1000, 30, Z[1], zOf).ttc, Infinity, 'davanti più veloce: nessun urto');
  assert.equal(radTtc([auto(-10, 1, 0)], 1000, 30, Z[1], zOf), null, 'dietro non conta');
  assert.equal(radColore(50, 15, 30), 'lento'); assert.equal(radColore(-30, 40, 30), 'veloce'); assert.equal(radColore(20, 31, 30), 'pari');
});

test('radar (v0.193): la portata segue la velocità, le tacche seguono la portata', () => {
  const lento = radPortata(10), medio = radPortata(130 / 3.6), forte = radPortata(220 / 3.6);
  assert.equal(lento.a, RAD.portata.aMin); assert.equal(forte.a, RAD.portata.aMax);
  assert.ok(medio.a > lento.a && medio.a < forte.a, `a 130 km/h ${medio.a} m davanti`);
  assert.ok(lento.da <= -60 && forte.da >= -RAD.portata.dMax && forte.da < lento.da, 'dietro vede di più quando si va forte');
  assert.deepEqual(radTacche(-60, 120), [-50, 50, 100]);
  assert.deepEqual(radTacche(-115, 320), [-100, -50, 100, 200, 300]);
  // il tempo all'urto vede anche oltre i 200 m di prima
  const T = radTtc([auto(260, 2, 10)], 1000, 60, 0, zOf);
  assert.ok(T && T.gap > 250);
});

test('radar: la strada avanti scrive prima la meta, poi la polizia vicina, poi i locali una volta ciascuno (v0.264)', () => {
  const { radProssimi } = new Function(src + ';return { radProssimi };')();
  const d = 1000, voci = [
    { x: 900, t: 'posto', id: 'fuel' },                 // dietro: non conta
    { x: 1400, t: 'posto', id: 'fuel' }, { x: 1600, t: 'posto', id: 'fuel' }, { x: 1800, t: 'posto', id: 'bar' },
    { x: 1200, t: 'pol', id: 'velox' }, { x: 3200, t: 'meta', id: 'meta' }];
  const L = radProssimi(voci, d, 4);
  assert.deepEqual(L.map((v) => v.t + ':' + v.x), ['meta:3200', 'pol:1200', 'posto:1400', 'posto:1800']);
  assert.equal(radProssimi([{ x: d + RAD.strada.lontano + 100, t: 'pol', id: 'velox' }], d).length, 0, 'polizia troppo lontana');
});

test('radar: entro 300 m evidenzia l’uscita della missione, altrimenti quella più vicina', () => {
  const { radUscita } = new Function(src + ';return { radUscita };')();
  const bar = { x: 1100, t: 'posto' }, fuel = { x: 1300, t: 'posto' }, meta = { x: 1300, t: 'meta' };
  const voci = [fuel, bar, meta, { x: 900, t: 'posto' }];
  assert.equal(radUscita(voci, 1000), fuel);
  assert.equal(radUscita(voci, 999), bar);
  assert.equal(radUscita(voci, 1301), null);
});
