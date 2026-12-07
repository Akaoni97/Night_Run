// Prove delle fiamme secondo il tuning: livello dell'auto (flameTier) e tipo di fiammata (flameStyle).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['fiamme.js'].map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const { flameTier, flameStyle, flameVariant, flamePalFor, FLAME_BIG_RPM } = new Function(src + ';return { flameTier, flameStyle, flameVariant, flamePalFor, FLAME_BIG_RPM };')();

const auto = (pw, max, spark, pops, extra = 1, ctl = 1) => ({ tune: { pw, turbo: { max }, sparkCut: spark, ecuPops: pops }, extraPw: extra, boostCtl: ctl });
const quote = (tier, kind, rpm) => {                          // frazione di ogni stile su una griglia fitta di numeri a caso
  const q = { torch: 0, free: 0, bang: 0, big: 0 }, N = 2000;
  for (let i = 0; i < N; i++) q[flameStyle(tier, kind, rpm, (i + 0.5) / N)]++;
  for (const k in q) q[k] /= N;
  return q;
};

test('fiamme: il livello dell\'auto va da leggero a spinto secondo pezzi e pressione', () => {
  assert.equal(flameTier(auto(1, 0, false, false), 0.25).tier, 0, 'V40 di serie');
  assert.equal(flameTier(auto(1, 0.75, false, false), 1).tier, 0, 'Supra di serie');
  assert.equal(flameTier(auto(1.04, 0.7, false, false), 0.7).tier, 1, 'V40 sleeper: medio');
  assert.equal(flameTier(auto(1.07, 1, true, true), 1.25).tier, 1, 'Supra street: medio');
  assert.equal(flameTier(auto(1.14, 1.5, true, true), 1.4).tier, 2, 'V40 full: spinto');
  assert.equal(flameTier(auto(1.1, 2.1, true, true), 1.7).tier, 2, 'Supra drag: spinto');
});

test('fiamme: la mappa del turbo sposta il livello (ECO abbassa, FORTE alza)', () => {
  const al = (ctl) => flameTier(auto(1.1, 1.5, true, true, 1, ctl), 1.1);
  assert.ok(al(0.6).score < al(1).score && al(1).score < al(1.2).score);
  assert.equal(al(1).tier, 2, 'NORMALE: spinto');
  assert.equal(al(0.6).tier, 1, 'ECO sullo stesso motore scende al medio');
  assert.equal(al(1.2).tier, 2, 'FORTE resta spinto');
});

test('fiamme: leggero = botti, medio = fiamme libere, spinto = ossidrica', () => {
  const l = quote(0, 'limiter', 0.95), m = quote(1, 'limiter', 0.95), s = quote(2, 'limiter', 0.95);
  assert.ok(l.bang > 0.75 && l.torch === 0, 'leggero: botto');
  assert.ok(m.free > 0.6 && m.free > m.torch && m.free > m.bang, 'medio: fiamma libera');
  assert.ok(s.torch > 0.6 && s.torch > s.free, 'spinto: ossidrica');
});

test('fiamme: rilascio sotto i 5.000 giri = fiamme di livello medio, sopra = una bella fiammata grossa', () => {
  assert.equal(FLAME_BIG_RPM, 5000);
  for (const t of [1, 2]) {
    const basso = quote(t, 'lift', 0.5), alto = quote(t, 'liftHigh', 0.9);
    assert.ok(basso.free > 0.75 && basso.big === 0, `livello ${t}, sotto i 5.000: fiamma libera (${basso.free.toFixed(2)})`);
    assert.ok(alto.big > 0.55 && alto.free < basso.free, `livello ${t}, sopra i 5.000: la grossa (${alto.big.toFixed(2)})`);
  }
  assert.ok(quote(2, 'liftHigh', 0.9).torch > 0.2, 'nello spinto la grossa ha anche l\'ossidrica');
  assert.ok(quote(0, 'lift', 0.5).bang > 0.8 && quote(0, 'liftHigh', 0.9).bang > 0.55, 'leggero: botti');
});

test('fiamme: ogni famiglia di fiammata esiste e le quote fanno 1', () => {
  const visti = new Set();
  for (const t of [0, 1, 2]) for (const k of ['limiter', 'lift', 'liftHigh', 'shift']) {
    const q = quote(t, k, 0.6); assert.ok(Math.abs(q.torch + q.free + q.bang + q.big - 1) < 1e-9, `${t} ${k}`);
    for (const n of Object.keys(q)) if (q[n] > 0) visti.add(n);
  }
  assert.deepEqual([...visti].sort(), ['bang', 'big', 'free', 'torch']);
  assert.ok(quote(2, 'shift', 0.6).bang > quote(2, 'limiter', 0.95).bang, 'nelle cambiate più botti che al limitatore');
});

test('fiamme: la fiamma libera ha quattro versioni e i colori seguono il livello', () => {
  for (const t of [0, 1, 2]) { const v = new Set(); for (let i = 0; i < 100; i++) v.add(flameVariant(t, i / 100)); assert.ok(v.size >= 3, `livello ${t}: ${[...v]}`); }
  const medio = new Set(), spinto = new Set();
  for (let i = 0; i < 100; i++) { medio.add(flamePalFor(1, i / 100)); spinto.add(flamePalFor(2, i / 100)); }
  assert.ok(medio.has('arancio') && medio.has('gialla'), 'il medio è arancio e giallo');
  assert.ok(spinto.has('blu') && flamePalFor(2, 0.1) === 'blu', 'lo spinto è blu');
  assert.equal(flamePalFor(0, 0.5), 'arancio');
});

// ---------------------------------------------------------------- marmitta rovente (v0.119)
const M = new Function(src + ';return { MARMITTA, marmittaPasso, marmittaRossa };')();
const tira = (tier, sec, o = {}) => {                  // secondi di gas negli ultimi giri, a passi di 1/60
  let h = 0; const n = Math.round(sec * 60);
  for (let i = 0; i < n; i++) h = M.marmittaPasso(h, 1 / 60, Object.assign({ rpm: 6200, lim: 6500, gas: 1, acceso: true, tier }, o));
  return h;
};
test('marmitta: di serie rossa da 13 s a 21 s, media da 9,5 a 15, spinta da 3 a 7', () => {
  assert.equal(M.marmittaRossa(tira(0, 12.9), 0), 0, 'di serie a 12,9 s ancora fredda');
  assert.ok(M.marmittaRossa(tira(0, 14), 0) > 0.01, 'di serie a 14 s comincia');
  assert.ok(M.marmittaRossa(tira(0, 17), 0) < 0.6, 'di serie a 17 s ancora a metà strada');
  assert.equal(M.marmittaRossa(tira(0, 21.1), 0), 1, 'di serie a 21 s incandescente');
  assert.equal(M.marmittaRossa(tira(1, 9.4), 1), 0, 'media a 9,4 s fredda');
  assert.ok(M.marmittaRossa(tira(1, 10.5), 1) > 0.01, 'media a 10,5 s comincia');
  assert.equal(M.marmittaRossa(tira(1, 15.1), 1), 1, 'media a 15 s incandescente');
  assert.equal(M.marmittaRossa(tira(2, 2.9), 2), 0, 'spinta a 2,9 s fredda');
  assert.ok(M.marmittaRossa(tira(2, 4.5), 2) > 0.1, 'spinta a 4,5 s già rossa');
  assert.ok(M.marmittaRossa(tira(2, 5.5), 2) < 0.9, 'spinta a 5,5 s non ancora al massimo');
  assert.equal(M.marmittaRossa(tira(2, 7.1), 2), 1, 'spinta a 7 s incandescente');
});
test('marmitta: sotto gli ultimi 1.500 giri, senza gas o a motore spento non si scalda; poi si raffredda piano', () => {
  assert.equal(tira(2, 10, { rpm: 4900 }), 0, 'a 4.900 giri su 6.500 niente');
  assert.equal(tira(2, 10, { gas: 0.3 }), 0, 'gas a un terzo niente');
  assert.equal(tira(2, 10, { acceso: false }), 0, 'motore spento niente');
  assert.ok(tira(2, 10, { rpm: 6500 }) > 5, 'sul limitatore sì');
  let h = tira(2, 30);
  assert.ok(h <= M.MARMITTA.picco[2] + M.MARMITTA.margine + 1e-9, 'il calore non cresce all\'infinito');
  for (let i = 0; i < 60 * 3; i++) h = M.marmittaPasso(h, 1 / 60, { rpm: 3000, lim: 6500, gas: 0.2, acceso: true, tier: 2 });
  assert.ok(M.marmittaRossa(h, 2) > 0.3, 'dopo 3 s di crociera è ancora rossa');
  for (let i = 0; i < 60 * 10; i++) h = M.marmittaPasso(h, 1 / 60, { rpm: 900, lim: 6500, gas: 0, acceso: true, tier: 2 });
  assert.equal(M.marmittaRossa(h, 2), 0, 'dopo altri 10 s è fredda');
});

// ---------------------------------------------------------------- i tipi di fiammata e i colori di Luca Tuning (v0.143, rifatti v0.174)
const K = new Function(src + ';return { FIAMME_KIT, FIAMME_COLORI, fiammeKit, fiammeColore, fiammeMonta, fiammeColoreMonta, fiammeMigra, fiammeScegli, fiammePal, FIAMME_TIPI, fiammeLunghezza, fiammeRegola };')();
const quoteKit = (kit, kind) => { const q = { torch: 0, free: 0, bang: 0, big: 0 }, N = 2000; for (let i = 0; i < N; i++) q[K.fiammeScegli(kit, 0, kind, (i + 0.5) / N)]++; for (const k in q) q[k] /= N; return q; };
const kitDi = (id) => K.FIAMME_KIT.find((k) => k.id === id);

test('fiamme: i tipi di fiammata (botto, media, grossa, spinta...) hanno nome, prezzo, testo e misura; i colori sono a parte', () => {
  assert.equal(K.FIAMME_KIT[0].id, 'serie'); assert.equal(K.FIAMME_KIT[0].prezzo, 0);
  const kit = K.FIAMME_KIT.slice(1);
  for (const id of ['botto', 'media', 'grossa', 'spinta', 'borbottio', 'rally', 'drag', 'ossidrica', 'lancia', 'mitraglia', 'crackle', 'jdm', 'jdmboost', 'drift', 'driftpro', 'nitro', 'gruppob', 'super', 'hyper', 'muscle', 'blower']) assert.ok(kitDi(id), id);
  assert.equal(new Set(K.FIAMME_KIT.map((k) => k.id)).size, K.FIAMME_KIT.length, 'id diversi');
  for (const k of kit) {
    assert.ok(k.prezzo > 0 && k.nome && k.testo.length > 30 && (!k.w || k.w.length === 4) && k.scala > 0, k.id);
    assert.ok(!k.pal, `${k.id}: il colore non sta più nel tipo`);
    for (const t of Object.keys(k.tipi)) assert.ok(K.FIAMME_TIPI.includes(t), `${k.id}: carattere ${t}`);
  }
  assert.ok(kitDi('grossa').scala > kitDi('media').scala && kitDi('media').scala >= kitDi('botto').scala, 'la misura sale da botto a grossa');
  assert.equal(K.FIAMME_COLORI[0].id, 'naturale'); assert.equal(K.FIAMME_COLORI[0].prezzo, 0); assert.equal(K.FIAMME_COLORI[0].pal, null);
  assert.ok(K.FIAMME_COLORI.length >= 5 && K.FIAMME_COLORI.slice(1).every((c) => c.prezzo > 0 && c.pal && c.nome && c.testo));
  assert.equal(new Set(K.FIAMME_COLORI.map((c) => c.id).concat(K.FIAMME_KIT.map((k) => k.id))).size, K.FIAMME_COLORI.length + K.FIAMME_KIT.length, 'nessun id uguale tra tipi e colori');
});

test('fiamme: si compra una volta, si monta auto per auto, «come viene» toglie il tipo', () => {
  const s = { money: 2000 };
  assert.equal(K.fiammeMonta(s, 'v40', 'lancia').ok, false, 'non bastano i soldi');
  assert.equal(s.money, 2000);
  const r = K.fiammeMonta(s, 'v40', 'ossidrica'); assert.ok(r.ok); assert.equal(r.spesa, 1800); assert.equal(s.money, 200);
  assert.equal(K.fiammeKit(s, 'v40').id, 'ossidrica'); assert.equal(K.fiammeKit(s, 'panda141'), null, 'sulle altre auto no');
  assert.equal(K.fiammeMonta(s, 'panda141', 'ossidrica').spesa, 0, 'già tua: rimontarla è gratis'); assert.equal(s.money, 200);
  K.fiammeMonta(s, 'v40', 'serie'); assert.equal(K.fiammeKit(s, 'v40'), null);
  assert.equal(K.fiammeMonta(s, 'v40', 'ossidrica').spesa, 0, 'resta tua anche smontata');
  assert.equal(K.fiammeMonta({ money: 0 }, 'v40', 'spinta', true).ok, true, 'partita libera: gratis');
});

test('fiamme: il colore è una scelta a parte e vale per qualunque tipo', () => {
  const s = { money: 1500 };
  assert.equal(K.fiammeColore(s, 'v40'), null, 'di partenza naturale');
  assert.equal(K.fiammeColoreMonta(s, 'v40', 'viola').ok, false, 'non bastano i soldi'); assert.equal(s.money, 1500);
  const r = K.fiammeColoreMonta(s, 'v40', 'verde'); assert.ok(r.ok); assert.equal(r.spesa, 1400); assert.equal(s.money, 100);
  assert.equal(K.fiammeColore(s, 'v40'), 'verde'); assert.equal(K.fiammeColore(s, 'panda141'), null, 'colore auto per auto');
  K.fiammeMonta({ money: 5000, fiamme: s.fiamme }, 'v40', 'rally'); assert.equal(K.fiammeColore(s, 'v40'), 'verde', 'cambiare tipo non cambia il colore');
  assert.equal(K.fiammeColoreMonta(s, 'panda141', 'verde').spesa, 0, 'già tuo');
  K.fiammeColoreMonta(s, 'v40', 'naturale'); assert.equal(K.fiammeColore(s, 'v40'), null);
  assert.equal(K.fiammePal(null, 0.3, 'rosa'), 'rosa', 'il colore scelto comanda'); assert.equal(K.fiammePal(null, 0.3), null);
});

test('fiamme: i salvataggi con i vecchi kit colorati diventano Fiammata media col loro colore', () => {
  const s = { fiamme: { own: { smeraldo: true, neon: true, lancia: true }, mont: { v40: 'smeraldo', e36: 'neon', supra: 'lancia' } } };
  assert.equal(K.fiammeKit(s, 'v40').id, 'media'); assert.equal(K.fiammeColore(s, 'v40'), 'verde');
  assert.equal(K.fiammeKit(s, 'e36').id, 'media'); assert.equal(K.fiammeColore(s, 'e36'), 'viola');
  assert.equal(K.fiammeKit(s, 'supra').id, 'lancia'); assert.equal(K.fiammeColore(s, 'supra'), null);
  assert.ok(s.fiamme.own.media && s.fiamme.own.verde && s.fiamme.own.viola && !s.fiamme.own.smeraldo, 'quello che avevano pagato resta loro');
  const prima = JSON.stringify(s); K.fiammeMigra(s); assert.equal(JSON.stringify(s), prima, 'la migrazione si fa una volta sola');
});

test('fiamme: la lunghezza è per auto, gratuita e separata dal kit', () => {
  const s = { money: 1800 };
  assert.equal(K.fiammeLunghezza(s, 'v40').scala, 1);
  K.fiammeRegola(s, 'v40', 'lunga');
  K.fiammeRegola(s, 'panda141', 'corta');
  assert.equal(s.money, 1800);
  assert.equal(K.fiammeLunghezza(s, 'v40').scala, 1.3);
  assert.equal(K.fiammeLunghezza(s, 'panda141').scala, 0.7);
  assert.equal(K.fiammeLunghezza(s, 'supra').scala, 1);
  assert.ok(K.fiammeMonta(s, 'v40', 'ossidrica').ok);
  K.fiammeRegola(s, 'v40', 'standard');
  assert.equal(K.fiammeKit(s, 'v40').id, 'ossidrica');
  assert.equal(K.fiammeLunghezza(s, 'v40').scala, 1);
  assert.equal(K.fiammeLunghezza({ fiamme: { lung: { v40: 'ignota' } } }, 'v40').scala, 1);
});

test('fiamme: ogni tipo ha il suo carattere', () => {
  assert.ok(quoteKit(kitDi('ossidrica'), 'limiter').torch > 0.7, 'ossidrica: getto blu');
  const l = quoteKit(kitDi('lancia'), 'liftHigh'); assert.ok(l.big > 0.6 && l.bang === 0, 'lanciafiamme: grosse al rilascio alto');
  assert.ok(quoteKit(kitDi('mitraglia'), 'limiter').bang > 0.85, 'mitraglia: botti');
  assert.ok(quoteKit(kitDi('botto'), 'lift').bang > 0.8, 'botto: botti');
  assert.ok(quoteKit(kitDi('grossa'), 'liftHigh').big > 0.7, 'grossa: la grossa');
  assert.ok(['arancio', 'gialla'].includes(K.fiammePal({ pal: ['arancio', 'gialla'] }, 0.7)), 'compatibile coi kit col colore dentro');
});

// ---------------------------------------------------------------- i caratteri delle fiamme (v0.169)
const C = new Function(src + ';return { FIAMME_TIPI, fiammaTipo, fiammaPalTipo, fiammaCopione, fiammaRnd, FIAMME_KIT };')();
const qTipo = (tier, kind, kit, ctx) => { const q = {}, N = 3000; for (let i = 0; i < N; i++) { const t = C.fiammaTipo(tier, kind, kit, ctx, (i + 0.5) / N); q[t] = (q[t] || 0) + 1 / N; } return q; };

test('fiamme: ogni carattere ha una scena con più spari ordinati nel tempo, diversa a ogni seme', () => {
  for (const tipo of C.FIAMME_TIPI.filter((t) => t !== 'torch')) {
    const a = C.fiammaCopione(tipo, 1, C.fiammaRnd(5)), b = C.fiammaCopione(tipo, 1, C.fiammaRnd(5)), c = C.fiammaCopione(tipo, 1, C.fiammaRnd(99));
    assert.ok(a && a.pops.length >= 1 && a.dur > 0.1 && a.cool > 0, tipo);
    assert.deepEqual(a, b, `${tipo}: stesso seme, stessa scena`);
    assert.notDeepEqual(a, c, `${tipo}: un altro seme, un'altra scena`);
    for (let i = 1; i < a.pops.length; i++) assert.ok(a.pops[i].t >= a.pops[i - 1].t, `${tipo}: spari in ordine`);
    for (const p of a.pops) assert.ok(p.t + p.d <= a.dur + 1e-9 && p.len > 0 && p.th > 0 && p.grow > 0 && p.detach < 1, `${tipo}: sparo dentro la scena`);
  }
  assert.equal(C.fiammaCopione('torch', 1, C.fiammaRnd(1)), null, 'l\'ossidrica resta quella di sempre');
});

test('fiamme: i caratteri hanno forme davvero diverse (lunghezza, spessore, raffica)', () => {
  const med = (tipo, f) => { let s = 0; for (let i = 0; i < 40; i++) s += f(C.fiammaCopione(tipo, 1, C.fiammaRnd(i + 1))); return s / 40; };
  const lungo = (c) => Math.max(...c.pops.map((p) => p.len)), n = (c) => c.pops.length;
  assert.ok(med('drag', lungo) > med('rally', lungo) && med('drag', lungo) > 25, 'il drag è il foglio più lungo dei caratteri da strada (ma sotto il tetto, v0.230)');
  assert.ok(med('drago', lungo) > med('drag', lungo), 'il lanciafiamme è più lungo di tutti');
  assert.ok(med('tuner', n) >= 2.5 && med('burble', n) >= 3.5 && med('mitraglia', n) >= 7, 'rafficata di scoppietti');
  assert.ok(med('tuner', lungo) < 40 && med('mitraglia', lungo) < 26, 'i botti sono piccoli');
  assert.ok(med('rally', (c) => Math.max(...c.pops.map((p) => p.clumps))) >= 2.5, 'il rally lancia grumi di fuoco');
  assert.ok(med('drag', (c) => Math.max(...c.pops.map((p) => p.diam))) >= 1.5 && med('race', (c) => Math.max(...c.pops.map((p) => p.star))) >= 0.3, 'diamanti del drag e stella del botto (secondo la variante)');
  assert.ok(med('rally', (c) => Math.max(...c.pops.map((p) => p.rag))) > 0.55 && med('drag', (c) => Math.max(...c.pops.map((p) => p.rag))) < 0.45, 'il rally si spezza, il drag no');
});

test('fiamme: il carattere segue livello, momento e turbo', () => {
  const l = qTipo(0, 'lift', null, { turbo: false });
  assert.ok(l.burble > 0.7 && !l.rally && !l.drag && !l.race && !l.torch, 'di serie: solo borbottii e scoppietti');
  const s = qTipo(2, 'shift', null, { turbo: true });
  assert.ok(s.drag > 0.5, 'cambiata spinta: la fiammata da drag');
  const t = qTipo(2, 'lift', null, { turbo: true }), n = qTipo(2, 'lift', null, { turbo: false });
  assert.ok(t.rally > n.rally * 3 && t.rally > 0.4, 'l\'anti-lag da rally è roba da turbo');
  assert.ok(n.race > t.race, 'sull\'aspirato il botto secco');
  const m = qTipo(1, 'liftHigh', null, { turbo: true });
  assert.ok(m.tuner > 0.15 && m.rally > 0.2 && m.race > 0.15, 'la media ha più caratteri insieme');
  for (const tier of [0, 1, 2]) for (const k of ['limiter', 'lift', 'liftHigh', 'shift']) {
    const q = qTipo(tier, k, null, {}); assert.ok(Math.abs(Object.values(q).reduce((a, b) => a + b, 0) - 1) < 1e-6, `${tier} ${k}`);
    for (const nome of Object.keys(q)) assert.ok(C.FIAMME_TIPI.includes(nome), nome);
  }
});

test('fiamme: i kit di Luca scelgono il loro carattere e il loro colore', () => {
  const kit = (id) => C.FIAMME_KIT.find((q) => q.id === id);
  assert.ok(qTipo(0, 'liftHigh', kit('lancia'), {}).drago > 0.7, 'lanciafiamme');
  assert.ok(qTipo(0, 'limiter', kit('mitraglia'), {}).mitraglia > 0.7, 'mitraglia');
  const o = qTipo(0, 'limiter', kit('ossidrica'), {}); assert.ok(o.torch > 0.5 && o.drag > 0.3, 'ossidrica: getto e foglio blu');
  assert.equal(C.fiammaPalTipo('rally', null, 0.4, 'verde'), 'verde', 'il colore scelto comanda'); assert.equal(C.fiammaPalTipo('rally', kit('lancia'), 0.4, 'rosa'), 'rosa');
  assert.equal(C.fiammaPalTipo('drag', null, 0.4), 'blu'); assert.ok(['arancio', 'gialla'].includes(C.fiammaPalTipo('rally', null, 0.4)));
});

test('fiamme: ogni carattere ha più varianti e la stessa preparazione non rifà sempre la stessa fiammata', () => {
  for (const tipo of ['burble', 'tuner', 'rally', 'drag', 'race', 'drago', 'mitraglia']) {
    const v = new Set(); for (let i = 0; i < 80; i++) v.add(C.fiammaCopione(tipo, 1, C.fiammaRnd(i + 1)).v);
    assert.ok(v.size >= 2 && !v.has(''), `${tipo}: varianti ${[...v]}`);
  }
  const lunghezze = new Set(); for (let i = 0; i < 40; i++) lunghezze.add(Math.round(Math.max(...C.fiammaCopione('rally', 2, C.fiammaRnd(i + 1)).pops.map((p) => p.len))));
  assert.ok(lunghezze.size > 15, 'le lunghezze cambiano a ogni scena');
});

test('fiamme: la misura del tipo scelto cambia davvero la fiamma (grossa > media > botto)', () => {
  const lun = (sc) => { let t = 0; for (let i = 0; i < 40; i++) { const c = C.fiammaCopione('rally', 1, C.fiammaRnd(i + 1), sc); t += Math.max(...c.pops.map((p) => p.len)); } return t / 40; };
  assert.ok(lun(1.3) > lun(1) * 1.08 && lun(1) > lun(0.95) && lun(0.95) > lun(0.7), 'più grande col tipo più grosso (la misura conta a potenza 0,75, v0.230)');
  const th = (sc) => C.fiammaCopione('drag', 1, C.fiammaRnd(3), sc).pops[0].th;
  assert.ok(th(1.3) > th(1), 'anche lo spessore');
});

// ---------------------------------------------------------------- coerenza con la meccanica (v0.175)
const Q = new Function('CARS', src + ';return { FIAMME_KIT, fiammeAdatta, fiammeInfo, fiammaTipo };')({ taxi: { voice: { diesel: 1 } }, e36: { voice: {} } });
const kq = (id) => Q.FIAMME_KIT.find((k) => k.id === id);

test('fiamme: un diesel non ha niente che accenda: funziona solo il Lanciafiamme', () => {
  const dz = Q.fiammeInfo('taxi', { tune: { turbo: { max: 1.2 } } }), bz = Q.fiammeInfo('e36', { tune: { turbo: { max: 0 } } });
  assert.deepEqual([dz.diesel, dz.turbo, bz.diesel, bz.turbo], [true, true, false, false]);
  for (const k of Q.FIAMME_KIT.slice(1)) assert.equal(Q.fiammeAdatta(k, dz).ok, k.id === 'lancia', `diesel + ${k.id}`);
  assert.ok(Q.fiammeAdatta(null, dz).ok, 'senza kit non c\'è niente da controllare');
  assert.match(Q.fiammeAdatta(kq('botto'), dz).why, /diesel/i);
});

test('fiamme: l\'anti-lag da rally vuole il turbo; senza, gli altri tipi spostano i pesi verso il botto secco', () => {
  assert.equal(Q.fiammeAdatta(kq('rally'), { turbo: false }).ok, false); assert.equal(Q.fiammeAdatta(kq('rally'), { turbo: true }).ok, true);
  assert.match(Q.fiammeAdatta(kq('rally'), { turbo: false }).why, /turbo/i);
  for (const id of ['botto', 'media', 'grossa', 'spinta', 'drag', 'ossidrica', 'lancia', 'mitraglia', 'borbottio']) assert.ok(Q.fiammeAdatta(kq(id), { turbo: false }).ok, `${id} va bene anche senza turbo`);
  const q = (kit, turbo) => { const r = { rally: 0, race: 0 }, N = 2000; for (let i = 0; i < N; i++) { const t = Q.fiammaTipo(2, 'liftHigh', kit, { turbo }, (i + 0.5) / N); if (t in r) r[t] += 1 / N; } return r; };
  for (const id of ['media', 'grossa', 'spinta']) {
    const t = q(kq(id), true), n = q(kq(id), false);
    assert.ok(t.rally > n.rally * 2.5, `${id}: l'anti-lag è da turbo (${t.rally.toFixed(2)} contro ${n.rally.toFixed(2)})`);
    assert.ok(n.race > t.race, `${id}: sull'aspirato il botto secco`);
  }
});

// ---------------------------------------------------------------- gli stili di tuning (v0.199)
const G = new Function('CARS', src + ';return { FIAMME_STILI, FIAMME_KIT, FIAMME_TIPI, FIAMME_QUANDO, FIAMME_COLORI, fiammeAdatta, fiammeInfo, fiammeMomenti, fiammaMom, fiammaPref, fiammaTipo, fiammaPalTipo, fiammaCopione, fiammaRnd, fiammeQuando, fiammeQuandoSet, fiammeMonta, fiammeKit };')({ e36: { cyl: 6, voice: {} }, panda: { cyl: 3, voice: {} } });
const gk = (id) => G.FIAMME_KIT.find((k) => k.id === id);
const MOMENTI = ['lift', 'liftHigh', 'limiter', 'shift', 'shiftDown'];

test('fiamme: ogni tipo sta in uno stile e ogni stile ne ha almeno due, con le sue miscele per momento', () => {
  assert.equal(G.FIAMME_STILI.length, 9);
  assert.equal(new Set(G.FIAMME_STILI.map((x) => x.id)).size, 9);
  for (const x of G.FIAMME_STILI) { assert.ok(x.nome && x.testo.length > 60, x.id); assert.ok(G.FIAMME_KIT.filter((k) => k.stile === x.id).length >= 2, `${x.id}: almeno due tipi`); }
  for (const k of G.FIAMME_KIT.slice(1)) {
    assert.ok(G.FIAMME_STILI.some((x) => x.id === k.stile), `${k.id}: stile`);
    assert.ok(k.mom && Object.keys(k.mom).length >= 2, `${k.id}: miscele per momento`);
    for (const m in k.mom) { assert.ok(MOMENTI.includes(m), `${k.id}: momento ${m}`); for (const t in k.mom[m]) assert.ok(G.FIAMME_TIPI.includes(t) && k.mom[m][t] > 0, `${k.id}.${m}.${t}`); }
    for (const t in (k.pref || {})) assert.ok(Object.values(k.mom).some((mix) => t in mix), `${k.id}: le varianti preferite sono di un carattere che il tipo usa`);
    assert.ok(k.tipi && Object.keys(k.tipi).length, `${k.id}: miscela di default`);
  }
  assert.equal(G.FIAMME_KIT.length, 22, 'Come viene + 21 tipi');
});

test('fiamme: ogni momento ha la sua miscela: la supercar sputa allo scalare, la flat-shift alla cambiata, il drift al limitatore', () => {
  for (let i = 0; i < 200; i++) {
    const r = (i + 0.5) / 200;
    assert.equal(G.fiammaTipo(2, 'shiftDown', gk('super'), { turbo: false }, r), 'super');
    assert.equal(G.fiammaTipo(2, 'shift', gk('jdm'), { turbo: true }, r), 'jdm');
    assert.equal(G.fiammaTipo(2, 'limiter', gk('drift'), { turbo: false }, r), 'drift');
    assert.equal(G.fiammaTipo(2, 'shift', gk('nitro'), { turbo: false }, r), 'nitro');
    assert.ok(['muscle'].includes(G.fiammaTipo(2, 'lift', gk('muscle'), { turbo: false }, r)));
  }
  // la miscela cambia col momento (media: al limitatore anche il drag, alla cambiata soprattutto il drag, al rilascio il tuner)
  const q = (kind) => { const r = {}, N = 1000; for (let i = 0; i < N; i++) { const t = G.fiammaTipo(1, kind, gk('media'), { turbo: true }, (i + 0.5) / N); r[t] = (r[t] || 0) + 1 / N; } return r; };
  assert.ok(q('shift').drag > 0.5 && !q('lift').drag && q('lift').tuner > 0.4, 'la media cambia carattere col momento');
  // un tipo che non ha un momento non spara
  assert.equal(G.fiammaMom(gk('drag'), 'shiftDown'), null, 'la dragster non spara alla scalata');
  assert.ok(G.fiammaMom(gk('drag'), 'shift'));
  assert.deepEqual(G.fiammaMom(gk('muscle'), 'liftHigh'), gk('muscle').mom.liftHigh);
  assert.deepEqual(G.fiammaMom({ mom: { lift: { tuner: 1 } } }, 'liftHigh'), { tuner: 1 }, 'il rilascio sotto e sopra i 5.000 giri si coprono');
  assert.equal(G.fiammaMom(null, 'lift'), null);
  assert.deepEqual(G.fiammeMomenti(null), { lift: true, limiter: true, shift: true }, 'Come viene: decide la preparazione');
  // gli stili si distinguono anche dai momenti: il borbottio è a gas mollato, la dragster e il nitro cambiata e limitatore, il drift rilascio e limitatore
  assert.deepEqual(G.fiammeMomenti(gk('drag')), { lift: false, limiter: true, shift: true });
  assert.deepEqual(G.fiammeMomenti(gk('nitro')), { lift: false, limiter: true, shift: true });
  assert.deepEqual(G.fiammeMomenti(gk('borbottio')), { lift: true, limiter: true, shift: false });
  assert.deepEqual(G.fiammeMomenti(gk('drift')), { lift: true, limiter: true, shift: false });
  assert.deepEqual(G.fiammeMomenti(gk('jdm')), { lift: true, limiter: true, shift: true });
  assert.ok(new Set(G.FIAMME_KIT.slice(1).map((k) => JSON.stringify(G.fiammeMomenti(k)))).size >= 3, 'i badge dei momenti non sono tutti uguali');
  assert.deepEqual(G.fiammeMomenti({ mom: { limiter: { drift: 1 } } }), { lift: false, limiter: true, shift: false });
});

test('fiamme: i cinque caratteri nuovi hanno scene proprie, ordinate e ripetibili, con più varianti', () => {
  const nuovi = { jdm: 3, drift: 3, super: 3, muscle: 3, nitro: 3 };
  for (const tipo in nuovi) {
    const v = new Set();
    for (let i = 0; i < 120; i++) {
      for (const kind of ['shift', 'shiftDown', 'limiter', 'lift']) {
        const a = G.fiammaCopione(tipo, 2, G.fiammaRnd(i + 1), 1, { kind });
        assert.ok(a && a.pops.length >= 2 && a.dur > 0.2 && a.dur < 1.8 && a.cool >= 0.08, `${tipo}/${kind}`);
        assert.ok(a.pops.every((p, n) => n === 0 || p.t >= a.pops[n - 1].t), `${tipo}: spari in ordine`);
        assert.ok(a.pops.every((p) => p.len > 3 && p.th > 1 && p.d > 0.05), `${tipo}: spari validi`);
        v.add(a.v);
      }
    }
    assert.ok(v.size >= nuovi[tipo], `${tipo}: almeno ${nuovi[tipo]} varianti (${[...v]})`);
    const x = G.fiammaCopione(tipo, 2, G.fiammaRnd(5), 1, { kind: 'shift' }), y = G.fiammaCopione(tipo, 2, G.fiammaRnd(5), 1, { kind: 'shift' });
    assert.deepEqual(x, y, `${tipo}: stesso seme, stessa scena`);
  }
});

test('fiamme: le forme: il nitro sale, la supercar ha due tubi, il V8 è grasso, il drift pulsa, la flat-shift è un colpo corto', () => {
  const sc = (tipo, kind, seed, pref) => G.fiammaCopione(tipo, 2, G.fiammaRnd(seed), 1, { kind, pref });
  const med = (f, tipo, kind, pref) => { let t = 0; for (let i = 0; i < 60; i++) t += f(sc(tipo, kind, i + 1, pref)); return t / 60; };
  const pm = (c) => c.pops.reduce((m, p) => (p.len > m.len ? p : m), c.pops[0]);          // lo sparo più lungo
  assert.ok(med((c) => pm(c).ang, 'nitro', 'shift') > 0.4, 'la colonna del nitro va in alto');
  assert.ok(med((c) => pm(c).ang, 'rally', 'shift') < 0.2 && med((c) => pm(c).ang, 'drag', 'shift') < 0.2, 'gli altri no');
  for (const v of ['scalata', 'crack', 'lancio']) { const c = sc('super', 'lift', 3, [v]); assert.equal(c.v, v); assert.ok(c.pops.some((p) => p.dy < -1.5) && c.pops.some((p) => p.dy > 1.5), `super/${v}: due tubi`); }
  assert.ok(med((c) => pm(c).th, 'muscle', 'lift') > med((c) => pm(c).th, 'tuner', 'lift') * 1.8, 'il V8 è molto più grasso del tuner');
  assert.ok(med((c) => pm(c).th, 'muscle', 'lift') > med((c) => pm(c).th, 'drift', 'limiter'), 'e del drift');
  const rit = sc('drift', 'limiter', 4, ['ritmo']); const base = rit.pops.filter((p) => p.th > 4);          // i colpi veri (non la scintilla d'accensione né la coda)
  assert.ok(base.length >= 6, 'il ritmo ha almeno sei colpi');
  const gap = base.slice(1).map((p, i) => p.t - base[i].t); assert.ok(Math.min(...gap) > 0.08 && Math.max(...gap) < 0.2, `colpi a battuta regolare (${gap.map((g) => g.toFixed(2))})`);
  const flat = sc('jdm', 'shift', 2, ['flat']); assert.ok(pm(flat).len < 45 && pm(flat).d < 0.3, 'la flat-shift è un colpo corto e svelto');
  assert.ok(sc('jdm', 'limiter', 2, ['popcorn']).pops.length >= 7, 'il popcorn è una raffica');
  assert.ok(sc('super', 'lift', 2, ['sinfonia']).pops.length >= 9 && med((c) => pm(c).len, 'super', 'lift', ['sinfonia']) < 18, 'la sinfonia: tanti scoppi minuscoli');
  const lope = sc('muscle', 'limiter', 6, ['lope']); const t0 = lope.pops.filter((p) => p.th > 11).map((p) => p.t);          // il primo colpo di ogni coppia (il secondo è più piccolo) assert.ok(t0.length >= 2 && t0[1] - t0[0] > 0.25, 'il lope: colpi a coppie, pausa lunga');
});

test('fiamme: i tipi preferiti restringono le varianti (Gruppo B spara cannonate, il compressore ruggisce)', () => {
  const vs = (tipo, pref, kind) => { const v = new Set(); for (let i = 0; i < 150; i++) v.add(G.fiammaCopione(tipo, 2, G.fiammaRnd(i + 1), 1, { kind, pref }).v); return [...v]; };
  assert.deepEqual(vs('rally', G.fiammaPref(gk('gruppob'), 'rally', 'lift'), 'lift').sort(), ['cannone', 'esplosione', 'raffica']);
  assert.ok(vs('rally', null, 'lift').length >= 4, 'senza preferenze tutte le varianti');
  assert.deepEqual(vs('tuner', G.fiammaPref(gk('crackle'), 'tuner', 'lift'), 'lift').sort(), ['crackle', 'doppietta', 'rimbalzo']);
  assert.deepEqual(vs('super', G.fiammaPref(gk('hyper'), 'super', 'lift'), 'lift').sort(), ['lancio', 'scalata', 'sinfonia']);
  assert.equal(G.fiammaPref(gk('media'), 'tuner', 'lift'), null);
  assert.equal(G.fiammaPref(null, 'tuner', 'lift'), null);
  assert.deepEqual(G.fiammaPref({ pref: { rally: { limiter: ['a'], _: ['b'] } } }, 'rally', 'limiter'), ['a']);
  assert.deepEqual(G.fiammaPref({ pref: { rally: { limiter: ['a'], _: ['b'] } } }, 'rally', 'shift'), ['b']);
  // una preferenza che non c'è nel momento non lascia senza scena
  assert.ok(G.fiammaCopione('jdm', 2, G.fiammaRnd(1), 1, { kind: 'limiter', pref: ['lingua'] }));
});

test('fiamme: «Quando escono»: tre momenti, tutti accesi di serie, si spengono per auto e si ricordano', () => {
  assert.deepEqual(G.FIAMME_QUANDO.map((q) => q.id), ['lift', 'limiter', 'shift']);
  const s = { money: 0 };
  assert.deepEqual(G.fiammeQuando(s, 'e36'), { lift: true, limiter: true, shift: true }, 'senza stato: tutto acceso');
  assert.equal(G.fiammeQuandoSet(s, 'e36', 'shift', false), true);
  assert.deepEqual(G.fiammeQuando(s, 'e36'), { lift: true, limiter: true, shift: false });
  assert.deepEqual(G.fiammeQuando(s, 'panda'), { lift: true, limiter: true, shift: true }, 'solo su quell\'auto');
  G.fiammeQuandoSet(s, 'e36', 'lift', false); G.fiammeQuandoSet(s, 'e36', 'limiter', false);
  assert.deepEqual(G.fiammeQuando(s, 'e36'), { lift: false, limiter: false, shift: false });
  G.fiammeQuandoSet(s, 'e36', 'lift', true); G.fiammeQuandoSet(s, 'e36', 'limiter', true); G.fiammeQuandoSet(s, 'e36', 'shift', true);
  assert.equal(s.fiamme.qd.e36, undefined, 'tutto acceso: non resta niente nel salvataggio');
  assert.equal(G.fiammeQuandoSet(s, 'e36', 'inventato', false), false);
  assert.equal(G.fiammeQuandoSet(null, 'e36', 'lift', false), false);
  // il salvataggio sopravvive a JSON (è lo stato vero della partita) e non tocca il tipo montato
  const r = G.fiammeMonta(s, 'e36', 'borbottio', true); assert.ok(r.ok);
  G.fiammeQuandoSet(s, 'e36', 'shift', false);
  const s2 = JSON.parse(JSON.stringify(s));
  assert.equal(G.fiammeKit(s2, 'e36').id, 'borbottio'); assert.equal(G.fiammeQuando(s2, 'e36').shift, false);
});

test('fiamme: il muscle e il compressore vogliono 6 cilindri o più (anche con lo swap), il Big turbo e il Gruppo B il turbo', () => {
  const i4 = { cyl: 4, turbo: true }, i6 = { cyl: 6, turbo: false };
  for (const id of ['muscle', 'blower']) {
    const a = G.fiammeAdatta(gk(id), i4); assert.equal(a.ok, false); assert.equal(a.req, 'cil'); assert.match(a.why, /6 cilindri/);
    assert.ok(G.fiammeAdatta(gk(id), i6).ok, `${id} con 6 cilindri`);
    assert.ok(G.fiammeAdatta(gk(id), { turbo: false }).ok, `${id}: cilindri sconosciuti, non si blocca`);
  }
  for (const id of ['jdmboost', 'gruppob', 'rally']) { const a = G.fiammeAdatta(gk(id), i6); assert.equal(a.ok, false); assert.equal(a.req, 'turbo'); assert.ok(G.fiammeAdatta(gk(id), i4).ok); }
  assert.equal(G.fiammeAdatta(gk('muscle'), { diesel: true, cyl: 6 }).req, 'diesel');
  for (const id of ['crackle', 'jdm', 'drift', 'driftpro', 'nitro', 'super', 'hyper', 'drag', 'ossidrica']) assert.ok(G.fiammeAdatta(gk(id), { cyl: 3, turbo: false }).ok, `${id} va su ogni benzina`);
  const dz = { diesel: true, cyl: 6, turbo: true };
  for (const k of G.FIAMME_KIT.slice(1)) assert.equal(G.fiammeAdatta(k, dz).ok, k.id === 'lancia', `diesel + ${k.id}`);
  const inf = G.fiammeInfo('e36', {}), inf2 = G.fiammeInfo('panda', {});
  assert.equal(inf.cyl, 6); assert.equal(inf2.cyl, 3);
});

test('fiamme: i colori dei caratteri nuovi (giallo JDM, miscela grassa del V8 e del drift) e il colore Rosso fuoco', () => {
  const pal = (tipo) => { const s = new Set(); for (let i = 0; i < 40; i++) s.add(G.fiammaPalTipo(tipo, null, (i + 0.5) / 40)); return [...s]; };
  assert.ok(pal('jdm').includes('gialla') && !pal('jdm').includes('blu'));
  assert.ok(pal('muscle').includes('ricca') && pal('drift').includes('ricca'));
  assert.ok(pal('super').includes('gialla') && pal('super').includes('blu'));
  const rosso = G.FIAMME_COLORI.find((c) => c.id === 'rosso'); assert.ok(rosso && rosso.pal === 'ricca' && rosso.prezzo > 0);
  // la tavolozza esiste davvero nel disegno
  const fx = readFileSync(new URL('effetti2d.js', dir), 'utf8'); assert.match(fx, /ricca: \{ b: \[/);
});

test('fiamme: lunghezze (v0.230): il metro è il Borbottio, tutti i caratteri restano sotto il suo tetto, il Lanciafiamme al triplo e non oltre', () => {
  const R = new Function(src + ';return { FIAMMA_REF, FIAMMA_LUNG, FIAMME_TIPI, fiammaCopione, fiammaRnd, fiammaMolla };')();
  // la molla: libera sotto il 70 % del tetto, poi si schiaccia senza mai superarlo
  assert.equal(R.fiammaMolla(20, 100), 20);
  assert.ok(R.fiammaMolla(90, 100) < 90 && R.fiammaMolla(90, 100) > 70 && R.fiammaMolla(1e6, 100) <= 100);
  const max = {}, med = {};
  for (const tipo of R.FIAMME_TIPI.filter((t) => t !== 'torch')) {
    let m = 0, tot = 0, n = 0;
    for (let i = 0; i < 250; i++) for (const kind of ['lift', 'limiter', 'shift']) {
      for (const sk of [0.55, 1, 1.625]) {                                  // misura dell'evento × misura del tipo, dal più piccolo al più grosso (grossa × forza massima)
        const c = R.fiammaCopione(tipo, 2, R.fiammaRnd(i * 31 + 7), sk, { kind });
        for (const p of c.pops) { m = Math.max(m, p.len); }
        tot += Math.max(...c.pops.map((p) => p.len)); n++;
      }
    }
    max[tipo] = m; med[tipo] = tot / n;
    assert.ok(m <= R.FIAMMA_REF * R.FIAMMA_LUNG[tipo] + 1e-9, `${tipo}: ${m.toFixed(1)} sotto il tetto ${R.FIAMMA_REF * R.FIAMMA_LUNG[tipo]}`);
    if (tipo !== 'drago') assert.ok(m <= R.FIAMMA_REF * 1.15 + 1e-9, `${tipo}: non supera il Borbottio di più del 15 %`);
  }
  assert.ok(max.drago > R.FIAMMA_REF * 2 && max.drago <= R.FIAMMA_REF * 3, 'il Lanciafiamme arriva a più del doppio ma non oltre il triplo');
  assert.ok(med.drago > med.drag * 2, 'e in media è molto più lungo degli altri');
  assert.ok(med.rally < R.FIAMMA_REF && med.drift < R.FIAMMA_REF && med.drag < R.FIAMMA_REF, 'in media le fiamme grosse stanno ben sotto il tetto');
});

test('fiamme: la forma cambia più della lunghezza (aderenti, slanciate, ricche o spoglie di pezzi incandescenti)', () => {
  const R = new Function(src + ';return { fiammaCopione, fiammaRnd };')();
  const lung = new Set(), grumi = new Set(), stacco = new Set(); let lingue = 0;
  for (let i = 0; i < 200; i++) {
    const c = R.fiammaCopione('rally', 2, R.fiammaRnd(i + 1), 1, { kind: 'lift' }), m = c.pops.reduce((a, p) => (p.len > a.len ? p : a), c.pops[0]);
    lung.add(Math.round(m.len / 3)); grumi.add(m.clumps); stacco.add(m.detach >= 0.78);
    if (c.pops.length > 3) lingue++;
  }
  assert.ok(lung.size >= 6, 'lunghezze diverse a ogni scena');
  assert.ok(grumi.size >= 5, 'a volte tanti pezzi incandescenti, a volte pochi');
  assert.ok(stacco.has(true) && stacco.has(false), 'a volte aderente al tubo, a volte si stacca');
  assert.ok(lingue > 20, 'a volte una seconda lingua');
});

test('marmitta: il calore corre sotto l\'auto, alla cambiata rientra, al limitatore arriva e la marmitta parte dal minimo (v0.277); si raffredda tutto insieme (v0.280)', () => {
  const S = new Function(src + ';return { MARMITTA, marmittaRossa, marmittaCalore };')();
  assert.deepEqual(S.MARMITTA.inizio, [13, 9.5, 3], 'soglie della marmitta di prima');
  assert.deepEqual(S.MARMITTA.picco, [21, 15, 7]);
  const su = { rpm: 6400, lim: 6500, gas: 1, acceso: true, tier: 0 }, giu = { rpm: 4400, lim: 6500, gas: 1, acceso: true, tier: 0 };
  const corri = (st, sec, o) => { for (let t = 0; t < sec; t += 0.05) st = S.marmittaCalore(st, 0.05, o); return st; };
  // una marcia tirata (2,5 s negli ultimi giri): quasi in fondo, marmitta ancora fredda
  let st = corri({ s: 0, h: 0 }, 2.5, su);
  assert.ok(st.s > 0.6 && st.s < 1, 'quasi alla marmitta ' + st.s);
  assert.equal(S.marmittaRossa(st.h, 0), 0);
  // cambiata (v0.280): niente rientro nel motore, resta dov'è e si spegne tutto insieme, piano
  const s0 = st.s; let st2 = corri(st, 0.5, giu);
  assert.equal(st2.s, s0, 'resta dov\'era arrivato'); assert.ok(st2.i > 0.6 && st2.i < 1, 'si spegne piano ' + st2.i);
  // ritirando prima che si spenga riparte da lì
  const st3 = corri(st2, 0.5, su); assert.ok(st3.s > s0 && st3.i === 1, 'riparte da dov\'era');
  st = corri(st, 3, giu);
  assert.equal(st.s, 0, 'spento del tutto'); assert.equal(st.i, 0);
  // limitatore tenuto: arriva, e da lì la marmitta parte dal minimo e sale coi suoi tempi (8 s di serie)
  st = corri({ s: 0, h: 0 }, S.MARMITTA.sotto.sale[0] + 0.05, su);
  assert.equal(st.s, 1);
  assert.ok(S.marmittaRossa(st.h, 0) < 0.01, 'arrivato: marmitta al minimo');
  st = corri(st, 4, su); const meta = S.marmittaRossa(st.h, 0);
  assert.ok(meta > 0.3 && meta < 0.7, 'a metà ' + meta);
  st = corri(st, 4.2, su); assert.ok(S.marmittaRossa(st.h, 0) > 0.99, 'incandescente dopo 8 s');
  // mollando (v0.280): marmitta e calore sotto si raffreddano insieme, da subito; il calore sotto si spegne poco dopo la marmitta
  let prima = st.i; st = corri(st, 0.5, giu); assert.ok(st.i < prima, 'comincia subito a calare'); assert.equal(st.s, 1, 'non rientra');
  for (let k = 0; k < 400 && S.marmittaRossa(st.h, 0) > 0.02; k++) { prima = st.i; st = corri(st, 0.05, giu); assert.ok(st.i <= prima); }
  assert.ok(st.i > 0, 'marmitta fredda, sotto resta un filo'); st = corri(st, 3, giu);
  assert.equal(st.s, 0); assert.equal(st.i, 0); assert.equal(S.marmittaRossa(st.h, 0), 0);
});

test('marmitta: secondi negli alti giri prima del lumino rosso (v0.288): moderna di serie 19, turbo di serie 15, medio 12-9, tanto 5-4', () => {
  const S = new Function(src + ';return { marmittaRossa, marmittaCalore, marmittaTempi, flameTier };')();
  const su = { rpm: 6400, lim: 6500, gas: 1, acceso: true, tier: 0 }, giu = { ...su, gas: 0 };
  const lumino = (score) => { const tp = S.marmittaTempi(score); let st = { s: 0, h: 0 }, t = 0; while (!(st.s > 0) && t < 60) { st = S.marmittaCalore(st, 0.05, { ...su, tempi: tp }); t += 0.05; } return t; };
  const asp = S.flameTier({ tune: { pw: 1 } }, 1).score, tur = S.flameTier({ tune: { pw: 1, turbo: { max: 0.6 } } }, 1).score;
  const near = (v, x, d) => Math.abs(v - x) <= d;
  assert.ok(near(lumino(asp), 17.1, 0.3), 'moderna di serie (19 - 1,9 di anticipo, v0.290) ' + lumino(asp));
  assert.ok(near(lumino(tur), 14, 0.5), 'turbo di serie ' + lumino(tur));
  assert.ok(lumino(0.6) <= 11.1 && lumino(1.9) >= 7.9, 'medio tuning tra 11 e 8');
  assert.ok(near(lumino(2.5), 3.7, 0.5) && near(lumino(9), 3, 0.2), 'tanto lavorata 4-3');
  { const tp = S.marmittaTempi(asp); assert.ok(near(tp.sale, 19 * 0.36, 0.01), 'corsa dal motore allo scarico il doppio di prima (v0.290)'); assert.ok(S.marmittaTempi(9).sale >= 3); }
  // prima del lumino non si vede niente; mollando l'attesa torna indietro piano
  const tp = S.marmittaTempi(asp); let st = { s: 0, h: 0 }; // attesa 17,1 s
  for (let t = 0; t < 10; t += 0.05) st = S.marmittaCalore(st, 0.05, { ...su, tempi: tp });
  assert.equal(st.s, 0); assert.equal(st.i, 0); assert.ok(near(st.w, 10, 0.1));
  for (let t = 0; t < 3; t += 0.05) st = S.marmittaCalore(st, 0.05, { ...giu, tempi: tp });
  assert.ok(near(st.w, 7, 0.1), 'torna indietro di un secondo al secondo ' + st.w);
  // dopo il lumino la marmitta arriva incandescente, poi si spegne mollando
  for (let t = 0; t < 40; t += 0.05) st = S.marmittaCalore(st, 0.05, { ...su, tempi: tp });
  assert.ok(S.marmittaRossa(st.h, 0, tp) > 0.99, 'incandescente');
  for (let t = 0; t < 60; t += 0.05) st = S.marmittaCalore(st, 0.05, { ...giu, tempi: tp });
  assert.equal(st.i, 0); assert.equal(st.s, 0);
});
