'use strict';
// Il motore che si rompe davvero (rottura.js, v0.303)
const test = require('node:test');
const assert = require('node:assert');
const { ROT, rotAbuso, rotTipo, rotPasso, rotCopione, rotCambioPrezzo } = require('../rottura.js');

// caso ripetibile
const seme = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const caldo = { waterT: 121, oilT: 140, egt: 1050, turbo: true, gas: 1, rpm: 6000, minimo: 850, protezione: false, motore: 1 };
// secondi di guida finché si rompe (o null se entro il tetto non succede)
function quanto(d, rnd, tetto = 1200, dt = 0.1) {
  let st = null;
  for (let t = 0; t < tetto; t += dt) { const o = rotPasso(st, dt, d, rnd); st = o.st; if (o.rompe) return t; }
  return null;
}

test('rottura: con la protezione motore o fuori dalla zona rossa non si rompe mai', () => {
  const r = seme(7);
  assert.equal(quanto({ ...caldo, protezione: true }, r, 1500), null, 'con la protezione');
  assert.equal(quanto({ ...caldo, waterT: 108, oilT: 125, egt: 900 }, r, 1500), null, 'caldo ma sotto la zona rossa');
  assert.equal(quanto({ ...caldo, gas: 0.2 }, r, 1500), null, 'col gas quasi chiuso');
  assert.equal(rotAbuso({ waterT: 90, oilT: 100, egt: 600 }).a, 0);
});

test('rottura: maltrattandolo prima o poi si rompe, mai subito, e non sempre allo stesso secondo', () => {
  const tempi = [];
  for (let s = 1; s <= 40; s++) tempi.push(quanto(caldo, seme(s * 977)));
  assert.ok(tempi.every((t) => t !== null), 'prima o poi si rompe');
  assert.ok(Math.min(...tempi) >= ROT.minimo[0], 'mai prima del minimo: ' + Math.min(...tempi).toFixed(1));
  const media = tempi.reduce((a, b) => a + b, 0) / tempi.length;
  assert.ok(media > 120 && media < 320, 'in media tre-quattro minuti di abuso pieno (v0.304): ' + media.toFixed(0));
  assert.ok(Math.max(...tempi) - Math.min(...tempi) > 40, 'una sorpresa: i tempi cambiano tanto');
  // col motore già malandato arriva prima, in media
  const mal = []; for (let s = 1; s <= 40; s++) mal.push(quanto({ ...caldo, motore: 0.1 }, seme(s * 977)));
  assert.ok(mal.reduce((a, b) => a + b, 0) / mal.length < media, 'col motore stanco si rompe prima');
});

test('rottura: raffreddandosi il rischio accumulato torna indietro piano', () => {
  const r = seme(3); let st = null;
  for (let t = 0; t < 20; t += 0.1) st = rotPasso(st, 0.1, caldo, r).st;
  const pieno = st.t;
  for (let t = 0; t < 10; t += 0.1) st = rotPasso(st, 0.1, { ...caldo, waterT: 90, oilT: 100, egt: 500 }, r).st;
  assert.ok(st.t < pieno && st.t > 0, `${pieno.toFixed(1)} → ${st.t.toFixed(1)}`);
});

test('rottura: il tipo dipende da cosa soffriva, la turbina solo col turbo', () => {
  const conta = (ab, turbo) => { const c = { botto: 0, bielle: 0, grippato: 0, turbina: 0 }; for (let i = 0; i < 200; i++) c[rotTipo(ab, turbo, (i + 0.5) / 200)]++; return c; };
  const acqua = conta({ a: 1, acqua: 1, olio: 0, egt: 0 }, false), egt = conta({ a: 1, acqua: 0, olio: 0, egt: 1 }, true), olio = conta({ a: 1, acqua: 0, olio: 1, egt: 0 }, true);
  assert.ok(acqua.grippato > acqua.bielle, 'acqua bollente: soprattutto grippato');
  assert.equal(acqua.turbina, 0, 'senza turbo niente turbina');
  assert.ok(egt.turbina > egt.botto && egt.turbina > egt.grippato, 'turbina rovente: soprattutto la turbina');
  assert.ok(olio.botto + olio.bielle > olio.grippato + olio.turbina, 'olio bollente: botto o bielle');
  for (const c of [acqua, egt, olio]) assert.ok(Object.values(c).filter((n) => n > 0).length >= 3, 'sempre almeno tre possibilità');
});

test('rottura: le sequenze (il botto muore subito, le altre girano male e poi si spengono)', () => {
  assert.equal(rotCopione('botto', 0).morto, true);
  for (const tipo of ['bielle', 'grippato', 'turbina']) {
    const C = ROT.copioni[tipo];
    assert.equal(rotCopione(tipo, 0.1).morto, false, tipo + ' all\'inizio gira ancora');
    assert.ok(rotCopione(tipo, C.muore * 0.9).pw < rotCopione(tipo, 0.1).pw, tipo + ' gira sempre peggio');
    assert.equal(rotCopione(tipo, C.muore + 0.01).morto, true, tipo + ' alla fine muore');
  }
  assert.equal(rotCopione('turbina', 1).fase, 'fischio');
  assert.equal(rotCopione('turbina', ROT.copioni.turbina.rompe + 0.5).fase, 'tossisce');
  for (const t of Object.keys(ROT.copioni)) assert.ok(ROT.frasi.dopo[t].length >= 2, 'frasi del pilota per ' + t);
});

test('rottura: il cambio motore costa una fraccata di soldi, di più per i motori grossi', () => {
  assert.ok(rotCambioPrezzo(60) >= ROT.cambio.min);
  assert.ok(rotCambioPrezzo(300) > rotCambioPrezzo(100));
  assert.ok(rotCambioPrezzo(100) >= 3000 && rotCambioPrezzo(100) % 50 === 0);
});

test('rottura: la partita (servizio da Nico, revisione rifiutata, traino col motore fuso)', () => {
  global.GAME_SERVICES = [{ id: 'motore', name: 'Revisione motore', price: 650 }];
  delete require.cache[require.resolve('../rottura.js')];
  const m = { oil: 1, testata: 1, turbina: 1, blocco: 1 };
  class G { maint() { return m; } serviceCost() { return 650; } service() { return { ok: true, rev: true }; } disc() { return 1; } say() {} }
  global.StreetGame = G;
  require('../rottura.js');
  assert.ok(GAME_SERVICES.some((s) => s.id === 'cambiomotore'), 'Cambio motore nella lista di Nico');
  const g = new G(); g.mode = 'career'; g.s = { money: 100000 }; g.sim = { estimatePeak: () => ({ cv: 150 }) };
  assert.equal(g.motoreRotto(), null);
  assert.equal(g.service('cambiomotore').ok, false, 'col motore sano non serve');
  m.rotto = 'botto'; m.cambiomotore = 0;
  assert.equal(g.motoreRotto(), 'botto');
  assert.equal(g.service('motore').ok, false, 'la revisione non basta');
  const c = g.serviceCost('cambiomotore'); assert.equal(c, rotCambioPrezzo(150));
  const r = g.service('cambiomotore');
  assert.ok(r.ok); assert.equal(m.rotto, null); assert.equal(m.cambiomotore, 1); assert.equal(g.s.money, 100000 - c);
  assert.equal(g.service('oil').rev, true, 'gli altri servizi come prima');
  delete global.StreetGame; delete global.GAME_SERVICES;
});

test('rottura (v0.306): di serie non si rompe mai, senza raffreddamento si scassa presto, con tutto regge molto di più', () => {
  const { rotRaff } = require('../rottura.js');
  const rosso = { waterT: 125, oilT: 150, egt: 1090, turbo: true, gas: 1, rpm: 6000, minimo: 800, protezione: false, motore: 1 };
  for (const s0 of [1, 7, 42]) {
    assert.strictEqual(quanto(Object.assign({}, rosso, { stress: 0, raff: 0 }), seme(s0), 900), null, 'di serie');
    const nudo = quanto(Object.assign({}, rosso, { stress: 1.5, raff: 0 }), seme(s0), 900), pieno = quanto(Object.assign({}, rosso, { stress: 1.5, raff: 1 }), seme(s0), 900);
    assert.ok(nudo !== null && nudo < 40 && (pieno === null || pieno > nudo * 1.8), `seme ${s0}: senza raffreddamento ${nudo} s, con tutto ${pieno} s`);
  }
  assert.strictEqual(rotRaff({}, true), 0);
  assert.strictEqual(rotRaff({ coolW: 2.8, coolO: 4.5, bendSoak: 0.65, ic: { heat: 0 } }, true), 1);
});

test('rottura: la scena (v0.308) scende dal lato strada, gira intorno al muso, guarda il motore, torna e risale', () => {
  const { ROT_SCENA, rotScena, rotScenaDur } = require('../rottura.js');
  const T = rotScenaDur();
  assert.ok(T > 9 && T < 15, 'dura ' + T.toFixed(1));
  assert.equal(rotScena(0.1).k, 'out'); assert.equal(rotScena(0.1).lato, 'strada');
  const g = rotScena(T / 2);
  assert.equal(g.k, 'guarda'); assert.equal(g.lato, 'vicino'); assert.equal(g.x, ROT_SCENA.cofano); assert.equal(g.dir, -1, 'guarda verso il motore');
  const fasi = []; for (let t = 0; t < T; t += 0.05) { const m = rotScena(t); if (fasi[fasi.length - 1] !== m.fase) fasi.push(m.fase); }
  assert.deepEqual(fasi, ['scende', 'va', 'guarda', 'torna', 'sale']);
  // camminando dal lato strada passa a quello del marciapiede solo davanti al muso
  for (let t = 0; t < T; t += 0.05) { const m = rotScena(t); if (m.k === 'walk' && m.x < ROT_SCENA.giro) assert.ok(m.z <= -0.99); }
  assert.equal(rotScena(T + 0.1), null); assert.equal(rotScena(-1), null);
});
