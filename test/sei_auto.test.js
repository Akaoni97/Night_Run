// Le sei auto dagli sprite di Codex (v0.321): disegni, ruote misurate sui passaruota, trazione integrale, prestazioni vicine alle vere
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const src = ['dsp', 'sim', 'tuning', 'schede', 'suoni', 'cars', 'samples', 'game', 'viaggio', 'strada', 'missioni', 'valigette', 'traguardi', 'ruota', 'concessionario']
  .map((f) => readFileSync(new URL(f + '.js', root), 'utf8')).join('\n');
const { SupraSim, StreetGame, CARS, DL_CAT, GAME_TRAFFIC, VG, ST_CAT } = new Function(src + '\nreturn {SupraSim, StreetGame, CARS, DL_CAT, GAME_TRAFFIC, VG, ST_CAT};')();

const SEI = ['delta', 'escort', 'escortrs', 'fabiars', 'impreza', 'octaviars'];
const AWD = ['delta', 'escortrs', 'impreza'];

// larghezza di un PNG (intestazione IHDR) e riquadro dei pixel pieni: per le ruote basta il canale alfa della riga centrale
const pngSize = (f) => { const b = readFileSync(new URL(f, root)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('sei auto: sei disegni ciascuna, nel traffico, in una categoria e al salone', () => {
  for (const id of SEI) {
    const c = CARS[id];
    assert.ok(c && c.sprite && c.sprite.hd === 2, id);
    for (const s of ['', '_hd', '_wheel', '_wheel_hd', '_paint', '_paint_hd']) assert.ok(existsSync(new URL(`img/${id}${s}.png`, root)), `${id}${s}`);
    const [w, h] = pngSize(`img/${id}.png`), [W, H] = pngSize(`img/${id}_hd.png`);
    assert.equal(w, c.sprite.w); assert.equal(h, c.sprite.h); assert.equal(W, w * 2); assert.equal(H, h * 2);
    assert.ok(GAME_TRAFFIC.some((t) => t.vt === id), `${id} nel traffico`);
    assert.equal(Object.values(ST_CAT).flat().filter((x) => x === id).length, 1, `${id}: una categoria`);
    assert.ok(c.buy && c.buy.price > 0, `${id} in vendita`);
  }
  for (const id of ['delta', 'escortrs', 'impreza']) assert.equal(DL_CAT(id), 'sportive');
});

test('ruote: stanno nei passaruota, toccano terra dentro il disegno e il passo è in scala con le altre auto', () => {
  // px per metro del passo: le altre auto da disegno stanno tra 43 e 45 (Cinquecento 44, Punto Brasil 43,8)
  for (const id of SEI) {
    const S = CARS[id].sprite, [wW] = pngSize(`img/${id}_wheel.png`);
    assert.ok(Math.abs(wW / 2 - S.ws) < 0.6, `${id}: ws = metà della ruota`);
    assert.ok(S.wr < wW / 2 && S.wr >= wW / 2 - 2, `${id}: raggio della gomma ${S.wr} dentro il disegno della ruota ${wW}`);
    assert.ok(S.wy + S.wr <= S.h, `${id}: la gomma tocca terra dentro il disegno`);
    const ppm = (S.ax[1] - S.ax[0]) / CARS[id].P.wb;
    assert.ok(ppm > 43 && ppm < 45, `${id}: ${ppm.toFixed(1)} px/m`);
  }
});

test('niente pinze dei freni sulle sei auto (v0.322): il disegno le toglie e le altre auto non cambiano', () => {
  for (const id of SEI) assert.equal(CARS[id].sprite.noPinza, 1, id);
  for (const id of ['golf', 'panda141', 'cinquecento']) assert.ok(!CARS[id].sprite.noPinza, id);
  assert.match(readFileSync(new URL('street2d.js', root), 'utf8'), /Dp\.noPinza && !pz/);
});

test('gomme vere: raggio di rotolamento dalla misura di serie', () => {
  const r = { delta: 0.284, escort: 0.28, escortrs: 0.296, impreza: 0.301, octaviars: 0.306, fabiars: 0.287 };
  for (const [id, v] of Object.entries(r)) assert.ok(Math.abs(CARS[id].P.r - v) < 0.003, `${id}: r ${CARS[id].P.r}`);
});

test('trazione integrale solo sulle tre rally, e il resto del parco non cambia', () => {
  for (const id of SEI) assert.equal(!!CARS[id].awd, AWD.includes(id), id);
  for (const id of AWD) { assert.ok(!CARS[id].fwd && CARS[id].P.awd); assert.match(CARS[id].tag, /integrale/); }
  for (const [id, c] of Object.entries(CARS)) if (!AWD.includes(id)) assert.ok(!c.awd && !(c.P && c.P.awd), id);
  const g = new StreetGame(new SupraSim(), () => 0.5);
  g.s.carId = 'impreza'; g.applyMass();
  assert.equal(g.sim.P.awd, true);
  g.s.carId = 'golf'; g.applyMass(); assert.equal(g.sim.P.awd, false);
});

// 0-100 e velocità massima col gas a fondo e la cambiata al limitatore
function corsa(id, awd = !!CARS[id].awd) {
  const c = CARS[id], sel = {};
  for (const k of Object.keys(c.tuning || {})) sel[k] = (c.tuning[k].items || c.tuning[k])[0]?.id;
  const s = new SupraSim(); s.setCar(Object.assign({}, c.P)); Object.assign(s.P, { fwd: c.fwd, awd, rearW: c.driveW });
  s.setTune(c.params(sel).sim);
  s.setIgnition(true);
  for (let t = 0; t < 4; t += 1 / 60) { s.setStarter(t < 1.2); s.update(1 / 60); s.events.length = 0; }
  s.shift(1);
  let vmax = 0; const ng = c.P.gears.length - 1;
  for (let t = 0; t < 70; t += 1 / 60) {
    s.in.thr = 1;
    if (s.rpm > c.P.limiter - 250 && s.gear > 0 && s.gear < ng && !s.shiftSeq) s.shift(s.gear + 1);
    s.update(1 / 60); s.events.length = 0; vmax = Math.max(vmax, s.v * 3.6);
  }
  return { t100: s.best100, vmax };
}

test('prestazioni vicine a quelle vere', () => {
  // [0-100 min, max, punta min, max] (vere: Delta Evo 5,7-6,5 s e 220; Escort 1.6i 10,5 s e 187; Cosworth 6,2 s e 232;
  // Fabia RS 9,6 s e 206; 22B 5,0 s e 248; Octavia RS 7,9 s e 235)
  const att = { delta: [5.6, 7.2, 210, 240], escort: [9.3, 11.8, 172, 195], escortrs: [5.4, 6.8, 222, 245],
    fabiars: [8.4, 10.4, 192, 215], impreza: [4.4, 5.6, 232, 260], octaviars: [7.0, 8.8, 212, 240] };
  for (const [id, [a, b, c, d]] of Object.entries(att)) {
    const r = corsa(id);
    assert.ok(r.t100 > a && r.t100 < b, `${id}: 0-100 in ${r.t100?.toFixed(2)} s`);
    assert.ok(r.vmax > c && r.vmax < d, `${id}: punta ${r.vmax.toFixed(0)} km/h`);
  }
});

test('la 22B integrale parte meglio della stessa auto a trazione dietro', () => {
  assert.ok(corsa('impreza', true).t100 < corsa('impreza', false).t100 - 0.15);
});

test('il primo Autosalone vende la Delta solo coi km giusti, l\'Escort subito', () => {
  const g = new StreetGame(new SupraSim(), () => 0.5); g.startTrip(); g.s.dist = VG.stop(8).x; g.s.money = 100000;
  const sp = g.dlSpec('escort'); assert.ok(Math.abs(sp.cv - 105) <= 3, JSON.stringify(sp)); assert.equal(sp.kg, 1000);
  assert.ok(CARS.delta.buy.km > CARS.escort.buy.km);
});
