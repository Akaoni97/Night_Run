// ============================================================================
//  Night Run · Il Ritrovo Notturno (dopo casino.js)
//  Tappa nuova del viaggio: prende il posto del secondo bar di ogni giro (VG_PATTERN[4], primo al km 14,6). È un
//  piazzale dietro un capannone dove la notte si fermano le auto preparate: luci al sodio, un neon RITROVO, gente in
//  piedi accanto ai cofani aperti, il furgoncino dei panini. Di giorno è quasi vuoto (il furgoncino resta aperto).
//  Di notte, una volta per tappa, si può:
//    - FAR SENTIRE LO SCARICO: conta come suona l'auto (scarico, catalizzatore, centralina, turbo, aspirazione,
//      limitatore, le fiamme di Luca);
//    - MOSTRARE L'AUTO: conta l'estetica (kit, cerchi, spoiler, neon sotto, strisce, vetri, adesivi, assetto); se batti
//      l'auto più bella della serata vinci il premio della serata;
//    - LA SFIDA DEI 400 METRI: una scommessa con uno del posto che ha un'auto vicina alla tua; i tempi vengono dal
//      rapporto peso/potenza (regola del quarto di miglio) e dal tuo miglior 400 m vero, se l'hai fatto.
//  Ogni serata ha un tema (suono, estetica o cavalli: VG.hash della tappa) che raddoppia il peso di quella prova.
//  Le prove danno RISPETTO: livelli con una valigetta in regalo (RT.livelli). Logica pura in StreetGame (rt*), stato in
//  game.s.vg.ritrovo; facciata, pannello e interno in fondo al file (solo nel browser). Gente generica: niente
//  personaggi della storia.
// ============================================================================
const RT = {
  nome: 'Ritrovo Notturno',
  // categorie dell'officina che fanno il suono, col loro peso (il livello del pezzo va da 0 = serie a 1 = l'ultimo)
  suono: { exhaust: 30, cat: 16, downpipe: 10, ecu: 14, turbo: 10, intake: 8, limiter: 6, valve: 6 },
  fiamme: 14,               // punti di suono con un tipo di fiamme montato da Luca
  // estetica: punti per ogni voce non di serie (COS0 di index.html) e per l'assetto abbassato
  look: { kit: 18, wheels: 16, rims: 8, spoiler: 12, glow: 14, stripe: 6, tint: 6, decal: 6, caliper: 4, st_door: 4, st_rear: 3, st_glass: 3 },
  assetto: 14,              // punti col reparto assetto all'ultimo livello
  temi: [['suono', 'Serata del suono'], ['look', 'Serata dell\'estetica'], ['cavalli', 'Serata dei cavalli']],
  // rispetto per prova: punti / rispD, al massimo rispMax (×2 se è la prova della serata)
  rispD: 12, rispMax: 8,
  livelli: [[0, 'Sconosciuto', null], [15, 'Faccia nota', 'bronzo'], [40, 'Uno del giro', 'argento'], [90, 'Rispettato', 'oro'], [160, 'Leggenda della notte', 'oro']],
  premioSerata: [150, 600],  // € per l'auto della serata (cresce coi km, fino a 120 km)
  puntate: [50, 100, 250, 500, 1000],
  rivaleLook: [30, 78],      // l'auto più bella della serata: da 30 a 78 punti (cresce coi km, più un po' di caso)
  sfidaVar: 0.025,           // ±2,5 % sul tempo, per tutti e due (partenza, cambiate)
  sfidaVicino: 1.6,          // il rivale ha un'auto che fa i 400 m entro ±1,6 s dalla tua (se c'è)
};

// ---------------------------------------------------------------- funzioni pure (provate in test/ritrovo.test.js)
const rtClamp = (x) => Math.max(0, Math.min(100, Math.round(x)));
// livello 0-1 del pezzo montato in una categoria del catalogo dell'auto
function rtLivello(tuning, sel, k) {
  const c = tuning && tuning[k]; if (!c || !c.items || c.items.length < 2) return 0;
  const i = c.items.findIndex((it) => it.id === (sel || {})[k]);
  return i <= 0 ? 0 : i / (c.items.length - 1);
}
// tempo sui 400 m da peso e cavalli (regola del quarto di miglio: 5,825 × (libbre per cavallo)^(1/3))
function rt400(kg, cv) {
  if (!(kg > 0) || !(cv > 0)) return 99;
  return Math.round(5.825 * Math.cbrt((kg * 2.2046) / (cv * 0.9863)) * 100) / 100;
}
// i tre punteggi dell'auto, da 0 a 100: info = { tuning, sel, cos, fiamme, cv, kg }
function rtPunti(info) {
  const I = info || {};
  let s = 0; for (const [k, w] of Object.entries(RT.suono)) s += w * rtLivello(I.tuning, I.sel, k);
  if (I.fiamme) s += RT.fiamme;
  let l = 0; const cos = I.cos || {};
  for (const [k, w] of Object.entries(RT.look)) if (cos[k] && cos[k] !== 'none') l += w;
  l += RT.assetto * rtLivello(I.tuning, I.sel, 'susp');
  const kgcv = I.cv > 0 ? (I.kg || 1200) / I.cv : 30;
  const c = 0.6 * ((15 - kgcv) / 11 * 100) + 0.4 * (I.cv / 500 * 100);
  return { suono: rtClamp(s), look: rtClamp(l), cavalli: rtClamp(c) };
}
// il tema della serata della tappa n
function rtTema(n) { const h = typeof VG !== 'undefined' ? VG.hash(n * 4.1 + 2) : 0.5; return RT.temi[Math.floor(h * RT.temi.length) % RT.temi.length]; }
// il livello di rispetto: { i, nome, prossimo, manca }
function rtLiv(risp) {
  let i = 0; RT.livelli.forEach(([m], k) => { if ((risp || 0) >= m) i = k; });
  const nx = RT.livelli[i + 1];
  return { i, nome: RT.livelli[i][1], prossimo: nx ? nx[1] : null, manca: nx ? nx[0] - (risp || 0) : 0 };
}
// quanto rispetto dà una prova
const rtRispetto = (punti, tema) => Math.max(1, Math.min(RT.rispMax, Math.round(punti / RT.rispD))) * (tema ? 2 : 1);
// come reagisce la gente (indice della frase): 0 risatine, 1 qualcuno annuisce, 2 applausi, 3 tutti attorno
const rtReazione = (p) => (p >= 80 ? 3 : p >= 55 ? 2 : p >= 30 ? 1 : 0);
// l'auto più bella della serata (punti) e il premio, alla tappa n
function rtRivaleLook(n) {
  const km = typeof VG !== 'undefined' ? VG.stopX(n) / 1000 : 15, h = typeof VG !== 'undefined' ? VG.hash(n * 2.9 + 5) : 0.5;
  const [a, b] = RT.rivaleLook, f = Math.min(1, km / 120);
  return Math.round(a + (b - a) * (0.55 * f + 0.45 * h));
}
const rtPremioSerata = (n) => { const km = typeof VG !== 'undefined' ? VG.stopX(n) / 1000 : 15, [a, b] = RT.premioSerata; return Math.round((a + (b - a) * Math.min(1, km / 120)) / 10) * 10; };
// lo sfidante della tappa n: un'auto del gioco che fa i 400 m vicino al tuo tempo. spec(id) → { cv, kg }
function rtSfidante(n, mio, ids, spec) {
  const cand = []; for (const id of ids) { const s = spec(id); if (!s || !(s.cv > 0)) continue; const t = rt400(s.kg, s.cv); cand.push({ id, t, d: Math.abs(t - mio) }); }
  if (!cand.length) return null;
  const vicini = cand.filter((c) => c.d <= RT.sfidaVicino), pool = vicini.length >= 2 ? vicini : cand.sort((a, b) => a.d - b.d).slice(0, 3);
  const h = typeof VG !== 'undefined' ? VG.hash(n * 6.7 + 1) : 0.3;
  return pool[Math.floor(h * pool.length) % pool.length];
}
// la sfida: i due tempi con un po' di caso. Vince chi ha il tempo più basso
function rtCorsa(mio, suo, rnd = Math.random) {
  const v = (t) => Math.round(t * (1 + (rnd() * 2 - 1) * RT.sfidaVar) * 100) / 100;
  const a = v(mio), b = v(suo);
  return { mio: a, suo: b, vinto: a < b };
}

if (typeof VG_PLACE !== 'undefined') {
  VG_PLACE.meet = { name: () => RT.nome, what: 'ritrovo', col: '#7cf0ff' };
  if (VG_PATTERN[4] === 'bar') VG_PATTERN[4] = 'meet';
}
if (typeof GAME_POSTI !== 'undefined') GAME_POSTI.meet = { park: -3.4, door: -1.2 };
if (typeof GAME_PARK !== 'undefined' && GAME_PARK.lodi) GAME_PARK.lodi.meet = 'Uno del giro';
if (typeof VG_PIAZZA !== 'undefined' && VG_PIAZZA.hw) VG_PIAZZA.hw.meet = 150;

// ---------------------------------------------------------------- la serata: prove, rispetto, scommesse
(function ritrovoLogica() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  P.rt = function () { const v = this.s.vg || (this.s.vg = {}); const r = v.ritrovo || (v.ritrovo = { risp: 0, liv: 0, fatti: {}, serate: 0, sfide: 0, vinte: 0, auto: 0, best: 0 }); if (!r.fatti) r.fatti = {}; return r; };
  P.rtNotte = function () { return typeof this.notte === 'function' ? this.notte() : true; };
  P.rtFatto = function (n, k) { const f = this.rt().fatti[n]; return !!(f && f[k]); };
  // segna la prova, aggiunge il rispetto e dà la valigetta dei livelli nuovi
  P.rtSegna = function (n, k, punti, tema) {
    const r = this.rt(), f = r.fatti[n] || (r.fatti[n] = {});
    if (!Object.keys(f).length) r.serate++;
    f[k] = true;
    const prima = rtLiv(r.risp).i, guad = rtRispetto(punti, tema); r.risp += guad;
    const dopo = rtLiv(r.risp).i, premi = [];
    for (let i = Math.max(prima, r.liv || 0) + 1; i <= dopo; i++) { const tipo = RT.livelli[i][2]; if (tipo && this.caseGrant) { this.caseGrant(tipo, 'Ritrovo: ' + RT.livelli[i][1]); premi.push(tipo); } }
    r.liv = Math.max(r.liv || 0, dopo);
    // tieni solo le ultime 40 tappe
    const ks = Object.keys(r.fatti).map(Number).sort((a, b) => a - b); while (ks.length > 40) delete r.fatti[ks.shift()];
    return { guad, liv: rtLiv(r.risp), nuovo: dopo > prima, premi };
  };
  // le due prove senza scommessa: k = 'suono' (fai sentire lo scarico) o 'look' (mostra l'auto)
  P.rtProva = function (n, k, punti) {
    if (!this.rtNotte()) return { ok: false, why: 'Di giorno qui non c\'è nessuno: torna col buio' };
    if (this.rtFatto(n, k)) return { ok: false, why: 'L\'hai già fatto stasera' };
    const tema = rtTema(n)[0] === k, p = punti[k], out = { ok: true, punti: p, tema, reaz: rtReazione(tema ? Math.min(100, p * 1.15) : p) };
    if (k === 'look') {
      out.rivale = rtRivaleLook(n); out.vinto = p >= out.rivale;
      if (out.vinto) { out.premio = rtPremioSerata(n); this.s.money += out.premio; this.rt().auto++; if (this.say) this.say(`Auto della serata: + € ${out.premio}`, 'money'); }
    }
    Object.assign(out, this.rtSegna(n, k, p, tema));
    if (this.statAdd) this.statAdd('ritrovo');
    return out;
  };
  P.rtTetto = function () { const km = (this.s.dist || 0) / 1000; return km >= 120 ? 1000 : km >= 60 ? 500 : km >= 30 ? 250 : 100; };
  // la sfida dei 400 m: mio = tempo stimato (o il tuo migliore), suo = lo sfidante
  P.rtSfida = function (n, eur, mio, sfid, punti, rnd = Math.random) {
    if (!this.rtNotte()) return { ok: false, why: 'Di giorno qui non c\'è nessuno: torna col buio' };
    if (this.rtFatto(n, 'sfida')) return { ok: false, why: 'Stasera hai già corso' };
    if (!sfid) return { ok: false, why: 'Stasera nessuno ha voglia di correre' };
    eur = Math.round(eur || 0);
    if (!(eur > 0)) return { ok: false, why: 'Scegli quanto scommettere' };
    if (eur > this.rtTetto()) return { ok: false, why: `Qui non si scommette più di € ${this.rtTetto()} (cresce coi km)` };
    if ((this.s.money || 0) < eur) return { ok: false, why: 'Non hai i soldi per coprire la scommessa' };
    const c = rtCorsa(mio, sfid.t, rnd), r = this.rt();
    r.sfide++; if (c.vinto) { r.vinte++; this.s.money += eur; if (eur > r.best) r.best = eur; } else this.s.money -= eur;
    const out = Object.assign({ ok: true, eur }, c, this.rtSegna(n, 'sfida', c.vinto ? Math.max(40, punti.cavalli) : Math.round(punti.cavalli / 3), rtTema(n)[0] === 'cavalli'));
    if (this.diaAdd && c.vinto && eur >= 500) this.diaAdd('ritrovo', `Vinta una sfida al ${RT.nome}: € ${eur}`, true);
    return out;
  };
})();

// traguardi del ritrovo
(function ritrovoTraguardi() {
  if (typeof TRG_LIST === 'undefined') return;
  const R = (g) => (g.s.vg && g.s.vg.ritrovo) || {};
  TRG_LIST.push(
    { id: 'ritrovo1', name: 'Facce nuove', text: `Fai una prova al ${RT.nome}.`, prize: { soldi: 100 }, check: (g) => (R(g).serate || 0) >= 1 },
    { id: 'ritrovoAuto', name: 'Auto della serata', text: 'Batti l\'auto più bella del ritrovo mostrando la tua.', prize: { cassa: 'argento' }, check: (g) => (R(g).auto || 0) >= 1 },
    { id: 'ritrovoSfide', name: 'Re del piazzale', text: 'Vinci cinque sfide dei 400 metri al ritrovo.', prize: { cassa: 'oro' }, check: (g) => [Math.min(5, R(g).vinte || 0), 5] },
    { id: 'ritrovoLeggenda', name: 'Leggenda della notte', text: 'Arriva al rispetto più alto del ritrovo.', prize: { soldi: 3000 }, check: (g) => [Math.min(160, R(g).risp || 0), 160] },
  );
})();

if (typeof module !== 'undefined') module.exports = { RT, rtLivello, rt400, rtPunti, rtTema, rtLiv, rtRispetto, rtReazione, rtRivaleLook, rtPremioSerata, rtSfidante, rtCorsa };
if (typeof window !== 'undefined') Object.assign(window, { RT, rtPunti, rt400 });

// ============================================================================
//  La facciata sulla strada (solo nel browser): capannone col portone, muro coi graffiti astratti, due pali al sodio,
//  il neon RITROVO, le auto preparate parcheggiate (disegni del gioco), qualcuna col neon sotto, gente in piedi,
//  il furgoncino dei panini. Di giorno: due auto e nessuno.
// ============================================================================
(function ritrovoFacciata() {
  if (typeof document === 'undefined' || typeof Street2D === 'undefined') return;
  const S = Street2D.prototype, prev = S.drawTripPlace, GY = 216, CY = '#7cf0ff';
  const GLOW = ['#3ae0ff', '#ff3ad8', '#a8ff3e', '#ff5a3a', '#8a6aff'];
  const GENTE = [
    { pelle: 1, capelli: 'rasati', capCol: 0, testa: 'rovescio', testaCol: 3, sopra: 'felpa', sopraCol: 4, barba: 'corta', occhiali: 'no' },
    { pelle: 3, capelli: 'ricci', capCol: 1, testa: 'niente', testaCol: 0, sopra: 'pelle', sopraCol: 0, barba: 'no', occhiali: 'no' },
    { pelle: 0, capelli: 'coda', capCol: 3, testa: 'berretto', testaCol: 1, sopra: 'giubbotto', sopraCol: 2, barba: 'no', occhiali: 'no' },
    { pelle: 2, capelli: 'corti', capCol: 2, testa: 'cappellino', testaCol: 0, sopra: 'camicia', sopraCol: 3, barba: 'piena', occhiali: 'vista' },
    { pelle: 1, capelli: 'lunghi', capCol: 0, testa: 'niente', testaCol: 0, sopra: 'felpa', sopraCol: 1, barba: 'no', occhiali: 'sole' },
  ];
  const auto = (n) => { const pool = typeof VG_SHOP !== 'undefined' ? VG_SHOP.filter((q) => q.car && CARS[q.id] && CARS[q.id].sprite).map((q) => q.id) : []; return pool.length ? pool[Math.floor(n) % pool.length] : null; };
  S.drawTripPlace = function (g, e, x, st, near, open) {
    if (e.id !== 'meet' || e.twin) return prev ? prev.call(this, g, e, x, st, near, open) : false;
    const C = this.C, ink = C.ink, t = st.t || 0, X = Math.round(x), n = 1 - (this.day || 0), L = X - 150, R = X + 150, notte = n > 0.45;
    const seme = Math.abs(Math.round(e.x)) % 997;
    // il capannone sul fondo: lamiera ondulata, il portone a righe, la luce sopra
    const T = 120;
    g.fillStyle = ink; g.fillRect(L - 1, T - 1, R - L + 2, GY - T + 1);
    g.fillStyle = '#2a3038'; g.fillRect(L, T, R - L, GY - T);
    g.fillStyle = '#323a44'; for (let q = L; q < R; q += 4) g.fillRect(q, T, 2, GY - T);
    g.fillStyle = '#1a1e24'; g.fillRect(L, T, R - L, 3); g.fillStyle = '#4a5460'; g.fillRect(L, T + 3, R - L, 1);
    // portone a sinistra, mezzo alzato: dentro la luce calda dell'officina di qualcuno
    { const dx = L + 14, dw = 64, dy = T + 26;
      g.fillStyle = ink; g.fillRect(dx - 2, dy - 2, dw + 4, GY - dy + 2);
      g.fillStyle = notte ? '#ffcf86' : '#5a5040'; g.fillRect(dx, dy + 30, dw, GY - dy - 30);
      if (notte) this.light(g, dx + dw / 2, GY - 6, dw, 16, '#ffcf86', 0.12 * n, 2);
      g.fillStyle = '#5a646e'; g.fillRect(dx, dy, dw, 30); g.fillStyle = '#46505a'; for (let q = 0; q < 30; q += 5) g.fillRect(dx, dy + q, dw, 1);
      if (notte) { g.fillStyle = 'rgba(20,14,10,.75)'; g.fillRect(dx + 12, GY - 18, 22, 6); g.fillRect(dx + 16, GY - 12, 3, 12); g.fillRect(dx + 30, GY - 12, 3, 12); g.fillRect(dx + 44, GY - 24, 6, 6); g.fillRect(dx + 43, GY - 18, 8, 18); } }
    // graffiti astratti sul muro a destra (forme e colori, niente scritte vere)
    { const gx = X + 44, gy = T + 34;
      const cols = ['#ff3ad8', '#3ae0ff', '#ffd23f', '#a8ff3e'];
      for (let k = 0; k < 7; k++) { const r = Street2D.rnd(seme + k * 3), w = 14 + Math.round(r * 20), h = 10 + Math.round(Street2D.rnd(seme + k * 5) * 14), px = gx + Math.round(Street2D.rnd(seme + k * 7) * 80), py = gy + Math.round(Street2D.rnd(seme + k * 11) * 8);
        g.fillStyle = ink; g.fillRect(px - 1, py - 1, w + 2, h + 2); g.fillStyle = cols[k % 4]; g.fillRect(px, py, w, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(px, py, w, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px, py + h - 2, w, 2); }
      for (let k = 0; k < 5; k++) { g.fillStyle = cols[k % 4]; g.fillRect(gx + 6 + Math.round(Street2D.rnd(seme + k * 13) * 84), gy + 18, 1, 4 + Math.round(Street2D.rnd(seme + k * 17) * 8)); } }   // colature
    // il neon RITROVO sul tetto, su un traliccio
    { const tw = this.textW('RITROVO', 2), sx = X - tw / 2 - 8, sy = T + 6;
      g.fillStyle = ink; g.fillRect(sx - 2, sy - 2, tw + 20, 26); g.fillStyle = '#10141c'; g.fillRect(sx, sy, tw + 16, 22);
      const on = this.lcNeon ? this.lcNeon(g, 'RITROVO', sx + 8, sy + 4, notte ? CY : '#3a6a78', 2, t, seme + 13) : (this.text(g, 'RITROVO', sx + 8, sy + 4, CY, 2), true);
      if (on && notte) this.light(g, X, sy + 11, tw + 30, 26, CY, 0.12 * n, 3);
      const sub = 'NOTTURNO', sw = this.textW(sub, 1); if (this.lcNeon) this.lcNeon(g, sub, X - sw / 2, sy + 17, notte ? '#ff5fa8' : '#5a3a4a', 1, t, seme + 29); }
    // pali della luce al sodio, coi coni sul piazzale
    for (const px of [L + 6, R - 8]) {
      g.fillStyle = ink; g.fillRect(px - 1, 76, 4, GY - 76); g.fillStyle = '#4a4e56'; g.fillRect(px, 77, 2, GY - 77);
      const dir = px < X ? 1 : -1; g.fillStyle = ink; g.fillRect(dir > 0 ? px : px - 12, 74, 14, 4); g.fillStyle = notte ? '#ffb45a' : '#7a7468'; g.fillRect(dir > 0 ? px + 8 : px - 10, 77, 6, 2);
      if (notte) { g.save(); g.globalCompositeOperation = 'lighter'; const cx = px + dir * 11, gr = g.createLinearGradient(0, 79, 0, GY);
        gr.addColorStop(0, `rgba(255,180,90,${0.22 * n})`); gr.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(cx - 3, 79); g.lineTo(cx + 3, 79); g.lineTo(cx + 34, GY); g.lineTo(cx - 34, GY); g.closePath(); g.fill(); g.restore();
        this.light(g, cx, GY - 2, 50, 8, '#ffb45a', 0.1 * n, 2); }
    }
    // il furgoncino dei panini a destra, con lo sportello alzato
    { const fx = R - 64, fy = GY - 34;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(fx + 2, GY - 2, 52, 3);
      g.fillStyle = ink; g.fillRect(fx - 1, fy - 1, 52, 31); g.fillStyle = '#e8e2d0'; g.fillRect(fx, fy, 50, 29); g.fillStyle = '#c8402a'; g.fillRect(fx, fy + 18, 50, 3);
      g.fillStyle = ink; g.fillRect(fx + 6, fy + 4, 30, 13); g.fillStyle = notte ? '#ffe0a0' : '#8a8070'; g.fillRect(fx + 7, fy + 5, 28, 11);
      if (notte) { g.fillStyle = 'rgba(30,20,14,.8)'; g.fillRect(fx + 18, fy + 8, 5, 5); g.fillRect(fx + 17, fy + 13, 7, 3); this.light(g, fx + 21, fy + 10, 26, 14, '#ffe0a0', 0.1 * n, 2); }
      g.fillStyle = ink; g.fillRect(fx + 4, fy - 4, 34, 4); g.fillStyle = '#c8402a'; g.fillRect(fx + 5, fy - 3, 32, 2);
      g.fillStyle = ink; g.fillRect(fx + 40, fy + 6, 8, 11); g.fillStyle = '#6a8aa0'; g.fillRect(fx + 41, fy + 7, 6, 9);
      for (const wx of [fx + 10, fx + 40]) { g.fillStyle = ink; g.fillRect(wx - 4, GY - 6, 9, 7); g.fillStyle = '#3a3a40'; g.fillRect(wx - 3, GY - 5, 7, 5); }
      this.text(g, 'PANINI', fx + 8, fy + 22, '#2a1a10', 1); }
    // le auto parcheggiate: di notte quattro (due col neon sotto), di giorno due
    const posti = notte ? [[X - 112, 0.4], [X - 34, 0.42], [X + 44, 0.4]] : [[X - 34, 0.42], [X + 44, 0.4]];
    posti.forEach(([cx, k], i) => {
      const id = auto(seme * 7 + i * 13 + 3); if (!id) return;
      const spr = this.trafficSprite && this.trafficSprite(id, 'orig', k); if (!spr || !spr.geo) return;
      const base = GY - 1, y = base - Math.round(spr.geo.wy * k + spr.geo.wr * k), x0 = Math.round(cx - spr.width / 2);
      const neon = notte && i !== 2 ? GLOW[(seme + i) % GLOW.length] : null;
      if (neon) { this.light(g, cx, base + 1, spr.width * 0.75, 8, neon, 0.32 * n * (0.85 + 0.15 * Math.sin(t * 3 + i)), 3); g.fillStyle = neon; g.globalAlpha = 0.5; g.fillRect(x0 + 6, base - 1, spr.width - 12, 1); g.globalAlpha = 1; }
      else { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 4, base - 1, spr.width - 8, 2); }
      g.drawImage(spr, x0, y);
      if (spr.wheelImg && spr.wheelImg.width) for (const ax of spr.geo.ax) { const ww = spr.wheelImg.width * k, wh = spr.wheelImg.height * k; g.drawImage(spr.wheelImg, Math.round(x0 + ax * k - ww / 2), Math.round(y + spr.geo.wy * k - wh / 2), ww, wh); }
      // una col cofano aperto (il cofano è un rettangolo inclinato sul davanti)
      if (notte && i === 2) { const hx = x0 + spr.width - 22, hy = y + 4; g.fillStyle = ink; g.beginPath(); g.moveTo(hx, hy + 6); g.lineTo(hx + 18, hy - 10); g.lineTo(hx + 21, hy - 8); g.lineTo(hx + 3, hy + 8); g.closePath(); g.fill();
        g.fillStyle = '#ffe0a0'; g.fillRect(hx + 6, hy + 2, 6, 2); this.light(g, hx + 9, hy + 4, 14, 8, '#fff0c0', 0.1 * n, 2); }
    });
    // la gente in piedi: gruppetti vicino alle auto, uno che si gira, uno al telefono
    if (notte && typeof pgStanding === 'function') {
      const sc = 0.42, chi = [[X - 74, 0, 'idle'], [X + 2, 1, 'pockets'], [X + 12, 2, 'idle'], [X + 84, 3, 'phone'], [R - 50, 4, 'idle']];
      chi.forEach(([px, li, pose], i) => { const dir = i % 2 ? -1 : 1; g.save(); if (dir < 0) { g.translate(px * 2, 0); g.scale(-1, 1); }
        pgStanding(g, Math.round(px), GY + 1, sc, 0, false, GENTE[(li + seme) % GENTE.length], 0.15, t + i * 0.7, pose); g.restore(); });
    }
    // strisce dei posti sul piazzale
    g.fillStyle = 'rgba(230,230,210,.35)'; for (let q = L + 20; q < R - 70; q += 38) g.fillRect(q, GY - 1, 10, 1);
    this.placeTag(g, X, 186, 'RITROVO', CY, near);
    return true;
  };
})();

// ============================================================================
//  Il pannello del locale: la serata, le tre prove, il furgoncino dei panini
// ============================================================================
(function ritrovoPannello() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const NR = () => window.nightRun || {}, G = () => NR().game;
  const fmt = (x) => Number(Math.round(x || 0)).toLocaleString('it-IT'), fmt2 = (x) => Number(x).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const REAZ = {
    suono: ['Qualcuno ride: «Sembra un frullatore.»', 'Due ragazzi annuiscono e si avvicinano a sentire.', 'Applausi: il piazzale si gira tutto verso di te.', 'Tutti attorno al terminale, telefoni in mano: «Ancora! Ancora!»'],
    look: ['Uno ci passa davanti senza fermarsi.', 'Qualcuno fa una foto al cerchio.', 'Un capannello attorno al cofano: «Chi te l\'ha fatta?»', 'Fanno la fila per una foto accanto alla tua auto.'],
  };
  // la tua auto adesso: punti e tempo sui 400 m
  function miaAuto(g) {
    const sim = NR().sim, cos = (NR().view2d && NR().view2d.cos) || {};
    let cv = 0, kg = 1200; try { const e = sim.estimatePeak(); cv = e.cv; kg = sim.P.mass; } catch (e) { /* niente */ }
    const fi = g.s.fiamme && g.s.fiamme.mont && g.s.fiamme.mont[g.car];
    const punti = rtPunti({ tuning: typeof TUNING !== 'undefined' ? TUNING : null, sel: NR().sel, cos, fiamme: fi && fi !== 'serie', cv, kg });
    const stima = rt400(kg, cv), vero = (sim && sim.best400 && sim.best400.t) || (g.s.rec && g.s.rec.m400 && (g.s.rec.m400.t || g.s.rec.m400)) || 0;
    const t400 = vero > 0 && vero < stima + 3 ? Math.min(stima, +vero) : stima;
    return { punti, cv, kg, t400, vero: vero > 0 ? +vero : 0, stima };
  }
  const nomeAuto = (id) => { const it = typeof VG_SHOP !== 'undefined' && VG_SHOP.find((q) => q.id === id); return (it && it.name) || (CARS[id] && CARS[id].name) || id; };
  function sfidante(g, n, mio) {
    const ids = typeof VG_SHOP !== 'undefined' ? VG_SHOP.filter((q) => q.car && CARS[q.id] && q.id !== g.car).map((q) => q.id) : [];
    return rtSfidante(n, mio, ids, (id) => (g.dlSpec ? g.dlSpec(id) : null));
  }
  let ultimo = null;   // l'esito dell'ultima prova, mostrato in cima finché non esci
  // l'animazione della prova nella scena dell'interno (v0.250): tipo, quando è partita, com'è andata (reazione 0-3 o vinto 0/1)
  const ANIM_DUR = { suono: 3.4, look: 3.2, sfida: 5.2 };
  let anim = null;
  const anima = (tipo, esito, id) => { anim = { tipo, esito: esito || 0, id, t0: performance.now() / 1000 }; };
  function panel(body, I, ctx) {
    const g = G(); if (!g) return;
    const n = VG.stopIndex(I.x), r = g.rt(), tema = rtTema(n), notte = g.rtNotte(), me = miaAuto(g), liv = rtLiv(r.risp);
    const wrap = document.createElement('div'); wrap.style.cssText = 'display:grid;gap:10px';
    const p = (t) => { const e = document.createElement('p'); e.className = 'hint'; e.style.margin = '0'; frasi(e, t); wrap.appendChild(e); return e; };
    const frasi = (el, testo, sep = ' ') => { const a = Array.isArray(testo) ? testo.filter(Boolean) : [testo]; a.forEach((t, i) => { if (i) el.appendChild(document.createTextNode(sep)); const q = document.createElement('span'); q.textContent = t; el.appendChild(q); }); };
    const box = (titolo, testo, sep) => { const d = document.createElement('div'); d.className = 'svc'; d.style.cssText = 'grid-template-columns:1fr'; const b = document.createElement('b'); b.textContent = titolo; const s = document.createElement('span'); frasi(s, testo, sep); d.append(b, s); wrap.appendChild(d); return d; };
    const btn = (testo, sub, fn, dis) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'kbtn'; b.innerHTML = testo + (sub ? `<small>${sub}</small>` : ''); b.disabled = !!dis; b.addEventListener('click', fn); return b; };
    // ritardo: la sfida si vede correre nella scena prima di leggere com'è andata (v0.250)
    const dopo = (res, testo, ritardo = 0) => { if (!res.ok) { ctx.flash(res.why, 2.4); return; } ultimo = { n, testo }; ctx.save();
      const fine = () => { if (res.nuovo) ctx.flash(`Rispetto: adesso sei «${res.liv.nome}»`, 2.6); ctx.refresh(); };
      if (ritardo) { wrap.querySelectorAll('button').forEach((b) => { b.disabled = true; }); setTimeout(fine, ritardo); } else fine(); };
    if (ultimo && ultimo.n === n) { const d = box('Com\'è andata', ultimo.testo); d.style.borderColor = '#7cf0ff'; }
    if (!notte) {
      p('Di giorno il piazzale è vuoto: due auto ferme e il furgoncino dei panini. La gente arriva col buio.');
    } else {
      p([`${tema[1]}.`, tema[0] === 'suono' ? 'Chi fa più rumore vince il rispetto doppio.' : tema[0] === 'look' ? 'Conta come si presenta l\'auto: rispetto doppio a chi la mostra.' : 'Si corre: la sfida dei 400 metri vale rispetto doppio.']);
      const P = me.punti, tua = box('La tua auto', []), sp = tua.querySelector('span'); sp.style.cssText = 'display:block';
      for (const [nome, v] of [['Suono', P.suono], ['Estetica', P.look], ['Cavalli', P.cavalli]]) {
        const riga = document.createElement('div'); riga.style.cssText = 'display:flex;align-items:center;gap:8px;margin:2px 0';
        const a = document.createElement('span'); a.style.cssText = 'width:72px;flex:none'; a.textContent = nome;
        const b = document.createElement('div'); b.style.cssText = 'flex:1;height:8px;background:rgba(124,240,255,.15);border:1px solid rgba(124,240,255,.4)';
        const f = document.createElement('div'); f.style.cssText = `height:100%;width:${v}%;background:#7cf0ff`; b.appendChild(f);
        const c = document.createElement('span'); c.style.cssText = 'width:28px;flex:none;text-align:right'; c.textContent = String(v); riga.append(a, b, c); sp.appendChild(riga);
      }
      const prove = document.createElement('div'); prove.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
      prove.appendChild(btn('Fai sentire lo scarico', g.rtFatto(n, 'suono') ? 'già fatto stasera' : 'suono ' + P.suono + (tema[0] === 'suono' ? ' · rispetto ×2' : ''), () => {
        const res = g.rtProva(n, 'suono', P); if (res.ok) { anima('suono', res.reaz); try { const ap = NR().askPop; if (ap) for (let k = 0; k <= res.reaz + 1; k++) setTimeout(() => ap(k % 2 === 0), 250 + k * 420); } catch (e) { /* niente */ } }
        dopo(res, res.ok ? [REAZ.suono[res.reaz], `Rispetto + ${res.guad}.`] : []);
      }, g.rtFatto(n, 'suono')));
      prove.appendChild(btn('Mostra l\'auto', g.rtFatto(n, 'look') ? 'già fatto stasera' : `la più bella stasera: ${rtRivaleLook(n)} punti`, () => {
        const res = g.rtProva(n, 'look', P); if (res.ok) anima('look', res.reaz);
        dopo(res, res.ok ? [REAZ.look[res.reaz], res.vinto ? `Sei l'auto della serata (${res.punti} contro ${res.rivale}): + € ${fmt(res.premio)}.` : `L'auto della serata resta un'altra (${res.rivale} punti contro i tuoi ${res.punti}).`, `Rispetto + ${res.guad}.`] : []);
      }, g.rtFatto(n, 'look')));
      wrap.appendChild(prove);
      // la sfida dei 400 m
      const sf = sfidante(g, n, me.t400);
      if (sf && !g.rtFatto(n, 'sfida')) {
        box('Sfida dei 400 metri', ['Uno del posto ti sfida. La sua auto:', nomeAuto(sf.id) + '.', `Fa i 400 m in circa ${fmt2(sf.t)} s.`, `La tua: circa ${fmt2(me.t400)} s.`, me.vero ? `Il tuo miglior 400 m vero: ${fmt2(me.vero)} s.` : 'È una stima da peso e cavalli: fai un 400 m in strada per il tempo vero.', 'Si parte da fermi, si punta prima.']);
        const pr = document.createElement('div'); pr.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
        for (const eur of RT.puntate) pr.appendChild(btn(`Scommetti € ${fmt(eur)}`, '', () => {
          const res = g.rtSfida(n, eur, me.t400, sf, me.punti);
          if (res.ok) anima('sfida', res.vinto ? 1 : 0, sf.id);
          dopo(res, res.ok ? [res.vinto ? `Vinto! ${fmt2(res.mio)} s contro ${fmt2(res.suo)} s: + € ${fmt(eur)}.` : `Perso: ${fmt2(res.mio)} s contro ${fmt2(res.suo)} s. − € ${fmt(eur)}.`, `Rispetto + ${res.guad}.`] : [], res.ok ? ANIM_DUR.sfida * 1000 : 0);
        }, eur > g.rtTetto() || (g.s.money || 0) < eur));
        wrap.appendChild(pr);
      } else if (g.rtFatto(n, 'sfida')) p('Stasera hai già corso. Le sfide ricominciano al prossimo ritrovo.');
    }
    box('Il tuo rispetto', [liv.nome, r.risp === 1 ? '1 punto' : `${fmt(r.risp)} punti`, liv.prossimo ? `${liv.manca} a «${liv.prossimo}»` : '', r.sfide ? `sfide vinte ${r.vinte} su ${r.sfide}` : '', r.auto ? `auto della serata ${r.auto} volte` : ''], ' · ');
    // il furgoncino dei panini (aperto anche di giorno)
    const f = document.createElement('div'); f.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px';
    const servi = (kind, eur, nome, fx) => () => { if (window.NightBar) window.NightBar.servi(kind, eur, nome, fx, { done: () => ctx.save() }); else ctx.flash('Il furgoncino è chiuso', 1.6); };
    f.appendChild(btn('Panino con la salsiccia', '€ 5', servi('panino', 5, 'Panino con la salsiccia', { food: 0.55 })));
    f.appendChild(btn('Caffè', '€ 1,50', servi('caffe', 1.5, 'Caffè', { sleep: 0.12, water: 0.05 })));
    f.appendChild(btn('Bibita fresca', '€ 2', servi('acqua', 2, 'Bibita fresca', { water: 0.5 })));
    p('Il furgoncino dei panini:'); wrap.appendChild(f);
    body.appendChild(wrap);
  }
  window.NightRitrovo = { panel, miaAuto, anima, get anim() { return anim; } };

  // ---------------------------------------------------------------- l'interno (scena di interni.js): il piazzale visto da vicino
  const NI = window.NightInterni; if (!NI || !NI.SCENE) return;
  const R2 = (gg, x, y, w, h, c) => { gg.fillStyle = c; gg.fillRect(x, y, w, h); };
  const CARK = 2.2;   // la tua auto: carPic di interni.js (disegno a densità doppia, si divide per 2)
  const px5 = (gg, txt, x, y, size, col, glow) => { gg.font = `700 ${size}px "Silkscreen", monospace`; gg.textAlign = 'center'; gg.fillStyle = '#05060a'; gg.fillText(txt, x + 2, y + 2); gg.fillStyle = col; if (glow) { gg.shadowColor = col; gg.shadowBlur = 10; } gg.fillText(txt, x, y); gg.shadowBlur = 0; };
  const auto2 = (gg, v, id, cx, base, k, neon, t) => {
    const spr = v.trafficSprite(id, 'orig', k); if (!spr || !spr.geo) return null; const y = base - Math.round(spr.geo.wy * k + spr.geo.wr * k), x0 = Math.round(cx - spr.width / 2);
    if (neon) { const ng = gg.createRadialGradient(cx, base, 4, cx, base, spr.width * 0.6); ng.addColorStop(0, 'rgba(255,58,216,' + (0.45 + 0.1 * Math.sin(t * 3)) + ')'); ng.addColorStop(1, 'rgba(255,58,216,0)'); gg.fillStyle = ng; gg.fillRect(cx - spr.width * 0.6, base - 20, spr.width * 1.2, 40); }
    else R2(gg, x0 + 8, base - 2, spr.width - 16, 4, 'rgba(0,0,0,.4)');
    gg.imageSmoothingEnabled = false; gg.drawImage(spr, x0, y);
    if (spr.wheelImg && spr.wheelImg.width) for (const ax of spr.geo.ax) { const ww = spr.wheelImg.width * k, wh = spr.wheelImg.height * k; gg.drawImage(spr.wheelImg, Math.round(x0 + ax * k - ww / 2), Math.round(y + spr.geo.wy * k - wh / 2), ww, wh); }
    return { x0, y, w: spr.width, h: base - y };
  };
  // la tua auto, ferma o in movimento (dx), con un piccolo sobbalzo (dy)
  const mia = (gg, S, cx, base, dx = 0, dy = 0) => {
    if (!S.car) return null; const w = S.car.width / 2, h = S.car.height / 2, x0 = Math.round(cx - w / 2 + dx), y = Math.round(base - h + dy);
    R2(gg, x0 + 10, base - 2, w - 20, 4, 'rgba(0,0,0,.45)'); gg.imageSmoothingEnabled = false; gg.drawImage(S.car, x0, y, w, h); return { x0, y, w, h };
  };
  const stella = (gg, x, y, r, a) => { gg.globalAlpha = a; gg.fillStyle = '#fff'; gg.fillRect(x - r, y - 0.5, r * 2, 1); gg.fillRect(x - 0.5, y - r, 1, r * 2); gg.fillRect(x - 1, y - 1, 2, 2); gg.globalAlpha = 1; };
  NI.SCENE.meet = {
    ss: 2, focus: 300, amb: 'dealer', grade: '120,200,255', gradeA: 0.05,
    static(gg, r, S) {
      S.carK = CARK; S.car = NI.kit && NI.kit.carPic ? NI.kit.carPic(CARK) : null;
      const gr = gg.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, '#06080e'); gr.addColorStop(1, '#141a28'); gg.fillStyle = gr; gg.fillRect(0, 0, 640, 230);
      for (let k = 0; k < 60; k++) R2(gg, Math.floor(Street2D.rnd(k * 3) * 640), Math.floor(Street2D.rnd(k * 7) * 120), 1, 1, 'rgba(255,255,255,.5)');
      // capannoni sul fondo
      R2(gg, 0, 120, 640, 110, '#1e242e'); for (let x = 0; x < 640; x += 6) R2(gg, x, 120, 3, 110, '#242b36');
      R2(gg, 0, 118, 640, 3, '#0a0c10');
      // asfalto del piazzale con le strisce
      R2(gg, 0, 230, 640, 130, '#1a1c22'); for (let x = 20; x < 640; x += 90) R2(gg, x, 300, 50, 2, 'rgba(230,230,210,.25)');
    },
    dyn(gg, t, S) {
      const A = window.NightRitrovo && window.NightRitrovo.anim, now = performance.now() / 1000;
      const a = A && now - A.t0 < ANIM_DUR[A.tipo] ? A : null, at = a ? now - a.t0 : 0;
      // il neon RITROVO sul capannone (la scritta passa dal traduttore della pagina: fillText)
      const on = Math.sin(t * 13) > -0.95; gg.font = '700 26px "Silkscreen", monospace'; gg.textAlign = 'center';
      gg.fillStyle = on ? '#7cf0ff' : '#2a4a58'; gg.shadowColor = '#7cf0ff'; gg.shadowBlur = on ? 14 : 0; gg.fillText('RITROVO', 300, 100); gg.shadowBlur = 0;
      // pali al sodio con la luce
      for (const lx of [90, 550]) { R2(gg, lx, 40, 4, 190, '#2a2e36'); R2(gg, lx - 10, 38, 24, 5, '#2a2e36'); R2(gg, lx - 6, 43, 16, 3, '#ffb45a');
        const lg = gg.createRadialGradient(lx + 2, 46, 2, lx + 2, 200, 170); lg.addColorStop(0, 'rgba(255,180,90,.28)'); lg.addColorStop(1, 'rgba(255,180,90,0)'); gg.fillStyle = lg; gg.fillRect(lx - 170, 40, 344, 320); }
      const v = window.nightRun && window.nightRun.view2d, ids = typeof VG_SHOP !== 'undefined' ? VG_SHOP.filter((q) => q.car && CARS[q.id] && CARS[q.id].sprite).map((q) => q.id) : [];
      const base = 312, MX = 380;   // dove sta la tua auto
      // la sfida: semaforo, poi le due auto partono verso destra; chi vince esce prima
      if (a && a.tipo === 'sfida' && v && v.trafficSprite) {
        const verde = 1.9, dt = Math.max(0, at - verde);
        const vm = a.esito ? 1 : 0.8, vr = a.esito ? 0.8 : 1;   // accelerazione relativa
        const sp = (k) => 60 * k * dt * dt;
        if (a.id) auto2(gg, v, a.id, MX - 40 + sp(vr), base - 26, 0.95, null, t);   // l'avversario nella fila dietro
        mia(gg, S, MX, base, sp(vm), dt > 0 && dt < 0.4 ? -1 : 0);
        // fumo delle gomme alla partenza
        if (dt > 0 && dt < 1.2) for (let k = 0; k < 6; k++) { const q = (dt * 3 + k * 0.17) % 1; gg.globalAlpha = 0.35 * (1 - q); gg.fillStyle = '#c8ccd4'; gg.beginPath(); gg.arc(MX - 95 + sp(vm) - q * 40, base - 6 - q * 18, 6 + q * 14, 0, 7); gg.fill(); } gg.globalAlpha = 1;
        // l'albero di Natale: tre gialli e il verde
        const tx = 300, ty = 140; if (at <= 3.4) { R2(gg, tx - 9, ty - 4, 18, 70, '#0c0e12'); R2(gg, tx - 1, ty + 66, 2, 40, '#2a2e36');
        for (let k = 0; k < 4; k++) { const acceso = k < 3 ? at > 0.45 + k * 0.45 && at < verde + 0.1 : at >= verde; const c = k < 3 ? '#ffb000' : '#3aff6a';
          R2(gg, tx - 5, ty + 2 + k * 16, 10, 10, acceso ? c : '#262a30'); if (acceso) { gg.save(); gg.globalCompositeOperation = 'lighter'; const lg = gg.createRadialGradient(tx, ty + 7 + k * 16, 1, tx, ty + 7 + k * 16, 22); lg.addColorStop(0, c + 'aa'); lg.addColorStop(1, c + '00'); gg.fillStyle = lg; gg.fillRect(tx - 24, ty - 15 + k * 16, 48, 44); gg.restore(); } } }
        if (at > 3.4) px5(gg, a.esito ? 'VINTO!' : 'PERSO', 300, 210, 34, a.esito ? '#3aff6a' : '#ff5a5a', true);
        return;
      }
      // le altre: un'auto col neon a sinistra, la gente in mezzo, la tua a destra
      if (v && v.trafficSprite && ids.length) auto2(gg, v, ids[3 % ids.length], 150, base, 1.1, '#ff3ad8', t);
      let shake = 0; if (a && a.tipo === 'suono') shake = Math.sin(at * 70) * (at < 2.6 ? 0.8 : 0);
      const M = mia(gg, S, MX, base, 0, Math.round(shake));
      // la gente attorno: con la prova si gira verso la tua auto
      if (typeof pgStanding === 'function') {
        const L1 = { pelle: 1, capelli: 'rasati', capCol: 0, testa: 'rovescio', testaCol: 3, sopra: 'felpa', sopraCol: 4, barba: 'corta', occhiali: 'no' };
        const L2 = { pelle: 3, capelli: 'ricci', capCol: 1, testa: 'niente', testaCol: 0, sopra: 'pelle', sopraCol: 0, barba: 'no', occhiali: 'no' };
        const gira = !!a;
        pgStanding(gg, 248, 318, 1.0, 0, false, L1, 0.2, t, gira ? (a.tipo === 'look' ? 'phone' : 'wave') : 'pockets');
        pgStanding(gg, 276, 318, 1.0, 0, false, L2, 0.2, t + 1.3, gira ? 'phone' : 'phone');
      }
      if (!a || !M) return;
      if (a.tipo === 'suono') {
        // scoppi dal terminale (dietro, a sinistra) e fumo; la scritta sopra
        const ex = M.x0 + 4, ey = M.y + M.h - 10, botti = 2 + a.esito * 2;
        for (let k = 0; k < botti; k++) { const t0 = 0.25 + k * (2.4 / botti), q = (at - t0) / 0.35; if (q < 0 || q > 1) continue;
          gg.save(); gg.globalCompositeOperation = 'lighter'; const r = 6 + q * (10 + a.esito * 4); const fg = gg.createRadialGradient(ex - r * 0.6, ey, 1, ex - r * 0.6, ey, r);
          fg.addColorStop(0, `rgba(255,240,180,${1 - q})`); fg.addColorStop(0.4, `rgba(255,140,40,${0.9 * (1 - q)})`); fg.addColorStop(1, 'rgba(255,60,20,0)'); gg.fillStyle = fg; gg.fillRect(ex - r * 1.6 - 2, ey - r, r * 2, r * 2); gg.restore(); }
        for (let k = 0; k < 5; k++) { const q = ((at * 0.8 + k * 0.2) % 1); gg.globalAlpha = 0.25 * (1 - q) * Math.min(1, at); gg.fillStyle = '#9aa0aa'; gg.beginPath(); gg.arc(ex - 10 - q * 50, ey - q * 22, 4 + q * 12, 0, 7); gg.fill(); } gg.globalAlpha = 1;
        if (at > 0.3) px5(gg, ['VRAM!', 'VRAAAM!', 'VRAAAAAM!', 'BRAAAAP!'][a.esito] || 'VRAM!', M.x0 + M.w / 2, M.y - 18 - Math.sin(at * 6) * 2, 18 + a.esito * 3, '#ffd23f', true);
      } else if (a.tipo === 'look') {
        // flash dei telefoni e scintille sulla carrozzeria
        const quanti = 2 + a.esito * 3;
        for (let k = 0; k < quanti; k++) { const t0 = 0.2 + Street2D.rnd(k * 9 + 1) * 2.4, q = (at - t0) / 0.18; if (q < 0 || q > 1) continue;
          const fx = 200 + Street2D.rnd(k * 5 + 2) * 120, fy = 240 + Street2D.rnd(k * 7 + 3) * 40; gg.save(); gg.globalCompositeOperation = 'lighter'; const lg = gg.createRadialGradient(fx, fy, 1, fx, fy, 40); lg.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - q)})`); lg.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = lg; gg.fillRect(fx - 40, fy - 40, 80, 80); gg.restore(); }
        for (let k = 0; k < 4 + a.esito * 2; k++) { const ph = (at * 1.6 + Street2D.rnd(k * 3 + 7)) % 1; stella(gg, M.x0 + 10 + Street2D.rnd(k * 11 + 5) * (M.w - 20), M.y + 4 + Street2D.rnd(k * 13 + 6) * (M.h * 0.6), 2 + 3 * Math.sin(ph * Math.PI), Math.sin(ph * Math.PI)); }
        if (a.esito >= 2 && at > 0.5) px5(gg, a.esito >= 3 ? 'WOOOW!' : 'OOH!', M.x0 + M.w / 2, M.y - 18, 20, '#7cf0ff', true);
      }
    },
    hot: [],
  };
})();
