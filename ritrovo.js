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
// Bonus solo per chi completa entrambe le prove gratuite nella stessa tappa.
const RT_DOPPIETTA = 3;
function rtProfilo(r) {
  const punti = Math.max(0, Number(r.risp) || 0), liv = rtLiv(punti), corrente = RT.livelli[liv.i], prossimo = RT.livelli[liv.i + 1];
  return { ...liv, punti, percento: prossimo ? Math.round((punti - corrente[0]) / (prossimo[0] - corrente[0]) * 100) : 100,
    premio: prossimo ? prossimo[2] : null, storico: Array.isArray(r.rispLog) ? r.rispLog.slice(0, 3) : [] };
}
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
// Semaforo di allenamento: nessun premio, puntata, input di guida o modifica del salvataggio.
function rtPratica(inizio, rnd = Math.random, visivo = false) {
  const verde = inizio + 1450 + Math.round(1000 * rnd());
  return { inizio, verde, visivo, mostrato: null, termine: verde + 1800, premuto: null };
}
function rtMostraVerde(p, ora) {
  if (!p || !p.visivo || p.mostrato != null || p.premuto != null || ora < p.verde) return false;
  p.mostrato = ora; p.termine = ora + 1800; return true;
}
function rtPraticaEsito(p, ora) {
  if (!p) return { stato: 'pronto' };
  const t = p.premuto ?? ora, verde = p.visivo ? p.mostrato : p.verde;
  if (verde == null) return { stato: p.premuto == null ? 'attesa' : 'falsa' };
  if (p.premuto != null && t < verde) return { stato: 'falsa' };
  if (t >= p.termine) return { stato: 'scaduta' };
  if (p.premuto != null) return { stato: 'fatto', ms: Math.max(0, Math.round(t-verde)) };
  return { stato: t >= verde ? 'verde' : 'attesa' };
}
function rtGrado(ms) { return ms < 230 ? 'Fulmine' : ms < 330 ? 'Ottimo' : ms < 460 ? 'Buono' : 'Da migliorare'; }

(function ritrovoLogica() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  P.rt = function () { const v = this.s.vg || (this.s.vg = {}); const r = v.ritrovo || (v.ritrovo = { risp: 0, liv: 0, fatti: {}, serate: 0, sfide: 0, vinte: 0, auto: 0, best: 0 }); if (!r.fatti) r.fatti = {}; return r; };
  P.rtNotte = function () { return typeof this.notte === 'function' ? this.notte() : true; };
  P.rtFatto = function (n, k) { const f = this.rt().fatti[n]; return !!(f && f[k]); };
  // segna la prova, aggiunge il rispetto e dà la valigetta dei livelli nuovi
  P.rtSegna = function (n, k, punti, tema) {
    const r = this.rt(), f = r.fatti[n] || (r.fatti[n] = {});
    if (f[k]) return { guad: 0, base: 0, bonus: 0, liv: rtLiv(r.risp), nuovo: false, premi: [] };
    if (!Object.keys(f).length) r.serate++;
    f[k] = true;
    const prima = rtLiv(r.risp).i, base = rtRispetto(punti, false);
    const bonus = ((k === 'suono' && f.look) || (k === 'look' && f.suono)) ? RT_DOPPIETTA : 0;
    const guad = base * (tema ? 2 : 1) + bonus;
    r.risp += guad;
    if (!Array.isArray(r.rispLog)) r.rispLog = [];
    r.rispLog = [{ k, base, tema: !!tema, bonus, guad }, ...r.rispLog.slice(0, 2)];
    const dopo = rtLiv(r.risp).i, premi = [];
    for (let i = Math.max(prima, r.liv || 0) + 1; i <= dopo; i++) { const tipo = RT.livelli[i][2]; if (tipo && this.caseGrant) { this.caseGrant(tipo, 'Ritrovo: ' + RT.livelli[i][1]); premi.push(tipo); } }
    r.liv = Math.max(r.liv || 0, dopo);
    // tieni solo le ultime 40 tappe
    const ks = Object.keys(r.fatti).map(Number).sort((a, b) => a - b); while (ks.length > 40) delete r.fatti[ks.shift()];
    return { guad, base, bonus, liv: rtLiv(r.risp), nuovo: dopo > prima, premi };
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

if (typeof module !== 'undefined') module.exports = { RT, rtLivello, rt400, rtPunti, rtTema, rtLiv, rtRispetto, rtProfilo, rtReazione, rtRivaleLook, rtPremioSerata, rtSfidante, rtCorsa, rtPratica, rtMostraVerde, rtPraticaEsito, rtGrado };
if (typeof window !== 'undefined') Object.assign(window, { RT, rtPunti, rt400 });

// Lettering dipinto a mano nel mondo di gioco: tracciati originali, niente font o loghi esterni.
const RT_TAG = {
  N: [[1,28,5,3,13,1,20,16,24,2,32,1,26,29,18,31,11,15,9,29]],
  I: [[7,2,23,1,21,7,17,8,13,24,19,23,18,29,1,30,2,24,6,24,10,8,5,8]],
  G: [[27,1,30,4,26,10,20,7,10,10,8,22,17,25,21,21,15,21,16,15,29,14,25,27,17,31,3,27,0,20,4,8,12,2]],
  H: [[5,2,13,1,11,11,20,10,22,2,30,0,25,28,17,30,18,18,9,19,7,29,0,30]],
  T: [[4,3,31,0,30,8,21,9,16,29,7,31,13,10,2,11]],
  R: [[5,3,21,1,28,4,30,10,26,16,21,18,28,27,20,31,12,21,9,29,1,31],[13,9,11,15,20,12,22,9]],
  U: [[5,3,13,1,9,20,13,24,19,22,24,1,31,0,26,24,20,29,9,31,0,25]],
};
function rtTag(g, word, x, y, k, fill, shade, seed) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k);
  let u = 0;
  for (const [i, ch] of [...word].entries()) {
    const letter = RT_TAG[ch]; if (!letter) { u += 13; continue; }
    const dy = (i * 3 + seed) % 7 - 3;
    const path = (dx = 0, yy = 0) => {
      g.beginPath();
      for (const q of letter) {
        g.moveTo(u + q[0] + dx, q[1] + dy + yy);
        for (let j = 2; j < q.length; j += 2) g.lineTo(u + q[j] + dx, q[j+1] + dy + yy);
        g.closePath();
      }
    };
    path(3, 5); g.lineJoin = 'bevel'; g.lineWidth = 6; g.strokeStyle = '#090913'; g.stroke(); g.fillStyle = '#332035'; g.fill('evenodd');
    path(); g.lineWidth = 5; g.strokeStyle = '#171422'; g.stroke();
    g.lineWidth = 2; g.strokeStyle = shade; g.stroke(); g.fillStyle = fill; g.fill('evenodd');
    g.save(); g.clip('evenodd');
    g.fillStyle = shade; g.globalAlpha = 0.52; g.fillRect(u-1, 21+dy, 35, 18);
    g.fillStyle = '#fbffda'; g.globalAlpha = 0.6;
    g.fillRect(u+4, 5+dy, 26, 2); g.fillRect(u+4, 8+dy, 11, 1);
    g.fillStyle = '#32243c'; g.globalAlpha = 0.35;
    for (let j=0;j<7;j++) { const xx = (j*17+2*i+seed)%29, yy = (j*13+3*i)%28; g.fillRect(u+xx, dy+yy, 3+j%3, 1); }
    g.restore();
    g.fillStyle = fill; g.globalAlpha = .68;
    if (i%2===0) { g.fillRect(u+7,dy+29,1.4,7+i%4); g.fillRect(u+15,dy+28,1,6); }
    g.globalAlpha = 1; u += ch === 'I' ? 22 : 29;
  }
  g.fillStyle = shade; g.fillRect(-6,35,u+4,2); g.fillRect(u-45,39,41,1);
  g.fillStyle = fill;
  g.beginPath(); g.moveTo(6,-6); g.lineTo(3,-13); g.lineTo(10,-10); g.lineTo(12,-17); g.lineTo(16,-11); g.lineTo(23,-15); g.lineTo(20,-6); g.closePath(); g.fill();
  g.restore();
}
const rtStreetTile = (() => {
  let tile;
  return () => {
    if (tile) return tile;
    tile = document.createElement('canvas'); tile.width=86; tile.height=54;
    const g=tile.getContext('2d');
    rtTag(g,'RUN',4,15,.72,'#e294c4','#9d4584',2);
    return tile;
  };
})();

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
    // Murale leggibile già dalla strada, poster strappati e lamiera colata.
    for (let k=0;k<28;k++) {
      const px=L+4+((k*47+seme)%289), py=T+23+((k*37+seme)%65);
      g.fillStyle = k%3===0 ? '#a0694a66' : '#1a182388'; g.fillRect(px, py, 1+k%2, 4+k%8);
    }
    g.drawImage(rtStreetTile(), X+46, T+26);
    for(let k=0;k<4;k++) {
      g.fillStyle=['#a38c86','#70617c','#987268','#4f7c7d'][k];
      g.fillRect(X+27 + k*3, T+53+k*4, 8, 10);g.fillStyle='#24232d';
      g.fillRect(X+29+k*3,T+55+k*4,4,1);
    }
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
      const spr = this.trafficSprite && this.trafficSprite(id, 'orig', 1); if (!spr || !spr.geo) return;
      const width = spr.width * k, base = GY - 1, y = base - (spr.geo.wy + spr.geo.wr) * k, x0 = Math.round(cx - width / 2);
      const neon = notte && i !== 2 ? GLOW[(seme + i) % GLOW.length] : null;
      if (neon) { this.light(g, cx, base + 1, width * 0.75, 8, neon, 0.32 * n * (0.85 + 0.15 * Math.sin(t * 3 + i)), 3); g.fillStyle = neon; g.globalAlpha = 0.5; g.fillRect(x0 + 6, base - 1, width - 12, 1); g.globalAlpha = 1; }
      else { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 4, base - 1, width - 8, 2); }
      if (window.NightInterni?.kit) window.NightInterni.kit.autoScena(g, spr, spr.geo, x0, y, k, { hd: (this.SS || 1) > 1 });
      // una col cofano aperto (il cofano è un rettangolo inclinato sul davanti)
      if (notte && i === 2) { const hx = x0 + width - 22, hy = y + 4; g.fillStyle = ink; g.beginPath(); g.moveTo(hx, hy + 6); g.lineTo(hx + 18, hy - 10); g.lineTo(hx + 21, hy - 8); g.lineTo(hx + 3, hy + 8); g.closePath(); g.fill();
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
  // Una visita è legata all'identità di game.inside, non al chilometro o al DOM del pannello.
  const visits = new WeakMap(), DUR = { suono: 3.4, look: 3.2, sfida: 5.2, ospite: 2.4, fari: 2.35, foto: .6, saluto: 2.2 };
  const sections = [['prove', 'Prove'], ['piazzale', 'Piazzale'], ['semaforo','Semaforo'], ['food', 'Furgoncino']];
  const active = (I) => G()?.inside === I && I.phase === 'shop';
  const later = (I, fn, ms) => setTimeout(() => { if (active(I)) fn(); }, ms);
  const tr = (t) => window.T ? window.T(t) : t;
  const repText = (t, values) => tr(t).replace(/%[a-z]+/g, key => values[key.slice(1)] ?? key);
  const repLabel = { suono: 'Prova suono', look: 'Mostra l’auto', sfida: '400 metri' };
  const repPremio = { bronzo: 'Valigetta bronzo', argento: 'Valigetta argento', oro: 'Valigetta oro' };
  const repSaluto = [
    '«Prima volta? Porta l’auto sotto le luci o facci sentire lo scarico.»',
    '«Oh, ti ho già visto qui. Vieni a fare due parole.»',
    '«Bentornato. Ti abbiamo tenuto un posto davanti.»',
    '«Mettiti sotto il neon. Quando arrivi tu, qualcuno tira fuori il telefono.»',
    '«Eccoti! Stasera parlavano già di te prima che arrivassi.»',
  ];
  const el = (tag, cls, txt) => { const x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = tr(txt); return x; };
  const css = el('style');
  css.textContent = `
#placeBox:has(.nr-meet){--meet-ink:#111018;--meet-panel:#171521;--meet-accent:#e0bbff;--meet-hot:#ffc188;background:linear-gradient(180deg,#14111d,#0c0b10 65%);border-left:1px solid #c09ce85c;scrollbar-color:#77638c #181423}
#placeBox:has(.nr-meet) .place-head{background:#15121dec;border-bottom-color:#b499d331}
#placeBox:has(.nr-meet) .place-head::before{background:#312240;border-color:#785994}
#placeBox:has(.nr-meet) .place-head::after{background:#ead6fa;--pi-place:var(--pi-car)}
.nr-meet{display:grid;gap:12px;min-width:0;color:#f4eefb;font:500 13px/1.44 system-ui,sans-serif}
.nr-meet h2,.nr-meet h4,.nr-meet p{margin:0}.nr-meet small{display:block;color:#b9aecb;letter-spacing:0;font:500 .84em/1.35 system-ui,sans-serif}
.nr-meet-hero{position:relative;overflow:hidden;padding:15px 16px 13px;min-width:0;display:grid;gap:6px;border:1px solid #594268;border-radius:17px;background:linear-gradient(100deg,#18121eed 0%,#1a1224c9 52%,#21162a72 100%),url(img/ritrovo-piazzale-notte.webp) 49% 50%/cover}
.nr-meet-hero[data-periodo=giorno]{background-image:linear-gradient(100deg,#18121eed 0%,#1a1224c9 52%,#21162a72 100%),url(img/ritrovo-piazzale-giorno.webp)}
.nr-meet-hero::before{content:"";position:absolute;inset:auto 0 0;height:2px;background:linear-gradient(90deg,#d9a8f3 0%,#8753a7 54%,transparent 100%);opacity:.9}
.nr-meet-hero h2{color:#fbf5ff;font-size:clamp(23px,2.9vw,36px);line-height:1;letter-spacing:-.055em;font-weight:840}
.nr-meet-eyebrow{display:flex;align-items:center;justify-content:space-between;gap:7px;color:#edccff;font-size:10px;font-weight:840;letter-spacing:.13em;text-transform:uppercase}
.nr-meet-badge{border-radius:8px;color:#ffe1bc;background:#e494592e;border:1px solid #d3925c65;font:800 9px/1 system-ui;padding:5px 7px;letter-spacing:.06em;white-space:nowrap}
.nr-meet-status{color:#d1c7dc;overflow-wrap:anywhere}
.nr-meet-rank{display:block;width:100%;height:4px;background:#d1a3ee30;border-radius:5px;overflow:hidden}
.nr-meet button.nr-meet-reputation{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;text-align:left;gap:6px 12px;min-height:44px;padding:8px 10px;background:#1a1025ce;border:1px solid #d2a3ed68;border-radius:10px;color:#faeaff}
.nr-meet-reputation .nr-meet-rank{grid-column:1/-1}
.nr-meet-repname{display:grid;gap:3px;min-width:0;font-size:13px;font-weight:800}
.nr-meet-repname small,.nr-meet-repnext{color:#ddc8e9;font-size:11px;font-weight:550;white-space:normal}
.nr-meet button.nr-meet-reputation small{margin-top:0}
.nr-meet-repnext{text-align:right}
.nr-meet-repopen{color:#f2cfff;font-size:11px;max-width:110px;text-align:right}
.nr-meet-card.nr-meet-repbox{gap:9px}
.nr-meet-repbody{display:grid;grid-template-columns:1.15fr 1fr;gap:11px;align-items:start}
.nr-meet-repbody>div{display:grid;gap:6px;min-width:0}
@media(max-width:600px){.nr-meet-repbody{grid-template-columns:1fr}}
.nr-meet-repsteps,.nr-meet-replog{margin:0;padding:0;list-style:none;display:grid;gap:5px}
.nr-meet-reprow{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border:1px solid #ce9df026;border-radius:7px;background:#24192f;color:#ebdff5;font-size:12px}
.nr-meet-reprow[aria-current=step]{background:#4b2d62;border-color:#e4b7f9;font-weight:800}
.nr-meet-reprow[data-reached=true]{color:#dbfac5}
.nr-meet-repdelta{flex:none;color:#b8f5c2;font-weight:800}
.nr-meet-repbump{color:#ffd39e;font-size:11px}
@media(max-width:390px){.nr-meet-repopen{max-width:80px}}
@media(prefers-reduced-motion:no-preference){.nr-meet-repbox{animation:nrRepIn .18s ease-out}@keyframes nrRepIn{from{opacity:.55;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}}
.nr-meet-rank i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#9e72d8,#e3b4ff)}
.nr-meet-nav,.nr-meet-grid,.nr-meet-score{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;min-width:0}
.nr-meet-nav{grid-template-columns:repeat(4,minmax(0,1fr));padding:4px;border:1px solid #b196d02e;border-radius:12px;background:#0d0b14}
.nr-meet-card{border:1px solid #c7a6df2b;border-radius:13px;background:linear-gradient(130deg,#20192a,#151322 74%);padding:11px 13px;min-width:0;display:grid;gap:7px}
.nr-meet-card h4{font-size:14px;letter-spacing:-.018em;color:#ffecf7}
.nr-meet-duo{grid-template-columns:repeat(2,minmax(0,1fr))}
.nr-meet button{min-width:0;min-height:44px;color:#f4eaff;background:#252036;border:1px solid #785f903d;border-radius:9px;padding:8px 8px;text-align:left;overflow-wrap:anywhere;font:750 13px/1.24 system-ui,sans-serif;cursor:pointer}
.nr-meet button small{margin-top:5px}.nr-meet button:hover:not(:disabled):not([aria-pressed=true]):not(.nr-meet-launch-cta){background:#3a2a4d;border-color:#bc92de}
.nr-meet button:focus-visible{outline:2px solid #f3cbff;outline-offset:2px}
.nr-meet button:disabled{opacity:.59;cursor:default}
.nr-meet-nav button{display:flex;align-items:center;justify-content:center;gap:6px;text-align:center;background:transparent;border-color:transparent;padding-inline:4px}
.nr-meet-tabnum{font:800 9px/1 system-ui;letter-spacing:.04em;color:#c5a1dd}
.nr-meet-nav button[aria-pressed=true]{background:linear-gradient(135deg,#d2abec,#eecafd);color:#281532;border-color:#e4b7f4}
.nr-meet-nav button[aria-pressed=true] .nr-meet-tabnum{color:#674575}
.nr-meet-score div{display:grid;gap:1px;border-radius:8px;padding:7px 8px;background:#0f0d17b0;border:1px solid #d3a8ee24}
.nr-meet-score b{font:800 21px/1.1 system-ui,sans-serif;color:#ecd1ff}
.nr-meet-score i{height:3px;margin-top:3px;border-radius:3px;background:linear-gradient(90deg,#b989e4 var(--score),#2c233b var(--score))}
.nr-meet-log{border-left:3px solid #e6b5fb;background:#30203a;border-radius:8px;padding:9px 10px;color:#ffe8ff}
 .nr-meet-launch{--signal:#ad8cd3;--signal-bg:#1d1530;position:relative;display:grid;gap:12px;border-radius:16px;border:1px solid #9473ae6e;overflow:hidden;padding:15px;background:radial-gradient(ellipse at 68% 0%,var(--signal-bg),#130f1c 75%)}
.nr-meet-launch[data-stato=attesa]{--signal:#ffc878;--signal-bg:#4b3021}
.nr-meet-launch[data-stato=verde],.nr-meet-launch[data-stato=fatto]{--signal:#9defbb;--signal-bg:#1c422f}
.nr-meet-launch[data-stato=falsa],.nr-meet-launch[data-stato=scaduta]{--signal:#ffaa9f;--signal-bg:#48242e}
.nr-meet-launch-kicker{display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:840;letter-spacing:.11em;text-transform:uppercase;color:#d9bedf}
.nr-meet-launch-kicker b{border:1px solid #ae82c65b;border-radius:7px;padding:4px 7px;font-size:9px;color:#edceff}
.nr-meet-dashboard{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px 0 7px}
.nr-meet-readout{display:grid;gap:7px;min-width:0}
.nr-meet-reaction{min-height:2.9em;color:#e3dbec;font-weight:660}
.nr-meet-readout strong{font:900 clamp(29px,4.4vw,48px)/.93 system-ui;letter-spacing:-.055em;color:var(--signal);font-variant-numeric:tabular-nums}
.nr-meet-readout small{color:#c3b4d2}
.nr-meet-tree{display:flex;align-items:center;gap:5px;border:1px solid #785f9863;border-radius:999px;background:#100d18;padding:8px;box-shadow:inset 0 1px 5px #000b}
.nr-meet-tree span{width:clamp(10px,1.3vw,16px);height:clamp(10px,1.3vw,16px);border:1px solid #51435f;border-radius:50%;background:#272131;display:block}
.nr-meet-tree span[data-on=true]{background:var(--signal);border-color:var(--signal);box-shadow:0 0 10px var(--signal)}
.nr-meet .nr-meet-launch-cta{min-height:58px;width:100%;text-align:center;border-radius:10px;color:#241934;background:linear-gradient(115deg,#e4c2fc,#d5a5ef);border:1px solid #efccff;font-weight:880;font-size:17px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.nr-meet-launch[data-stato=attesa] .nr-meet-launch-cta{background:#332331;color:#ffe0b0;border-color:#946a48}
.nr-meet-launch[data-stato=verde] .nr-meet-launch-cta{background:#9defbb;color:#112b1c;border-color:#a9f6c6}
.nr-meet .nr-meet-launch-cta:hover:not(:disabled){filter:brightness(1.09)}
.nr-meet-launch-table{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.nr-meet-launch-table div{border:1px solid #aa8abc2d;border-radius:9px;background:#100d18a8;padding:8px 9px}
.nr-meet-launch-table strong{display:block;font:800 clamp(14px,2.2vw,20px)/1.15 system-ui;color:#ecdcfb;font-variant-numeric:tabular-nums}
@media(max-width:430px){.nr-meet-nav button{flex-wrap:wrap;column-gap:4px;row-gap:2px;min-height:46px}.nr-meet-nav button .nr-meet-tabnum{width:100%}.nr-meet-launch{padding:11px}}
.nr-meet-stakes{display:flex;flex-wrap:wrap;gap:6px}.nr-meet-stakes button{flex:1 0 64px;text-align:center;color:#ffca9b}
@media(max-width:600px){
  #placeBox:has(.nr-meet) .place-head{padding-inline:10px;gap:7px}
  #placeBox:has(.nr-meet) .place-head::before,#placeBox:has(.nr-meet) .place-head::after{display:none}
  #placeBox:has(.nr-meet) .place-head h3{min-width:0;font-size:clamp(16px,5vw,21px)}
  #placeBox:has(.nr-meet) .place-head .go{white-space:nowrap;padding-inline:8px}
  #placeBox:has(.nr-meet) .place-cash{font-size:12px;white-space:nowrap;padding-inline:7px}
  #placeBox:has(.nr-meet) .place-cash::before{display:none}
}
@media(max-width:390px){.nr-meet{gap:9px}.nr-meet button{font-size:12px}.nr-meet-hero,.nr-meet-card{padding:10px}.nr-meet-nav button{gap:3px}.nr-meet-tabnum{font-size:8px}}
`;
  document.head.appendChild(css);
  function ospiti(g, n) {
    const ids = typeof VG_SHOP !== 'undefined' ? VG_SHOP.filter(q => q.car && CARS[q.id]?.sprite && q.id !== g.car).map(q => q.id) : [];
    return ids.length ? Array.from({ length: Math.min(3, ids.length) }, (_, k) => ids[(n * 7 + k) % ids.length]) : [];
  }
  function panel(body, I, ctx) {
    const g = G(); if (!g || !active(I)) return;
    const n = VG.stopIndex(I.x);
    let st = visits.get(I);
    if (!st) { st = { tab: 'prove', ospiti: ospiti(g, n), guest: 0, last: null, talk: null, animation: null, busy: false, pratica: null, migliorPratica: null, tempiPratica: [] }; visits.set(I, st); }
    st.view = (key) => {
      if (!active(I)) return;
      if (key !== st.tab && ['attesa','verde'].includes(rtPraticaEsito(st.pratica, performance.now()).stato)) st.pratica = null;
      st.tab = key; render(true);
    };
    const notte = g.rtNotte(), me = miaAuto(g);
    if (!notte && st.tab !== 'food') st.tab = 'food';
    function anima(tipo, esito, id, quiet = false) { st.animation = { tipo, esito, id, quiet, t0: performance.now() / 1000 }; }
    const praticaOn = () => ['attesa','verde'].includes(rtPraticaEsito(st.pratica, performance.now()).stato);
    st.fari = () => { if (active(I) && notte && !st.busy && !praticaOn()) anima('fari',0,st.ospiti[st.guest]); };
    async function foto() {
      if (!active(I)) return;
      // Fotografa prima del lampo; nessun upload, la foto resta sul dispositivo del giocatore.
      const richiesta = window.NightInterni?.foto?.('meet');
      if(!richiesta){ctx.flash('Aspetta che la scena sia pronta',1.8);return;}
      try {
        const png = await richiesta; if(!active(I)) return;
        if(!png){ctx.flash('Foto non disponibile',1.8);return;}
        const link=el('a'); link.href=URL.createObjectURL(png);link.download='Night-Run-Ritrovo.png';
        document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
        anima('foto',0);ctx.flash('Foto salvata',1.8);
      } catch (e) { if(active(I))ctx.flash('Foto non disponibile',1.8); }
    }
    const wrap = el('div', 'nr-meet');
    // Invio e Spazio sui pulsanti conservano il click nativo e non raggiungono il motore.
    wrap.addEventListener('keydown', e => { if (['Enter',' '].includes(e.key) && e.target.closest('button')) e.stopPropagation(); });
    body.appendChild(wrap);
    function render(focus = false) {
      if (!wrap.isConnected || !active(I)) return;
      const r = g.rt(), liv = rtProfilo(r), tema = rtTema(n);
      const hero = el('header', 'nr-meet-hero');
      if (!notte) hero.dataset.periodo = 'giorno';
      const eyebrow = el('div', 'nr-meet-eyebrow');
      eyebrow.append(el('span','',`Km ${fmt2(I.x / 1000)} / ${tr('Sotto il cavalcavia')}`),el('span','nr-meet-badge',notte ? 'IN CORSO' : 'DI GIORNO'));
      const rank = el('span','nr-meet-rank'); rank.setAttribute('aria-hidden','true');
      const filled = el('i'); filled.style.width = liv.percento + '%'; rank.append(filled);
      const rep = el('button','nr-meet-reputation');
      rep.type = 'button'; rep.setAttribute('aria-expanded', String(!!st.reputazione)); if (st.reputazione) rep.setAttribute('aria-controls', 'nr-meet-repbox');
      const repName = el('span','nr-meet-repname',liv.nome);
      repName.append(el('small','',repText('%pts punti · %left', {pts: fmt(liv.punti), left: liv.prossimo ? repText('%num a %rank',{num:fmt(liv.manca),rank:tr(liv.prossimo)}) : tr('Rango massimo')})));
      rep.append(repName, el('span','nr-meet-repopen',st.reputazione ? 'Chiudi profilo' : 'Reputazione ›'),rank);
      rep.addEventListener('click', () => { if (!active(I)) return; st.reputazione = !st.reputazione; render(); wrap.querySelector('.nr-meet-reputation')?.focus({preventScroll:true}); });
      hero.append(eyebrow, el('h2', '', notte ? tema[1] : 'Piazzale tranquillo'),rep);
      const nav = el('nav','nr-meet-nav'); nav.setAttribute('aria-label', tr('Zone del ritrovo'));
      const b = (label, sub, fn, disabled = false) => {
        const a = el('button', '', label); a.type = 'button'; a.disabled = disabled;
        if (sub) a.append(el('small', '', sub));
        a.addEventListener('click', () => { if (active(I)) fn(); }); return a;
      };
      for (const [k,v] of sections) {
        const toggle = b(v, null, () => st.view(k), !notte && k !== 'food');
        toggle.dataset.zone = k;
        const num=el('span','nr-meet-tabnum','0'+(sections.findIndex(([id])=>id===k)+1));num.setAttribute('aria-hidden','true');toggle.prepend(num);
        toggle.setAttribute('aria-pressed', String(st.tab === k)); nav.append(toggle);
      }
      wrap.replaceChildren(hero, nav);
      if (st.last || st.busy) { const log = el('p','nr-meet-log', st.busy ? 'Guarda il piazzale: la prova è in corso.' : st.last); log.setAttribute('role','status'); wrap.append(log); }
      const card = (title, text) => { const c = el('section', 'nr-meet-card'); c.append(el('h4','',title)); if (text) c.append(el('p','nr-meet-status',text)); wrap.append(c); return c; };
      if (st.reputazione) {
        const c = card('Reputazione al Ritrovo',notte ? repSaluto[liv.i] : 'La reputazione resta anche quando il piazzale è chiuso.');
        c.id = 'nr-meet-repbox'; c.classList.add('nr-meet-repbox');
        c.append(el('p','nr-meet-status','Fai suono ed estetica nella stessa serata: +3 rispetto. Il tema raddoppia solo i punti base.'));
        const columns = el('div','nr-meet-repbody'), ranghi = el('div'), attivita = el('div');
        const ladder = el('ol','nr-meet-repsteps'); ladder.setAttribute('aria-label',tr('Ranghi e ricompense'));
        columns.append(ranghi,attivita); c.append(columns);
        ranghi.append(el('h4','','Ranghi e ricompense'),ladder);
        RT.livelli.forEach(([min,label,caseId],i) => {
          const step = el('li','nr-meet-reprow');
          step.dataset.reached = String(i < liv.i);
          if(i === liv.i) step.setAttribute('aria-current','step');
          step.append(el('span','',label),el('span','nr-meet-repnext', [fmt(min),caseId && tr(repPremio[caseId])].filter(Boolean).join(' · ')));
          ladder.append(step);
        });
        attivita.append(el('h4','','Ultimi punti'));
        if(!liv.storico.length) attivita.append(el('p','nr-meet-status','Le prossime prove compariranno qui.'));
        else {
          const log = el('ul','nr-meet-replog');
          liv.storico.forEach(h => {
            if(!h || !repLabel[h.k]) return;
            const line=el('li','nr-meet-reprow'), change=el('span');
            change.append(el('strong','',repLabel[h.k]));
            change.append(el('div','nr-meet-repbump',[repText('Base %num', {num:fmt(h.base)}),h.tema && tr('Tema ×2'),h.bonus && tr('Doppietta +3')].filter(Boolean).join(' · ')));
            line.append(change,el('span','nr-meet-repdelta','+'+fmt(h.guad)));
            log.append(line);
          });
          attivita.append(log);
        }
      }
      const grid = (target, duo = false) => { const x = el('div', 'nr-meet-grid' + (duo ? ' nr-meet-duo' : '')); target.append(x); return x; };
      const finish = (res, lines, tipo) => {
        if (!res.ok) { ctx.flash(res.why, 2.4); return; }
        st.busy = true; ctx.save(); render();
        later(I, () => { st.busy = false; st.last = lines.map(tr).concat(repText('+%num rispetto', {num:fmt(res.guad)}) + (res.bonus ? ' · ' + tr('Doppietta +3') : '')).join(' ');
          if (res.nuovo) ctx.flash(repText('Nuovo rango: %rank', {rank:tr(res.liv.nome)}) + (res.premi.length ? ' · ' + res.premi.map(id => tr(repPremio[id])).join(', ') : ''), 3.2);
          render();
        }, DUR[tipo] * 1000);
      };
      if (st.tab === 'prove') {
        const P = me.punti, stats = card('La tua auto', nomeAuto(g.car)), bars = el('div','nr-meet-score');
        for (const [label, v] of [['Suono', P.suono], ['Estetica', P.look], ['Potenza', P.cavalli]]) {
          const item = el('div'); const fill = el('i'); fill.setAttribute('aria-hidden','true'); fill.style.setProperty('--score', v + '%'); item.append(el('b','',String(v)), el('small','',label),fill); bars.append(item);
        }
        stats.append(bars);
        const row = grid(card('Al centro del piazzale',
          g.rtFatto(n,'suono') && g.rtFatto(n,'look') ? 'Doppietta completata.' : 'Suono + estetica: bonus di 3 rispetto. Il tema raddoppia i punti base.'), true);
        row.append(b('Fai sentire lo scarico', g.rtFatto(n,'suono') ? 'Già fatto stasera' : tema[0] === 'suono' ? 'Rispetto ×2' : 'Prova suono', () => {
          const res = g.rtProva(n, 'suono', P);
          if (res.ok) {
            const quiet = !!NR().exh?.().closed;
            anima('suono', res.reaz, null, quiet);
            if (!quiet) for (let k = 0; k <= res.reaz + 1; k++) later(I, () => NR().askPop?.(k % 2 === 0), 250 + k * 420);
          }
          finish(res, [REAZ.suono[res.reaz]], 'suono');
        }, st.busy || praticaOn() || g.rtFatto(n,'suono')), b('Mostra l’auto', g.rtFatto(n,'look') ? 'Già fatto stasera' : `Da battere: ${rtRivaleLook(n)} punti`, () => {
          const res = g.rtProva(n, 'look', P);
          if (res.ok) anima('look', res.reaz);
          finish(res, [REAZ.look[res.reaz], res.vinto ? `Auto della serata: + € ${fmt(res.premio)}.` : `${res.punti} punti contro ${res.rivale}.`], 'look');
        }, st.busy || praticaOn() || g.rtFatto(n,'look')));
        const warmup=card('Allenamento','Misura i riflessi senza puntate.');
        warmup.append(b('Apri il semaforo',null,()=>st.view('semaforo')));
        const sf = sfidante(g, n, me.t400);
        const race = card('400 metri', g.rtFatto(n,'sfida') ? 'Stasera hai già corso.' : sf ?
          `${nomeAuto(sf.id)}: circa ${fmt2(sf.t)} s. La tua: circa ${fmt2(me.t400)} s.` : 'Nessuno con un tempo vicino al tuo, stasera.');
        if (sf && !g.rtFatto(n,'sfida')) {
          if (me.vero) race.append(el('small','',`Il tuo record su strada: ${fmt2(me.vero)} s.`));
          const stakes = el('div','nr-meet-stakes');
          for (const eur of RT.puntate.filter(e => e <= g.rtTetto())) stakes.append(b(`€ ${fmt(eur)}`, 'Punta', () => {
            const res = g.rtSfida(n, eur, me.t400, sf, P);
            if (res.ok) anima('sfida', res.vinto ? 1 : 0, sf.id);
            finish(res, [res.vinto ? `Vinto: + € ${fmt(eur)}.` : `Perso: − € ${fmt(eur)}.`, `${fmt2(res.mio)} s contro ${fmt2(res.suo)} s.`], 'sfida');
          }, st.busy || praticaOn() || (g.s.money || 0) < eur));
          race.append(stakes);
        }
      } else if (st.tab === 'semaforo') {
        const panelPr = el('section','nr-meet-launch');
        const kicker=el('div','nr-meet-launch-kicker');kicker.append(el('span','','Banco di partenza'),el('b','','Senza puntate'));
        const dash=el('div','nr-meet-dashboard'), read=el('div','nr-meet-readout');
        const title=el('strong'),outcome=el('p','nr-meet-reaction'), helper=el('small','','Un tasto solo. Mouse, tocco o Spazio.');
        outcome.setAttribute('aria-live','polite');outcome.setAttribute('aria-atomic','true');read.append(title,outcome);
        const tree=el('div','nr-meet-tree');tree.setAttribute('aria-hidden','true');
        for(let i=0;i<5;i++)tree.append(el('span'));
        dash.append(read,tree);
        const go=el('button','nr-meet-launch-cta','Inizia prova');go.type='button';
        const table=el('div','nr-meet-launch-table');
        const stats=[['Ultima','—'],['Migliore','—'],['Valide','0']].map(([label,txt])=>{
          const box=el('div'), stat=el('strong','',txt);box.append(el('small','',label),stat);table.append(box);return stat;
        });
        panelPr.append(kicker,dash,go,helper,table);wrap.append(panelPr);
        const tit={pronto:'Pronto?',attesa:'Aspetta…',verde:'VIA!',falsa:'Falsa partenza',scaduta:'Tempo scaduto'};
        const msg={pronto:'Parti solo quando vedi il verde.',attesa:'Non premere ancora.',verde:'Premi adesso.',falsa:'Hai premuto prima del verde.',scaduta:'Nessuna partenza registrata.'};
        function update(ora = performance.now()){
          const e=rtPraticaEsito(st.pratica,ora), t=st.pratica;
          if(panelPr.dataset.stato!==e.stato){panelPr.dataset.stato=e.stato;tree.dataset.stato=e.stato;}
          const txt=e.stato==='fatto'?e.ms+' ms':tr(tit[e.stato]);
          const sub=e.stato==='fatto'?tr(rtGrado(e.ms)):tr(msg[e.stato]);
          if(title.textContent!==txt)title.textContent=txt;
          if(outcome.textContent!==sub)outcome.textContent=sub;
          const label=tr(e.stato==='pronto'?'Inizia prova':(['attesa','verde'].includes(e.stato)?'Parti':'Riprova'));
          if(go.textContent!==label)go.textContent=label;
          const tempo=ora-(t?.inizio??ora);
          [...tree.children].forEach((lamp,i)=>{
            const on=String(i<3 ? e.stato==='attesa'&&tempo>=i*360 : i===3 ? ['verde','fatto'].includes(e.stato) : e.stato==='falsa');
            if(lamp.dataset.on!==on)lamp.dataset.on=on;
          });
          const vals=[st.ultimoTempo==null?'—':st.ultimoTempo+' ms',st.migliorPratica==null?'—':st.migliorPratica+' ms',String(st.tentativiValidi||0)];
          stats.forEach((v,i)=>{if(v.textContent!==vals[i])v.textContent=vals[i];});
          go.disabled=st.busy;
          return e.stato;
        }
        let raf = 0, pointerCaught=false;
        function frame(ora) {
          raf=0;
          if(!go.isConnected || !active(I) || st.tab!=='semaforo')return;
          if(document.hidden){st.pratica=null;update();return;}
          rtMostraVerde(st.pratica,ora);
          if(['attesa','verde'].includes(update(ora)))raf=requestAnimationFrame(frame);
        }
        function hit(event) {
          if(st.busy || !active(I))return;
          const now=performance.now(), t=st.pratica, prev=rtPraticaEsito(t, now).stato;
          if(['attesa','verde'].includes(prev)){
            const at=event?.timeStamp;
            t.premuto=Number.isFinite(at)&&at>=t.inizio&&at<=now+1 ? at : now;
            const e=rtPraticaEsito(t,now);
            if(e.stato==='fatto'){
              st.ultimoTempo=e.ms;st.migliorPratica=Math.min(st.migliorPratica??Infinity,e.ms);
              st.tentativiValidi=(st.tentativiValidi||0)+1;
            }
            st.gesto={partenza:e.stato,t:now};
            update();return;
          }
          st.pratica=rtPratica(now,Math.random,true);
          update(now);
          if(!raf)raf=requestAnimationFrame(frame);
        }
        go.addEventListener('pointerdown',e=>{
          pointerCaught=false;
          if(e.button===0&&e.isPrimary&&praticaOn()){pointerCaught=true;hit(e);}
        });
        go.addEventListener('click',e=>{if(pointerCaught&&e.detail){pointerCaught=false;return;}hit(e);});
        go.addEventListener('keydown',e=>{
          if(![' ','Enter'].includes(e.key))return;e.preventDefault();e.stopPropagation();
          if(!e.repeat)hit(e);
        });
        st.reactionUI=update;
        if(['attesa','verde'].includes(update()))raf=requestAnimationFrame(frame);
      } else if (st.tab === 'piazzale') {
        const id = st.ospiti[st.guest], spec = id && g.dlSpec?.(id);
        const visitor = card('Auto ospite', id ? nomeAuto(id) : 'Nessuna ospite stasera.');
        if (spec && spec.cv > 0 && spec.kg > 0) {
          visitor.append(el('p','nr-meet-status',`${Math.round(spec.cv)} CV · ${Math.round(spec.kg)} kg · ${fmt2(rt400(spec.kg,spec.cv))} s stimati sui 400 m`));
        }
        if (id) {
          const rr = grid(visitor, true);
          rr.append(b('Accendi il riflettore', 'Guarda l’auto ospite', () => { anima('ospite', 0, id); }, st.busy),
            b('Prossima auto', `${st.guest + 1} / ${st.ospiti.length}`, () => { st.guest = (st.guest + 1) % st.ospiti.length; anima('ospite', 0, st.ospiti[st.guest]); render(true); }, st.busy || st.ospiti.length < 2));
        }
        const hang = grid(card('Fuori dal cofano', 'I fari e la foto non consumano nulla.'), true);
        hang.append(b('Lampeggia', 'L’auto ospite risponde', () => st.fari(), st.busy || praticaOn()), b('Scatta una foto', 'Salva un PNG del piazzale', foto, st.busy || praticaOn()));
        const chat = card('Due parole ai box', st.talk || repSaluto[liv.i]);
        const questions = grid(chat, true);
        questions.append(b('Com’è la serata?', null, () => { anima('saluto',0); st.talk = tr(tema[1]) + '. ' + tr('«Se vuoi farti notare, quella è la prova giusta.»'); render(); }),
          b('Un consiglio?', null, () => { anima('saluto',0); st.talk = me.punti.suono < me.punti.look ? '«Con la tua inizierei mettendola sotto i riflettori. Lo scarico può aspettare.»' : '«Falla sentire. Qui la gente si gira prima di aver visto la carrozzeria.»'; render(); }));
      } else {
        const rr = grid(card('Il furgoncino dei panini', 'Aperto anche quando il piazzale si svuota.'));
        const servi = (kind, eur, name, fx) => () => {
          const out = window.NightBar?.servi(kind, eur, name, fx, { stay: () => active(I), done: () => ctx.save() });
          if (!out?.ok) ctx.flash(out?.why || 'Il furgoncino è chiuso', 2);
          else ctx.save();
        };
        rr.append(b('Panino', '€ 5', servi('panino', 5, 'Panino con la salsiccia', { food: 0.55 }), st.busy),
          b('Caffè', '€ 1,50', servi('caffe', 1.5, 'Caffè', { sleep: 0.12, water: 0.05 }), st.busy),
          b('Bibita fresca', '€ 2', servi('acqua', 2, 'Bibita fresca', { water: 0.5 }), st.busy));
      }
      if (focus) { const box = body.closest('#placeBox'); if (box) box.scrollTop = 0; nav.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); }
    }
    render();
  }
  const live = () => { const I = G()?.inside; return I?.id === 'meet' && active(I) ? visits.get(I) : null; };
  document.addEventListener('visibilitychange',()=>{
    const s=live();
    if(document.hidden&&s&&['attesa','verde'].includes(rtPraticaEsito(s.pratica,performance.now()).stato)){
      s.pratica=null; s.reactionUI?.();
    }
  });
  const view = (k) => { if (k === 'food' || G()?.rtNotte()) live()?.view(k); };
  window.NightRitrovo = { panel, miaAuto, get anim() { return live()?.animation || null; } };

  // ---------------------------------------------------------------- l'interno (scena di interni.js): il piazzale visto da vicino
  const NI = window.NightInterni; if (!NI || !NI.SCENE) return;
  const R2 = (gg, x, y, w, h, c) => { gg.fillStyle = c; gg.fillRect(x, y, w, h); };
  const CARK = 2.2;   // la tua auto: carPic di interni.js (disegno a densità doppia, si divide per 2)
  const px5 = (gg, txt, x, y, size, col, glow) => { gg.font = `700 ${size}px "Silkscreen", monospace`; gg.textAlign = 'center'; gg.fillStyle = '#05060a'; gg.fillText(txt, x + 2, y + 2); gg.fillStyle = col; if (glow) { gg.shadowColor = col; gg.shadowBlur = 10; } gg.fillText(txt, x, y); gg.shadowBlur = 0; };
  // Non filtrare ogni passaruota a ogni frame: le sagome ferme si preparano una volta.
  const sceneTints = new WeakMap();
  function colorata(key, tag, w, h, draw) {
    let v=sceneTints.get(key); if(!v){v=new Map();sceneTints.set(key,v);}
    if(v.has(tag))return v.get(tag);
    const c=document.createElement('canvas');c.width=Math.ceil(w*2);c.height=Math.ceil(h*2);
    const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);draw(g);
    v.set(tag,c);return c;
  }
  const auto2 = (gg, v, id, cx, base, k, neon, t, cinematica = false) => {
    const spr = v.trafficSprite(id, 'orig', 1); if (!spr?.geo) return null;
    const G = spr.geo, width = spr.width * k, y = base - (G.wy + G.wr) * k, x0 = Math.round(cx - width / 2);
    if (neon) NI.kit.glow(gg, cx, base, width * 0.65, neon === '#77f1ea' ? '115,246,236' : '255,91,170', .46 + .07 * Math.sin(t * 2), .21);
    // Ombra morbida sotto il peso della macchina, non una barra sulle gomme.
    gg.save();
    const shade = gg.createRadialGradient(cx, 0, 0, cx, 0, width * .51);
    shade.addColorStop(0,'#080a14ba'); shade.addColorStop(.8,'#080a1480'); shade.addColorStop(1,'#080a1400');
    gg.translate(0,base-1); gg.scale(1,.08); gg.fillStyle=shade; gg.fillRect(cx-width*.51,-width*.51,width*1.02,width*1.02); gg.restore();
    if (cinematica) {
      const h=Math.max(spr.height,G.wy+G.wr)*k+2;
      const shot=colorata(spr,`${k}/${!!neon}`,width,h,g=>{
        g.filter=neon?'brightness(.78) saturate(.88)':'brightness(.72) saturate(.85)';
        NI.kit.autoScena(g,spr,G,0,0,k);
      });
      gg.drawImage(shot,x0,y,shot.width/2,shot.height/2);
    } else NI.kit.autoScena(gg, spr, G, x0, y, k);
    return { x0, y, w: width, h: base - y };
  };
  // la tua auto, ferma o in movimento (dx), con un piccolo sobbalzo (dy)
  const mia = (gg, S, cx, base, dx = 0, dy = 0, cinematica = false) => {
    if (!S.car) return null; const w = S.car.width / 2, h = S.car.height / 2, x0 = Math.round(cx - w / 2 + dx), y = Math.round(base - h + dy);
    gg.save();
    const cx0=x0+w/2, shade=gg.createRadialGradient(cx0,0,0,cx0,0,w*.5);
    shade.addColorStop(0,'#080a14bd');shade.addColorStop(.8,'#080a1477');shade.addColorStop(1,'#080a1400');
    gg.translate(0,base-1.6);gg.scale(1,.08);gg.fillStyle=shade;gg.fillRect(x0,-w*.5,w,w);gg.restore();
    const shot=cinematica ? colorata(S.car,'notte',w,h,g=>{
      g.imageSmoothingEnabled=false;g.filter='brightness(.83) saturate(.86)';g.drawImage(S.car,0,0,w,h);
    }) : S.car;
    gg.imageSmoothingEnabled = false; gg.drawImage(shot, x0, y, w, h); return { x0, y, w, h };
  };
  const stella = (gg, x, y, r, a) => { gg.globalAlpha = a; gg.fillStyle = '#fff'; gg.fillRect(x - r, y - 0.5, r * 2, 1); gg.fillRect(x - 0.5, y - r, 1, r * 2); gg.fillRect(x - 1, y - 1, 2, 2); gg.globalAlpha = 1; };
  // Silhouette e finitura dei props, a mezzi pixel sul fondale 1280×720 già in cache.
  function rtPoly(g, pts, fill, stroke, weight=1) {
    g.beginPath(); g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.closePath();
    if(fill){g.fillStyle=fill;g.fill();} if(stroke){g.lineJoin='miter';g.strokeStyle=stroke;g.lineWidth=weight;g.stroke();}
  }
  function rtLine(g, pts, col, weight=1) {
    g.beginPath(); g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]);
    g.strokeStyle=col; g.lineWidth=weight; g.stroke();
  }
  function rtVan(g, day) {
    // Profilo originale, passo e vetri disegnati come pezzi distinti; ombra sotto, non sopra le ruote.
    g.save(); g.translate(487,187);
    const R=(x,y,w,h,c)=>R2(g,x,y,w,h,c);
    rtPoly(g,[3,61,32,55,125,55,152,59,143,64,16,65],'#0a0c15a9');
    const tire=(x)=>{
      const y=53;
      rtPoly(g,[x-8,y-7,x-4,y-11,x+4,y-11,x+8,y-7,x+9,y+2,x+5,y+7,x-5,y+7,x-9,y+2],'#11121d','#0a0c14',1.5);
      rtPoly(g,[x-5,y-3,x-3,y-6,x+3,y-6,x+6,y-3,x+6,y+2,x+3,y+5,x-3,y+5,x-6,y+2],'#363543');
      rtPoly(g,[x-4,y-1,x-2,y-4,x+2,y-4,x+4,y-1,x+3,y+3,x-3,y+3],'#837e80');
      R(x-2,y-2,4,4,'#434956');R(x-1,y-1,2,2,'#ac9b89');R(x-4,y+2,2,1,'#615f6b');
    };
    tire(24);tire(120);
    const body=[1,52,1,16,5,11,15,9,91,9,97,11,101,21,121,22,131,29,139,41,141,52,138,55,130,55,129,50,125,45,116,44,111,46,109,51,108,55,36,55,34,50,30,46,20,45,15,48,13,54,5,55];
    rtPoly(g,body,'#9b786d','#16141d',2.2);
    g.save(); g.clip();
    const gr=g.createLinearGradient(0,9,0,55);
    gr.addColorStop(0,day?'#e1baad':'#c6a691');gr.addColorStop(.42,'#ba9b89');gr.addColorStop(.7,'#987467');gr.addColorStop(1,'#665264');
    R(1,9,141,47,gr);
    R(2,34,139,3,'#9b423b');R(2,37,139,5,'#733a3e');R(2,42,139,1,'#cc7764');R(1,54,138,5,'#3c3440');
    rtPoly(g,[104,21,122,22,135,35,131,42,104,39],'#ab877a');
    rtPoly(g,[5,13,12,10,95,10,98,14,92,16,8,16],'#e8c1a8');
    R(7,46,135,1,'#675668');R(98,43,11,1,'#bb8d7e');
    for(let i=0;i<38;i++) {let x=2+(i*47)%137,y=44+(i*17)%10;R(x,y,1+i%3,.5,['#51414b88','#93735a88','#b9917366'][i%3]);}
    g.restore();
    // Portiera, montante, tergicristallo, calandra, fari e paraurti.
    rtPoly(g,[99,23,118,23,132,34,131,36,101,36],'#2d3542','#534858',1.2);
    rtPoly(g,[102,24,118,24,128,32,109,31],'#6e8996');rtPoly(g,[105,24,112,24,121,31,116,32],'#bad0c87a');
    rtLine(g,[100,36,102,49,109,52],'#493843');rtLine(g,[99,24,100,34,101,39,132,39],'#d2a792',.7);
    rtLine(g,[120,34,129,32],'#262838',.8);R(106,39,5,1.5,'#4e4049');R(106,39,3,1,'#d7c3ae');
    rtLine(g,[99,29,95,28,95,26],'#211b27');R(92,24,5,3,'#79667a');
    R(132,39,6,4,'#f3d9a6');R(133,40,5,1,'#fff0c1');R(136,44,4,6,'#30313d');R(137,46,4,1,'#857883');
    R(3,41,3,5,'#883c46');R(2,42,2,1,'#ee8272');R(1,52,9,2,'#757184');R(130,53,11,2,'#89747d');
    // Ribalta, banco e scorte. Le linee convergono alla stessa distanza della fiancata.
    R(14,17,68,23,'#302831');R(16,19,64,19,'#664039');
    if(!day) NI.kit.glow(g,49,25,48,'255,175,102',.52,.38);
    R(18,21,61,1,'#ffd7a3');R(19,31,59,2,'#805341');R(16,37,66,2,'#dd9b67');R(12,39,72,2,'#4b3540');
    R(24,22,1,13,'#c38d63');R(74,21,1,15,'#875748');
    for(const [x,y,c] of [[22,33,'#f3b782'],[26,32,'#d87862'],[30,33,'#b3a078'],[67,31,'#afac8a'],[71,33,'#f0be82']]) {R(x,y,2,4,c);R(x,y-1,2,1,'#e6bb93');}
    rtPoly(g,[47,24,49,22,54,22,56,25,55,30,59,33,57,37,44,37,43,34,47,30],'#624151');
    R(49,25,5,3,'#b88369');R(48,22,8,2,'#372a38');R(47,32,9,3,'#bb7c5e');
    for(let i=0;i<9;i++){
      const x=11+i*8,c=i%2?'#e0ab95':'#983f46';
      rtPoly(g,[x+3,14,x+11,14,x+8,19,x,19],c);R(x,19,8,1,i%2?'#ac776f':'#6d3542');
    }
    rtLine(g,[14,15,82,15,84,17],'#f4c299',.7);
    R(4,30,5,11,'#3e2e39');R(5,31,3,3,'#c2aa88');R(5,36,3,1,'#c2aa88');
    // Tavola nera sul terreno; etichette e vassoi, non testo finto in sovraimpressione.
    rtPoly(g,[76,47,89,47,93,64,73,64],'#211925','#825957',1);
    R(78,50,8,1,'#eecc9b');R(78,53,7,1,'#be9c7d');R(78,56,8,1,'#ae8077');R(77,59,9,.5,'#775f66');
    R(29,2,42,9,'#231b29');R(28,1,44,1,'#ac675a');R(29,11,42,1,'#744757');
    px5(g,'PANINI',50,9,7,'#ffd191',!day);
    if(!day) { NI.kit.glow(g,41,62,47,'255,156,94',.29,.17);NI.kit.glow(g,137,43,9,'255,222,152',.22,.55); }
    g.restore();
  }
  // Fondali originali preparati a 2×: il resto della scena rimane vivo e a strati.
  const plates = {};
  for (const key of ['notte','giorno']) {
    const img = new Image(); img.src = 'img/ritrovo-piazzale-' + key + '.webp'; plates[key] = { img, page:null };
  }
  function piazzalePremium(day) {
    const plate=plates[day?'giorno':'notte'];
    if(plate.page) return plate.page;
    if(!plate.img.complete || !plate.img.naturalWidth) return null;
    const c=document.createElement('canvas'); c.width=1280;c.height=720;
    const g=c.getContext('2d'); g.setTransform(2,0,0,2,0,0); g.imageSmoothingEnabled=false;
    g.drawImage(plate.img,0,0,640,360);
    // Furgoncino interattivo, ombre di contatto e luce vicino alla ribalta sul loro livello.
    rtVan(g,day);
    return plate.page=c;
  }
  function insegnaPremium(g,t,day) {
    const b=day ? .13 : .85+.15*Math.sin(t*.8);
    const x=309,y=114;
    rtLine(g,[x-76,y+2,x-82,y+6,x-87,y+17,x-93,y+20,x-95,y+32],'#16121c',1.8);
    rtPoly(g,[x-71,y-13,x+70,y-13,x+76,y-8,x+76,y+12,x+72,y+16,x-73,y+16,x-77,y+12,x-77,y-8],'#16141e','#2f263a',1.25);
    rtLine(g,[x-70,y-11,x+69,y-11,x+74,y-7],'#9c7d9d80',.7);
    for(const xx of [x-73,x+72]) for(const yy of [y-7,y+11])R2(g,xx,yy,1,1,'#a891a8');
    px5(g,'RITROVO',x,y+3,18,day?'#8f768b':'#f0d7ff',!day);
    px5(g,'NOTTURNO',x,y+12,7,day?'#aa8076':'#ffb991',!day);
    if(!day) {
      NI.kit.glow(g,x,y,87,'193,125,251',.2*b,.18);
      NI.kit.glow(g,303,240,111,'253,161,96',.14,.12);
      for(let k=0;k<8;k++){const a=(t*.065+k*.23)%1, px=218+((k*47)%180)+a*22, py=195-(k%5)*8-a*19;R2(g,px,py,.55,.55,`rgba(255,215,164,${.16*Math.sin(a*Math.PI)})`);}
    }
  }
  const pocoMoto = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const lampo = (t, inizio, durata=.29) => {const a=(t-inizio)/durata;return a>=0&&a<1?Math.sin(a*Math.PI)**.65:0;};
  function rtFaro(g,x,y,f){
    if(f<.025)return;
    const c=g.createLinearGradient(x,y,x+94,y+6);
    c.addColorStop(0,`rgba(255,235,199,${f*.42})`);c.addColorStop(1,'rgba(255,241,207,0)');
    g.save();g.globalCompositeOperation='lighter';
    rtPoly(g,[x,y-2,x+91,y+6,x+97,y+21,x+1,y+2],c);
    g.restore();
    R2(g,x-4,y-2,5,3,`rgba(255,240,204,${f})`);
    NI.kit.glow(g,x,y,17,'255,226,164',f*.65,.46);
  }
  function alberoLuci(g,x,y,accesi) {
    const colori=['#ffae43','#ffc35f','#ffd47d','#99ffaa','#ff6761'];
    // Supporto con un lato in penombra e cinque ottiche separate.
    R2(g,x-2,y+5,4,108,'#211d2b'); R2(g,x-1,y+7,1,104,'#5d505f');
    rtPoly(g,[x-9,y+110,x+10,y+110,x+13,y+114,x-13,y+114],'#1b1721','#53404d');
    rtPoly(g,[x-10,y-5,x+10,y-5,x+14,y,x+14,y+64,x+9,y+69,x-9,y+69,x-14,y+64,x-14,y],'#141321','#62516a',1);
    rtLine(g,[x-10,y-3,x+9,y-3,x+12,y+1,x+12,y+61],'#aa8bae91',.8);
    for(let i=0;i<5;i++){
      const cy=y+5+i*14,on=accesi[i];
      g.fillStyle='#0a0910';g.beginPath();g.arc(x,cy,6.3,0,Math.PI*2);g.fill();
      g.fillStyle=on?colori[i]:'#302534';g.beginPath();g.arc(x,cy,4.7,0,Math.PI*2);g.fill();
      if(on) {
        R2(g,x-1.6,cy-2,3.2,1.1,'#fffae8c8');
        NI.kit.glow(g,x,cy,18,i<3?'244,159,62':i===3?'112,250,146':'255,88,79',.45);
      }
    }
  }
  function semaforoPiazzale(g,p, ora) {
    if(!p)return;
    const e=rtPraticaEsito(p,ora), esito=e.stato, elapsed=(ora-p.inizio)/1000;
    if(esito==='pronto'||(p.premuto!=null&&ora-p.premuto>1550)||ora>p.termine+800)return;
    const x=306,y=158;
    alberoLuci(g,x,y,[...Array.from({length:3},(_,i)=>esito==='attesa'&&elapsed>=i*.36),['verde','fatto'].includes(esito),esito==='falsa']);
    const label=esito==='fatto'?e.ms+' ms':esito==='falsa'?'FALSA PARTENZA':esito==='verde'?'VIA!':'';
    if(label)px5(g,tr(label),x,140,17,esito==='falsa'?'#ff8b86':'#b0ffd1',true);
  }
  function corniceFoto(g,t){
    const a=1-Math.min(1,t/.6);if(a<=0)return;
    const x=156,y=141,w=328,h=164,k=16;
    g.save();g.globalAlpha=a*.72;
    for(const [xx,yy,sx,sy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]) rtLine(g,[xx+sx*k,yy,xx,yy,xx,yy+sy*k],'#f4dfed',1.5);
    g.restore();
  }
  NI.SCENE.meet = {
    ss: 2, focus: () => live()?.tab === 'food' ? 485 : live()?.tab === 'piazzale' ? 258 : live()?.tab === 'semaforo' ? 350 : 315, amb: 'meet', grade: '110,184,255', gradeA: 0.06,
    static(gg, r, S) {
      S.carK = CARK; S.car = NI.kit?.carPic?.(CARK) || null;
      S.day = !(G()?.rtNotte());
      const d = S.day;
      const gr = gg.createLinearGradient(0, 0, 0, 235);
      gr.addColorStop(0, d ? '#536181' : '#080e22'); gr.addColorStop(1, d ? '#ab7980' : '#402b45');
      gg.fillStyle = gr; gg.fillRect(0, 0, 640, 235);
      if (!d) {
        rtPoly(gg,[518,23,523,18,531,18,536,23,535,32,530,36,523,34,519,29],'#d0d5e0'); rtPoly(gg,[526,17,535,17,539,23,536,29,532,28,528,24],'#101629');
        for (let k = 0; k < 68; k++) { const x = r()*640,y=r()*118; R2(gg,x,y,k%11===0?2:1,1,`rgba(238,232,255,${.16+r()*.48})`); }
      }
      for (let x = 0; x < 640;) {
        const w = 9+Math.floor(r()*27), h = 14+Math.floor(r()*54);
        R2(gg,x,157-h,w,h+30,d?'#435365':'#16172a'); R2(gg,x+2,156-h,w-4,2,d?'#67758b':'#303046');
        for(let xx=x+3;xx<x+w-3;xx+=5) for(let yy=164-h;yy<156;yy+=8) if(r()<.3) R2(gg,xx,yy,2,2,d?'#a1a2a3':'#947689');
        x += w+2;
      }
      // Cavalcavia: carreggiata, nervature inferiori e due facce dei pilastri.
      const deck=[0,24,345,29,639,45], Y=(x)=>x<345?24+x*5/345:29+(x-345)*16/294;
      rtPoly(gg,[...deck,640,67,347,55,0,53],d?'#555361':'#252638','#111521',1);
      rtPoly(gg,[0,45,350,48,640,62,640,73,351,61,0,57],d?'#363747':'#131725');
      rtPoly(gg,[0,55,348,57,640,71,640,76,345,62,0,60],d?'#60606a':'#464255');
      rtLine(gg,deck,'#77717e',1);rtLine(gg,[0,27,343,32,640,48],'#a7857c55',.7);
      for(let x=0;x<640;x+=26){
        const y=Y(x);
        rtPoly(gg,[x,y+24,x+12,y+24,x+18,y+28,x+5,y+28],'#0a0f1b');R2(gg,x+4,y+25,8,1,'#77678155');
        R2(gg,x,y+1,1,15,'#72657766');R2(gg,x+2,y+5,1,2,'#ad999078');
        if(!d&&x%78===0) {R2(gg,x+7,y+20,7,1,'#b68b72');NI.kit.glow(gg,x+10,y+22,13,'228,132,86',.15,.42);}
      }
      for(const [x,y] of [[38,54],[588,70]]){
        rtPoly(gg,[x-4,y,x+29,y+1,x+29,y+7,x+23,y+10,x+23,y+118,x+1,y+118,x+1,y+10,x-4,y+8],d?'#67606a':'#3e4051','#202336',1.3);
        rtPoly(gg,[x+12,y+8,x+23,y+7,x+23,y+118,x+12,y+118],d?'#424156':'#25283d');
        for(let i=0;i<35;i++){const xx=x+2+r()*19,yy=y+13+r()*58;R2(gg,xx,yy,.6,1+r()*7,i%2?'#9c887d55':'#141b2d62');}
        rtLine(gg,[x+2,y+12,x+11,y+12,x+11,y+88],'#82809066',.8);
        R2(gg,x-2,y+7,27,2,'#222337');R2(gg,x+2,y+37,8,2,'#5e596a66');
      }
      // Parapetto a rete, in controluce: un piano ulteriore dietro il tetto.
      for(let x=0;x<640;x+=64){
        if(x>193&&x<400)continue;
        R2(gg,x,103,1.5,23,'#36374c');
        for(let k=0;k<60;k+=7) {
          rtLine(gg,[x+k,107,x+k+8,118],'#77708639',.65);
          rtLine(gg,[x+k,118,x+k+8,107],'#77708639',.65);
        }
        R2(gg,x,106,62,1,'#61557977');R2(gg,x,117,62,1,'#2d293a');
      }
      R2(gg,0,124,640,113,d?'#414a53':'#222735');
      for (let x=2;x<640;x+=7) {
        R2(gg,x,126,1,108,d?'#68717a':'#3b4658'); R2(gg,x+1,126,3,108,d?'#3a424e':'#1b202b');
        if (x%5===0) R2(gg,x,196,2,24,'#ae653149');
      }
      // Lamiera: nervature in ombra, graffi sulle creste e bolle di ruggine vicino ai rivetti.
      for(let x=3;x<640;x+=7) {
        for(const y of [133,164,203,222]) {
          R2(gg,x,y,1.5,1.5,'#69768491');R2(gg,x+.5,y+.6,.75,.75,'#1b202b');
          if(r()<.45){
            const h=3+Math.floor(r()*15);
            R2(gg,x-.5,y+1,2,h,'#50363c9e'); R2(gg,x,y+1,.75,h*.8,'#b2744a77'); R2(gg,x-.5,y+2,1.5,1,'#b58c6466');
          }
        }
        for(let i=0;i<5;i++){
          const yy=131+r()*91, hh=1+r()*3; R2(gg,x+r()*1.8,yy,.6,hh,i%2?'#9a889450':'#17152080');
        }
      }
      R2(gg,0,121,640,4,'#101520'); R2(gg,0,126,640,2,'#7591ae66');
      // Vani in profondità: stipiti, scaffali, ripiani, cavalletti e attrezzi.
      for (const [x,w,edge] of [[43,98,169],[218,192,191]]) {
        const roof=145, right=x+w;
        R2(gg,x-3,roof-3,w+6,91,'#10131c');
        const bay=gg.createLinearGradient(0,roof,0,233);
        bay.addColorStop(0,'#262330');bay.addColorStop(.57,d?'#514044':'#854a3d');bay.addColorStop(1,'#413143');
        R2(gg,x,roof,w,88,bay);
        rtPoly(gg,[x,edge-4,x+20,edge+8,x+20,220,x,232],d?'#493d48':'#5e3a40');
        rtPoly(gg,[right,edge-4,right-14,edge+5,right-14,217,right,232],'#43303e');
        rtPoly(gg,[x,230,x+18,216,right-17,216,right,230],'#6e4a4b');
        rtLine(gg,[x+5,228,x+22,220,right-22,220,right-4,229],'#ac715c88',.8);
        for(let j=0;j<3;j++){
          const yy=edge+6+j*8, lx=x+18, rx=right-17;
          if(yy>220)break; R2(gg,lx,yy,rx-lx,1.4,'#c28b6b');R2(gg,lx,yy+1.4,rx-lx,1.8,'#3b2b39');
          for(let k=0;k<(w>100?9:5);k++){
            const bx=lx+4+k*(rx-lx-12)/(w>100?9:5), hh=2+r()*5, cc=['#9c6053','#b78e71','#494751','#867363','#a3665f'][(j+k)%5];
            const thick=2+r()*6; R2(gg,bx,yy-hh,thick,hh,cc);R2(gg,bx,yy-hh,thick,0.65,'#dca47b');R2(gg,bx+thick-1,yy-hh,1,hh,'#47344266');
            if(k%3===0)R2(gg,bx+1,yy-hh-1,1.5,1,'#c3a484');
          }
        }
        const bx=x+w*.39;
        rtPoly(gg,[bx,217,bx+7,210,bx+29,210,bx+31,213,bx+32,224,bx,224],'#593745','#332a3a');
        R2(gg,bx+3,213,27,2,'#ae604e'); R2(gg,bx+3,216,27,3,'#91494a');R2(gg,bx+9,216.5,12,.65,'#ce9e80');R2(gg,bx+4,224,2,2,'#191a28');R2(gg,bx+27,224,2,2,'#191a28');
        rtLine(gg,[x+13,edge+7,x+16,edge+12,x+13,edge+16,x+13,220],'#3e2c34',1);
        R2(gg,x+1,roof,6,83,'#423641');R2(gg,right-7,roof,6,83,'#40313f');
        R2(gg,x+3,roof+2,1,81,'#756066'); R2(gg,right-8,roof+2,1,81,'#a2716d');
        for(const y of [roof+5,edge-6,215,226]){R2(gg,x+3,y,2,1,'#96808a');R2(gg,right-5,y,2,1,'#827882');}
        R2(gg,x+6,roof+2,w-12,edge-roof-2,'#393848');
        for(let y=roof+3;y<edge;y+=3){
          R2(gg,x+6,y,w-12,.7,'#84808a77');R2(gg,x+6,y+.8,w-12,.55,'#1c1c2a');
          if((y-roof)%2===0)R2(gg,x+11+(y*23)%(w-25),y,8+(y%7),.7,'#ab807269');
        }
        R2(gg,x+8,edge-1,w-16,2,'#302b38');R2(gg,x+10,edge+1,w-20,1,d?'#a88a7a':'#ffa979');
        if(!d) NI.kit.glow(gg,x+w*.53,edge+7,w*.48,'247,142,80',.26,.24);
        R2(gg,x+2,230,w-4,4,'#2d2736');R2(gg,x+6,230,w-12,1,'#c88a7088');
      }
      // Strati di vernice sul metallo e segni vecchi sotto i pezzi nuovi.
      for(let i=0;i<420;i++){
        const x=r()*640,y=127+r()*99;
        if ((x>224&&x<404&&y>178)||(x>46&&x<138&&y>178)) continue;
        R2(gg,x,y,i%4===0?2:1,1+r()*6,['#9b676a32','#d3c4b627','#100f1c88','#7c879042'][i%4]);
      }
      for(let x=4;x<217;x+=16) for(let y=150;y<214;y+=8) {
        if(r()<.45) R2(gg,x,y,10*r()+2,2,r()<.5?'#ce7eaf55':'#6864af55');
      }
      rtTag(gg,'RUN',73,165,.68,'#abb0d6','#695b99',4);
      rtTag(gg,'NIGHT',242,151,1.08,'#cbea82','#8053a0',1);
      rtTag(gg,'RUN',438,180,.72,'#eda2ce','#a3487d',3);
      // Colature, carta degli eventi e adesivi sui bordi dei portoni.
      for(const [x,y,w,h,col] of [[152,143,12,17,'#928f70'],[196,189,15,20,'#916181'],[410,152,13,23,'#847776'],[418,156,15,17,'#668b8a'],[581,164,18,25,'#77658a']]){
        R2(gg,x-1,y-1,w+2,h+2,'#191725'); R2(gg,x,y,w,h,col); R2(gg,x+2,y+3,w-4,2,'#1b1a2b');
        R2(gg,x+2,y+7,w-5,1,'#ded2ba66'); R2(gg,x+2,y+10,w-7,1,'#ded2ba66'); R2(gg,x+w-5,y+h-4,6,5,'#262432');
      }
      R2(gg,171,161,22,56,'#12202a'); R2(gg,173,164,18,51,'#324555'); R2(gg,176,168,12,16,'#7ecbce'); R2(gg,186,192,3,2,'#ffc878');
      R2(gg,0,226,640,5,'#101520'); R2(gg,0,231,640,3,d?'#726875':'#4a4659');
      const asphalt = gg.createLinearGradient(0, 231, 0, 360); asphalt.addColorStop(0,d?'#655b67':'#292638'); asphalt.addColorStop(1,d?'#3a3b49':'#121823'); gg.fillStyle = asphalt; gg.fillRect(0,231,640,129);
      // Strati del piazzale: pezze d'asfalto, pietrisco a diverse profondità, segni di gomma e vernice consumata.
      const pavement = [
        [34,240,201,245,226,260,184,275,116,270,54,257],
        [251,259,350,253,394,261,385,285,296,297,253,281],
        [15,295,122,283,161,311,142,337,24,344,-8,329],
        [406,287,535,266,607,272,593,292,563,320,470,328,425,318],
      ];
      for (const [i,p] of pavement.entries()) {
        rtPoly(gg,p,i%2?'#272c3c82':'#10162270','#14121e82',.75);
        rtLine(gg,p.slice(0,8),'#67596264',.55);
        for(let j=0;j<90;j++){
          const p0=p[0],x=p0-10+r()*105,y=p[1]+r()*12;
          R2(gg,x,y,.55+r()*1.4,.55,r()<.5?'#5c52665e':'#10101b88');
        }
      }
      for(let i=0;i<2400;i++){
        const x=r()*640,y=236+r()*124,s=.45+(y-232)/135;
        const c=r()<.17?'#ac96a13d':r()<.55?'#6c657d54':'#080a1566';
        R2(gg,x,y,s*(.75+r()*2.2),s,c);
      }
      for(const path of [[4,346,26,336,47,334,70,321,103,309],[307,321,333,307,379,302,417,285],[574,297,578,281,590,273,593,254,606,238],[94,257,131,259,147,270,159,269]]) {
        rtLine(gg,path.map((n,i)=>i%2?n+.7:n),'#77637862',.75);rtLine(gg,path,'#11121d',.75);
      }
      // Le righe sbiadiscono e seguono la fuga, mai davanti ai piedi o alle ruote.
      for(let i=0;i<12;i++){
        const sx=12+i*59, ex=sx+(sx-315)*.18, lineCol=d?'#bdaba155':'#b0a7b45c';
        let y=256;
        while(y<327) {
          const sz=2+r()*13, end=Math.min(328,y+sz), u=(y-256)/72,v=(end-256)/72, sx0=sx+(ex-sx)*u, sx1=sx+(ex-sx)*v;
          rtPoly(gg,[sx0,y,sx0+1.6+u,y,sx1+1.6+v,end,sx1,end],lineCol);
          y=end+1+r()*5;
        }
      }
      for(let x=0;x<640;x+=21) { R2(gg,x,340,11,2,'#d89b644a'); R2(gg,x+2,340,2,.8,'#2d2736'); R2(gg,x,342,11,2,'#090d17'); }
      for(let k=0;k<46;k++){
        const x=r()*640,y=266+r()*83,w=3+r()*17; R2(gg,x,y,w,1,r()<.5?'#07081188':'#726f8660');
        if(k%3===0) R2(gg,x+3,y+1,w*.54,1,'#07081188');
      }
      for(const [x,y] of [[45,288],[96,317],[424,319],[579,283]]) {
        R2(gg,x-12,y,31,2,'#0b101880'); R2(gg,x-8,y+2,23,3,'#0f111caa'); R2(gg,x-3,y+5,16,1,'#53517477');
      }
      for(const [x,y] of [[40,252],[74,268],[470,307],[485,312]]){
        R2(gg,x-8,y,17,3,'#121221');R2(gg,x-3,y-9,7,9,'#a25542');R2(gg,x-1,y-13,3,12,'#dc8159');R2(gg,x-3,y-7,6,2,'#d7c8ac');
      }
      for(let i=0;i<3;i++){R2(gg,415,242-i*6,20,5,'#10121d');R2(gg,416,242-i*6,17,1,'#534957');}
      R2(gg,424,227,4,2,'#938174');
      const pools=[[95,'255,172,90'],[309,'255,143,95'],[527,'255,147,85'],[250,'91,238,233'],[380,'255,84,157']];
      if(!d) for (const [x,c] of pools) {
        NI.kit.glow(gg,x,255,140,c,.33,.15); NI.kit.glow(gg,x+4,298,114,c,.18,.13);
        for(let k=0;k<30;k++){const ww=6+r()*38, yy=240+r()*96, xx=x-95+r()*175;R2(gg,xx,yy,ww,1,`rgba(${c},${.02+r()*.10})`);}
      }
      // Pozzanghere tratteggiate: il riflesso vive sul suolo, prima di auto e personaggi.
      if(!d) for(const [x,y,w,c] of [[284,334,70,'#a16c7255'],[88,321,55,'#b47a8766'],[407,268,51,'#8fd4b733'],[550,265,54,'#eea66465']]){
        rtPoly(gg,[x-w/2,y,x-w/5,y-2,x+w/4,y-1,x+w/2,y+2,x+w/3,y+4,x-w/3,y+4],'#1714218e');
        for(let z=0;z<9;z++){const xx=x-w*.4+r()*w*.65;R2(gg,xx,y-1+r()*4,2+r()*w*.19,.65,c);}
      }
      // Lampade al sodio: il braccio sporge in prospettiva, con plinto e sportello.
      for (const lx of [91, 554]) {
        const arm=lx<300?1:-1, head=lx+arm*11;
        rtPoly(gg,[lx-4,234,lx+6,234,lx+5,230,lx-3,230],'#41414f');
        R2(gg,lx,61,3,171,'#272a3b'); R2(gg,lx+.5,62,.7,165,'#77747f');
        R2(gg,lx-.3,198,3.8,11,'#232638');R2(gg,lx+.4,200,.7,7,'#676977');
        rtLine(gg,[lx+1,65,lx+1,54,lx+arm*5,49,head,49],'#252533',3);
        rtLine(gg,[lx,63,lx,54,lx+arm*5,48.5,head,48.5],'#6b6071',.8);
        rtPoly(gg,[head-10,46,head+8,46,head+12,49,head+10,53,head-12,53,head-13,50],'#252938','#111723',.8);
        R2(gg,head-9,51,17,1.5,d?'#ac8d74':'#ffe6ad');R2(gg,head-9,53,17,.6,d?'#8f7975':'#eaa974');
        if(!d) { NI.kit.cone(gg, head, 54, 17, 151, 196, '255,174,92', .19);
          NI.kit.glow(gg,head,53,24,'255,187,115',.34); }
      }
      // Scolo e bulloni a livello del suolo, scalati in funzione della distanza.
      for(const [x,y,w] of [[169,248,17],[493,302,32],[114,327,38]]) {
        rtPoly(gg,[x,y,x+w,y-1,x+w+3,y+4,x-2,y+5],'#11131e','#675760',.6);
        for(let dx=2;dx<w;dx+=3) rtLine(gg,[x+dx,y+.2,x+dx-1,y+4],'#5d505b',.65);
        R2(gg,x-1,y,1,1,'#a38b7b'); R2(gg,x+w,y-1,1,1,'#887477');
      }
      rtPoly(gg,[118,320,123,319,126,320.5,123,322,118,322],'#a897786e');
      rtPoly(gg,[539,284,545,282,547,285,541,286],'#aa99875a');
      rtVan(gg,d);
    },
    dyn(gg, t, S) {
      const A = live()?.animation, now = performance.now() / 1000;
      const a = A && now - A.t0 < DUR[A.tipo] ? A : null, at = a ? now - a.t0 : 0;
      const d = S.day, stk = live(), on = !d && (pocoMoto?.matches || Math.sin(t * 5) > -0.992);
      const ms = now*1000;
      const eventi=!pocoMoto?.matches;
      const art = piazzalePremium(d);
      if (art) {
        gg.imageSmoothingEnabled = false; gg.drawImage(art,0,0,640,360); insegnaPremium(gg,eventi?t:0,d);
        // Il vapore si muove dal banco, la luce sulle pozzanghere resta in basso.
        if(eventi) {
          for(let k=0;k<6;k++){
            const p=(t*.24+k*.22)%1, xx=535+p*10+Math.sin(k*2+p*4)*6, yy=213-29*p;
            NI.kit.glow(gg,xx,yy,2+8*p,'224,182,155',.075*Math.sin(Math.PI*p),1.35);
          }
          if(!d) for(let k=0;k<6;k++){
            const aa=.13+.075*Math.sin(t*.92+k*1.6); R2(gg,291+k*13,256+k*4,5+k,0.5,`rgba(255,180,118,${aa})`);
          }
        }
      }
      else {
      // Cassone dell'insegna con staffe, montanti, fili scoperti e viti.
      const power = d ? .17 : (on ? 1 : .58);
      rtLine(gg,[219,125,203,138,201,158,197,174,197,216],'#141724',1.8);
      rtLine(gg,[219,125,203,138,201,158,197,174,197,216],'#52606d',.5);
      for(const x of [221,399]) {R2(gg,x,117,6,36,'#232938');R2(gg,x,119,1,29,'#776674');R2(gg,x-2,149,10,3,'#211d29');}
      rtPoly(gg,[212,91,414,91,421,97,420,129,413,136,208,135,205,130,206,97],'#151725','#10121c',1.5);
      rtPoly(gg,[212,95,411,95,416,100,415,127,411,131,213,131,210,127,210,100],'#303344','#4e4353',.8);
      rtPoly(gg,[217,100,410,100,412,104,412,126,217,126,215,123,215,104],'#131a28');
      rtLine(gg,[215,100,409,100,413,103],'#81808b77',.6);
      rtLine(gg,[219,127,408,127],'#363044',1);
      for(const x of [211,415]) for(const y of [98,128]) {R2(gg,x-1,y,2,2,'#766777');R2(gg,x-1,y,1,.65,'#ae9298');}
      px5(gg, 'RITROVO', 314, 119, 26, on ? '#ccecb3' : '#a2bb91', on);
      px5(gg, 'NOTTURNO', 314, 141, 10, d ? '#8b5964' : '#fb77a5', !d);
      if(!d) {
        for(let x=254;x<390;x+=26) NI.kit.glow(gg,x,126,31,'190,235,154',power*.20,.52);
        NI.kit.glow(gg,314,141,56,'245,104,166',.16,.19);
      }
      }
      const v = NR().view2d, ids = stk?.ospiti || [];
      const base = 307, MX = 358;
      // la sfida: semaforo, poi le due auto partono verso destra; chi vince esce prima
      if (a && a.tipo === 'sfida' && v && v.trafficSprite) {
        const verde = 1.9, dt = Math.max(0, at - verde);
        const vm = a.esito ? 1 : 0.8, vr = a.esito ? 0.8 : 1;   // accelerazione relativa
        const sp = (k) => 60 * k * dt * dt;
        // La gara conserva tempi e risultati; usa lo stesso semaforo disegnato dell’allenamento.
        if (at <= 3.4) alberoLuci(gg,300,145,[...Array.from({length:3},(_,i)=>at>=0.45+i*.45&&at<verde),at>=verde,false]);
        if (a.id) auto2(gg, v, a.id, MX - 40 + sp(vr), base - 26, 0.95, null, t, !!art && !d);   // l'avversario nella fila dietro
        mia(gg, S, MX, base, sp(vm), dt > 0 && dt < 0.4 ? -1 : 0, !!art && !d);
        // fumo delle gomme alla partenza
        if (dt > 0 && dt < 1.2) for (let k = 0; k < 6; k++) { const q = (dt * 3 + k * 0.17) % 1; gg.globalAlpha = 0.35 * (1 - q); gg.fillStyle = '#c8ccd4'; gg.beginPath(); gg.arc(MX - 95 + sp(vm) - q * 40, base - 6 - q * 18, 6 + q * 14, 0, 7); gg.fill(); } gg.globalAlpha = 1;
        if (at > 3.4) px5(gg, a.esito ? 'VINTO!' : 'PERSO', 300, 210, 34, a.esito ? '#3aff6a' : '#ff5a5a', true);
        return;
      }
      if (art && !d && typeof pgStanding === 'function') {
        const giu={pelle:1,capelli:'corti',capCol:1,testa:'berretto',testaCol:1,sopra:'giubbotto',sopraCol:1,barba:'no',occhiali:'no'};
        const man={pelle:2,capelli:'rasati',capCol:0,testa:'rovescio',testaCol:0,sopra:'felpa',sopraCol:4,barba:'corta',occhiali:'no'};
        gg.save();gg.filter='brightness(.72) saturate(.87)';
        const pase=eventi?(t+3)%14:0, vado=pase>5&&pase<9, dir=pase<9?1:-1;
        const desloc=pase<5?0:pase<9?(pase-5)*10:pase<12?40:Math.max(0,40-(pase-12)*20);
        pgStanding(gg, 165+desloc, 245, .57, t*dir, vado, giu, .13, t, vado||pase>12?'walk':'phone');
        pgStanding(gg, 443, 242, .53, 0, false, man, .09, t+.65, a?.tipo==='fari' && at>1.25?'wave':'pockets');
        gg.restore();
      }
      const guest = ids[stk?.guest || 0], look = a?.tipo === 'ospite';
      if (look && !d) { NI.kit.glow(gg, 203, 289, 100, '110,251,242', .45, .29); NI.kit.cone(gg, 216, 151, 12, 148, 143, '131,244,242', .27); }
      const ospite = v?.trafficSprite && guest && !d ? auto2(gg, v, guest, 205, 283, look ? 1.12 : 1.04, look ? '#77f1ea' : '#ca83e9', t, !!art && !d) : null;
      if (v?.trafficSprite && ids.length > 1 && !d && stk) auto2(gg, v, ids[(stk.guest + 1) % ids.length], 466, 261, 0.68, null, t, !!art && !d);
      let shake = 0; if (eventi && a?.tipo === 'suono') shake = Math.sin(at * 70) * (at < 2.6 ? 0.8 : 0);
      const gesta=stk?.gesto, age=gesta?(ms-gesta.t)/1000:10;
      let passo=0;
      if(eventi && age < 1.1 && gesta.partenza==='fatto'){passo=8*Math.sin(age*Math.PI/1.1);shake-=Math.sin(age*Math.PI/1.1)*.7;}

      if (!d) NI.kit.glow(gg, MX, base, 101, '116,220,221', .22, .13);
      if (look) px5(gg, tr('Auto ospite').toUpperCase(), 208, 205, 12, '#aaffec', true);
      // la gente attorno: con la prova si gira verso la tua auto
      if (!d && typeof pgStanding === 'function') {
        const L1 = { pelle: 1, capelli: 'rasati', capCol: 0, testa: 'rovescio', testaCol: 3, sopra: 'felpa', sopraCol: 4, barba: 'corta', occhiali: 'no' };
        const L2 = { pelle: 3, capelli: 'ricci', capCol: 1, testa: 'niente', testaCol: 0, sopra: 'pelle', sopraCol: 0, barba: 'no', occhiali: 'no' };
        const gira = !!a;
        pgStanding(gg, 264, 288, 0.78, 0, false, L1, 0.2, t, gira ? (a.tipo === 'look' ? 'phone' : 'wave') : 'pockets');
        pgStanding(gg, 282, 286, 0.68, 0, false, L2, 0.2, t + 1.3, gira ? 'phone' : 'phone');
      }
      if (stk?.tab==='semaforo') semaforoPiazzale(gg,stk.pratica,ms);
      const M = mia(gg, S, MX, base, passo, Math.round(shake), !!art && !d);
      if(a?.tipo==='foto')corniceFoto(gg,at);
      if(a?.tipo==='fari' && !d) {
        const mio=eventi?Math.max(lampo(at,.10),lampo(at,.52)):at<.65?.54:0;
        const risposta=eventi?Math.max(lampo(at,1.10),lampo(at,1.51)):at>1.05&&at<1.6?.5:0;
        if(M)rtFaro(gg,M.x0+M.w-4,M.y+M.h*.62,mio);
        if(ospite)rtFaro(gg,ospite.x0+ospite.w-4,ospite.y+ospite.h*.58,risposta);
      }
      if (!a || !M) return;
      if (a.tipo === 'suono') {
        // scoppi dal terminale (dietro, a sinistra) e fumo; la scritta sopra
        const ex = M.x0 + 4, ey = M.y + M.h - 10, botti = a.quiet ? 0 : 2 + a.esito * 2;
        for (let k = 0; k < botti; k++) { const t0 = 0.25 + k * (2.4 / botti), q = (at - t0) / 0.35; if (q < 0 || q > 1) continue;
          gg.save(); gg.globalCompositeOperation = 'lighter'; const r = 6 + q * (10 + a.esito * 4); const fg = gg.createRadialGradient(ex - r * 0.6, ey, 1, ex - r * 0.6, ey, r);
          fg.addColorStop(0, `rgba(255,240,180,${1 - q})`); fg.addColorStop(0.4, `rgba(255,140,40,${0.9 * (1 - q)})`); fg.addColorStop(1, 'rgba(255,60,20,0)'); gg.fillStyle = fg; gg.fillRect(ex - r * 1.6 - 2, ey - r, r * 2, r * 2); gg.restore(); }
        for (let k = 0; k < 5; k++) { const q = ((at * 0.8 + k * 0.2) % 1); gg.globalAlpha = 0.25 * (1 - q) * Math.min(1, at); gg.fillStyle = '#9aa0aa'; gg.beginPath(); gg.arc(ex - 10 - q * 50, ey - q * 22, 4 + q * 12, 0, 7); gg.fill(); } gg.globalAlpha = 1;
        if (at > 0.3) px5(gg, a.quiet ? 'VRUM' : (['VRAM!', 'VRAAAM!', 'VRAAAAAM!', 'BRAAAAP!'][a.esito] || 'VRAM!'), M.x0 + M.w / 2, M.y - 18 - Math.sin(at * 6) * 2, 18 + a.esito * 3, '#ffd23f', true);
      } else if (a.tipo === 'look') {
        // flash dei telefoni e scintille sulla carrozzeria
        const quanti = 2 + a.esito * 3;
        for (let k = 0; k < quanti; k++) { const t0 = 0.2 + Street2D.rnd(k * 9 + 1) * 2.4, q = (at - t0) / 0.18; if (q < 0 || q > 1) continue;
          const fx = 200 + Street2D.rnd(k * 5 + 2) * 120, fy = 240 + Street2D.rnd(k * 7 + 3) * 40; gg.save(); gg.globalCompositeOperation = 'lighter'; const lg = gg.createRadialGradient(fx, fy, 1, fx, fy, 40); lg.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - q)})`); lg.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = lg; gg.fillRect(fx - 40, fy - 40, 80, 80); gg.restore(); }
        for (let k = 0; k < 4 + a.esito * 2; k++) { const ph = (at * 1.6 + Street2D.rnd(k * 3 + 7)) % 1; stella(gg, M.x0 + 10 + Street2D.rnd(k * 11 + 5) * (M.w - 20), M.y + 4 + Street2D.rnd(k * 13 + 6) * (M.h * 0.6), 2 + 3 * Math.sin(ph * Math.PI), Math.sin(ph * Math.PI)); }
        if (a.esito >= 2 && at > 0.5) px5(gg, a.esito >= 3 ? 'WOOOW!' : 'OOH!', M.x0 + M.w / 2, M.y - 18, 20, '#7cf0ff', true);
      }
    },
    hot: [
      { x: 405, y: 242, w: 40, h: 63, label: 'Lampeggia', go: () => { if(G()?.rtNotte()) { view('piazzale'); live()?.fari(); } } },
      { x: 138, y: 233, w: 142, h: 58, label: 'Piazzale', go: () => view('piazzale') },
      { x: 287, y: 246, w: 147, h: 78, label: 'Prove', go: () => view('prove') },
      { x: 492, y: 181, w: 126, h: 71, label: 'Furgoncino', go: () => view('food') },
    ],
  };
})();
