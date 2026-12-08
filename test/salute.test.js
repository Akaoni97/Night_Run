// La salute del motore (salute.js, v0.292): calore a strati (acqua, olio, scarico/turbina), usura che cresce solo
// oltre le soglie, guai leggeri; i due manometrini del contachilometri e il mini acceleratore a sinistra.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { SAL, salStress, salSev, salDanno, salProblemi } = require('../salute.js');
const { TACH_SPIE, TACH_MANO, TACH_POSTI, tachManoPosti, tachSpie } = require('../tachimetro.js');
const { gasPasso } = require('../gaspedale.js');

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { CARS, SupraSim }')();
const H = 1 / 120;

test('salute: stress, gravità, danno solo oltre soglia e problemi dal peggiore', () => {
  assert.equal(salStress(200, 200), 0); assert.equal(salStress(220, 200), 0);          // fino a +15 % niente
  assert.ok(salStress(400, 200) > 0.4 && salStress(400, 200) <= SAL.stress.max);
  assert.equal(salStress(5000, 100), SAL.stress.max);
  assert.equal(salSev(90, 104, 118), 0); assert.equal(salSev(118, 104, 118), 1); assert.ok(Math.abs(salSev(111, 104, 118) - 0.5) < 1e-9);
  assert.equal(salDanno(100, 112, 80), 0); assert.ok(salDanno(125, 112, 80) > 0);
  assert.ok(salDanno(130, 112, 80) > salDanno(120, 112, 80));
  assert.deepEqual(salProblemi({ waterT: 90, oilT: 100, egt: 600 }), []);
  const p = salProblemi({ waterT: 117, oilT: 125, egt: 1000 });
  assert.equal(p.length, 3); assert.ok(p[0].sev >= p[1].sev && p[1].sev >= p[2].sev);
  // v0.301: i pezzi rovinati non accendono l'allarme delle temperature a motore freddo (lo dicono spie e messaggi)
  assert.deepEqual(salProblemi({ waterT: 81, oilT: 90, egt: 281, turbo: true, testata: 0.2, turbina: 0.1 }), []);
});

// fatt = quante volte i CV di serie fa il motore (il radiatore di serie è fatto per P0 = potenza di serie)
function guida(fatt, sec, coolW = 1, coolO = 1) {
  const s = new E.SupraSim(), c = E.CARS.e36;
  const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  s.setCar(Object.assign({}, c.P)); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; s.setTune(Object.assign(c.params(sel).sim, { coolW, coolO }));
  s.saluteP0 = s.estimatePeak().cv * 0.7355 / fatt; s.saluteStress = fatt > 1 ? 2 : 0; s.setIgnition(true);
  for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); s.events.length = 0; }
  s.waterT = 90; s.oilT = 95; s.shift(1); let max = 0;
  for (let t = 0; t < sec; t += H) {
    const P = s.P, g = s.gear, kmh = s.v * 3.6; s.in.thr = 1; s.in.brake = kmh > 200 ? 0.5 : 0;   // tavoletta, frenando per restare in tiro
    if (g >= 1 && g < 5 && !s.shiftSeq && s.rpm > P.limiter * 0.92) s.shift(g + 1);
    s.update(H); s.events.length = 0; max = Math.max(max, s.waterT);
  }
  return { acqua: max, olio: s.oilT, egt: s.egt, s };
}

test('salute: di serie a gas pieno resta tranquilla, un motore tirato oltre il doppio scalda in un paio di minuti', () => {
  const a = guida(1, 120), b = guida(2.5, 120);
  assert.ok(a.acqua < SAL.acqua.avviso, `di serie acqua ${a.acqua.toFixed(1)}`);
  assert.ok(b.acqua > SAL.acqua.avviso, `tirato acqua ${b.acqua.toFixed(1)}`);
  assert.ok(b.egt > a.egt + 100, `scarico ${a.egt.toFixed(0)} → ${b.egt.toFixed(0)}`);
});

test('manometrini (v0.298): tutti fissi e in vista, acqua e olio a sinistra, pressione olio, scarico e turbo a destra', () => {
  const t = tachManoPosti(true), a = tachManoPosti(false);
  assert.deepEqual(t.sx.map((m) => m.id), ['acqua', 'olioT']);
  assert.deepEqual(t.dx.map((m) => m.id), ['oilP', 'egt', 'boost']);
  assert.deepEqual(a.dx.map((m) => m.id), ['oilP', 'egt'], 'senza turbo niente pressione');
  // niente si accavalla: manometrini (raggio 18), benzina, limite e riquadro della marcia ben distanziati
  const xs = [TACH_POSTI.limite, TACH_POSTI.benzina, ...t.sx.map((m) => m.x)];
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 40, 'sinistra ' + xs);
  const dx = t.dx.map((m) => m.x); for (let i = 1; i < dx.length; i++) assert.ok(dx[i] - dx[i - 1] >= 40, 'destra ' + dx);
  assert.ok(dx[dx.length - 1] + 18 < TACH_POSTI.marcia.x - TACH_POSTI.marcia.w / 2, 'la marcia ha il suo posto');
  // le posizioni sono sempre le stesse (niente rotazione)
  assert.deepEqual(tachManoPosti(true), t);
  for (const id of ['boost', 'acqua', 'olioT', 'oilP', 'egt']) assert.ok(TACH_MANO[id]);
  // la spia della turbina sulla mensola di sinistra
  assert.ok(TACH_SPIE.some((x) => x.id === 'turbo'));
  assert.equal(tachSpie({ lit: true, spie: [{ id: 'turbo', on: true }] }).turbo, true);
});

test('mini acceleratore: passi da 5, tra 5 e 100, e W segue la % scelta', () => {
  assert.equal(gasPasso(100, 1), 100); assert.equal(gasPasso(100, -1), 95); assert.equal(gasPasso(5, -1), 5);
  assert.equal(gasPasso(50, 0, 0.81), 80); assert.equal(gasPasso(50, 0, 0), 5); assert.equal(gasPasso(50, 0, 1), 100);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('window.NR_GAS') && html.indexOf('src="gaspedale.js"') > html.indexOf('src="tachimetro.js"'));
  assert.ok(html.indexOf('src="salute.js"') > html.indexOf('src="game.js"'));
});

test('manometrini: accensione 0 → massimo → 0 → valore e cambio di grandezza che si spegne e si riaccende (v0.293)', () => {
  const { tachManoPasso, tachManoFraz } = require('../tachimetro.js');
  const s = {}, dt = 1 / 60; let t = 0, P, fmax = 0;
  for (; t < 1.5; t += dt) { P = tachManoPasso(s, 'acqua', t, dt, 0.4, t / 1.5); fmax = Math.max(fmax, P.f); }
  assert.ok(fmax > 0.98 && P.f < 0.05, `giro di prova: max ${fmax}, fine ${P.f}`);
  P = tachManoPasso(s, 'acqua', t, dt, 0.4, -1); assert.ok(P.f < 0.1);            // non salta al valore
  for (let i = 0; i < 180; i++) { t += dt; P = tachManoPasso(s, 'acqua', t, dt, 0.4, -1); }
  assert.ok(Math.abs(P.f - 0.4) < 0.02 && P.luce === 1);
  // cambio: si spegne, poi la nuova grandezza riparte da 0 e risale
  const luci = []; let id2 = null, fDopo = null;
  for (let i = 0; i < 90; i++) { t += dt; P = tachManoPasso(s, 'olioT', t, dt, 0.7, -1); luci.push(P.luce); if (P.id === 'olioT' && id2 === null) { id2 = i; fDopo = P.f; } }
  assert.ok(Math.min(...luci) < 0.05 && luci[luci.length - 1] === 1);
  assert.ok(id2 > 10 && fDopo < 0.1, `cambia dopo ${id2} fotogrammi, lancetta ${fDopo}`);
  assert.equal(tachManoFraz('acqua', 40), 0); assert.equal(tachManoFraz('acqua', 130), 1);
});

test('sintomi senza protezione (v0.298): acqua −10 %, turbina −20 % (aspirato −10 %), insieme −30 %, olio −5 %', () => {
  const { salSintomi } = require('../salute.js');
  const ok = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} invece di ${b}`);
  ok(salSintomi({ waterT: 95, oilT: 110, egt: 700, turbo: true }).pw, 1);
  ok(salSintomi({ waterT: 115, oilT: 110, egt: 700, turbo: true }).pw, 0.9);
  ok(salSintomi({ waterT: 95, oilT: 110, egt: 1050, turbo: true }).pw, 0.8);
  ok(salSintomi({ waterT: 115, oilT: 110, egt: 1050, turbo: true }).pw, 0.7);
  ok(salSintomi({ waterT: 95, oilT: 110, egt: 1050, turbo: false }).pw, 0.9);
  ok(salSintomi({ waterT: 95, oilT: 140, egt: 700, turbo: false }).pw, 0.95);
  const m = salSintomi({ waterT: 107.5, oilT: 110, egt: 700, turbo: true }); assert.ok(m.acqua > 0.4 && m.acqua < 0.6);
  // la protezione interviene prima del danno
  assert.ok(SAL.protezione.acqua < SAL.acqua.danno && SAL.protezione.olio < SAL.olio.danno && SAL.protezione.egt < SAL.egt.danno);
});

test('protezione motore: carta nella Centralina di Luca, clic passato a centralina.js, collettori e vapore dal cofano disegnati', () => {
  const cen = readFileSync(new URL('../centralina.js', import.meta.url), 'utf8'), off = readFileSync(new URL('../officina.js', import.meta.url), 'utf8');
  assert.ok(cen.includes('data-ecu-prot') && cen.includes('NightSalute.protCambia'));
  assert.ok(off.includes('[data-ecu-prot]'));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), fx = readFileSync(new URL('../effetti2d.js', import.meta.url), 'utf8');
  assert.ok(html.includes('NightSalute.collettori') && html.includes('fumoCofano') && html.includes('NightSalute.suono'));
  assert.ok(fx.includes('s.fumoCofano'));
});

test('turbo timer: dopo una tirata il collettore al minimo scende piano (serve una ventina di secondi)', () => {
  const s = new E.SupraSim(), c = E.CARS.e36;
  const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
  s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.setIgnition(true);
  for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); s.events.length = 0; }
  s.egt = 950; s.in.thr = 0;
  let t5 = 0; for (let t = 0; t < 30; t += H) { s.update(H); s.events.length = 0; if (Math.abs(t - 5) < H / 2) t5 = s.egt; }
  assert.ok(t5 > SAL.turboTimer.egt, `dopo 5 s ${t5.toFixed(0)}`);
  assert.ok(s.egt < SAL.turboTimer.egt, `dopo 30 s ${s.egt.toFixed(0)}`);
});

test('pezzi nuovi da Luca (v0.299): radiatori acqua e olio, differenziale saldato e frizione da drag su tutte le auto', () => {
  const src2 = src + '\n' + readFileSync(new URL('salute.js', dir), 'utf8');
  const E2 = new Function(src2 + ';return { CARS, SupraSim }')();
  for (const [id, c] of Object.entries(E2.CARS)) {
    if (!c.tuning || typeof c.params !== 'function') continue;
    assert.ok(c.tuning.radiatore && c.tuning.radiatore.items.length === 4, `${id}: radiatore`);
    assert.ok(c.tuning.radolio && c.tuning.radolio.items.length === 3, `${id}: radiatore dell'olio`);
    if (c.tuning.final) assert.ok(c.tuning.final.items.some((x) => x.sim.diff === 'saldato'), `${id}: saldato`);
    if (c.tuning.clutch) { const d = c.tuning.clutch.items.find((x) => x.id === 'drag'), o = c.tuning.clutch.items[0]; assert.ok(d && d.sim.clutch >= o.sim.clutch * 6, `${id}: frizione da drag`); }
    const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
    const p = c.params(sel).sim; assert.equal(p.coolW, 1); assert.equal(p.coolO, 1);
    assert.equal(c.params(Object.assign({}, sel, { radiatore: 'gara', radolio: 'olio2' })).sim.coolW, 2);
    assert.equal(c.tuning.bendaggi.items.length, 5);
    assert.equal(c.params(Object.assign({}, sel, { radiatore: 'kit' })).sim.fanSempre, true);
  }
  // il kit di raffreddamento tiene l'acqua di un motore da due volte e mezza fuori dalla protezione, quello di serie no
  const x = guida(2.5, 120), y = guida(2.5, 120, 2.8, 4.5);
  assert.ok(x.acqua > SAL.acqua.avviso && y.acqua < 95, `acqua ${x.acqua.toFixed(1)} → ${y.acqua.toFixed(1)}`);
  assert.ok(y.olio < x.olio - 10, `olio ${x.olio.toFixed(1)} → ${y.olio.toFixed(1)}`);
  const off = readFileSync(new URL('../officina.js', import.meta.url), 'utf8');
  assert.ok(off.includes("nome: 'Raffreddamento', cats: ['radiatore', 'radolio']") && off.includes("nome: 'Kit drag'"));
});

test('temperature come in un\'auto vera (v0.300): acqua sui 90 in crociera, calda che scende a 100 all\'ora, olio che segue', () => {
  // di serie, in 4ª a 100 all'ora per due minuti: acqua tra 86 e 95 (termostato), olio poco sopra
  const crociera = (fatt, coolW, w0) => {
    const s = new E.SupraSim(), c = E.CARS.e36;
    const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
    s.setCar(Object.assign({}, c.P)); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; s.setTune(Object.assign(c.params(sel).sim, { coolW }));
    s.saluteP0 = s.estimatePeak().cv * 0.7355 / fatt; s.setIgnition(true);
    for (let t = 0; t < 3; t += H) { s.setStarter(t < 1.2); s.update(H); s.events.length = 0; }
    s.waterT = w0; s.oilT = w0 + 15; s.shift(1); const w = [];
    for (let t = 0; t < 150; t += H) {
      const kmh = s.v * 3.6; s.in.thr = kmh < 100 ? (t < 20 ? 0.6 : 0.3) : 0.1;
      if (s.gear >= 1 && s.gear < 4 && !s.shiftSeq && s.rpm > 4500) s.shift(s.gear + 1);
      s.update(H); s.events.length = 0; if (Math.abs(t % 30) < H) w.push(s.waterT);
    }
    return { w, fine: s.waterT, olio: s.oilT };
  };
  const a = crociera(1, 1, 75);
  assert.ok(a.fine > 83 && a.fine < 95, `di serie da fredda: ${a.fine.toFixed(1)}`);
  assert.ok(a.olio > a.fine && a.olio < a.fine + 20, `olio ${a.olio.toFixed(1)}`);
  const b = crociera(2.5, 1.7, 112);   // motore spinto, radiatore da gara, acqua calda: in crociera deve scendere
  assert.ok(b.w[1] < b.w[0] && b.w[2] < b.w[1] && b.fine < 95, `scende: ${b.w.map((x) => x.toFixed(1)).join(' → ')}`);
  // i manometrini: 90 °C a metà scala, azzurro fino a 104
  const { tachManoFraz, TACH_MANO } = require('../tachimetro.js');
  assert.ok(Math.abs(tachManoFraz('acqua', 90) - 0.5) < 0.02 && TACH_MANO.acqua.caldo === 104);
});

test('consigli di Luca sulle temperature (v0.301): di serie niente, motore spinto nudo scalda subito, con tutte le precauzioni regge qualche minuto', () => {
  const { salConsiglio } = require('../salute.js');
  const src3 = src + '\n' + readFileSync(new URL('salute.js', dir), 'utf8');
  const E3 = new Function(src3 + ';return { salConsiglio, SIM_TH, simCalore }')();
  const serie = E3.salConsiglio({ r: 1, turbo: true });
  assert.deepEqual(serie.subito, []); assert.deepEqual(serie.dopo, []);
  const nudo = E3.salConsiglio({ r: 4.9, turbo: true });
  assert.ok(['acqua', 'olio', 'egt'].every((z) => nudo.subito.includes(z)), JSON.stringify(nudo.subito));
  const pieno = E3.salConsiglio({ r: 4.9, turbo: true, coolW: 2.8, coolO: 4.5, icF: 0.92, bendSoak: 0.5, bendEgt: 0.03 });
  assert.deepEqual(pieno.subito, []); assert.ok(pieno.dopo.includes('egt'), JSON.stringify(pieno));
  // turbo di serie a tavoletta sugli 850 °C, allarme a 950
  const t = E3.simCalore({ r: 1, turbo: true }); assert.ok(t.egt > 820 && t.egt < 900, `turbo di serie ${t.egt.toFixed(0)}`);
  assert.equal(SAL.egt.avviso, 950);
  assert.equal(typeof salConsiglio, 'function');
  const { tachManoFraz } = require('../tachimetro.js'); assert.ok(tachManoFraz('egt', 281) < 0.2);
});

test('tutte le auto di serie (v0.302): a tavoletta per un minuto e mezzo acqua, olio e scarico restano fuori dagli allarmi', () => {
  const src4 = src + '\n' + readFileSync(new URL('salute.js', dir), 'utf8');
  const E4 = new Function(src4 + ';return { CARS, SupraSim }')();
  const fuori = [];
  for (const [id, c] of Object.entries(E4.CARS)) {
    if (!c.tuning || typeof c.params !== 'function') continue;
    const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id]));
    const s = new E4.SupraSim(); if (c.P) s.setCar(Object.assign({}, c.P)); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; s.setTune(c.params(sel).sim);
    s.saluteP0 = s.estimatePeak().cv * 0.7355; s.setIgnition(true);
    for (let t = 0; t < 2; t += 1 / 30) { s.setStarter(t < 1.2); s.update(1 / 30); s.events.length = 0; }
    s.waterT = 88; s.oilT = 95; s.shift(1); const top = s.P.gears.length - 1; let w = 0, o = 0, e = 0;
    for (let t = 0; t < 90; t += 1 / 30) {
      s.in.thr = 1; s.in.brake = s.v * 3.6 > 170 ? 0.6 : 0;
      if (s.gear >= 1 && s.gear < top && !s.shiftSeq && s.rpm > s.P.limiter * 0.92) s.shift(s.gear + 1);
      s.update(1 / 30); s.events.length = 0; w = Math.max(w, s.waterT); o = Math.max(o, s.oilT); e = Math.max(e, s.egt);
    }
    if (w > SAL.acqua.avviso || o > SAL.olio.avviso || e > SAL.egt.avviso || w < 85) fuori.push(`${id}: acqua ${w.toFixed(0)}, olio ${o.toFixed(0)}, scarico ${e.toFixed(0)}`);
  }
  assert.deepEqual(fuori, []);
});
