// Il Ritrovo Notturno (ritrovo.js, v0.247): dove sta, i punteggi dell'auto, il tempo sui 400 m, le prove una volta
// per serata, la sfida coi soldi (mai a credito), il rispetto coi livelli e le valigette, i traguardi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'casino.js', 'ritrovo.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { SupraSim, StreetGame, VG, TRG_LIST, RT, rtLivello, rt400, rtPunti, rtTema, rtLiv, rtRispetto, rtProfilo, rtRivaleLook, rtSfidante, rtCorsa, rtPratica, rtMostraVerde, rtPraticaEsito, rtGrado };')();
const trip = (km = 50, money = 10000) => { const sim = new E.SupraSim(), game = new E.StreetGame(sim, () => 0.5); game.startTrip(); game.s.dist = km * 1000; game.s.money = money; return game; };
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('ritrovo: è la quinta tappa di ogni giro, al posto del secondo bar (il primo bar resta)', () => {
  const S = E.VG.stop(4); assert.equal(S.id, 'meet'); assert.equal(S.name, 'Ritrovo Notturno'); assert.equal(S.x, 14600);
  assert.equal(E.VG.stop(16).id, 'meet'); assert.equal(E.VG.stop(0).id, 'bar'); assert.equal(E.VG.stop(12).id, 'bar');
});

test('ritrovo: punteggi dell\'auto e tempo sui 400 m', () => {
  const tun = { exhaust: { items: [{ id: 'oem' }, { id: 'a' }, { id: 'b' }] }, susp: { items: [{ id: 's0' }, { id: 's1' }] } };
  assert.equal(E.rtLivello(tun, { exhaust: 'oem' }, 'exhaust'), 0);
  assert.equal(E.rtLivello(tun, { exhaust: 'b' }, 'exhaust'), 1);
  assert.equal(E.rtLivello(tun, {}, 'manca'), 0);
  const serie = E.rtPunti({ tuning: tun, sel: { exhaust: 'oem', susp: 's0' }, cos: { kit: 'none' }, cv: 60, kg: 900 });
  assert.deepEqual([serie.suono, serie.look], [0, 0]); assert.ok(serie.cavalli < 15, 'una utilitaria ha pochi punti cavalli');
  const prep = E.rtPunti({ tuning: tun, sel: { exhaust: 'b', susp: 's1' }, cos: { kit: 'tuning', wheels: 'a5', glow: '#3ae0ff' }, fiamme: true, cv: 400, kg: 1300 });
  assert.ok(prep.suono > 30 && prep.look > 50 && prep.cavalli > 70, JSON.stringify(prep));
  for (const v of Object.values(E.rtPunti({ cv: 2000, kg: 500, cos: Object.fromEntries(Object.keys(E.RT.look).map((k) => [k, 'x'])) }))) assert.ok(v <= 100 && v >= 0);
  // quarto di miglio: Supra (1.500 kg, 280 CV) ~13,3 s, Panda (840 kg, 54 CV) ~19 s
  assert.ok(Math.abs(E.rt400(1500, 280) - 13.3) < 0.2, String(E.rt400(1500, 280)));
  assert.ok(Math.abs(E.rt400(840, 54) - 19.0) < 0.3, String(E.rt400(840, 54)));
  assert.equal(E.rt400(1000, 0), 99);
});

test('ritrovo: le prove si fanno una volta per serata e danno rispetto (doppio col tema)', () => {
  const g = trip(30, 1000), n = 4, P = { suono: 60, look: 99, cavalli: 50 };
  const r = g.rtProva(n, 'suono', P); assert.ok(r.ok); assert.ok(r.guad >= 1);
  assert.equal(g.rtProva(n, 'suono', P).ok, false, 'già fatto stasera');
  assert.ok(g.rtProva(16, 'suono', P).ok, 'alla serata dopo sì');
  assert.equal(E.rtRispetto(60, false) * 2, E.rtRispetto(60, true));
  // mostra l'auto: 99 punti battono sempre l'auto della serata, e c'è il premio
  const m0 = g.s.money, l = g.rtProva(n, 'look', P); assert.ok(l.vinto); assert.ok(l.premio > 0); assert.equal(g.s.money, m0 + l.premio);
  assert.equal(g.rt().auto, 1); assert.equal(g.rt().serate, 2);
  // di giorno no
  const d = trip(30); d.notte = () => false; assert.equal(d.rtProva(4, 'suono', P).ok, false);
});

test('ritrovo: la sfida dei 400 m (mai a credito, tetto coi km, sfidante vicino al tuo tempo)', () => {
  const spec = { a: { cv: 300, kg: 1400 }, b: { cv: 80, kg: 900 }, c: { cv: 290, kg: 1450 }, d: { cv: 150, kg: 1100 } };
  const mio = E.rt400(1400, 290), sf = E.rtSfidante(4, mio, Object.keys(spec), (id) => spec[id]);
  assert.ok(['a', 'c'].includes(sf.id), 'lo sfidante ha un\'auto simile alla tua'); assert.ok(Math.abs(sf.t - mio) < E.RT.sfidaVicino);
  const g = trip(10, 80), P = { suono: 0, look: 0, cavalli: 60 };
  assert.equal(g.rtSfida(4, 250, mio, sf, P).ok, false, 'oltre il tetto di € 100');
  assert.equal(g.rtSfida(4, 100, mio, sf, P).ok, false, 'non a credito');
  const g2 = trip(60, 1000);
  const v = g2.rtSfida(4, 500, 12, { id: 'x', t: 14 }, P, seq(0.5)); assert.ok(v.ok && v.vinto); assert.equal(g2.s.money, 1500);
  assert.equal(g2.rtSfida(4, 100, 12, { id: 'x', t: 14 }, P).ok, false, 'una sola corsa per serata');
  const p = g2.rtSfida(16, 500, 15, { id: 'x', t: 12 }, P, seq(0.5)); assert.ok(p.ok && !p.vinto); assert.equal(g2.s.money, 1000);
  assert.deepEqual([g2.rt().sfide, g2.rt().vinte], [2, 1]);
  const c = E.rtCorsa(12, 12, seq(0, 1)); assert.ok(c.mio < c.suo && c.vinto);
});

test('ritrovo: il rispetto sale di livello e ogni livello nuovo dà la sua valigetta', () => {
  const g = trip(30, 1000), dati = []; g.caseGrant = (tipo) => dati.push(tipo);
  assert.equal(E.rtLiv(0).nome, 'Sconosciuto'); assert.equal(E.rtLiv(15).nome, 'Faccia nota'); assert.equal(E.rtLiv(500).prossimo, null);
  let n = 4; while (g.rt().risp < 45) { g.rtProva(n, 'suono', { suono: 100, look: 0, cavalli: 0 }); n += 12; }
  assert.deepEqual(dati, ['bronzo', 'argento']); assert.equal(g.rt().liv, 2);
  // le serate vecchie si dimenticano (al massimo 40), il rispetto resta
  for (let k = 0; k < 50; k++) g.rtSegna(1000 + k, 'look', 10, false);
  assert.ok(Object.keys(g.rt().fatti).length <= 40);
  // il tema della serata è sempre lo stesso per la stessa tappa
  assert.deepEqual(E.rtTema(4), E.rtTema(4)); assert.ok(E.RT.temi.some((t) => t[0] === E.rtTema(4)[0]));
  assert.ok(E.rtRivaleLook(4) >= E.RT.rivaleLook[0] && E.rtRivaleLook(200) <= E.RT.rivaleLook[1]);
});

test('ritrovo: i traguardi ci sono e si sbloccano dallo stato', () => {
  const ids = ['ritrovo1', 'ritrovoAuto', 'ritrovoSfide', 'ritrovoLeggenda'];
  for (const id of ids) assert.ok(E.TRG_LIST.find((t) => t.id === id), id);
  const g = trip(); g.rt().serate = 1; g.rt().auto = 1;
  assert.equal(E.TRG_LIST.find((t) => t.id === 'ritrovo1').check(g), true);
  assert.deepEqual(E.TRG_LIST.find((t) => t.id === 'ritrovoSfide').check(g), [0, 5]);
});


test('semaforo di prova: il verde usa un attimo variabile e la finestra si chiude', () => {
  const {rtPratica,rtPraticaEsito}=E, p=rtPratica(1000,()=>.5);
  assert.equal(p.verde,2950); assert.equal(p.termine,4750);
  assert.equal(rtPraticaEsito(null,1000).stato,'pronto');
  assert.equal(rtPraticaEsito(p,2949).stato,'attesa');
  assert.equal(rtPraticaEsito(p,2950).stato,'verde');
  assert.equal(rtPraticaEsito(p,4750).stato,'scaduta');
  assert.ok(rtPratica(1000,()=>0).verde < rtPratica(1000,()=>0.9).verde);
});

test('semaforo di prova: falsa partenza, millisecondi veri e nessun cambiamento ai soldi', () => {
  const {rtPratica,rtPraticaEsito}=E, g=trip(), m=g.s.money, r=g.rt().risp;
  const p=rtPratica(1000,()=>0);
  assert.equal(rtPraticaEsito({...p,premuto:2449},5000).stato,'falsa');
  assert.deepEqual(rtPraticaEsito({...p,premuto:2718},5000),{stato:'fatto',ms:268});
  assert.equal(rtPraticaEsito({...p,premuto:4500},5000).stato,'scaduta');
  assert.equal(g.s.money,m);assert.equal(g.rt().risp,r);
});


test('modalità visiva: misura dal verde effettivamente mostrato, non dalla scadenza teorica', () => {
  const {rtPratica,rtMostraVerde,rtPraticaEsito,rtGrado}=E, p=rtPratica(1000,()=>0,true);
  assert.equal(rtPraticaEsito(p,2500).stato,'attesa');
  assert.equal(rtMostraVerde(p,2449),false);
  assert.equal(rtMostraVerde(p,2538),true);
  assert.equal(rtMostraVerde(p,2600),false);
  assert.equal(rtPraticaEsito({...p,premuto:2500},3000).stato,'falsa');
  assert.deepEqual(rtPraticaEsito({...p,premuto:2758},3000),{stato:'fatto',ms:220});
  assert.equal(rtPraticaEsito(p,4338).stato,'scaduta');
  assert.equal(rtGrado(220),'Fulmine'); assert.equal(rtGrado(330),'Buono');
});

test('reputazione: entrambe le prove gratuite danno la doppietta una sola volta, in entrambi gli ordini', () => {
  for (const [prima, seconda] of [['suono','look'], ['look','suono']]) {
    const g = trip(), n = 4;
    assert.equal(g.rtSegna(n, prima, 50, false).bonus, 0);
    assert.equal(g.rtSegna(n, 'sfida', 50, true).bonus, 0);
    const out = g.rtSegna(n, seconda, 50, true);
    assert.equal(out.bonus, 3);
    assert.equal(out.guad, E.rtRispetto(50, true) + 3);
    const saldo = g.rt().risp;
    assert.equal(g.rtSegna(n, seconda, 50, true).guad, 0);
    assert.equal(g.rt().risp, saldo);
    assert.equal(E.rtProfilo(g.rt()).storico[0].bonus, 3);
    assert.equal(g.rtSegna(n + 12, seconda, 50, false).bonus, 0);
    assert.equal(E.rtProfilo(g.rt()).storico.length, 3);
  }
});

test('reputazione: i salvataggi già esistenti conservano grado, punti e valigette già assegnate', () => {
  const g = trip(), premi = [];
  g.caseGrant = (tipo) => premi.push(tipo);
  Object.assign(g.rt(), { risp: 38, liv: 1 });
  const prima = E.rtProfilo(g.rt());
  assert.deepEqual([prima.i, prima.punti, prima.percento, prima.premio, prima.storico.length], [1,38,92,'argento',0]);
  g.rtSegna(4, 'look', 100, true);
  assert.deepEqual(premi, ['argento']);
  const save = JSON.parse(g.save());
  const dopo = E.rtProfilo(save.s.vg.ritrovo);
  assert.equal(dopo.i, 2);
  assert.equal(dopo.storico[0].k, 'look');
  assert.equal(E.rtProfilo({risp:900}).percento, 100);
});
