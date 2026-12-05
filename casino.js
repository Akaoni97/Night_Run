// ============================================================================
//  Night Run · Il Casinò Mezzanotte (dopo sfascio.js, interni_hd.js e garage.js)
//  Tappa nuova del viaggio: prende il posto del secondo Motel di ogni giro (VG_PATTERN[11], primo al km 37,0; il
//  sonno cala di 1 ogni 140 km, un motel ogni 38 km basta). Fuori: palazzo nero e oro con la pensilina a lampadine che
//  corrono, fari nel cielo, tappeto rosso. Dentro (pannello del locale e sala a tutto schermo) quattro giochi:
//    - SLOT «Notte Jackpot»: tre rulli, tavola dei premi, jackpot progressivo (cresce con le giocate di tutti i casinò);
//    - RUOTA DELLA NOTTE: la ruota gigante a 40 spicchi (moltiplicatori fino a ×10);
//    - ROULETTE europea: 37 numeri, colore, pari e dispari, metà, dozzine, numero secco;
//    - BLACKJACK: il banco sta a 17, il blackjack paga 3 a 2, si può raddoppiare.
//  Il banco vince sempre un po' (CS_RTP nei test: slot ~95 %, ruota 97,5 %, roulette 97,3 %), la puntata massima
//  cresce coi km (CS.tetto). Si gioca coi soldi della partita, mai a credito.
//  Logica pura in StreetGame (cs*), stato in game.s.vg.casino; la sala in fondo al file (solo nel browser).
// ============================================================================
const CS = {
  nome: 'Casinò Mezzanotte',
  puntate: [5, 10, 25, 50, 100, 250, 500, 1000, 2500],
  tetto: [[0, 100], [15, 250], [40, 500], [90, 1000], [180, 2500]],   // [km, puntata massima]
  pool0: 5000,          // jackpot della slot all'inizio
  poolK: 0.03,          // parte di ogni giocata alla slot che va nel jackpot
  poolMax: 250000,
  poolPieno: 100,       // con questa puntata (o più) il jackpot si vince tutto; con meno, in proporzione
};
// simboli della slot: n = quanti ce ne sono su ogni rullo (33 posizioni), tre = premio per tre uguali (× puntata)
const CS_SIMBOLI = [
  { id: 'ciliegia', n: 8, tre: 6, nome: 'Ciliegie' },
  { id: 'limone', n: 7, tre: 8, nome: 'Limone' },
  { id: 'campana', n: 6, tre: 12, nome: 'Campana' },
  { id: 'bar', n: 5, tre: 20, nome: 'BAR', fig: true },
  { id: 'chiave', n: 3, tre: 40, nome: 'Chiave', fig: true },
  { id: 'turbo', n: 2, tre: 80, nome: 'Turbo', fig: true },
  { id: 'sette', n: 1, tre: 200, nome: 'Sette', fig: true },
  { id: 'notte', n: 1, tre: 0, nome: 'Luna (jackpot)' },
];
const CS_DUE_CILIEGIE = 4;    // esattamente due ciliegie, ovunque
const CS_FIGURE_MISTE = 2;    // tre figure (BAR, chiave, turbo, sette) non tutte uguali
// la ruota della notte: 40 spicchi, moltiplicatori (la puntata torna × m)
const CS_RUOTA = (() => { const NZ = [10, 1, 2, 1, 3, 1, 2, 1, 5, 1, 2, 1, 3, 2, 1, 2, 1], extra = new Set([4, 7, 10, 12, 14, 16]), out = [];
  NZ.forEach((m, i) => { out.push(m, 0); if (extra.has(i)) out.push(0); }); return out; })();
// la roulette europea
const CS_ROSSI = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const CS_PIATTO = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const CS_SCOMMESSE = {                  // tipo: [nome, quanto torna (× puntata, compresa), vince(n)]
  numero: ['Numero secco', 36, (n, x) => n === x],
  rosso: ['Rosso', 2, (n) => CS_ROSSI.has(n)], nero: ['Nero', 2, (n) => n > 0 && !CS_ROSSI.has(n)],
  pari: ['Pari', 2, (n) => n > 0 && n % 2 === 0], dispari: ['Dispari', 2, (n) => n % 2 === 1],
  basso: ['1-18', 2, (n) => n >= 1 && n <= 18], alto: ['19-36', 2, (n) => n >= 19],
  d1: ['1ª dozzina', 3, (n) => n >= 1 && n <= 12], d2: ['2ª dozzina', 3, (n) => n >= 13 && n <= 24], d3: ['3ª dozzina', 3, (n) => n >= 25],
};

// ---------------------------------------------------------------- funzioni pure (provate in test/casino.test.js)
// i rulli: ognuno lo stesso numero di simboli ma in ordine diverso (sempre uguale), così si vedono i vicini
function csRulli() {
  const base = []; for (const s of CS_SIMBOLI) for (let k = 0; k < s.n; k++) base.push(s.id);
  return [11, 29, 47].map((seme) => { const a = base.slice(); let x = seme; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor(x / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
}
const CS_RULLI = csRulli();
const csSimbolo = (id) => CS_SIMBOLI.find((s) => s.id === id);
// premio di una combinazione: { m: moltiplicatore, cosa, jackpot }
function csSlotPremio(tre) {
  const [a, b, c] = tre, S = csSimbolo(a);
  if (a === b && b === c) return a === 'notte' ? { m: 0, jackpot: true, cosa: 'JACKPOT!' } : { m: S.tre, cosa: 'Tre ' + S.nome.toLowerCase() };
  const cil = tre.filter((x) => x === 'ciliegia').length;
  if (cil === 2) return { m: CS_DUE_CILIEGIE, cosa: 'Due ciliegie' };
  if (tre.every((x) => csSimbolo(x).fig)) return { m: CS_FIGURE_MISTE, cosa: 'Tre figure' };
  return { m: 0, cosa: '' };
}
// quanto torna in media la slot (senza il jackpot), contando tutte le combinazioni
function csSlotRtp() {
  let tot = 0; const L = CS_RULLI[0].length;
  for (const a of CS_SIMBOLI) for (const b of CS_SIMBOLI) for (const c of CS_SIMBOLI) tot += (a.n * b.n * c.n) / (L * L * L) * csSlotPremio([a.id, b.id, c.id]).m;
  return tot;
}
// un giro: dove si fermano i rulli (indici sui rulli) e i simboli sulla riga
function csSlotGira(rnd = Math.random) {
  const pos = CS_RULLI.map((r) => Math.floor(rnd() * r.length));
  return { pos, tre: pos.map((p, i) => CS_RULLI[i][p]) };
}
const csRuotaRtp = () => CS_RUOTA.reduce((a, m) => a + m, 0) / CS_RUOTA.length;
function csRouletteVincita(scom, n) {
  let tot = 0; for (const s of scom) { const T = CS_SCOMMESSE[s.tipo]; if (T && T[2](n, s.n)) tot += s.eur * T[1]; } return tot;
}
// blackjack: le carte sono { r: 1-13, s: 0-3 }; mazzo infinito (sei mazzi rimescolati spesso, in pratica)
const csCarta = (rnd) => ({ r: 1 + Math.floor(rnd() * 13), s: Math.floor(rnd() * 4) });
function csBjValore(carte) {
  let tot = 0, assi = 0; for (const c of carte) { const v = c.r === 1 ? 11 : Math.min(10, c.r); tot += v; if (c.r === 1) assi++; }
  while (tot > 21 && assi) { tot -= 10; assi--; }
  return { tot, soft: assi > 0, bj: carte.length === 2 && tot === 21 };
}
function csBjInizia(eur, rnd = Math.random) {
  const st = { eur, io: [csCarta(rnd), csCarta(rnd)], banco: [csCarta(rnd), csCarta(rnd)], fine: false, esito: null, raddoppio: false };
  const I = csBjValore(st.io), B = csBjValore(st.banco);
  if (I.bj || B.bj) csBjChiudi(st, rnd, true);
  return st;
}
function csBjCarta(st, rnd = Math.random) {
  if (st.fine) return st; st.io.push(csCarta(rnd));
  const v = csBjValore(st.io).tot; if (v > 21) { st.fine = true; st.esito = 'sballato'; st.torna = 0; } else if (v === 21) csBjChiudi(st, rnd);
  return st;
}
function csBjRaddoppia(st, rnd = Math.random) {
  if (st.fine || st.io.length !== 2) return st; st.eur *= 2; st.raddoppio = true; st.io.push(csCarta(rnd));
  if (csBjValore(st.io).tot > 21) { st.fine = true; st.esito = 'sballato'; st.torna = 0; return st; }
  return csBjChiudi(st, rnd);
}
// il banco gioca (sta su tutti i 17) e si decide
function csBjChiudi(st, rnd = Math.random, subito) {
  const I = csBjValore(st.io);
  if (!subito) while (csBjValore(st.banco).tot < 17) st.banco.push(csCarta(rnd));
  const B = csBjValore(st.banco);
  st.fine = true;
  if (I.bj && B.bj) { st.esito = 'pari'; st.torna = st.eur; }
  else if (I.bj) { st.esito = 'blackjack'; st.torna = st.eur * 2.5; }
  else if (B.bj) { st.esito = 'banco_bj'; st.torna = 0; }
  else if (B.tot > 21) { st.esito = 'banco_sballa'; st.torna = st.eur * 2; }
  else if (I.tot > B.tot) { st.esito = 'vinci'; st.torna = st.eur * 2; }
  else if (I.tot === B.tot) { st.esito = 'pari'; st.torna = st.eur; }
  else { st.esito = 'perdi'; st.torna = 0; }
  return st;
}
const csTettoKm = (km) => { let t = CS.tetto[0][1]; for (const [k, v] of CS.tetto) if (km >= k) t = v; return t; };

if (typeof VG_PLACE !== 'undefined') {
  VG_PLACE.casino = { name: () => CS.nome, what: 'casinò', col: '#ffcf3a' };
  if (VG_PATTERN[11] === 'motel') VG_PATTERN[11] = 'casino';
}
if (typeof GAME_POSTI !== 'undefined') GAME_POSTI.casino = { park: -2.7, door: 0 };
if (typeof GAME_PARK !== 'undefined' && GAME_PARK.lodi) GAME_PARK.lodi.casino = 'Il parcheggiatore';
if (typeof VG_PIAZZA !== 'undefined' && VG_PIAZZA.hw) VG_PIAZZA.hw.casino = 160;

// ---------------------------------------------------------------- la cassa: puntate e vincite sui soldi della partita
(function casinoLogica() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  P.cs = function () { const v = this.s.vg || (this.s.vg = {}); const c = v.casino || (v.casino = { giocato: 0, vinto: 0, best: 0, jackpot: 0, bj: 0, giri: 0, pool: CS.pool0 }); if (!(c.pool > 0)) c.pool = CS.pool0; return c; };
  P.csTetto = function () { return csTettoKm((this.s.dist || 0) / 1000); };
  // prende la puntata: { ok } o { ok: false, why }
  P.csPunta = function (eur) {
    eur = Math.round(eur);
    if (!(eur > 0)) return { ok: false, why: 'Scegli una puntata' };
    if (eur > this.csTetto()) return { ok: false, why: `Qui la puntata massima è € ${this.csTetto()} (cresce coi km)` };
    if ((this.s.money || 0) < eur) return { ok: false, why: 'Al tavolo non si gioca a credito' };
    this.s.money -= eur; const c = this.cs(); c.giocato += eur; c.giri++;
    return { ok: true };
  };
  P.csIncassa = function (eur, perche) {
    eur = Math.round(eur || 0); if (eur <= 0) return 0;
    this.s.money += eur; const c = this.cs(); c.vinto += eur; if (eur > c.best) c.best = eur;
    if (perche && eur >= 1000 && this.say) this.say(`${perche}: + € ${eur.toLocaleString('it-IT')}`, 'money');
    return eur;
  };
  // slot: punta, gira, paga (il jackpot cresce con ogni giocata)
  P.csSlot = function (eur, rnd = Math.random) {
    const p = this.csPunta(eur); if (!p.ok) return p;
    const c = this.cs(); c.pool = Math.min(CS.poolMax, c.pool + eur * CS.poolK);
    const g = csSlotGira(rnd), pr = csSlotPremio(g.tre);
    let win = eur * pr.m, jackpot = 0;
    if (pr.jackpot) { jackpot = Math.round(c.pool * Math.min(1, eur / CS.poolPieno)); win += jackpot; c.pool = Math.max(CS.pool0, c.pool - jackpot); c.jackpot++;
      if (this.diaAdd) this.diaAdd('casino', `Jackpot al ${CS.nome}: € ${jackpot.toLocaleString('it-IT')}`, true); }
    this.csIncassa(win, pr.jackpot ? 'Jackpot' : 'Slot');
    return { ok: true, pos: g.pos, tre: g.tre, m: pr.m, cosa: pr.cosa, win, jackpot };
  };
  P.csRuota = function (eur, rnd = Math.random) {
    const p = this.csPunta(eur); if (!p.ok) return p;
    const i = Math.floor(rnd() * CS_RUOTA.length), m = CS_RUOTA[i], win = eur * m;
    this.csIncassa(win, 'Ruota della notte');
    return { ok: true, i, m, win };
  };
  // roulette: scom = [{ tipo, n, eur }], le puntate si prendono tutte insieme
  P.csRoulette = function (scom, rnd = Math.random) {
    const tot = scom.reduce((a, s) => a + s.eur, 0);
    if (scom.some((s) => s.eur > this.csTetto())) return { ok: false, why: `Puntata massima € ${this.csTetto()} per casella` };
    if (!tot) return { ok: false, why: 'Metti almeno una fiche sul tavolo' };
    if ((this.s.money || 0) < tot) return { ok: false, why: 'Al tavolo non si gioca a credito' };
    this.s.money -= tot; const c = this.cs(); c.giocato += tot; c.giri++;
    const n = Math.floor(rnd() * 37), win = csRouletteVincita(scom, n);
    this.csIncassa(win, 'Roulette');
    return { ok: true, n, win, tot };
  };
  // blackjack: la mano in corso sta in this._bj (non si salva: uscendo dal locale una mano a metà è persa)
  P.csBj = function (azione, eur, rnd = Math.random) {
    let st = this._bj;
    if (azione === 'dai') {
      if (st && !st.fine) return { ok: false, why: 'Finisci la mano' };
      const p = this.csPunta(eur); if (!p.ok) return p;
      st = this._bj = csBjInizia(eur, rnd);
    } else if (!st || st.fine) return { ok: false, why: 'Prima dai le carte' };
    else if (azione === 'carta') csBjCarta(st, rnd);
    else if (azione === 'stai') csBjChiudi(st, rnd);
    else if (azione === 'raddoppia') {
      if (st.io.length !== 2) return { ok: false, why: 'Si raddoppia solo con le prime due carte' };
      if ((this.s.money || 0) < st.eur) return { ok: false, why: 'Non hai abbastanza per raddoppiare' };
      if (st.eur * 2 > this.csTetto()) return { ok: false, why: `Raddoppiando passi la puntata massima (€ ${this.csTetto()})` };
      this.s.money -= st.eur; this.cs().giocato += st.eur; csBjRaddoppia(st, rnd);
    }
    if (st.fine && !st.pagata) { st.pagata = true; this.csIncassa(st.torna, st.esito === 'blackjack' ? 'Blackjack' : 'Blackjack'); if (st.esito === 'blackjack') this.cs().bj++; }
    return { ok: true, st };
  };
  // il conto della serata (per il pannello)
  P.csBilancio = function () { const c = this.cs(); return { giocato: c.giocato, vinto: c.vinto, netto: c.vinto - c.giocato, best: c.best, jackpot: c.jackpot, pool: Math.round(c.pool), giri: c.giri }; };
})();

// traguardi del casinò
(function casinoTraguardi() {
  if (typeof TRG_LIST === 'undefined') return;
  const C = (g) => (g.s.vg && g.s.vg.casino) || {};
  TRG_LIST.push(
    { id: 'casino1', name: 'Rien ne va plus', text: `Fai la prima giocata al ${CS.nome}.`, prize: { soldi: 100 }, check: (g) => (C(g).giri || 0) >= 1 },
    { id: 'casinoBj', name: 'Ventuno secco', text: 'Fai blackjack con le prime due carte.', prize: { soldi: 500 }, check: (g) => (C(g).bj || 0) >= 1 },
    { id: 'casinoBig', name: 'Il banco piange', text: 'Vinci € 10.000 in una giocata sola.', prize: { cassa: 'oro' }, check: (g) => [Math.min(10000, C(g).best || 0), 10000] },
    { id: 'casinoJack', name: 'Notte Jackpot', text: 'Fai tre lune sulla slot e porta a casa il jackpot.', prize: { cassa: 'oro' }, check: (g) => (C(g).jackpot || 0) >= 1 },
  );
})();

if (typeof module !== 'undefined') module.exports = { CS, CS_SIMBOLI, CS_RULLI, CS_RUOTA, CS_PIATTO, CS_ROSSI, CS_SCOMMESSE, csSlotPremio, csSlotRtp, csSlotGira, csRuotaRtp, csRouletteVincita, csBjValore, csBjInizia, csBjCarta, csBjChiudi, csBjRaddoppia, csTettoKm };
if (typeof window !== 'undefined') Object.assign(window, { CS, CS_SIMBOLI, CS_RUOTA });

// ============================================================================
//  La facciata sulla strada (solo nel browser): palazzo nero e oro, insegna a lampadine, pensilina che corre,
//  fari che spazzano il cielo, tappeto rosso coi cordoni, slot gigante al neon, semi delle carte che si accendono
// ============================================================================
(function casinoFacciata() {
  if (typeof document === 'undefined' || typeof Street2D === 'undefined') return;
  const S = Street2D.prototype, prev = S.drawTripPlace, GY = 216, GOLD = '#ffcf3a', GOLD2 = '#c9962a', RED = '#c8102e';
  // lampadine lungo il bordo di un rettangolo: una su tre accesa, e la serie corre
  function bulbs(g, x, y, w, h, t, step, col, n) {
    const pts = []; for (let q = 0; q < w; q += step) pts.push([x + q, y], [x + w - q, y + h]); for (let q = step; q < h; q += step) pts.push([x + w, y + q], [x, y + h - q]);
    const k = Math.floor(t * 10), on = new Path2D(), off = new Path2D();
    pts.forEach(([px, py], i) => ((i + k) % 3 === 0 ? on : off).rect(Math.round(px) - 1, Math.round(py) - 1, 2, 2));
    g.fillStyle = '#5a4220'; g.fill(off); g.fillStyle = n > 0.1 ? '#fff6c8' : col; g.fill(on);
  }
  S.drawTripPlace = function (g, e, x, st, near, open) {
    if (e.id !== 'casino' || e.twin) return prev ? prev.call(this, g, e, x, st, near, open) : false;
    const C = this.C, ink = C.ink, t = st.t || 0, X = Math.round(x), n = 1 - (this.day || 0), L = X - 150, R = X + 150, T = 104;
    // fari nel cielo: due lame che si incrociano (dietro il palazzo)
    if (n > 0.2) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const [bx, ph] of [[L + 22, 0], [R - 22, 2.1]]) {
        const a = -Math.PI / 2 + Math.sin(t * 0.45 + ph) * 0.55, len = 260, w = 0.06;
        const gr = g.createLinearGradient(bx, T, bx + Math.cos(a) * len, T + Math.sin(a) * len); gr.addColorStop(0, `rgba(255,236,190,${0.26 * n})`); gr.addColorStop(1, 'rgba(255,236,190,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(bx - 2, T); g.lineTo(bx + Math.cos(a - w) * len, T + Math.sin(a - w) * len); g.lineTo(bx + Math.cos(a + w) * len, T + Math.sin(a + w) * len); g.lineTo(bx + 2, T); g.closePath(); g.fill();
      }
      g.restore();
    }
    // il palazzo: corpo scuro con le lesene d'oro, cornicione, torre centrale con l'insegna
    g.fillStyle = ink; g.fillRect(L - 1, T - 1, R - L + 2, GY - T + 1);
    g.fillStyle = '#1c1028'; g.fillRect(L, T, R - L, GY - T);
    g.fillStyle = '#24152f'; for (let q = L; q < R; q += 10) g.fillRect(q, T, 5, GY - T);   // marmo a fasce
    for (let q = L; q <= R - 4; q += 30) { g.fillStyle = GOLD2; g.fillRect(q, T, 4, GY - T); g.fillStyle = '#ffe9a0'; g.fillRect(q, T, 1, GY - T); g.fillStyle = '#7a5410'; g.fillRect(q + 3, T, 1, GY - T); }
    g.fillStyle = ink; g.fillRect(L - 5, T - 6, R - L + 10, 7); g.fillStyle = GOLD2; g.fillRect(L - 4, T - 5, R - L + 8, 5); g.fillStyle = '#ffe9a0'; g.fillRect(L - 4, T - 5, R - L + 8, 1);
    // finestre ad arco al primo piano, calde, con chi gioca dentro
    for (let k = 0; k < 8; k++) {
      const wx = L + 10 + k * 37, wy = T + 10; if (Math.abs(wx + 9 - X) < 64) continue;
      g.fillStyle = ink; g.fillRect(wx - 1, wy - 1, 20, 26); g.fillStyle = n > 0.15 ? '#ffc870' : '#4a5a72'; g.fillRect(wx, wy + 3, 18, 21); g.fillRect(wx + 3, wy, 12, 3);
      g.fillStyle = '#8a1428'; g.fillRect(wx, wy + 3, 4, 21); g.fillRect(wx + 14, wy + 3, 4, 21);   // tende rosse
      if (n > 0.15) { const b = Math.round(Math.sin(t * 1.7 + k) * 0.6); g.fillStyle = 'rgba(30,14,20,.8)'; g.fillRect(wx + 7, wy + 12 + b, 4, 4); g.fillRect(wx + 6, wy + 16 + b, 6, 8); this.light(g, wx + 9, wy + 12, 14, 14, '#ffc870', 0.05 * n, 2); }
    }
    // torre con l'insegna CASINO: pannello rosso, cornice d'oro e lampadine che corrono
    const sw = 128, sx = X - sw / 2, sy = 66, sh = 34;
    g.fillStyle = ink; g.fillRect(X - 36, sy + sh, 72, T - sy - sh); g.fillStyle = '#1c1028'; g.fillRect(X - 35, sy + sh, 70, T - sy - sh);
    g.fillStyle = ink; g.fillRect(sx - 3, sy - 3, sw + 6, sh + 6); g.fillStyle = GOLD2; g.fillRect(sx - 2, sy - 2, sw + 4, sh + 4); g.fillStyle = '#6a0a1a'; g.fillRect(sx, sy, sw, sh);
    const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#b0142c'); gr.addColorStop(1, '#5a0814'); g.fillStyle = gr; g.fillRect(sx + 2, sy + 2, sw - 4, sh - 4);
    bulbs(g, sx - 1, sy - 1, sw + 2, sh + 2, t, 5, GOLD, n);
    const lw = this.textW('CASINO', 3), on = this.lcNeon ? this.lcNeon(g, 'CASINO', X - lw / 2, sy + 6, GOLD, 3, t, 71) : (this.text(g, 'CASINO', X - lw / 2, sy + 6, GOLD, 3), true);
    if (on && n > 0.1) this.light(g, X, sy + sh / 2, sw * 0.7, sh, '#ffcf3a', 0.1 * n, 3);
    // corona sopra l'insegna
    g.fillStyle = ink; g.fillRect(X - 13, sy - 12, 26, 9); g.fillStyle = GOLD; for (const [cx, ch] of [[-11, 7], [-4, 9], [3, 9], [10, 7]]) g.fillRect(X + cx, sy - 4 - ch, 2, ch); g.fillRect(X - 12, sy - 6, 24, 3);
    g.fillStyle = '#ff3a5a'; g.fillRect(X - 1, sy - 15, 2, 2); g.fillStyle = '#3ae0ff'; g.fillRect(X - 9, sy - 13, 2, 2); g.fillRect(X + 7, sy - 13, 2, 2);
    // sotto: MEZZANOTTE al neon rosa
    const mw = this.textW('MEZZANOTTE', 1);
    if (this.lcNeon) this.lcNeon(g, 'MEZZANOTTE', X - mw / 2, T + 3, '#ff5fa8', 1, t, 19);
    // slot gigante al neon sull'ala sinistra: tre rulli che girano e si fermano su 7 7 7
    { const bx = L + 26, by = T + 44, bw = 62, bh = 40, ph = (t % 6) / 6;
      g.fillStyle = ink; g.fillRect(bx - 2, by - 2, bw + 4, bh + 4); g.fillStyle = '#2a0a3a'; g.fillRect(bx, by, bw, bh);
      bulbs(g, bx - 1, by - 1, bw + 2, bh + 2, t * 0.7, 4, '#ff5fa8', n);
      for (let r = 0; r < 3; r++) { const rx = bx + 6 + r * 18, stop = ph > 0.35 + r * 0.12, ch = stop ? '7' : '73BX'[Math.floor(t * 14 + r * 2) % 4];
        g.fillStyle = '#fff6e0'; g.fillRect(rx, by + 8, 14, 20); this.text(g, ch, rx + 4, by + 12, stop && ph > 0.6 ? RED : '#2a1a3a', 2); }
      if (ph > 0.6 && Math.floor(t * 6) % 2) this.light(g, bx + bw / 2, by + bh / 2, bw, bh, '#ff5fa8', 0.1 * n, 3);
      this.text(g, 'JACKPOT', bx + bw / 2 - this.textW('JACKPOT', 1) / 2, by + 32, ph > 0.6 && Math.floor(t * 6) % 2 ? GOLD : '#7a5a20', 1);
      g.fillStyle = ink; g.fillRect(bx + bw + 2, by + 6, 3, 16); g.fillStyle = '#ff3a5a'; g.fillRect(bx + bw + 1, by + 3, 5, 5); }   // leva
    // semi delle carte sull'ala destra: si accendono uno alla volta
    { const sx0 = R - 92, sy0 = T + 48, semi = [['#ff3a5a', 'C'], ['#e8e0ff', 'P'], ['#ff3a5a', 'Q'], ['#e8e0ff', 'F']], k = Math.floor(t * 2.5) % 5;
      semi.forEach(([col, s], i) => { const cx = sx0 + i * 20, lit = n > 0.1 && (k === 4 || k === i), c = lit ? col : '#3a2a4a';
        g.fillStyle = ink; g.fillRect(cx - 1, sy0 - 1, 16, 22); g.fillStyle = '#120a1a'; g.fillRect(cx, sy0, 14, 20);
        g.fillStyle = c;
        if (s === 'C') { g.fillRect(cx + 3, sy0 + 6, 3, 3); g.fillRect(cx + 8, sy0 + 6, 3, 3); g.fillRect(cx + 2, sy0 + 8, 10, 3); g.fillRect(cx + 3, sy0 + 11, 8, 2); g.fillRect(cx + 5, sy0 + 13, 4, 2); g.fillRect(cx + 6, sy0 + 15, 2, 1); }
        else if (s === 'Q') { for (let q = 0; q < 6; q++) g.fillRect(cx + 7 - q, sy0 + 4 + q, 2 * q + 1, 1); for (let q = 0; q < 6; q++) g.fillRect(cx + 2 + q, sy0 + 10 + q, 11 - 2 * q, 1); }
        else if (s === 'P') { for (let q = 0; q < 6; q++) g.fillRect(cx + 7 - q, sy0 + 4 + q, 2 * q + 1, 1); g.fillRect(cx + 2, sy0 + 10, 11, 3); g.fillRect(cx + 6, sy0 + 13, 3, 3); g.fillRect(cx + 4, sy0 + 16, 7, 1); }
        else { g.fillRect(cx + 5, sy0 + 3, 5, 5); g.fillRect(cx + 2, sy0 + 8, 5, 5); g.fillRect(cx + 8, sy0 + 8, 5, 5); g.fillRect(cx + 6, sy0 + 12, 3, 4); g.fillRect(cx + 4, sy0 + 16, 7, 1); }
        if (lit) this.light(g, cx + 7, sy0 + 10, 12, 12, col, 0.12 * n, 2); });
      this.text(g, 'BLACKJACK', sx0 + 39 - this.textW('BLACKJACK', 1) / 2, sy0 + 26, n > 0.1 ? '#ffcf3a' : '#7a5a20', 1); }
    // ingresso: colonne di marmo, porte di vetro dorate con la sala che brilla dentro
    const dw = 50, dx = X - dw / 2, dy = 170;
    if (this.lcGlass) this.lcGlass(g, dx, dy, dw, GY - dy, { col: '#ffd890', frame: GOLD2, mull: 4, inside: (g2, x0, y0, w, h) => {
      g2.fillStyle = 'rgba(140,20,40,.55)'; g2.fillRect(x0, y0 + h - 8, w, 8);
      for (let q = 0; q < 5; q++) { g2.fillStyle = ['#ff5fa8', '#3ae0ff', '#ffcf3a', '#a8ff3e', '#ff5fa8'][q]; if (Math.floor(t * 3 + q) % 2) g2.fillRect(x0 + 3 + q * 10, y0 + 10, 6, 6); g2.fillStyle = '#2a1a3a'; g2.fillRect(x0 + 3 + q * 10, y0 + 17, 6, 12); } } });
    for (const cx of [X - 40, X + 34]) { g.fillStyle = ink; g.fillRect(cx - 1, 166, 8, GY - 166); g.fillStyle = '#e8e2d8'; g.fillRect(cx, 168, 6, GY - 168); g.fillStyle = '#b8b0a4'; g.fillRect(cx + 4, 168, 2, GY - 168); g.fillStyle = GOLD; g.fillRect(cx - 1, 166, 8, 3); g.fillRect(cx - 1, GY - 3, 8, 3); }
    // pensilina: faccia d'oro con le lampadine che corrono e la scritta dei giochi
    const px = X - 70, pw = 140, py = 146, ph = 18;
    g.fillStyle = 'rgba(6,4,12,.5)'; g.fillRect(px + 4, py + ph, pw - 8, 5);
    g.fillStyle = ink; g.fillRect(px - 2, py - 2, pw + 4, ph + 4); g.fillStyle = '#2a0a14'; g.fillRect(px, py, pw, ph);
    bulbs(g, px, py, pw, ph, t * 1.3, 4, GOLD, n);
    const tx = 'SLOT - ROULETTE - BLACKJACK', tw = this.textW(tx, 1); this.text(g, tx, X - tw / 2, py + 7, n > 0.1 ? '#fff0c0' : '#c8b080', 1);
    if (n > 0.1) { this.light(g, X, py + ph + 4, pw * 0.6, 14, '#ffdf90', 0.12 * n, 3); this.light(g, X, py + ph / 2, pw * 0.55, ph, '#ffcf3a', 0.06 * n, 2); }
    // palme nei vasi d'oro ai lati
    if (this.lcPlant) { this.lcPlant(g, X - 58, 77, true); this.lcPlant(g, X + 58, 91, true); }
    // tappeto rosso sul marciapiede e i cordoni di velluto
    g.fillStyle = '#7a0a1c'; g.beginPath(); g.moveTo(X - 16, GY); g.lineTo(X + 16, GY); g.lineTo(X + 22, GY + 14); g.lineTo(X - 22, GY + 14); g.closePath(); g.fill();
    g.fillStyle = '#b8142e'; g.beginPath(); g.moveTo(X - 13, GY); g.lineTo(X + 13, GY); g.lineTo(X + 18, GY + 13); g.lineTo(X - 18, GY + 13); g.closePath(); g.fill();
    g.fillStyle = GOLD2; g.fillRect(X - 16, GY, 1, 1); g.fillRect(X + 15, GY, 1, 1);
    for (const sx2 of [-28, 26]) { g.fillStyle = ink; g.fillRect(X + sx2 - 1, GY - 1, 4, 13); g.fillStyle = GOLD; g.fillRect(X + sx2, GY, 2, 11); g.fillRect(X + sx2 - 1, GY - 2, 4, 2); }
    g.fillStyle = '#a01028'; for (let q = 0; q <= 12; q++) { g.fillRect(X - 26 + Math.round(q * -0.4) - 6 + q, GY + 3 + Math.round(Math.sin(q / 12 * Math.PI) * 3), 1, 2); }
    // scintille d'oro sopra l'insegna, ogni tanto
    if (n > 0.2) for (let k = 0; k < 6; k++) { const ph2 = (t * 0.6 + k * 0.17) % 1; if (ph2 > 0.5) continue; const ax = X - 60 + Street2D.rnd(k * 7 + Math.floor(t * 0.6 + k * 0.17)) * 120, ay = sy - 6 - ph2 * 30;
      g.fillStyle = `rgba(255,230,140,${1 - ph2 * 2})`; g.fillRect(Math.round(ax), Math.round(ay), 1, 1); g.fillRect(Math.round(ax) - 1, Math.round(ay) + 1, 3, 1); g.fillRect(Math.round(ax), Math.round(ay) + 2, 1, 1); }
    this.placeTag(g, X, 186, 'CASINO', GOLD, near);
    return true;
  };
})();

// ============================================================================
//  La sala a tutto schermo (solo nel browser): quattro giochi animati su una tela 640×360 a doppia densità,
//  fiche per puntare, suoni fatti a codice, monete che piovono, il JACKPOT con i fuochi.
// ============================================================================
(function casinoSala() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const G = () => window.nightRun && window.nightRun.game;
  const W = 640, H = 360, SS = 2;
  const fmt = (n) => Number(Math.round(n || 0)).toLocaleString('it-IT');
  const F_T = '"Pixelify Sans", "Russo One", sans-serif', F_N = '"VT323", "Share Tech Mono", monospace', F_L = '"Silkscreen", "Share Tech Mono", monospace';
  const ease = (u) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);

  // ---------------------------------------------------------------- simboli della slot: sprite 12×12
  const SPR = {
    ciliegia: { p: { g: '#3aa84a', k: '#6a3a14', r: '#e8283c', d: '#8a1020', w: '#ffd0d8' }, s: ['.......gg...', '......gk....', '.....k.k....', '....k...k...', '...k.....k..', '.rrr....rrr.', 'rrwrr..rrwrr', 'rrrrr..rrrrr', 'rrrrr..rrrrr', 'drrrd..drrrd', '.ddd....ddd.', '............'] },
    limone: { p: { g: '#3aa84a', y: '#ffe04a', o: '#d89a10', w: '#fffbd0' }, s: ['........gg..', '.......gg...', '...yyyyyy...', '..yywyyyyy..', '.yywyyyyyyy.', 'yyyyyyyyyyyo', 'yyyyyyyyyyyo', '.yyyyyyyyyo.', '..yyyyyyyoo.', '...ooooooo..', '............', '............'] },
    campana: { p: { c: '#ffcf3a', b: '#a8741a', w: '#fff4c0', k: '#5a3a10' }, s: ['.....kk.....', '....cccc....', '...cwccc....', '..cwcccccc..', '..cwcccccc..', '..cwcccccc..', '.cccccccccc.', 'cccccccccccb', '.bbbbbbbbbb.', '.....kk.....', '.....kk.....', '............'] },
    chiave: { p: { k: '#1a1a26', g: '#3a3a4a', s: '#c8ccd8', w: '#ffffff', r: '#ff3a5a' }, s: ['.kkkkk......', 'kgggggk.....', 'kgrgggk.....', 'kgggggk.....', 'kgggggk.....', '.kkkkk......', '..ss........', '..sssssssss.', '..ss...s.s..', '..ss...s.s..', '............', '............'] },
    turbo: { p: { s: '#9aa0ae', w: '#e8ecf4', d: '#4a4e5e', k: '#1a1a22' }, s: ['....ssss....', '..sswwssss..', '.swssssssss.', '.sssddddsss.', 'ssdkkkkdsss.', 'ssdkddkdssss', 'ssdkkkkdssss', 'sssddddsss..', '.ssssssss.ss', '..ssssss..ss', '...ssss.....', '............'] },
    sette: { p: { o: '#ffcf3a', r: '#e8283c', w: '#ff8a9a' }, s: ['oooooooooooo', 'orwwwwwwwrro', 'orrrrrrrrrro', 'oooooooorrro', '.......orrro', '......orrro.', '.....orrro..', '....orrro...', '...orrro....', '...orrro....', '...ooooo....', '............'] },
    notte: { p: { y: '#ffe04a', o: '#d8a020', s: '#ffffff' }, s: ['....yyyy....', '..yyyy....s.', '.yyyo....sss', '.yyo......s.', 'yyyo........', 'yyyo........', 'yyyo........', 'yyyyo.....s.', '.yyyyo.....y', '.yyyyyyyyyy.', '...yyyyyy...', '............'] },
  };
  const sprCache = {};
  function sprite(id) {
    if (sprCache[id]) return sprCache[id];
    const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d');
    if (id === 'bar') {                         // la targa BAR ha una tela sua da 24 (in 12 pixel le lettere non si leggono)
      c.width = c.height = 24; x.fillStyle = '#c9962a'; x.fillRect(0, 5, 24, 14); x.fillStyle = '#ffe9a0'; x.fillRect(0, 5, 24, 1); x.fillStyle = '#111'; x.fillRect(1, 6, 22, 12);
      const F = { B: ['1110', '1001', '1110', '1001', '1001', '1110'], A: ['0110', '1001', '1001', '1111', '1001', '1001'], R: ['1110', '1001', '1001', '1110', '1010', '1001'] };
      x.fillStyle = '#fff'; ['B', 'A', 'R'].forEach((L, k) => F[L].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '1') x.fillRect(3 + k * 6 + i, 9 + j, 1, 1); }))); }
    else { const S = SPR[id]; S.s.forEach((r, j) => [...r].forEach((ch, i) => { if (S.p[ch]) { x.fillStyle = S.p[ch]; x.fillRect(i, j, 1, 1); } })); }
    return (sprCache[id] = c);
  }

  // ---------------------------------------------------------------- suoni (sintetizzati)
  const SND = {
    ac: null, vol: 0.4,
    ctx() { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); if (this.ac.state !== 'running') this.ac.resume(); } catch (e) { return null; } return this.ac; },
    tono(f, d, g = 0.2, tipo = 'square', t0 = 0, f2) {
      const c = this.ctx(); if (!c) return; const t = c.currentTime + t0, o = c.createOscillator(), v = c.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g * this.vol, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(v); v.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
    },
    rumore(d, f, g = 0.2, t0 = 0, q = 1) {
      const c = this.ctx(); if (!c) return; const t = c.currentTime + t0, n = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), a = n.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), v = c.createGain(); s.buffer = n; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q; v.gain.value = g * this.vol;
      s.connect(fl); fl.connect(v); v.connect(c.destination); s.start(t);
    },
    tick() { this.tono(1900 + Math.random() * 300, 0.025, 0.08, 'square'); },
    clunk() { this.tono(140, 0.18, 0.35, 'triangle', 0, 60); this.rumore(0.06, 900, 0.3); },
    leva() { for (let k = 0; k < 5; k++) this.rumore(0.02, 2400, 0.25, k * 0.035, 3); this.tono(220, 0.1, 0.15, 'square', 0.2, 110); },
    moneta(k = 0) { this.tono(1800 + (k % 3) * 400, 0.09, 0.12, 'triangle', k * 0.06); this.tono(2600 + (k % 2) * 300, 0.12, 0.08, 'sine', k * 0.06 + 0.03); },
    monete(n) { for (let k = 0; k < Math.min(24, n); k++) this.moneta(k); },
    vinci(gr) { const N = gr ? [523, 659, 784, 1047, 784, 1047, 1319] : [523, 659, 784, 1047]; N.forEach((f, i) => this.tono(f, 0.16, 0.18, 'square', i * 0.09)); },
    perdi() { this.tono(330, 0.18, 0.12, 'triangle', 0); this.tono(247, 0.3, 0.12, 'triangle', 0.16); },
    jackpot() { for (let k = 0; k < 6; k++) this.tono(600, 0.3, 0.16, 'sawtooth', k * 0.34, 1400); [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => this.tono(f, 0.25, 0.2, 'square', 2.1 + i * 0.1)); this.monete(24); },
    carta() { this.rumore(0.05, 3200, 0.35, 0, 0.8); },
    pallina() { this.rumore(0.03, 4200, 0.18, 0, 6); },
    fiche() { this.tono(2200, 0.04, 0.1, 'square'); this.tono(1500, 0.05, 0.08, 'square', 0.03); },
  };

  // ---------------------------------------------------------------- la finestra
  const CSS = document.createElement('style');
  CSS.textContent = `
.cas{position:fixed;inset:0;z-index:80;overflow:auto;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,#3a0a24 0,#12060f 55%,#050208 100%);font-family:${F_T};color:#fff3d6;padding:10px;box-sizing:border-box}
.cas[hidden]{display:none}
.cas-box{width:min(1280px,100%,calc((100vh - 220px) * 16 / 9));display:grid;gap:8px}
.cas-box.rl{width:min(1280px,100%,calc((100vh - 370px) * 16 / 9))}
.cas-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cas-logo{font:700 30px/1 ${F_T};letter-spacing:.06em;color:#ffcf3a;text-shadow:3px 3px 0 #5a0a1a,0 0 14px rgba(255,207,58,.5)}
.cas-logo span{display:block;font:400 13px/1.2 ${F_L};letter-spacing:.3em;color:#ff5fa8;text-shadow:0 0 8px rgba(255,95,168,.7)}
.cas-lcd{padding:6px 12px 3px;background:#06110a;box-shadow:inset 0 0 0 2px #000,inset 0 0 0 4px #1f3a22;font:400 30px/1 ${F_N};color:#b8ff3a;text-shadow:0 0 8px rgba(184,255,58,.4);min-width:150px;text-align:right}
.cas-lcd small{display:block;font:400 11px/1 ${F_L};letter-spacing:.1em;color:#6fa36a;text-align:left;margin-bottom:2px}
.cas-x{margin-left:auto}
.cas button{font-family:${F_T};cursor:pointer;border:0;color:#fff;background:#3a1030;box-shadow:inset 0 0 0 2px #000,inset 0 4px 0 0 #6a2a5a,inset 0 -4px 0 0 #1a0414;padding:10px 16px;font-size:17px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
.cas button:hover:not(:disabled){background:#5a1a48}
.cas button:disabled{opacity:.4;cursor:not-allowed}
.cas button.oro{color:#2a1200;background:#ffcf3a;box-shadow:inset 0 0 0 2px #000,inset 0 4px 0 0 #fff0a8,inset 0 -4px 0 0 #a8741a}
.cas button.oro:hover:not(:disabled){background:#ffe070}
.cas-tabs{display:flex;gap:6px;flex-wrap:wrap}
.cas-tabs button[aria-selected=true]{color:#2a1200;background:#ff5fa8;box-shadow:inset 0 0 0 2px #000,inset 0 4px 0 0 #ffb8d8}
.cas-scena{position:relative;aspect-ratio:16/9;width:100%;box-shadow:0 0 0 3px #000,0 0 0 6px #c9962a,0 0 40px rgba(255,207,58,.25);background:#000}
.cas-scena canvas{width:100%;height:100%;display:block;image-rendering:pixelated}
.cas-ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cas-fiche{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.cas-fiche b{font:400 13px/1 ${F_L};letter-spacing:.08em;color:#d8b880;margin-right:4px}
.cas .fc{width:46px;height:46px;padding:0;border-radius:50%;font:400 18px/1 ${F_N};color:#fff;box-shadow:inset 0 0 0 3px rgba(0,0,0,.6),inset 0 0 0 6px var(--fc),inset 0 0 0 8px #fff,inset 0 0 0 30px var(--fc);background:var(--fc)}
.cas .fc[aria-pressed=true]{outline:3px solid #ffcf3a;outline-offset:2px;transform:translateY(-3px)}
.cas-azioni{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}
.cas-rl{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:2px;background:#0a3a1e;padding:6px;box-shadow:inset 0 0 0 2px #000,inset 0 0 0 4px #c9962a}
.cas-rl[hidden]{display:none}
.cas .rl{padding:6px 0;font:400 18px/1 ${F_N};letter-spacing:0;position:relative;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px rgba(255,255,255,.25)}
.cas .rl.r{background:#b8142e}.cas .rl.n{background:#14121a}.cas .rl.z{background:#1a8a3a;grid-row:span 3}.cas .rl.o{background:#0e5a2c;font-size:15px}
.cas .rl i{position:absolute;right:1px;top:1px;min-width:16px;padding:1px 2px;border-radius:8px;font:400 13px/1 ${F_N};font-style:normal;color:#2a1200;background:#ffcf3a;box-shadow:0 0 0 1px #000}
.cas-nota{font:400 13px/1.3 ${F_T};color:#c8b0c8}
@media (max-height:560px){.cas{place-items:start center;overflow:auto;padding:4px}.cas-box{gap:4px;width:min(1280px,100%,calc((100vh - 120px) * 16 / 9))}.cas-box.rl{width:min(1280px,100%,calc((100vh - 120px) * 16 / 9))}
.cas-top{gap:6px;flex-wrap:nowrap}.cas-logo{font-size:16px}.cas-logo span{display:none}.cas-lcd{font-size:18px;min-width:0;padding:3px 8px 1px}.cas-lcd small{display:none}
.cas button{padding:6px 8px;font-size:12px}.cas-tabs{position:absolute;left:4px;top:40px;flex-direction:column;width:100px}.cas-box{margin-left:104px}.cas .fc{width:34px;height:34px;font-size:14px}.cas-nota{display:none}}
@media (max-width:760px){.cas-logo{font-size:20px}.cas-lcd{font-size:22px;min-width:110px}.cas button{padding:8px 10px;font-size:14px}.cas .fc{width:38px;height:38px;font-size:15px}}`;
  document.head.appendChild(CSS);

  const box = document.createElement('div'); box.className = 'cas'; box.id = 'casSala'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', CS.nome);
  box.innerHTML = `<div class="cas-box">
    <header class="cas-top"><b class="cas-logo">CASINÒ<span>MEZZANOTTE</span></b>
      <div class="cas-lcd" id="casSoldi"><small>IN TASCA</small>€ 0</div><div class="cas-lcd" id="casVinto"><small>STASERA</small>€ 0</div>
      <button type="button" class="cas-x" data-k="esci">Esci ✕</button></header>
    <nav class="cas-tabs" role="tablist"><button type="button" data-g="slot">Slot</button><button type="button" data-g="ruota">Ruota della notte</button><button type="button" data-g="roulette">Roulette</button><button type="button" data-g="bj">Blackjack</button></nav>
    <div class="cas-scena"><canvas width="${W * SS}" height="${H * SS}"></canvas></div>
    <div class="cas-ctrl"><div class="cas-fiche"></div><div class="cas-azioni"></div></div>
    <div class="cas-rl" hidden></div>
    <p class="cas-nota"></p></div>`;
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), $c = (s) => box.querySelector(s);
  const mount = () => { if (!box.isConnected) document.body.appendChild(box); };

  const FICHE_COL = { 5: '#7a7a8a', 10: '#2a6ad8', 25: '#1a9a4a', 50: '#d82a3a', 100: '#14121a', 250: '#8a2ad8', 500: '#e87a1a', 1000: '#c9962a', 2500: '#ff5fa8' };
  const ST = { gioco: 'slot', punta: 10, open: false, t0: 0, raf: 0, onClose: null, pend: 0, part: [], msg: null, flash: 0, sera: 0,
    slot: { o: [0, 0, 0], da: [0, 0, 0], a: [0, 0, 0], t: 0, dur: [0, 0, 0], gira: false, res: null, leva: 0, fermi: [true, true, true] },
    ruota: { th: 0, da: 0, a: 0, t: 0, dur: 0, gira: false, res: null, lastSeg: 0, flap: 0 },
    rl: { scom: [], wa: 0, ba: 0, br: 1, gira: false, t: 0, dur: 6.5, res: null, storia: [], rel0: 0, relA: 0, wa0: 0, last: 0 },
    bj: { st: null, mostra: [], t: 0 },
  };

  // ---------------------------------------------------------------- particelle: monete, coriandoli, scintille, fuochi
  function monete(n, x = W / 2, y = 60) { for (let k = 0; k < n; k++) ST.part.push({ k: 'm', x: x + (Math.random() - 0.5) * 80, y: y - Math.random() * 40, vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 160, r: Math.random() * 6, vr: 6 + Math.random() * 10, life: 2.6 + Math.random() }); }
  function coriandoli(n) { for (let k = 0; k < n; k++) ST.part.push({ k: 'c', x: Math.random() * W, y: -10 - Math.random() * 60, vx: (Math.random() - 0.5) * 40, vy: 40 + Math.random() * 60, r: Math.random() * 6, vr: 4 + Math.random() * 8, col: ['#ffcf3a', '#ff5fa8', '#3ae0ff', '#a8ff3e', '#fff'][k % 5], life: 4 }); }
  function fuoco(x, y, col) { for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2, v = 60 + Math.random() * 60; ST.part.push({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, life: 1.2 + Math.random() * 0.5 }); } SND.rumore(0.4, 300, 0.35); }
  function particelle(dt) {
    const out = [];
    for (const p of ST.part) {
      p.life -= dt; if (p.life <= 0) continue;
      p.vy += (p.k === 'c' ? 10 : 260) * dt * (p.k === 's' ? 0.35 : 1); p.x += p.vx * dt; p.y += p.vy * dt; p.r = (p.r || 0) + (p.vr || 0) * dt;
      if (p.k === 'm' && p.y > H - 10) { p.y = H - 10; p.vy *= -0.35; p.vx *= 0.7; }
      out.push(p);
      if (p.k === 'm') { const w = Math.abs(Math.cos(p.r)) * 6 + 1; g.fillStyle = '#7a5410'; g.fillRect(p.x - w / 2 - 0.5, p.y - 3.5, w + 1, 7); g.fillStyle = Math.cos(p.r) > 0 ? '#ffcf3a' : '#e8a820'; g.fillRect(p.x - w / 2, p.y - 3, w, 6); g.fillStyle = '#fff6c0'; g.fillRect(p.x - w / 2, p.y - 3, Math.max(0.5, w / 3), 1); }
      else if (p.k === 'c') { g.fillStyle = p.col; g.fillRect(p.x, p.y, Math.abs(Math.cos(p.r)) * 3 + 0.5, 2); }
      else { g.globalAlpha = Math.min(1, p.life); g.fillStyle = p.col; g.fillRect(p.x - 1, p.y - 1, 2, 2); g.globalAlpha = 1; }
    }
    ST.part = out;
  }
  // la scritta grande al centro (vinci, jackpot): { t, txt, sub, col, big }
  function banner(txt, sub, col = '#ffcf3a', big) { ST.msg = { t: 0, txt, sub, col, big }; }

  // ---------------------------------------------------------------- disegno comune: sala, luci che corrono, faretti
  function fondo(t) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0618'); gr.addColorStop(0.6, '#4a0a22'); gr.addColorStop(1, '#14040c');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,207,58,.05)'; for (let x = 0; x < W; x += 24) for (let y = 0; y < H; y += 24) { g.fillRect(x + 10, y + 6, 4, 12); g.fillRect(x + 6, y + 10, 12, 4); }   // carta da parati a rombi
    // due faretti che spazzano la sala
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x0, ph] of [[60, 0], [580, 1.7]]) { const a = Math.PI / 2 + Math.sin(t * 0.7 + ph) * 0.5, l = 420, w = 0.09, gg = g.createLinearGradient(x0, 0, x0 + Math.cos(a) * l, Math.sin(a) * l);
      gg.addColorStop(0, 'rgba(255,220,160,.14)'); gg.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gg; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + Math.cos(a - w) * l, Math.sin(a - w) * l); g.lineTo(x0 + Math.cos(a + w) * l, Math.sin(a + w) * l); g.closePath(); g.fill(); }
    g.restore();
  }
  function cornice(t, vel = 8) {
    const k = Math.floor(t * vel), pts = [];
    for (let x = 6; x < W - 6; x += 10) pts.push([x, 4], [W - x, H - 5]); for (let y = 14; y < H - 6; y += 10) pts.push([W - 5, y], [4, H - y]);
    pts.forEach(([x, y], i) => { const on = (i + k) % 3 === 0; g.fillStyle = on ? '#fff6c8' : '#6a4a20'; g.fillRect(x - 1.5, y - 1.5, 3, 3); if (on) { g.fillStyle = 'rgba(255,220,120,.25)'; g.fillRect(x - 3, y - 3, 6, 6); } });
  }
  function testo(s, x, y, size, col, al = 'center', font = F_T, ombra = '#000') { g.font = `700 ${size}px ${font}`; g.textAlign = al; g.textBaseline = 'middle'; if (ombra) { g.fillStyle = ombra; g.fillText(s, x + size / 10, y + size / 10); } g.fillStyle = col; g.fillText(s, x, y); }

  // ---------------------------------------------------------------- SLOT
  const CELL = 58, RX = [228, 320, 412], RY = 170;
  function slotDraw(t, dt) {
    const S = ST.slot;
    // il mobile: base, cupola con la scritta, display del jackpot
    g.fillStyle = '#000'; g.fillRect(146, 26, 348, 328); g.fillStyle = '#6a0a1a'; g.fillRect(148, 28, 344, 324);
    const mg = g.createLinearGradient(148, 0, 492, 0); mg.addColorStop(0, '#5a0814'); mg.addColorStop(0.5, '#b0142c'); mg.addColorStop(1, '#5a0814'); g.fillStyle = mg; g.fillRect(152, 32, 336, 318);
    g.fillStyle = '#c9962a'; g.fillRect(148, 28, 344, 4); g.fillRect(148, 348, 344, 4); g.fillStyle = '#ffe9a0'; g.fillRect(148, 28, 344, 1);
    testo('NOTTE JACKPOT', 320, 52, 26, '#ffcf3a'); 
    const pool = (G() && G().cs().pool) || CS.pool0;
    g.fillStyle = '#000'; g.fillRect(222, 70, 196, 30); g.fillStyle = '#06110a'; g.fillRect(224, 72, 192, 26);
    testo('€ ' + fmt(pool), 320, 86, 24, Math.floor(t * 4) % 2 ? '#b8ff3a' : '#e4ffb0', 'center', F_N, null);
    // le tre finestre dei rulli
    g.fillStyle = '#000'; g.fillRect(180, RY - 72, 280, 144);
    for (let r = 0; r < 3; r++) {
      const x = RX[r] - CELL / 2 - 4; g.fillStyle = '#fff8ec'; g.fillRect(x, RY - 68, CELL + 8, 136);
      g.save(); g.beginPath(); g.rect(x, RY - 68, CELL + 8, 136); g.clip();
      // posizione del rullo
      let o = S.o[r];
      if (S.gira && !S.fermi[r]) { const u = (S.t) / S.dur[r]; if (u >= 1) { S.fermi[r] = true; o = S.a[r]; SND.clunk(); } else { const e = u < 0.85 ? u / 0.85 * 0.97 : 0.97 + ease((u - 0.85) / 0.15) * 0.03 + Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.004; o = S.da[r] + (S.a[r] - S.da[r]) * e; if (Math.floor(o) !== Math.floor(S.o[r])) SND.tick(); } S.o[r] = o; }
      const L = CS_RULLI[r].length, base = Math.floor(o), fr = o - base;
      for (let j = -2; j <= 2; j++) { const id = CS_RULLI[r][(((base + j) % L) + L) % L], y = RY + (j - fr) * CELL; g.imageSmoothingEnabled = false; g.drawImage(sprite(id), RX[r] - 24, y - 24, 48, 48);
        if (S.gira && !S.fermi[r]) { g.fillStyle = 'rgba(255,248,236,.35)'; g.fillRect(x, y - 30, CELL + 8, 60); } }
      const sh = g.createLinearGradient(0, RY - 68, 0, RY + 68); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(0.3, 'rgba(0,0,0,0)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(x, RY - 68, CELL + 8, 136);
      g.restore();
    }
    // la riga del premio
    const vinto = S.res && !S.gira && S.res.win > 0;
    g.fillStyle = vinto && Math.floor(t * 8) % 2 ? '#ffcf3a' : '#e8283c'; g.fillRect(176, RY - 1, 288, 3);
    g.fillStyle = '#e8283c'; g.beginPath(); g.moveTo(172, RY - 7); g.lineTo(180, RY + 1); g.lineTo(172, RY + 8); g.fill(); g.beginPath(); g.moveTo(468, RY - 7); g.lineTo(460, RY + 1); g.lineTo(468, RY + 8); g.fill();
    // la tavola dei premi in basso
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(166, 252, 308, 90);
    const righe = CS_SIMBOLI.filter((s) => s.id !== 'notte').slice().reverse(); g.imageSmoothingEnabled = false;
    righe.forEach((s, i) => { const cx = 176 + (i % 4) * 74, cy = 262 + Math.floor(i / 4) * 22; for (let q = 0; q < 3; q++) g.drawImage(sprite(s.id), cx + q * 11, cy - 1, 10, 10); testo('×' + s.tre, cx + 50, cy + 4, 12, '#ffcf3a', 'center', F_N, null); });
    g.drawImage(sprite('ciliegia'), 176, 306, 10, 10); g.drawImage(sprite('ciliegia'), 187, 306, 10, 10); testo('×' + CS_DUE_CILIEGIE, 214, 311, 12, '#ffcf3a', 'center', F_N, null);
    testo('3 FIGURE ×' + CS_FIGURE_MISTE, 280, 311, 12, '#ffcf3a', 'center', F_N, null);
    for (let q = 0; q < 3; q++) g.drawImage(sprite('notte'), 340 + q * 11, 306, 10, 10); testo('JACKPOT', 410, 311, 12, Math.floor(t * 3) % 2 ? '#ff5fa8' : '#ffcf3a', 'center', F_N, null);
    testo(`Con € ${CS.poolPieno} o più il jackpot è tutto tuo`, 320, 332, 11, '#d8b880', 'center', F_T, null);
    // la leva a destra
    const lv = S.leva > 0 ? Math.sin(Math.min(1, S.leva) * Math.PI) : 0; S.leva = Math.max(0, S.leva - dt * 2.2);
    g.fillStyle = '#000'; g.fillRect(494, 150, 16, 26); g.fillStyle = '#9aa0ae'; g.fillRect(496, 152, 12, 22);
    const ly = 80 + lv * 90; g.fillStyle = '#000'; g.fillRect(500, Math.min(ly, 160), 6, Math.abs(160 - ly) + 4); g.fillStyle = '#c8ccd8'; g.fillRect(501, Math.min(ly, 160), 4, Math.abs(160 - ly) + 4);
    g.fillStyle = '#000'; g.beginPath(); g.arc(503, ly, 11, 0, 7); g.fill(); g.fillStyle = '#e8283c'; g.beginPath(); g.arc(503, ly, 9.5, 0, 7); g.fill(); g.fillStyle = '#ff9aa8'; g.fillRect(499, ly - 6, 3, 3);
    // luci in cima al mobile
    for (let k = 0; k < 9; k++) { const on = S.gira ? Math.floor(t * 12 + k) % 2 : vinto ? Math.floor(t * 8) % 2 : (Math.floor(t * 2) + k) % 3 === 0; g.fillStyle = on ? ['#ff5fa8', '#ffcf3a', '#3ae0ff'][k % 3] : '#3a1a2a'; g.beginPath(); g.arc(184 + k * 34, 38, 4, 0, 7); g.fill(); }
    // fine del giro: si mostra il premio
    if (S.gira && S.fermi.every(Boolean)) {
      S.gira = false; const R = S.res; ST.pend = 0;
      if (R.jackpot) { banner('JACKPOT!', '€ ' + fmt(R.win), '#ffcf3a', true); SND.jackpot(); monete(60); coriandoli(120); ST.flash = 1; for (let k = 0; k < 5; k++) setTimeout(() => fuoco(120 + Math.random() * 400, 60 + Math.random() * 80, ['#ffcf3a', '#ff5fa8', '#3ae0ff'][k % 3]), 300 + k * 400); }
      else if (R.win > 0) { const gr = R.m >= 20; banner(gr ? 'GRANDE VINCITA!' : R.cosa.toUpperCase(), '+ € ' + fmt(R.win), gr ? '#ffcf3a' : '#b8ff3a', gr); SND.vinci(gr); SND.monete(Math.min(24, 3 + R.m)); monete(Math.min(80, 6 + R.m * 2), 320, 170); if (gr) coriandoli(60); }
      else if (R.tre[0] === R.tre[1] && (R.tre[0] === 'sette' || R.tre[0] === 'notte')) banner('PER UN PELO!', '', '#ff5fa8');
      aggiorna();
    }
    if (S.gira) S.t += dt;
  }
  function slotGira() {
    const S = ST.slot; if (S.gira) return; const g0 = G(); if (!g0) return;
    const r = g0.csSlot(ST.punta); if (!r.ok) return avviso(r.why);
    ST.pend = r.win; S.res = r; S.gira = true; S.t = 0; S.leva = 1; S.fermi = [false, false, false]; ST.msg = null; SND.leva();
    const L = CS_RULLI[0].length, tens = r.tre[0] === r.tre[1] && csSimbolo(r.tre[0]).tre >= 40;   // suspense: i primi due grossi uguali, il terzo rallenta
    for (let i = 0; i < 3; i++) { const cur = S.o[i], d = 1.0 + i * 0.45 + (i === 2 && tens ? 1.1 : 0); S.dur[i] = d; S.da[i] = cur; let a = r.pos[i]; while (a < cur + 14 * d + 6) a += L; S.a[i] = a; }
    aggiorna();
  }

  // ---------------------------------------------------------------- RUOTA DELLA NOTTE
  const RCOL = { 0: '#2a1030', 1: '#2a6ad8', 2: '#1a9a4a', 3: '#e87a1a', 5: '#d82a3a', 10: '#ffcf3a' };
  function ruotaDraw(t, dt) {
    const S = ST.ruota, cx = 320, cy = 196, R = 150, N = CS_RUOTA.length, a = Math.PI * 2 / N;
    if (S.gira) { S.t += dt; const u = Math.min(1, S.t / S.dur); S.th = S.da + (S.a - S.da) * ease(u);
      const seg = Math.floor((-S.th / a) + 0.5); if (seg !== S.lastSeg) { S.lastSeg = seg; SND.tick(); S.flap = 1; }
      if (u >= 1) { S.gira = false; ST.pend = 0; const m = S.res.m;
        if (m >= 5) { banner('×' + m + '!', '+ € ' + fmt(S.res.win), '#ffcf3a', true); SND.vinci(true); monete(60); coriandoli(80); }
        else if (m > 0) { banner('×' + m, m === 1 ? 'Ti riprendi la puntata' : '+ € ' + fmt(S.res.win), '#b8ff3a'); SND.vinci(false); monete(10 + m * 6, cx, 60); }
        else { banner('VUOTO', 'Ritenta', '#ff5fa8'); SND.perdi(); }
        aggiorna(); } }
    S.flap = Math.max(0, S.flap - dt * 6);
    // raggiera di luce dietro
    g.save(); g.translate(cx, cy); g.rotate(t * 0.15); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 16; k++) { g.rotate(Math.PI / 8); g.fillStyle = 'rgba(255,200,120,.05)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * 2, -18); g.lineTo(R * 2, 18); g.fill(); }
    g.restore();
    g.save(); g.translate(cx, cy);
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, R + 14, 0, 7); g.fill(); g.fillStyle = '#c9962a'; g.beginPath(); g.arc(0, 0, R + 12, 0, 7); g.fill(); g.fillStyle = '#6a0a1a'; g.beginPath(); g.arc(0, 0, R + 4, 0, 7); g.fill();
    // lampadine sul bordo
    for (let k = 0; k < 40; k++) { const b = k * a + t * (S.gira ? 3 : 0.4), on = (k + Math.floor(t * 8)) % 2 === 0; g.fillStyle = on ? '#fff6c8' : '#7a5a20'; g.beginPath(); g.arc(Math.cos(b) * (R + 8), Math.sin(b) * (R + 8), 2.2, 0, 7); g.fill(); }
    g.rotate(S.th - Math.PI / 2 - a / 2);
    for (let i = 0; i < N; i++) {
      const m = CS_RUOTA[i], a0 = i * a; g.fillStyle = RCOL[m] || '#2a1030'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a0 + a); g.closePath(); g.fill();
      g.strokeStyle = '#000'; g.lineWidth = 1; g.stroke();
      g.save(); g.rotate(a0 + a / 2); g.translate(R * 0.78, 0); g.rotate(Math.PI / 2);
      testo(m ? '×' + m : '·', 0, 0, m >= 10 ? 13 : 11, m === 10 ? '#2a1200' : '#fff', 'center', F_N, m === 10 ? null : '#000');
      g.restore();
      g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(Math.cos(a0) * (R - 3), Math.sin(a0) * (R - 3), 1.6, 0, 7); g.fill();   // pioli
    }
    g.restore();
    // mozzo
    g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fill(); g.fillStyle = '#c9962a'; g.beginPath(); g.arc(cx, cy, 32, 0, 7); g.fill(); g.fillStyle = '#6a0a1a'; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill();
    g.imageSmoothingEnabled = false; g.drawImage(sprite('notte'), cx - 18, cy - 18, 36, 36);
    // la lancetta in alto con la linguetta che sbatte sui pioli
    g.save(); g.translate(cx, cy - R - 16); g.rotate(-S.flap * 0.35);
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(-11, -6); g.lineTo(11, -6); g.lineTo(0, 22); g.fill(); g.fillStyle = '#ffcf3a'; g.beginPath(); g.moveTo(-8, -4); g.lineTo(8, -4); g.lineTo(0, 17); g.fill();
    g.restore();
    testo('RUOTA DELLA NOTTE', cx, 18, 20, '#ffcf3a');
  }
  function ruotaGira() {
    const S = ST.ruota; if (S.gira) return; const g0 = G(); if (!g0) return;
    const r = g0.csRuota(ST.punta); if (!r.ok) return avviso(r.why);
    const a = Math.PI * 2 / CS_RUOTA.length; S.res = r; S.gira = true; S.t = 0; S.dur = 5.5 + Math.random(); S.da = S.th; ST.pend = r.win; ST.msg = null;
    let fin = -r.i * a + (Math.random() - 0.5) * a * 0.7; while (fin > S.th - Math.PI * 2 * 5) fin -= Math.PI * 2; S.a = fin; S.lastSeg = Math.floor((-S.th / a) + 0.5);
    SND.leva(); aggiorna();
  }

  // ---------------------------------------------------------------- ROULETTE
  const RL_N = CS_PIATTO.length, RL_A = Math.PI * 2 / RL_N;
  const rlCol = (n) => (n === 0 ? '#1a8a3a' : CS_ROSSI.has(n) ? '#c8102e' : '#14121a');
  function rlDraw(t, dt) {
    const S = ST.rl, cx = 200, cy = 190, R = 140;
    if (S.gira) {
      S.t += dt; const u = Math.min(1, S.t / S.dur);
      S.wa = S.wa0 + 6 * S.t - 1.5 * S.t * S.t / S.dur;                  // il piatto rallenta
      const rel = S.relA + (S.rel0 - S.relA) * (1 - ease(u)); S.ba = S.wa + rel;
      S.br = u < 0.55 ? 1 : u < 0.8 ? 1 - (u - 0.55) / 0.25 * 0.3 + Math.abs(Math.sin(u * 40)) * 0.05 * (0.8 - u) / 0.25 : 0.7;
      if (u < 0.95 && Math.random() < dt * (u < 0.55 ? 30 : 14)) SND.pallina();
      if (u >= 1) { S.gira = false; ST.pend = 0; const R0 = S.res; S.storia.unshift(R0.n); S.storia = S.storia.slice(0, 12); SND.clunk();
        const col = R0.n === 0 ? 'VERDE' : CS_ROSSI.has(R0.n) ? 'ROSSO' : 'NERO';
        if (R0.win > 0) { banner(R0.n + ' ' + col, '+ € ' + fmt(R0.win), '#b8ff3a', R0.win >= R0.tot * 10); SND.vinci(R0.win >= R0.tot * 5); monete(Math.min(80, 8 + R0.win / Math.max(1, R0.tot) * 4), cx, 60); }
        else { banner(R0.n + ' ' + col, 'Il banco incassa', '#ff5fa8'); SND.perdi(); }
        S.scom = []; tavolo(); aggiorna(); }
    } else if (S.res) { S.wa += dt * 0.25; S.ba = S.wa + S.relA; }
    else S.wa += dt * 0.25;
    // il tavolo di legno e il piatto
    g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R + 16, 0, 7); g.fill();
    const wg = g.createRadialGradient(cx, cy - 20, 20, cx, cy, R + 16); wg.addColorStop(0, '#8a4a1a'); wg.addColorStop(1, '#3a1a08'); g.fillStyle = wg; g.beginPath(); g.arc(cx, cy, R + 14, 0, 7); g.fill();
    g.fillStyle = '#c9962a'; g.beginPath(); g.arc(cx, cy, R + 2, 0, 7); g.fill();
    g.save(); g.translate(cx, cy); g.rotate(S.wa);
    for (let i = 0; i < RL_N; i++) { const n = CS_PIATTO[i], a0 = i * RL_A - RL_A / 2;
      g.fillStyle = rlCol(n); g.beginPath(); g.arc(0, 0, R, a0, a0 + RL_A); g.arc(0, 0, R * 0.66, a0 + RL_A, a0, true); g.closePath(); g.fill(); g.strokeStyle = '#c9962a'; g.lineWidth = 0.8; g.stroke();
      g.save(); g.rotate(i * RL_A); g.translate(R * 0.88, 0); g.rotate(Math.PI / 2); testo(String(n), 0, 0, 10, '#fff', 'center', F_N, null); g.restore(); }
    g.fillStyle = '#5a2a10'; g.beginPath(); g.arc(0, 0, R * 0.66, 0, 7); g.fill();
    g.fillStyle = '#7a3a14'; g.beginPath(); g.arc(0, 0, R * 0.5, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.fillStyle = '#c9962a'; g.fillRect(-3, -R * 0.48, 6, R * 0.96); g.restore(); }
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.fillStyle = '#c9962a'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
    g.restore();
    // la pallina
    if (S.gira || S.res) { const br = S.gira ? S.br : 0.7, bx = cx + Math.cos(S.ba) * R * (0.66 + 0.29 * br), by = cy + Math.sin(S.ba) * R * (0.66 + 0.29 * br);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(bx + 1.5, by + 1.5, 5, 0, 7); g.fill(); g.fillStyle = '#f4f4f8'; g.beginPath(); g.arc(bx, by, 4.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(bx - 2, by - 2.5, 2, 2); }
    // a destra: il numero uscito e gli ultimi numeri
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(380, 30, 236, 300);
    testo('ROULETTE', 498, 52, 24, '#ffcf3a');
    const last = S.res && !S.gira ? S.res.n : null;
    g.fillStyle = '#000'; g.fillRect(448, 74, 100, 70); g.fillStyle = last === null ? '#2a1a2a' : rlCol(last); g.fillRect(451, 77, 94, 64);
    testo(last === null ? '?' : String(last), 498, 110, 46, '#fff', 'center', F_N);
    testo('ULTIMI NUMERI', 498, 162, 12, '#d8b880', 'center', F_L, null);
    S.storia.forEach((n, i) => { const x = 398 + (i % 6) * 36, y = 182 + Math.floor(i / 6) * 32; g.fillStyle = '#000'; g.fillRect(x, y, 30, 26); g.fillStyle = rlCol(n); g.fillRect(x + 1, y + 1, 28, 24); testo(String(n), x + 15, y + 14, 18, '#fff', 'center', F_N, null); });
    const tot = S.scom.reduce((a, s) => a + s.eur, 0);
    testo(S.gira ? 'RIEN NE VA PLUS' : tot ? 'SUL TAVOLO € ' + fmt(tot) : 'FATE IL VOSTRO GIOCO', 498, 268, 15, S.gira ? '#ff5fa8' : '#ffcf3a');
    testo('Numero ×36 · colore, pari, metà ×2 · dozzina ×3', 498, 296, 10, '#d8b880', 'center', F_T, null);
  }
  function rlGira() {
    const S = ST.rl; if (S.gira) return; const g0 = G(); if (!g0) return;
    const r = g0.csRoulette(S.scom); if (!r.ok) return avviso(r.why);
    S.res = r; S.gira = true; S.t = 0; S.wa0 = S.wa; ST.pend = r.win; ST.msg = null;
    const k = CS_PIATTO.indexOf(r.n); S.relA = k * RL_A; S.rel0 = S.relA - Math.PI * 2 * (5 + Math.random()) - Math.random() * 2;
    SND.rumore(0.3, 2500, 0.2); aggiorna();
  }
  // il tavolo delle puntate (HTML sotto la tela)
  const RL_FUORI = [['basso', '1-18'], ['pari', 'Pari'], ['rosso', 'Rosso'], ['nero', 'Nero'], ['dispari', 'Dispari'], ['alto', '19-36'], ['d1', '1-12'], ['d2', '13-24'], ['d3', '25-36']];
  function tavolo() {
    const el = $c('.cas-rl'); el.hidden = ST.gioco !== 'roulette'; $c('.cas-box').classList.toggle('rl', !el.hidden); if (el.hidden) return;
    const S = ST.rl, su = (tipo, n) => S.scom.filter((s) => s.tipo === tipo && (tipo !== 'numero' || s.n === n)).reduce((a, s) => a + s.eur, 0);
    const cella = (cls, tipo, n, txt) => { const v = su(tipo, n); return `<button type="button" class="rl ${cls}" data-rl="${tipo}" data-n="${n}">${txt}${v ? `<i>${v}</i>` : ''}</button>`; };
    let h = cella('z', 'numero', 0, '0');
    for (let riga = 3; riga >= 1; riga--) for (let c = 0; c < 12; c++) { const n = c * 3 + riga; h += cella(CS_ROSSI.has(n) ? 'r' : 'n', 'numero', n, n); }
    // le righe sono 3 da 12 + lo zero lungo: poi la fila delle puntate esterne
    h += '<span></span>' + RL_FUORI.map(([k, t]) => cella('o', k, 0, t)).join('') + '<button type="button" class="rl o" data-rl="via">Togli</button>';
    el.innerHTML = h;
    el.style.gridTemplateColumns = 'repeat(13,minmax(0,1fr))';
  }

  // ---------------------------------------------------------------- BLACKJACK
  const SEMI = ['♥', '♦', '♣', '♠'], RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function carta(c, x, y, coperta) {
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 3, y + 3, 44, 62);
    g.fillStyle = '#000'; g.fillRect(x - 1, y - 1, 46, 66);
    if (coperta) { g.fillStyle = '#8a1028'; g.fillRect(x, y, 44, 64); g.fillStyle = '#c9962a'; for (let q = 0; q < 8; q++) for (let p = 0; p < 6; p++) if ((q + p) % 2) g.fillRect(x + 3 + p * 6.5, y + 3 + q * 7.4, 5, 5); return; }
    g.fillStyle = '#fbf6ea'; g.fillRect(x, y, 44, 64); g.fillStyle = '#e8e0cc'; g.fillRect(x, y + 60, 44, 4);
    const col = c.s < 2 ? '#c8102e' : '#14121a';
    testo(RANK[c.r], x + 9, y + 10, 14, col, 'center', F_N, null); testo(SEMI[c.s], x + 9, y + 22, 12, col, 'center', 'serif', null);
    testo(SEMI[c.s], x + 22, y + 36, 26, col, 'center', 'serif', null);
    if (c.r > 10) { g.fillStyle = 'rgba(201,150,42,.35)'; g.fillRect(x + 12, y + 18, 20, 30); }
  }
  function bjDraw(t, dt) {
    const B = ST.bj; B.t += dt;
    // il croupier dietro il tavolo
    if (typeof pgStanding === 'function') { g.save(); g.beginPath(); g.rect(0, 0, W, 68); g.clip(); pgStanding(g, 320, 140, 1.55, 0, false, CROUPIER, 0.2, t, 'idle'); g.restore(); }
    // il tavolo verde a mezzaluna
    const TY = 68; g.fillStyle = '#000'; g.beginPath(); g.ellipse(320, TY, 330, 290, 0, 0, Math.PI); g.fill();
    const fg = g.createRadialGradient(320, 120, 30, 320, 120, 320); fg.addColorStop(0, '#1a8a4a'); fg.addColorStop(1, '#0a4a24'); g.fillStyle = fg; g.beginPath(); g.ellipse(320, TY, 322, 282, 0, 0, Math.PI); g.fill();
    g.strokeStyle = '#c9962a'; g.lineWidth = 6; g.beginPath(); g.ellipse(320, TY, 326, 286, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = 'rgba(255,230,150,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(320, TY, 230, 160, 0, 0.15, Math.PI - 0.15); g.stroke();
    testo('BLACKJACK PAGA 3 A 2', 320, 222, 14, 'rgba(255,230,150,.75)', 'center', F_T, null);
    testo('IL BANCO STA SU TUTTI I 17', 320, 240, 10, 'rgba(255,230,150,.55)', 'center', F_L, null);
    // lo sabot con le carte, in alto a destra
    g.fillStyle = '#000'; g.fillRect(520, 46, 62, 40); g.fillStyle = '#3a2a1a'; g.fillRect(522, 48, 58, 36); g.fillStyle = '#8a1028'; g.fillRect(530, 54, 40, 24);
    const st = B.st;
    testo('BANCO', 120, 96, 14, '#ffe9a0', 'center', F_L, null); testo('TU', 120, 256, 14, '#ffe9a0', 'center', F_L, null);
    if (!st) { testo('Scegli la fiche e premi DAI LE CARTE', 320, 160, 16, '#fff3d6'); return; }
    // le carte compaiono una dopo l'altra, scivolando dallo sabot
    const io = st.io, banco = st.banco, ord = B.mostra;
    const pos = (chi, i) => chi === 'io' ? [320 - (io.length * 50) / 2 + i * 50, 256] : [320 - (banco.length * 50) / 2 + i * 50, 82];
    ord.forEach((o, k) => { const u = Math.min(1, (B.t - o.t) / 0.32); if (u <= 0) return; const [tx, ty] = pos(o.chi, o.i), x = 550 + (tx - 550) * ease(u), y = 66 + (ty - 66) * ease(u);
      const coperta = o.chi === 'banco' && o.i === 1 && !st.fine; carta((o.chi === 'io' ? io : banco)[o.i], x, y, coperta); });
    const vis = (chi) => ord.filter((o) => o.chi === chi && B.t - o.t > 0.32).map((o) => (chi === 'io' ? io : banco)[o.i]);
    const vI = csBjValore(vis('io')), vB = csBjValore(st.fine ? vis('banco') : vis('banco').slice(0, 1));
    if (vis('io').length) testo(String(vI.tot) + (vI.soft && vI.tot < 21 ? ' / ' + (vI.tot - 10) : ''), 320 + (io.length * 50) / 2 + 26, 290, 22, '#b8ff3a', 'center', F_N);
    if (vis('banco').length) testo(String(vB.tot), 320 + (banco.length * 50) / 2 + 26, 114, 22, '#ffe9a0', 'center', F_N);
    // la fiche della puntata
    g.fillStyle = '#000'; g.beginPath(); g.arc(470, 300, 16, 0, 7); g.fill(); g.fillStyle = FICHE_COL[st.eur / (st.raddoppio ? 2 : 1)] || '#c9962a'; g.beginPath(); g.arc(470, 300, 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(470, 300, 10, 0, 7); g.stroke(); g.setLineDash([]);
    testo('€ ' + fmt(st.eur), 470, 326, 14, '#fff', 'center', F_N);
    // esito, quando tutte le carte sono sul tavolo
    const finite = ord.every((o) => B.t - o.t > 0.32);
    if (st.fine && finite && !B.detto) { B.detto = true; ST.pend = 0;
      const E = { blackjack: ['BLACKJACK!', '#ffcf3a', true], vinci: ['HAI VINTO', '#b8ff3a'], banco_sballa: ['IL BANCO SBALLA', '#b8ff3a'], pari: ['PAREGGIO', '#3ae0ff'], perdi: ['VINCE IL BANCO', '#ff5fa8'], banco_bj: ['BLACKJACK DEL BANCO', '#ff5fa8'], sballato: ['SBALLATO', '#ff5fa8'] }[st.esito];
      const net = st.torna - st.eur; banner(E[0], net > 0 ? '+ € ' + fmt(net) : net < 0 ? '− € ' + fmt(-net) : 'Ti riprendi la puntata', E[1], E[2]);
      if (net > 0) { SND.vinci(!!E[2]); monete(E[2] ? 50 : 16, 320, 120); if (E[2]) coriandoli(60); } else if (net < 0) SND.perdi(); aggiorna(); }
  }
  // aggiunge in fila le carte nuove (lo stato della mano è già deciso da csBj)
  function bjAccoda() {
    const B = ST.bj, st = B.st; if (!st) return; let t = Math.max(B.t, ...B.mostra.map((o) => o.t + 0.35), B.t);
    const ha = (chi, i) => B.mostra.some((o) => o.chi === chi && o.i === i);
    const add = (chi, i) => { if (ha(chi, i)) return; B.mostra.push({ chi, i, t }); setTimeout(() => SND.carta(), Math.max(0, (t - B.t) * 1000)); t += 0.4; };
    if (!B.mostra.length) { add('io', 0); add('banco', 0); add('io', 1); add('banco', 1); }
    for (let i = 0; i < st.io.length; i++) add('io', i);
    if (st.fine) for (let i = 0; i < st.banco.length; i++) add('banco', i);
  }
  function bj(azione) {
    const g0 = G(); if (!g0) return; const B = ST.bj;
    if (azione === 'dai' && B.st && !B.st.fine) return;
    const r = g0.csBj(azione, ST.punta); if (!r.ok) return avviso(r.why);
    if (azione === 'dai') { B.st = r.st; B.mostra = []; B.t = 0; B.detto = false; ST.msg = null; SND.fiche(); }
    ST.pend = r.st.fine ? r.st.torna : 0; bjAccoda(); aggiorna();
  }
  const CROUPIER = { pelle: 1, capelli: 'corti', capCol: 0, testa: 'niente', testaCol: 0, sopra: 'camicia', sopraCol: 0, barba: 'no', occhiali: 'no', x: { abito: true } };

  // ---------------------------------------------------------------- comandi, avvisi, ciclo
  function avviso(t) { banner('', t, '#ff5fa8'); ST.msg.small = true; SND.perdi(); }
  function fiche() {
    const g0 = G(), tetto = g0 ? g0.csTetto() : 100, el = $c('.cas-fiche');
    if (ST.punta > tetto) ST.punta = tetto;
    el.innerHTML = '<b>FICHE</b>' + CS.puntate.filter((v) => v <= tetto).map((v) => `<button type="button" class="fc" style="--fc:${FICHE_COL[v]}" data-p="${v}" aria-pressed="${v === ST.punta}">${v >= 1000 ? v / 1000 + 'K' : v}</button>`).join('');
  }
  function azioni() {
    const a = $c('.cas-azioni'), gi = ST.gioco, B = ST.bj.st, inMano = B && !B.fine;
    const btn = (k, t, oro, dis) => `<button type="button" data-k="${k}"${oro ? ' class="oro"' : ''}${dis ? ' disabled' : ''}>${t}</button>`;
    if (gi === 'slot') a.innerHTML = btn('gira', 'Gira · spazio', true, ST.slot.gira);
    else if (gi === 'ruota') a.innerHTML = btn('gira', 'Gira la ruota · spazio', true, ST.ruota.gira);
    else if (gi === 'roulette') a.innerHTML = btn('gira', 'Lancia la pallina · spazio', true, ST.rl.gira);
    else a.innerHTML = inMano ? btn('carta', 'Carta') + btn('stai', 'Stai') + btn('raddoppia', 'Raddoppia', false, B.io.length !== 2) : btn('dai', 'Dai le carte · spazio', true);
    const nota = { slot: `Tre lune = jackpot. Una parte di ogni giocata (${Math.round(CS.poolK * 100)} %) va nel jackpot.`, ruota: '40 spicchi: vuoto, ×1, ×2, ×3, ×5 e uno solo da ×10.', roulette: 'Scegli una fiche e toccala sulle caselle: puoi mettere più puntate, poi lancia.', bj: 'Arriva a 21 senza sballare. Il banco sta su tutti i 17. Raddoppi solo con le prime due carte.' }[gi];
    $c('.cas-nota').textContent = nota + ' Al tavolo non si gioca a credito: il banco vince sempre un po\'.';
  }
  function aggiorna() {
    const g0 = G(); if (!g0) return;
    $c('#casSoldi').innerHTML = `<small>IN TASCA</small>€ ${fmt(g0.s.money - ST.pend)}`;
    const b = g0.csBilancio(), net = b.netto - ST.pend;
    $c('#casVinto').innerHTML = `<small>IL TUO CONTO QUI</small>${net >= 0 ? '+' : '−'} € ${fmt(Math.abs(net))}`;
    $c('#casVinto').style.color = net >= 0 ? '#b8ff3a' : '#ff5fa8';
    for (const b2 of box.querySelectorAll('.cas-tabs button')) b2.setAttribute('aria-selected', String(b2.dataset.g === ST.gioco));
    fiche(); azioni(); tavolo();
  }
  function gioca() { const gi = ST.gioco; if (gi === 'slot') slotGira(); else if (gi === 'ruota') ruotaGira(); else if (gi === 'roulette') rlGira(); else if (!ST.bj.st || ST.bj.st.fine) bj('dai'); }
  const occupato = () => ST.slot.gira || ST.ruota.gira || ST.rl.gira || (ST.bj.st && !ST.bj.st.fine);
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k === 'esci') return chiudi();
    if (b.dataset.g) { if (occupato()) return avviso('Finisci la giocata'); ST.gioco = b.dataset.g; ST.msg = null; aggiorna(); return; }
    if (b.dataset.p) { ST.punta = +b.dataset.p; SND.fiche(); fiche(); return; }
    if (b.dataset.rl) { const S = ST.rl; if (S.gira) return; if (b.dataset.rl === 'via') S.scom = []; else { S.scom.push({ tipo: b.dataset.rl, n: +b.dataset.n, eur: ST.punta }); SND.fiche(); } S.res = null; tavolo(); return; }
    if (b.dataset.k === 'gira' || b.dataset.k === 'dai') return gioca();
    if (['carta', 'stai', 'raddoppia'].includes(b.dataset.k)) return bj(b.dataset.k);
  });
  // tasti: finestra aperta = i tasti vanno solo qui
  window.addEventListener('keydown', (e) => {
    if (!ST.open) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); chiudi(); }
    else if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) gioca(); }
  }, true);
  window.addEventListener('keyup', (e) => { if (ST.open) e.stopImmediatePropagation(); }, true);

  let last = 0;
  function frame(now) {
    if (!ST.open) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000), t = (now - ST.t0) / 1000; last = now;
    g.setTransform(SS, 0, 0, SS, 0, 0); g.imageSmoothingEnabled = false;
    fondo(t);
    if (ST.gioco === 'slot') slotDraw(t, dt); else if (ST.gioco === 'ruota') ruotaDraw(t, dt); else if (ST.gioco === 'roulette') rlDraw(t, dt); else bjDraw(t, dt);
    cornice(t, ST.slot.gira || ST.ruota.gira || ST.rl.gira ? 16 : 6);
    particelle(dt);
    if (ST.flash > 0) { g.fillStyle = `rgba(255,240,180,${ST.flash * 0.6})`; g.fillRect(0, 0, W, H); ST.flash = Math.max(0, ST.flash - dt * 1.5); }
    if (ST.msg) { const M = ST.msg; M.t += dt; const life = M.big ? 4 : M.small ? 2.2 : 2.8;
      if (M.t > life) ST.msg = null; else { const k = Math.min(1, M.t * 5), out = Math.min(1, (life - M.t) * 3), sc = (M.big ? 1 + Math.sin(M.t * 8) * 0.04 : 1) * (0.6 + 0.4 * k);
        g.save(); g.globalAlpha = out; g.translate(W / 2, M.small ? 318 : 150); g.scale(sc, sc);
        if (M.txt) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-240, -38, 480, M.sub ? 84 : 60); testo(M.txt, 0, -6, M.big ? 46 : 34, M.big ? ['#ffcf3a', '#ff5fa8', '#3ae0ff'][Math.floor(M.t * 6) % 3] : M.col); if (M.sub) testo(M.sub, 0, 30, 22, '#fff3d6', 'center', F_N); }
        else { g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(-250, -16, 500, 32); testo(M.sub, 0, 0, 16, M.col, 'center', F_T, null); }
        g.restore(); } }
    ST.raf = requestAnimationFrame(frame);
  }
  function apri(gioco, onClose) {
    const g0 = G(); if (!g0) return;
    mount(); ST.gioco = gioco || ST.gioco; ST.onClose = onClose || null; ST.open = true; ST.t0 = performance.now(); last = 0; ST.msg = null; ST.pend = 0; ST.part = [];
    if (ST.bj.st && ST.bj.st.fine) ST.bj.st = null; ST.rl.res = null;
    box.hidden = false; aggiorna(); SND.ctx();
    if (!ST.raf) ST.raf = requestAnimationFrame(frame); else { cancelAnimationFrame(ST.raf); ST.raf = requestAnimationFrame(frame); }
    banner('BENVENUTO', 'Puntata massima qui: € ' + fmt(g0.csTetto()), '#ffcf3a');
  }
  function chiudi() {
    if (!ST.open) return;
    if (ST.bj.st && !ST.bj.st.fine) { const g0 = G(); if (g0) g0.csBj('stai'); }   // la mano a metà si chiude da sola
    ST.open = false; box.hidden = true; cancelAnimationFrame(ST.raf); ST.raf = 0; ST.pend = 0;
    // un giro che stava girando si chiude subito: il conto era già fatto
    ST.slot.gira = false; ST.slot.fermi = [true, true, true]; ST.slot.o = ST.slot.a.slice(); ST.ruota.gira = false; ST.ruota.th = ST.ruota.a; ST.rl.gira = false;
    const cb = ST.onClose; ST.onClose = null; if (cb) cb();
  }

  // ---------------------------------------------------------------- il pannello del locale
  function panel(body, I, ctx) {
    const g0 = G(); if (!g0) return;
    const b = g0.csBilancio(), wrap = document.createElement('div'); wrap.style.cssText = 'display:grid;gap:10px';
    const p = (t, st) => { const e = document.createElement('p'); e.className = 'hint'; e.style.margin = '0'; if (st) e.style.cssText += st; e.textContent = t; wrap.appendChild(e); return e; };
    p('Il direttore di sala: «Benvenuto al Mezzanotte. Qui si vince, qualche volta. Il banco un po\' più spesso.»');
    const big = document.createElement('button'); big.type = 'button'; big.className = 'kbtn first'; big.innerHTML = 'Entra in sala<small>slot, ruota della notte, roulette, blackjack</small>';
    const onClose = () => { ctx.save(); ctx.refresh(); };
    big.addEventListener('click', () => apri('slot', onClose)); wrap.appendChild(big);
    const giochi = document.createElement('div'); giochi.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
    for (const [k, nome, sub] of [['slot', 'Slot Notte Jackpot', 'jackpot € ' + fmt(b.pool)], ['ruota', 'Ruota della notte', 'fino a ×10'], ['roulette', 'Roulette', '37 numeri, ×36'], ['bj', 'Blackjack', 'paga 3 a 2']]) {
      const x = document.createElement('button'); x.type = 'button'; x.className = 'kbtn'; x.innerHTML = `${nome}<small>${sub}</small>`; x.addEventListener('click', () => apri(k, onClose)); giochi.appendChild(x);
    }
    wrap.appendChild(giochi);
    const conto = document.createElement('div'); conto.className = 'svc'; conto.style.cssText = 'grid-template-columns:1fr auto';
    conto.innerHTML = `<b>Il tuo conto al casinò</b><span>Giocati € ${fmt(b.giocato)} · vinti € ${fmt(b.vinto)} · ${b.netto >= 0 ? 'sei sopra di' : 'sei sotto di'} € ${fmt(Math.abs(b.netto))}${b.best ? ' · vincita più grossa € ' + fmt(b.best) : ''}${b.jackpot ? ' · jackpot presi: ' + b.jackpot : ''}</span>`;
    wrap.appendChild(conto);
    p(`Puntata massima qui: € ${fmt(g0.csTetto())} (cresce coi km). Si gioca coi soldi in tasca, non a credito. Gioca per divertirti: il banco vince sempre un po'.`);
    body.appendChild(wrap);
  }
  window.NightCasino = { panel, apri, chiudi, get aperta() { return ST.open; }, ST, sprite, SND };

  // ---------------------------------------------------------------- l'interno (scena di interni.js): sala con le slot, i lampadari, la roulette e il croupier
  const NI = window.NightInterni; if (!NI || !NI.SCENE) return;
  const R2 = (gg, x, y, w, h, c) => { gg.fillStyle = c; gg.fillRect(x, y, w, h); };
  NI.SCENE.casino = {
    ss: 2, focus: 300, amb: 'dealer', grade: '255,180,90', gradeA: 0.05,
    static(gg, r) {
      const gr = gg.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#2a0618'); gr.addColorStop(0.65, '#5a0a24'); gr.addColorStop(1, '#1a040c'); gg.fillStyle = gr; gg.fillRect(0, 0, 640, 360);
      gg.fillStyle = 'rgba(255,207,58,.07)'; for (let x = 0; x < 640; x += 20) for (let y = 0; y < 230; y += 20) { gg.fillRect(x + 8, y + 4, 4, 12); gg.fillRect(x + 4, y + 8, 12, 4); }
      R2(gg, 0, 226, 640, 4, '#c9962a'); R2(gg, 0, 230, 640, 130, '#3a0814');
      for (let x = 0; x < 640; x += 16) for (let y = 232; y < 360; y += 16) if ((x + y) % 32 === 0) R2(gg, x + 4, y + 4, 8, 8, 'rgba(201,150,42,.12)');   // moquette a rombi
      // colonne d'oro
      for (const x of [96, 300, 504]) { R2(gg, x - 1, 0, 14, 230, '#000'); R2(gg, x, 0, 12, 230, '#c9962a'); R2(gg, x, 0, 3, 230, '#ffe9a0'); R2(gg, x + 9, 0, 3, 230, '#7a5410'); }
    },
    dyn(gg, t) {
      // lampadari
      for (const lx of [200, 420]) { R2(gg, lx - 0.5, 0, 1, 22, '#c9962a'); for (let k = -3; k <= 3; k++) { const on = (k + Math.floor(t * 3)) % 2; R2(gg, lx + k * 7 - 1, 22 + Math.abs(k) * 2, 2, 6, on ? '#fff6c8' : '#ffd890'); }
        const lg = gg.createRadialGradient(lx, 30, 2, lx, 30, 90); lg.addColorStop(0, 'rgba(255,230,170,.35)'); lg.addColorStop(1, 'rgba(255,230,170,0)'); gg.fillStyle = lg; gg.fillRect(lx - 90, 0, 180, 120); }
      // la fila delle slot sul fondo
      for (let k = 0; k < 8; k++) { const x = 112 + k * 48, y = 120;
        R2(gg, x - 1, y - 1, 38, 108, '#000'); R2(gg, x, y, 36, 106, k % 2 ? '#8a1028' : '#1a3a8a'); R2(gg, x, y, 36, 3, '#ffcf3a');
        R2(gg, x + 4, y + 14, 28, 22, '#fff8ec'); for (let q = 0; q < 3; q++) { const id = CS_RULLI[q][Math.floor(t * (3 + k % 3) + k * 5 + q * 7) % 33]; gg.imageSmoothingEnabled = false; gg.drawImage(sprite(id), x + 5 + q * 9, y + 20, 8, 8); }
        for (let q = 0; q < 4; q++) R2(gg, x + 4 + q * 8, y + 5, 5, 4, (Math.floor(t * 5) + q + k) % 3 === 0 ? '#fff6c8' : '#5a3a20');
        R2(gg, x + 6, y + 44, 24, 10, '#2a1a2a'); R2(gg, x + 3, y + 70, 30, 30, 'rgba(0,0,0,.3)'); }
      // la ruota della notte sulla parete a destra
      gg.save(); gg.translate(452, 72); gg.rotate(t * 0.4); for (let i = 0; i < 20; i++) { gg.fillStyle = ['#2a6ad8', '#2a1030', '#1a9a4a', '#2a1030', '#d82a3a'][i % 5]; gg.beginPath(); gg.moveTo(0, 0); gg.arc(0, 0, 34, i * Math.PI / 10, (i + 1) * Math.PI / 10); gg.fill(); } gg.restore();
      gg.fillStyle = '#c9962a'; gg.beginPath(); gg.arc(452, 72, 7, 0, 7); gg.fill(); gg.fillStyle = '#ffcf3a'; gg.beginPath(); gg.moveTo(447, 32); gg.lineTo(457, 32); gg.lineTo(452, 42); gg.fill();
      // il croupier dietro il tavolo della roulette
      if (typeof pgStanding === 'function') pgStanding(gg, 420, 296, 1.25, 0, false, CROUPIER, 0.2, t, 'idle');
      // il tavolo in primo piano con la ruota che gira e le fiche
      R2(gg, 0, 286, 640, 6, '#5a2a10'); R2(gg, 0, 292, 640, 68, '#0e6a34'); R2(gg, 0, 292, 640, 2, '#c9962a');
      gg.save(); gg.translate(190, 322); gg.scale(1, 0.4); gg.rotate(t * 1.2); for (let i = 0; i < 37; i++) { gg.fillStyle = i === 0 ? '#1a8a3a' : i % 2 ? '#c8102e' : '#14121a'; gg.beginPath(); gg.moveTo(0, 0); gg.arc(0, 0, 60, i * RL_A, (i + 1) * RL_A); gg.fill(); }
      gg.fillStyle = '#7a3a14'; gg.beginPath(); gg.arc(0, 0, 38, 0, 7); gg.fill(); gg.restore();
      gg.fillStyle = '#fff'; gg.beginPath(); gg.arc(190 + Math.cos(-t * 3) * 52, 322 + Math.sin(-t * 3) * 21, 2.5, 0, 7); gg.fill();
      for (let k = 0; k < 5; k++) for (let q = 0; q < 3 + k % 3; q++) { const x = 330 + k * 26, y = 330 - q * 3; R2(gg, x, y, 18, 4, '#000'); R2(gg, x + 1, y, 16, 3, Object.values(FICHE_COL)[k + 2]); }
    },
    hot: [
      { x: 110, y: 110, w: 190, h: 120, label: 'Slot Notte Jackpot', go: () => apri('slot') },
      { x: 410, y: 30, w: 90, h: 90, label: 'Ruota della notte', go: () => apri('ruota') },
      { x: 120, y: 290, w: 150, h: 70, label: 'Roulette', go: () => apri('roulette') },
      { x: 380, y: 180, w: 100, h: 110, label: 'Blackjack', go: () => apri('bj') },
    ],
  };
})();
