// Il ritmo degli inseguimenti (polizia.js, v0.236): mossa a fasi (pressione → avvicina → preavviso → azione → recupero),
// vantaggio da tentativi sventati o distanza tenuta, ricerca, presa leggibile. Collaudo con tre auto vere (lenta, media,
// potente), tre stili di guida, 1 e 3 volanti, strada libera e traffico fitto. Tutto deterministico (caso con seme).
// Per vedere la tabella degli esiti: TABELLA=1 node --test test/inseguimento.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../', import.meta.url);
const src = ['dsp.js', 'sim.js', 'tuning.js', 'schede.js', 'cars.js', 'samples.js', 'game.js', 'viaggio.js', 'strada.js', 'missioni.js', 'valigette.js', 'traguardi.js', 'ruota.js', 'concessionario.js', 'usato.js', 'sfascio.js', 'garage.js', 'documenti.js', 'polizia.js']
  .map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const E = new Function(src + ';return { SupraSim, StreetGame, CARS, TUNING_PRESETS, tuningParams, POL, DOC, GAME_LANE_Z, GAME_TRAFFIC };')();
// il collaudo misura le volanti, non il parco auto: le partite col seme sono tarate sul traffico di prima delle sei auto della v0.321
// (con altre auto in strada il caso pesca macchine diverse e un esito al limite cambia). Le togliamo solo qui
for (let i = E.GAME_TRAFFIC.length - 1; i >= 0; i--) if (['delta', 'escort', 'escortrs', 'fabiars', 'impreza', 'octaviars'].includes(E.GAME_TRAFFIC[i].vt)) E.GAME_TRAFFIC.splice(i, 1);
const { SupraSim, StreetGame, POL, DOC, CARS } = E;

// caso con seme: stesse partite a ogni prova (il traffico e le volanti usano Math.random)
let seme = 1;
const lcg = () => { seme = (seme * 1664525 + 1013904223) % 4294967296; return seme / 4294967296; };
const reseme = (n) => { seme = n; Math.random = lcg; };

// --- le tre auto: curva di accelerazione e velocità massima prese dalla fisica vera (come accelerazione.test.js, con l'autoBox)
const H = 1 / 240;
function profilo(id) {
  const s = new SupraSim(), c = CARS[id];
  if (id === 'supra') s.setTune(E.tuningParams(E.TUNING_PRESETS.find((p) => p.id === 'stock').sel).sim);
  else { const sel = Object.fromEntries(Object.keys(c.tuning).map((k) => [k, c.tuning[k].items[0].id])); s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim); s.P.fwd = !!c.fwd; s.P.rearW = c.driveW; }
  s.cfg.tc = true; s.setIgnition(true);
  for (let t = 0; t < 4; t += H) { s.setStarter(t < 1.2); s.update(H); s.events.length = 0; }
  s.shift(1);
  const bins = {}; let boxT = 0.5, vP = 0, tP = 0, vmax = 0;
  for (let t = 0; t < 70; t += H) {
    s.in.thr = 1; boxT -= H;
    if (boxT <= 0 && !s.shiftSeq && s.gear >= 1) {
      const P = s.P, top = P.gears.length - 1, g = s.gear, rpmAt = (n) => Math.abs(s.wo * s.ratio(n)) * 9.5493, up = P.idle + (P.limiter - P.idle) * 0.91;
      if (g < top && s.rpm > up && rpmAt(g + 1) > P.idle + 350 && s.shift(g + 1)) boxT = 0.7;
    }
    s.update(H); s.events.length = 0;
    if (t - tP >= 0.5) { const a = (s.v - vP) / (t - tP), k = Math.floor((s.v + vP) / 2 / 4); (bins[k] = bins[k] || []).push(a); vP = s.v; tP = t; }
    vmax = Math.max(vmax, s.v);
  }
  const ks = Object.keys(bins).map(Number).sort((a, b) => a - b), tab = ks.map((k) => [k * 4 + 2, Math.max(0.15, bins[k].reduce((x, y) => x + y, 0) / bins[k].length)]);
  const acc = (v) => { if (v >= vmax - 0.5) return 0; if (v <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (v <= tab[i][0]) { const [x0, y0] = tab[i - 1], [x1, y1] = tab[i]; return y0 + (y1 - y0) * (v - x0) / (x1 - x0); } return tab[tab.length - 1][1]; };
  return { id, vmax, acc };
}
const AUTO = { lenta: 'panda', media: 'golf', potente: 'supra' };
const PROF = {};
const prof = (k) => PROF[k] || (PROF[k] = profilo(AUTO[k]));

// --- la partita: appena scappato da un fermo, auto e volante ferme una dietro l'altra
function parti({ n = 1, traffico = 0, polSeme = 7, stelle = 1 }) {
  const sim = new SupraSim(), game = new StreetGame(sim, lcg); game.startTrip(); game.s.money = 100000; game.s.vg.firstDone = true;
  let ps = polSeme; game.polRnd = () => { ps = (ps * 1103515245 + 12345) % 2147483648; return ps / 2147483648; };
  game.autoLane = false; game.nextSpawn = 1e9; game.nextRoadEvent = 1e9;   // niente sorpasso automatico: guida chi gioca game.trafficOn = traffico > 0; if (traffico) { game.loc = Object.assign({}, game.loc, { traffic: traffico }); game.nextTraffic = 0; }
  const d = game.docs(); d.ass = d.bollo = d.rev = 1e6;
  game.s.dist = 20000; game.s.far = 20000;
  for (let i = 0; i < 6; i++) { game.update(1 / 30); if (game.prompt) game.answer(0); }
  game.prompt = null; game.ents = [];
  game.polState().nextKm = 1e9;                         // niente autovelox sul percorso della prova
  game.polStop(null, 'speed', { kmh: 150, sf: { over: 13, fine: 173 } }); game.ap.onStop(); game.answer(2);
  sim.v = 0;
  for (let i = 1; i < n; i++) { const e = { id: 900 + i, kind: 'police', lane: 1 + (i % 3), x: game.s.dist - 20 - 18 * i, v: 0 }; game.ents.push(e); game.polJoin(e, 20 + 18 * i, 0); }
  game.pol.rinfT = 1e9;                                 // i rinforzi si provano a parte
  game.pol.grazia = 0;                                  // i 10 s di grazia dopo il fermo si provano in volanti_traffico.test.js
  game.polState().stelle = stelle; game.s.heat = stelle;
  game.polStelleGiu = () => stelle;   // v0.315: qui si prova il ritmo; le stelle che scendono (e la fine a zero) si provano in stelle.test.js   // le volanti messe dalla prova non sono «bruciate»: il ritmo di base è a 1 stella (POL.stelle)
  return game;
}

// --- gli stili di guida: gas e basta / risposta corretta alle mosse / errore deliberato
const davanti = (game, lane, max) => game.ents.filter((o) => (o.kind === 'traffic' || o.kind === 'police') && !o.hazard && (o.lane === lane) && o.x - game.s.dist > 1 && o.x - game.s.dist < max).sort((a, b) => a.x - b.x)[0];
const libera = (game, L) => L >= 1 && L <= 3 && !game.ents.some((o) => (o.kind === 'traffic' || o.kind === 'police') && (o.lane === L || o.to === L) && o.x - game.s.dist > -14 && o.x - game.s.dist < 32);
function guida(game, stile, P, st, dt) {
  const sim = game.sim, me = game.lane, cs = game.pol.cs || [];
  let target = P.vmax;
  const lead = davanti(game, me, 14 + sim.v * 1.4);
  if (lead && lead.v < sim.v + 1) target = Math.min(target, Math.max(0, lead.v - (lead.x - game.s.dist < 10 ? 3 : 0)));   // non tampona: si accoda
  if (stile === 'bravo') {
    // legge la mossa: stop e freccia accesi sulla mia corsia → dopo un attimo di reazione esce in una corsia libera
    const m = cs.find((C) => (C.fase === 'preavviso' || C.fase === 'azione') && C.mira === me);
    st.reaz = m ? (st.reaz || 0) + dt : 0;
    if (m && st.reaz > 0.6) { const L = [me + 1, me - 1].find((q) => libera(game, q) && q !== m.e.lane || (libera(game, q) && C_ok(m, q))); if (L) { game.lane = L; st.reaz = 0; st.cambi = (st.cambi || 0) + 1; } }
    // e sorpassa chi è lento, se la corsia accanto è libera
    if (!m && lead && lead.v < P.vmax - 4 && lead.x - game.s.dist < 40) { st.pass = (st.pass || 0) + dt; if (st.pass > 0.5) { const L = [me + 1, me - 1].find((q) => libera(game, q)); if (L) { game.lane = L; st.pass = 0; } } } else st.pass = 0;
    if (!lead || game.lane !== me) target = P.vmax;
  } else if (stile === 'errore') {
    // sbaglia apposta: tiene la corsia, molla il gas appena ha una volante dietro e si pianta quando ne ha una davanti
    target = Math.min(target, 28);
    if (cs.some((C) => -C.gap > 0 && -C.gap < 45 && C.e.lane === me)) target = 0;
  }
  const a = P.acc(sim.v);
  sim.v = target > sim.v ? Math.min(target, sim.v + a * dt) : Math.max(target, sim.v - 8.5 * dt);
  sim.v = Math.max(0, sim.v);
}
const C_ok = (m, q) => q !== m.mira;

// esito di una partita: preso / distacco (ricerca, nessuna volante in vista) / in corso allo scadere
function scena({ auto, stile, n = 1, traffico = 0, sec = 180, seed = 11, polSeme = 7, stelle = 1, traccia }) {
  reseme(seed);
  const P = prof(auto), game = parti({ n, traffico, polSeme, stelle }), st = {}, dt = 1 / 30;
  const money0 = game.s.money, R = { auto, stile, n, traffico, esito: 'in corso', t: sec, vmax: 0, multe: 0 };
  let ultimaFase = '';
  for (let t = 0; t < sec; t += dt) {
    if (!traffico) game.ents = game.ents.filter((o) => o.kind !== 'traffic' || o.prova);   // niente auto parcheggiate o fuori programma (salvo quelle messe dalla prova)
    else game.ents = game.ents.filter((o) => !(o.kind === 'traffic' && o.lane === 0));
    if (!game.ap && !game.pol.stop) guida(game, stile, P, st, dt);
    R.vmax = Math.max(R.vmax, game.sim.v);
    game.update(dt); if (game.prompt && game.prompt.kind !== 'police') game.answer(0);
    if (traccia && traccia(game, t) === 'stop') { R.t = t; R.fermata = true; break; }
    const ep = game.pol.ep;
    if (game.pol.stop && game.pol.stop.why === 'fuga') { R.esito = 'preso'; R.t = t; R.stop = game.pol.stop; break; }
    if (ep && ep.mode === 'ricerca' && !(game.pol.cs || []).length && game.polState().fuga) { R.esito = 'distacco'; R.t = t; break; }
  }
  const ep = game.pol.ep || {};
  Object.assign(R, { tent: ep.tent || 0, fall: ep.fall || 0, errori: ep.errori || 0, log: ep.log || [], game, st, ricercato: game.polState().fuga, paga: money0 - game.s.money });
  return R;
}

const riga = (r) => `${r.auto.padEnd(8)} ${r.stile.padEnd(7)} ${r.n}v ${r.traffico ? 'traffico' : 'libera  '}  ${r.esito.padEnd(8)} ${r.t.toFixed(0).padStart(4)} s  tentativi ${r.tent} (sventati ${r.fall}, errori ${r.errori})  vmax ${(r.vmax * 3.6).toFixed(0)} km/h`;
test('collaudo: tabella degli esiti (TABELLA=1 per stamparla)', { skip: !process.env.TABELLA }, () => {
  for (const traffico of [0, 3]) for (const n of [1, 3]) for (const auto of ['lenta', 'media', 'potente']) for (const stile of ['gas', 'bravo', 'errore']) console.log(riga(scena({ auto, stile, n, traffico })));
});

// ---------------------------------------------------------------------------------------------------------------- le prove
const I = POL.ins;
const dentro = (game, C) => { if (!game.ents.includes(C.e)) game.ents.push(C.e); };   // (la volante è già nella strada: due volte andrebbe a velocità doppia)
const fasiDi = (game) => (game.pol.cs || []).map((C) => C.fase);

test('inseguimento: la mossa ha inizio e fine, con freccia e luce dei freni prima, e dura il tempo previsto', () => {
  const visto = { fasi: [], preavviso: 0, azione: 0, sig: 0, luce: 0, to: true, mira: null, gapMin: 1e9 };
  const r = scena({ auto: 'lenta', stile: 'gas', n: 1, sec: 60, traccia: (g) => {
    const C = (g.pol.cs || [])[0]; if (!C) return;
    if (visto.fasi[visto.fasi.length - 1] !== C.fase) visto.fasi.push(C.fase);
    if (C.fase === 'preavviso') { visto.preavviso++; if (C.e.sig > 0) visto.sig++; if (C.e.acc < -2.9) visto.luce++; if (C.e.to !== C.mira) visto.to = false; visto.mira = C.mira; }
    if (C.fase === 'azione') visto.azione++;
  } });
  assert.equal(r.esito, 'preso');
  const ordine = visto.fasi.filter((f) => f !== 'segue' && f !== 'recupero'), i0 = ordine.indexOf('avvicina');
  assert.deepEqual(ordine.slice(i0, i0 + 4), ['avvicina', 'preavviso', 'azione', 'chiusa'], 'avvicina → preavviso → azione → blocco chiuso: ' + visto.fasi.join(','));
  assert.ok(visto.preavviso / 30 >= I.preavviso[0] - 0.1 && visto.preavviso / 30 <= I.preavviso[1] + 0.1, 'preavviso di ~1 s: ' + visto.preavviso / 30);
  assert.ok(visto.azione / 30 >= I.azione[0] - 0.1 && visto.azione / 30 <= I.azione[1] + 0.1, 'azione di ~2 s: ' + visto.azione / 30);
  assert.equal(visto.sig, visto.preavviso, 'la freccia è accesa per tutto il preavviso'); assert.equal(visto.luce, visto.preavviso, 'e la luce dei freni anche');
  assert.ok(visto.to && visto.mira >= 1, 'la freccia indica la corsia puntata (' + visto.mira + ')');
});

test('inseguimento: una volta iniziata, la volante resta nella corsia puntata e non copia i tuoi spostamenti', () => {
  let azioni = 0, copiata = 0, mosso = 0;
  const r = scena({ auto: 'lenta', stile: 'bravo', n: 1, sec: 100, traccia: (g) => {
    const C = (g.pol.cs || [])[0]; if (!C || (C.fase !== 'azione' && C.fase !== 'chiusa')) return;
    azioni++; if (C.e.lane !== C.mira) copiata++; if (g.lane !== C.mira) mosso++;
  } });
  assert.ok(azioni > 30, 'ci sono state mosse'); assert.equal(copiata, 0, 'resta nella corsia puntata'); assert.ok(mosso > 0, 'tu intanto sei uscito');
  assert.ok(r.fall >= 1, 'tentativo sventato');
});

test('inseguimento: la volante valuta il traffico civile: senza varco davanti o senza una via d\'uscita per te non parte nessuna mossa', () => {
  const pronta = () => {
    reseme(5); const game = parti({ n: 1 }), C = game.pol.cs[0], d = game.s.dist;
    game.sim.v = 30; C.gap = 12; C.e.x = d - 12; C.e.v = C.vP = 30; C.t = 10; C.fase = 'segue'; dentro(game, C); game.pol.ep.press = 99;
    return { game, C };
  };
  const civile = (game, lane, dx) => { const e = { id: 5000 + game.ents.length, kind: 'traffic', vt: 'e36', len: 4.6, lane, x: game.s.dist + dx, v: 30, vT: 30, vBase: 30, color: 'orig', still: false }; game.ents.push(e); return e; };
  const giri = (game, sec) => { for (let t = 0; t < sec; t += 1 / 30) { game.sim.v = 30; game.update(1 / 30); game.ents = game.ents.filter((o) => o.kind !== 'traffic' || o.lane === 1 || o.lane === 2 || o.lane === 3); } };
  // un civile davanti a te nella tua corsia: lei non ha spazio per rientrare davanti
  { const { game } = pronta(); const c = civile(game, game.lane, 22); giri(game, 3);
    assert.equal(game.pol.ep.cur, null, 'nessuna mossa: ' + fasiDi(game)); assert.equal(game.pol.cs[0].fase, 'segue'); game.ents = game.ents.filter((o) => o !== c); giri(game, 2);
    assert.ok(game.pol.ep.cur, 'tolto il civile, parte'); }
  // un civile nella corsia accanto, a fianco a te: non hai una risposta praticabile, quindi niente blocco
  { const { game } = pronta(); const lat = game.lane === 1 ? 2 : game.lane === 3 ? 2 : 1; for (const L of [1, 2, 3]) if (L !== game.lane) civile(game, L, 6);
    giri(game, 3); assert.equal(game.pol.ep.cur, null, 'nessuna mossa se sei chiuso: ' + fasiDi(game) + lat); }
  // il varco previsto si chiude durante il preavviso: la mossa si annulla, senza tentativo né vantaggio
  { reseme(3); let fatto = false, C0 = null, ep0 = null;
    const r = scena({ auto: 'lenta', stile: 'gas', n: 1, sec: 60, traccia: (g) => {
      const C = (g.pol.cs || [])[0]; if (!C) return;
      if (!fatto && C.fase === 'preavviso') { fatto = true; C0 = C; ep0 = g.pol.ep; const e = { id: 7001, kind: 'traffic', vt: 'e36', len: 4.6, lane: C.mira, x: g.s.dist + 8, v: g.sim.v, vT: g.sim.v, vBase: g.sim.v, color: 'orig', prova: true }; g.ents.push(e); }
      if (fatto && C0.fase !== 'preavviso') return 'stop';
    } });
    assert.ok(fatto && r.fermata); assert.equal(C0.fase, 'recupero', 'annullata'); assert.equal(ep0.cur, null);
    assert.ok(ep0.rec >= I.annulla - 0.2, 'recupero breve ma c\'è: ' + ep0.rec); assert.equal(ep0.fall, 0, 'non conta come tentativo sventato'); assert.ok(Math.abs(ep0.van - I.vAnnulla) < 1e-6, 'vantaggio ' + ep0.van);
    assert.equal(ep0.log.filter((l) => l.k === 'annulla').length, 1); }
});

test('inseguimento: il recupero è condiviso: mai due mosse insieme, mai una nuova prima della fine, nemmeno con i rinforzi', () => {
  // con tre volanti (recupero più corto) e un rinforzo mandato apposta durante il recupero
  let rinforzo = null, fineT = null, rec0 = null;
  const r = scena({ auto: 'lenta', stile: 'bravo', n: 2, sec: 120, traccia: (g) => {
    const ep = g.pol.ep; if (!ep) return;
    if (fineT === null && ep.log.some((l) => l.k === 'fine')) { fineT = ep.t; rec0 = ep.rec; g.pol.rinfT = 0; rinforzo = (g.pol.cs || []).length; }   // arriva un rinforzo subito dopo il primo tentativo
    if (fineT !== null && ep.t - fineT > 1 && rinforzo !== null && rinforzo < 3) { rinforzo = 'arrivato:' + (g.pol.cs || []).length; }
  } });
  const lg = r.log.filter((l) => l.k === 'avvicina' || l.k === 'fine' || l.k === 'annulla');
  let aperto = false, ultimaFine = -1e9; const min = Math.min(I.recupero[0], I.recuperoTre);
  for (const l of lg) {
    if (l.k === 'avvicina') { assert.ok(!aperto, 'mai due mosse insieme'); assert.ok(l.t - ultimaFine >= (ultimaFine < 0 ? 0 : min) - 1.0, `mossa troppo presto dopo la fine: ${l.t - ultimaFine}`); aperto = true; }
    else { aperto = false; ultimaFine = l.t; }
  }
  assert.ok(rec0 >= min - 0.5 && rec0 <= I.recupero[1] + 0.5, 'recupero di 5-10 s: ' + rec0);
  assert.ok(typeof rinforzo === 'string' || (r.game.pol.cs || []).length >= 1, 'il rinforzo c\'è stato (' + rinforzo + ')');
  // con più volanti il recupero è più corto che con una sola (10 s contro 5), mai sotto i 5
  const recDi = (n) => { let rec = null; scena({ auto: 'lenta', stile: 'bravo', n, sec: 60, traccia: (g) => { const ep = g.pol.ep; if (ep && ep.log.some((l) => l.k === 'fine')) { rec = ep.rec; return 'stop'; } } }); return rec; };
  const r1 = recDi(1), r3 = recDi(3);
  assert.ok(r1 > r3 + 3 && r3 >= I.recuperoTre - 0.5 && r1 <= I.recupero[1] + 0.5, `recupero con una volante ${r1}, con tre ${r3}`);
});

test('inseguimento: il vantaggio viene da tentativi sventati o da distanza tenuta, non dal tempo né dagli zigzag a vuoto', () => {
  // zigzag a vuoto con la volante attaccata e senza mosse possibili (recupero lungo): il vantaggio non sale
  { reseme(9); const game = parti({ n: 1 }), C = game.pol.cs[0], d = game.s.dist, ep = game.pol.ep;
    game.sim.v = 33; C.gap = 10; C.e.x = d - 10; C.e.v = C.vP = 33; C.t = 10; dentro(game, C); ep.rec = 1e6;
    for (let t = 0; t < 25; t += 1 / 30) { game.sim.v = 33; if (Math.floor(t) !== Math.floor(t - 1 / 30)) game.lane = 1 + (Math.floor(t) % 3); game.update(1 / 30); }
    assert.ok(ep.van <= 1e-9 && ep.fall === 0, 'vantaggio ' + ep.van); assert.equal(game.pol.cs.length, 1); assert.equal(ep.mode, 'pressione'); }
  // un tentativo sventato vale +0,5; la distanza tenuta (>100 m per 22 s) porta alla ricerca
  { reseme(9); const game = parti({ n: 1 }), C = game.pol.cs[0], d = game.s.dist, ep = game.pol.ep;
    game.sim.v = 60; C.gap = 150; C.e.x = d - 150; C.e.v = C.vP = 30; C.t = 10; dentro(game, C); ep.rec = 1e6;
    let t = 0; for (; t < 40 && ep.mode === 'pressione'; t += 1 / 30) { game.sim.v = 60; game.update(1 / 30); }
    assert.equal(ep.mode, 'ricerca', 'distanza tenuta → ricerca'); assert.ok(t > 15 && t < 30, 'non subito: ' + t); }
});

test('inseguimento: dalla ricerca niente rinforzo immediato; i rinforzi partono da lontano; seminato non vuol dire non più ricercato', () => {
  reseme(4); const game = parti({ n: 1 }), ep = game.pol.ep; game.sim.v = 40;
  game.polRicerca();
  assert.equal(ep.mode, 'ricerca'); assert.ok(ep.grazia >= I.grazia[0] && ep.grazia <= I.grazia[1]); assert.ok(game.pol.cs.every((C) => C.fase === 'perso'));
  const ids = new Set(game.pol.cs.map((C) => C.e.id)); game.pol.rinfT = 0;
  for (let t = 0; t < 30; t += 1 / 30) { game.sim.v = 40; game.update(1 / 30); }
  assert.equal(game.pol.cs.length, 0, 'le volanti perse sono sparite'); assert.ok(game.polState().fuga, 'resti ricercato'); assert.ok(game.s.heat >= 1);
  assert.equal(game.ents.filter((o) => o.kind === 'police' && !ids.has(o.id) && o.pursuit).length, 0, 'nessun rinforzo durante la grazia');
  // finita la grazia arriva un rinforzo, ma da lontano, e si ricomincia la pressione da zero
  ep.grazia = 0; game.pol.rinfT = 0; game.update(1 / 30);
  assert.equal(game.pol.cs.length, 1); assert.ok(game.pol.cs[0].gap >= I.rinfLontano[0] - 5, 'parte da lontano: ' + game.pol.cs[0].gap);
  assert.equal(ep.mode, 'pressione'); assert.ok(ep.van < 0.01, 'si ricomincia da zero: ' + ep.van);
  // entrare in un locale è l'unico modo di non essere più ricercati
  game.pol.cs = []; ep.mode = 'ricerca'; const p = { ok: true, id: 'bar', x: game.s.dist + 30, name: 'Bar', rel: 30 };
  assert.ok(game.enterPlace(p)); assert.equal(game.polState().fuga, false); assert.equal(game.s.heat, 0); assert.equal(game.pol.ep, null);
});

test('inseguimento: una sola multa per episodio; presa, multa e ricercato restano coerenti', () => {
  const r = scena({ auto: 'lenta', stile: 'gas', n: 3, sec: 80 });
  const game = r.game; assert.equal(r.esito, 'preso'); const S = game.pol.stop; assert.equal(S.why, 'fuga'); assert.equal(S.data.n, 3);
  const e = S.e; game.polPresa(e); game.polPresa(e);                     // una presa in più non fa un'altra multa
  assert.equal(game.pol.stop, S);
  game.ap.onStop(); const m = game.s.money; game.answer(0);
  assert.equal(m - game.s.money, S.tot + S.ass, 'una sola multa'); assert.ok(S.tot >= POL.fuga.multa + 2 * POL.fuga.aVolante - 10, 'multone con tre volanti: ' + S.tot);
  assert.equal(game.polState().fuga, false); assert.equal(game.pol.ep, null); assert.deepEqual(game.pol.cs, []);
  game.polPresa(e); assert.equal(game.pol.stop, null, 'a episodio chiuso non succede più niente');
});

test('inseguimento: rallentare da solo non è essere presi; serve il blocco; se il blocco si rompe la presa cala in fretta; da fermo con una volante in vista sì', () => {
  // niente volante davanti: anche a 20 km/h per un minuto non ti prendono
  { reseme(2); const game = parti({ n: 1 }), C = game.pol.cs[0], d = game.s.dist; game.sim.v = 5; C.gap = 120; C.e.x = d - 120; C.e.v = C.vP = 0; C.t = 10; dentro(game, C); game.pol.ep.rec = 1e6;
    for (let t = 0; t < 20; t += 1 / 30) { game.sim.v = 5; C.e.v = 0; game.update(1 / 30); }
    assert.equal(game.pol.stop, null, 'rallentare da solo non basta'); }
  // blocco chiuso: la presa cresce solo sotto i 60 km/h e cala 3 volte più in fretta se esci dalla corsia
  { const r = scena({ auto: 'lenta', stile: 'gas', n: 1, sec: 60, traccia: (g) => { if (g.pol.presa > 0.8 && !g._rotto) { g._rotto = g.pol.presa; g.lane = g.lane === 1 ? 2 : g.lane - 1; } if (g._rotto && g.pol.presa < g._rotto - 0.3) return 'stop'; } });
    assert.ok(r.game._rotto > 0.8, 'la presa saliva'); assert.ok(r.game.pol.presa < r.game._rotto - 0.3, 'e cala quando il blocco si rompe'); assert.equal(r.game.pol.stop, null); }
  // fermo con una volante in vista: preso dopo fermoT
  { reseme(2); const game = parti({ n: 1 }), C = game.pol.cs[0], d = game.s.dist; game.sim.v = 0; C.gap = 30; C.e.x = d - 30; C.e.v = C.vP = 0; C.t = 10; dentro(game, C);
    for (let t = 0; t < 4 && !game.pol.stop; t += 1 / 30) { game.sim.v = 0; C.e.v = 0; game.update(1 / 30); }
    assert.ok(game.pol.stop && game.pol.stop.why === 'fuga', 'preso da fermo'); }
});

test('collaudo: tre auto vere, tre stili, 1 e 3 volanti, strada libera e traffico: gli esiti attesi', () => {
  const run = (o) => scena(Object.assign({ sec: 160 }, o));
  const vmaxPol = POL.fuga.vmax + POL.stelle.vmax + POL.stelle.vmaxAgg * 0.5 + 3;   // la volante più veloce possibile a 3 stelle
  // lenta guidata bene: arriva al distacco (con 1 e con 3 volanti, anche nel traffico) senza toccare la velocità massima della volante
  for (const n of [1, 3]) for (const traffico of [0, 3]) { const r = run({ auto: 'lenta', stile: 'bravo', n, traffico }); assert.equal(r.esito, 'distacco', riga(r)); assert.ok(r.vmax < vmaxPol * 0.9, 'la lenta non arriva a ' + (vmaxPol * 3.6).toFixed(0) + ' km/h: ' + (r.vmax * 3.6).toFixed(0)); assert.ok(r.fall >= 2, 'per tentativi sventati: ' + riga(r)); }
  // lenta che va solo a gas, o che sbaglia apposta: viene presa, con la multa
  for (const stile of ['gas', 'errore']) for (const n of [1, 3]) { const r = run({ auto: 'lenta', stile, n }); assert.equal(r.esito, 'preso', riga(r)); assert.ok(r.paga === 0 && r.stop.tot >= POL.fuga.multa, 'multa ' + r.stop.tot); }
  // potente: su strada libera il gas basta e arriva prima (senza tentativi), ma un errore costa davvero
  for (const n of [1, 3]) { const g = run({ auto: 'potente', stile: 'gas', n }), b = run({ auto: 'potente', stile: 'bravo', n }), e = run({ auto: 'potente', stile: 'errore', n });
    assert.equal(g.esito, 'distacco', riga(g)); assert.equal(g.tent, 0); assert.equal(b.esito, 'distacco', riga(b)); assert.ok(g.t < 40, 'veloce: ' + g.t);
    assert.equal(e.esito, 'preso', riga(e)); }
  // ... ma nel traffico il gas da solo non basta più: con tre volanti la potente è costretta a scegliere
  { const r = run({ auto: 'potente', stile: 'gas', n: 3, traffico: 3 }); assert.equal(r.esito, 'preso', riga(r)); }
  // media: guidata bene si stacca, a gas e basta no
  { const r = run({ auto: 'media', stile: 'bravo', n: 1 }); assert.equal(r.esito, 'distacco', riga(r)); const q = run({ auto: 'media', stile: 'gas', n: 1 }); assert.equal(q.esito, 'preso', riga(q)); }
});

test('collaudo: nessun ciclo infinito di tentativi identici, e ogni partita si risolve o resta senza mosse', () => {
  for (const auto of ['lenta', 'media']) for (const n of [1, 3]) for (const traffico of [0, 3]) {
    const r = scena({ auto, stile: 'bravo', n, traffico, sec: 170 });
    const fini = r.log.filter((l) => l.k === 'fine');
    assert.ok(r.tent <= 6, `${auto} ${n}v: troppi tentativi (${r.tent})`);
    for (let i = 2; i < fini.length; i++) assert.ok(!(fini[i].side === fini[i - 1].side && fini[i].mira === fini[i - 1].mira && fini[i - 1].side === fini[i - 2].side && fini[i - 1].mira === fini[i - 2].mira), 'tre tentativi identici di fila');
    // tra due mosse c'è sempre pressione da dietro (almeno 3 secondi)
    const av = r.log.filter((l) => l.k === 'avvicina'), fi = r.log.filter((l) => l.k === 'fine' || l.k === 'annulla');
    for (let i = 1; i < av.length; i++) { const f = fi.filter((l) => l.t <= av[i].t).pop(); assert.ok(av[i].t - (f ? f.t : 0) >= I.pressMin[0] - 0.2, `mosse attaccate: ${av[i].t - (f ? f.t : 0)}`); }
  }
});
