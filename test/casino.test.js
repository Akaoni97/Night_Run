// Il Casinò Mezzanotte (casino.js, v0.214): dove sta, il banco vince sempre un po' (ma non troppo), le regole dei giochi,
// i soldi (mai a credito, puntata massima coi km), il jackpot della slot, il blackjack, i traguardi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'casino.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { SupraSim, StreetGame, VG, TRG_LIST, CS, CS_SIMBOLI, CS_RULLI, CS_RUOTA, CS_PIATTO, csSlotPremio, csSlotRtp, csRouletteVincita, csBjValore, csBjInizia, csBjChiudi, csTettoKm };')();
const trip = (km = 50, money = 10000) => { const sim = new E.SupraSim(), game = new E.StreetGame(sim, () => 0.5); game.startTrip(); game.s.dist = km * 1000; game.s.money = money; return game; };
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };
const lcg = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('casinò: è la dodicesima tappa di ogni giro, al posto del secondo motel (il primo motel resta)', () => {
  const S = E.VG.stop(11); assert.equal(S.id, 'casino'); assert.equal(S.name, 'Casinò Mezzanotte'); assert.equal(S.x, 37000);
  assert.equal(E.VG.stop(23).id, 'casino'); assert.equal(E.VG.stop(5).id, 'motel'); assert.equal(E.VG.stop(17).id, 'motel');
});

test('casinò: il banco vince sempre un po\', ma non troppo (slot, ruota, roulette, blackjack)', () => {
  for (const R of E.CS_RULLI) assert.equal(R.length, E.CS_SIMBOLI.reduce((a, s) => a + s.n, 0));
  const slot = E.csSlotRtp(); assert.ok(slot > 0.9 && slot < 0.98, `slot ${slot}`);
  const ruota = E.CS_RUOTA.reduce((a, m) => a + m, 0) / E.CS_RUOTA.length; assert.equal(E.CS_RUOTA.length, 40); assert.ok(ruota > 0.9 && ruota < 1, `ruota ${ruota}`);
  assert.equal(E.CS_RUOTA.filter((m) => m === 10).length, 1, 'un solo ×10');
  let rl = 0; for (let n = 0; n < 37; n++) rl += E.csRouletteVincita([{ tipo: 'rosso', eur: 1 }], n); assert.ok(Math.abs(rl / 37 - 36 / 37) < 1e-9, 'roulette: 36/37');
  let rn = 0; for (let n = 0; n < 37; n++) rn += E.csRouletteVincita([{ tipo: 'numero', n: 17, eur: 1 }], n); assert.equal(rn, 36);
  assert.deepEqual([...E.CS_PIATTO].sort((a, b) => a - b), Array.from({ length: 37 }, (_, i) => i));
  // blackjack giocato con una strategia semplice: il banco resta un po' avanti
  let net = 0, stk = 0; const r = lcg(11);
  for (let i = 0; i < 200000; i++) { const st = E.csBjInizia(1, r); while (!st.fine) { const v = E.csBjValore(st.io), d = Math.min(10, st.banco[0].r === 1 ? 11 : st.banco[0].r);
    if (v.tot < 12 || (v.tot < 17 && d >= 7) || (v.soft && v.tot < 18)) { st.io.push({ r: 1 + Math.floor(r() * 13), s: 0 }); if (E.csBjValore(st.io).tot > 21) { st.fine = true; st.torna = 0; } } else E.csBjChiudi(st, r); }
    net += st.torna - st.eur; stk += st.eur; }
  const bj = 1 + net / stk; assert.ok(bj > 0.93 && bj < 1, `blackjack ${bj}`);
});

test('casinò: premi della slot, valori del blackjack', () => {
  assert.equal(E.csSlotPremio(['sette', 'sette', 'sette']).m, 200);
  assert.ok(E.csSlotPremio(['notte', 'notte', 'notte']).jackpot);
  assert.equal(E.csSlotPremio(['ciliegia', 'limone', 'ciliegia']).m, 4);
  assert.equal(E.csSlotPremio(['bar', 'turbo', 'sette']).m, 2);
  assert.equal(E.csSlotPremio(['limone', 'campana', 'bar']).m, 0);
  assert.deepEqual(E.csBjValore([{ r: 1 }, { r: 13 }]), { tot: 21, soft: true, bj: true });
  assert.equal(E.csBjValore([{ r: 1 }, { r: 1 }, { r: 9 }]).tot, 21);
  assert.equal(E.csBjValore([{ r: 10 }, { r: 6 }, { r: 9 }]).tot, 25);
});

test('casinò: mai a credito, puntata massima coi km, i soldi tornano giusti', () => {
  assert.equal(E.csTettoKm(0), 100); assert.equal(E.csTettoKm(40), 500); assert.equal(E.csTettoKm(500), 2500);
  const g = trip(10, 50);
  assert.equal(g.csSlot(100).ok, false, 'oltre la puntata massima');
  assert.equal(g.csSlot(60).ok, false, 'non a credito');
  g.s.money = -200; assert.equal(g.csRuota(5).ok, false, 'in rosso non si gioca');
  // ruota: lo spicchio 0 vale ×10
  const g2 = trip(50, 1000); const r = g2.csRuota(100, seq(0)); assert.ok(r.ok); assert.equal(r.m, 10); assert.equal(g2.s.money, 1000 - 100 + 1000);
  // roulette: rosso e il 17 con l'uscita del 17 (nero): vince solo il numero
  const g3 = trip(50, 1000); const n17 = 17 / 37 + 0.001; const r3 = g3.csRoulette([{ tipo: 'rosso', eur: 10 }, { tipo: 'numero', n: 17, eur: 10 }], seq(n17));
  assert.equal(r3.n, 17); assert.equal(r3.win, 360); assert.equal(g3.s.money, 1000 - 20 + 360);
  const b = g3.csBilancio(); assert.equal(b.giocato, 20); assert.equal(b.vinto, 360); assert.equal(b.netto, 340);
});

test('casinò: il jackpot della slot cresce con le giocate e con tre lune si vince (tutto da € 100 in su)', () => {
  const g = trip(100, 100000), L = E.CS_RULLI[0].length;
  const pos = (id, i) => (E.CS_RULLI[i].indexOf(id) + 0.5) / L;
  const before = g.cs().pool; g.csSlot(100, seq(pos('limone', 0), pos('campana', 1), pos('bar', 2)));
  assert.ok(g.cs().pool > before, 'il jackpot cresce');
  const pool = g.cs().pool + 100 * E.CS.poolK, m0 = g.s.money;
  const r = g.csSlot(100, seq(pos('notte', 0), pos('notte', 1), pos('notte', 2)));
  assert.ok(r.jackpot > 0 && Math.abs(r.jackpot - pool) < 1); assert.equal(g.s.money, m0 - 100 + r.win); assert.equal(g.cs().pool, E.CS.pool0);
  assert.equal(g.cs().jackpot, 1);
  // con € 10 solo un decimo
  const g2 = trip(100, 1000); const r2 = g2.csSlot(10, seq(pos('notte', 0), pos('notte', 1), pos('notte', 2)));
  assert.ok(Math.abs(r2.jackpot - (E.CS.pool0 + 10 * E.CS.poolK) / 10) < 1);
});

test('casinò: blackjack in gioco (dai, carta, stai, raddoppia) e i traguardi', () => {
  const g = trip(100, 1000);
  // io: 10 e 6, banco: 10 e 7 → stai → perdi; carte: r = 1 + floor(x*13)
  const c = (r) => (r - 1 + 0.5) / 13;
  let r = g.csBj('dai', 50, seq(c(10), 0, c(6), 0, c(10), 0, c(7), 0)); assert.ok(r.ok); assert.equal(r.st.fine, false);
  assert.equal(g.csBj('dai', 50).ok, false, 'una mano alla volta');
  r = g.csBj('stai'); assert.equal(r.st.esito, 'perdi'); assert.equal(g.s.money, 950);
  // raddoppio: io 6+5, poi 10 = 21; banco 10+7
  r = g.csBj('dai', 100, seq(c(6), 0, c(5), 0, c(10), 0, c(7), 0)); r = g.csBj('raddoppia', 0, seq(c(10), 0)); assert.equal(r.st.eur, 200); assert.equal(r.st.esito, 'vinci'); assert.equal(g.s.money, 950 - 200 + 400);
  // blackjack subito: paga 3 a 2
  r = g.csBj('dai', 100, seq(c(1), 0, c(13), 0, c(9), 0, c(7), 0)); assert.equal(r.st.esito, 'blackjack'); assert.equal(g.s.money, 1150 - 100 + 250); assert.equal(g.cs().bj, 1);
  const ids = E.TRG_LIST.map((t) => t.id); for (const id of ['casino1', 'casinoBj', 'casinoBig', 'casinoJack']) assert.ok(ids.includes(id), id);
  assert.ok(E.TRG_LIST.find((t) => t.id === 'casinoBj').check(g));
});
