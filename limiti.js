// ============================================================================
//  Night Run · Limiti variabili dell'autostrada (dopo polizia.js, v0.273)
//  Prima il limite era 130 ovunque. Ora l'autostrada è a tratti, sempre uguali per ogni partita (dipendono dal km):
//    · LIBERO (niente limite, come l'Autobahn): 4-7 km, il pezzo più lungo. Circa un terzo della strada.
//    · 150 e 160: 2-6 km, l'autostrada «veloce».
//    · 130: 2-3,5 km, l'autostrada normale (anche i primi 6 km del viaggio, quelli del tutorial).
//    · LAVORI a 80: 500 m - 1 km, con 400 m a 110 prima se arrivi da un tratto veloce. Coni e lampeggiante sul ciglio.
//  Sopra il piano: davanti a un incidente, a un posto di controllo della polizia o a un posto di blocco, 80 da
//  500 m prima a 100 m dopo, qualunque sia il tratto.
//  Il limite vale per tutto: multe (`speedFine(kmh, lim)` di game.js), volanti, autovelox, Tutor, posti di controllo,
//  contachilometri (cartello a sinistra) e contachilometri digitale. Niente limite = niente multa di velocità.
//  Il traffico nei tratti a 80/110 rallenta (`limVMax`, letto da trafficAccel in game.js).
//  Cartelli sulla strada a ogni cambio (`limsign`), avviso in alto. Piano puro: `limPiano`, `limTratto(x)`.
// ============================================================================
const LIM = {
  base: { km: 6, v: 130 },                 // l'inizio del viaggio: 130 fisso
  tipi: [                                  // tipo, limite, lunghezza [min, max] in m, peso
    { id: 'libero', v: null, len: [4000, 7000], w: 24 },
    { id: 'v150', v: 150, len: [3000, 6000], w: 24 },
    { id: 'v160', v: 160, len: [2000, 4000], w: 12 },
    { id: 'v130', v: 130, len: [2000, 3500], w: 20 },
    { id: 'lavori', v: 80, len: [500, 1000], w: 14 },
  ],
  rientro: { v: 110, len: 400 },           // prima dei lavori, se arrivi da più di 110
  pericolo: { v: 80, prima: 500, dopo: 100 },   // incidente, controllo, posto di blocco
  cartello: 0,                             // il cartello sta all'inizio del tratto
  preavviso: 1300,                         // a che distanza compaiono i cartelli sulla strada
  coni: 55,                                // m tra un cono e l'altro nei lavori
  trafficoK: 1.08,                         // il traffico nei tratti lenti va al limite +8 %
};

function limRnd(n) { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }

// il piano dei tratti fino almeno a `fino` metri: [{ a, b, v, id }] (v null = libero)
const LIM_CACHE = [];
function limPiano(fino) {
  const P = LIM_CACHE;
  if (!P.length) P.push({ a: 0, b: LIM.base.km * 1000, v: LIM.base.v, id: 'base' });
  let n = P.length;
  while (P[P.length - 1].b < fino) {
    const last = P[P.length - 1], prevId = last.id === 'rientro' ? 'x' : last.id;
    const ok = LIM.tipi.filter((t) => t.id !== prevId && !(t.id === 'lavori' && last.id === 'base'));
    let r = limRnd(n * 7.13 + 1) * ok.reduce((s, t) => s + t.w, 0), T = ok[0];
    for (const t of ok) { r -= t.w; if (r <= 0) { T = t; break; } }
    const len = Math.round((T.len[0] + limRnd(n * 3.71 + 2) * (T.len[1] - T.len[0])) / 100) * 100;
    if (T.id === 'lavori' && (last.v === null || last.v > LIM.rientro.v)) {
      P.push({ a: last.b, b: last.b + LIM.rientro.len, v: LIM.rientro.v, id: 'rientro' });
    }
    const a = P[P.length - 1].b;
    P.push({ a, b: a + len, v: T.v, id: T.id });
    n++;
  }
  return P;
}
// il tratto al metro x
function limTratto(x) {
  const P = limPiano(Math.max(0, x) + 1);
  let lo = 0, hi = P.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (P[m].b <= x) lo = m + 1; else hi = m; }
  return P[lo];
}
const limTesto = (v) => (v === null ? 'LIBERO' : String(v));

if (typeof window !== 'undefined') Object.assign(window, { LIM, limPiano, limTratto, limRnd });

// ---------------------------------------------------------------- logica sul gioco
(function limLogica() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  // incidente, controllo o posto di blocco vicino al metro x?
  P.limPericolo = function (x) {
    const L = LIM.pericolo;
    for (const e of this.ents || []) {
      if (!e.hazard || !e.still) continue;
      if (x > e.x - L.prima && x < e.x + L.dopo) return { v: L.v, id: e.kind === 'police' ? 'controllo' : 'incidente', a: e.x - L.prima, b: e.x + L.dopo };
    }
    const B = this.pol && this.pol.block;
    if (B && x > B.x - L.prima && x < B.x + L.dopo) return { v: L.v, id: 'blocco', a: B.x - L.prima, b: B.x + L.dopo };
    return null;
  };
  P.limInfo = function (x = this.s.dist) { return this.limPericolo(x) || limTratto(x); };
  P.speedLimit = function (x) { return this.limInfo(x === undefined ? this.s.dist : x).v; };
  // il limite più basso tra due punti (Tutor: media su tutto il tratto)
  P.speedLimitTra = function (a, b) {
    let m; for (let x = a; x <= b; x += 50) { const v = this.speedLimit(x); if (v !== null && (m === undefined || v < m)) m = v; }
    return m === undefined ? null : m;
  };
  // il traffico nei tratti lenti
  P.limVMax = function (x) { const v = this.speedLimit(x); return v !== null && v <= 110 ? v / 3.6 * LIM.trafficoK : Infinity; };

  const up = P.update;
  P.update = function (dt) {
    const r = up.call(this, dt);
    if (this.inside || !this.s) return r;
    const d = this.s.dist, I = this.limInfo(d), S = this._lim || (this._lim = { id: null, v: undefined, fino: 0 });
    // avviso quando cambia
    const key = I.id + ':' + I.v + ':' + Math.round(I.a);
    if (S.key !== key) {
      const prima = S.v; S.key = key; S.v = I.v; S.cambio = performance && performance.now ? performance.now() : 0;
      if (prima !== undefined && prima !== I.v && this.say) {
        const perche = { lavori: ' · lavori in corso', rientro: ' · lavori più avanti', incidente: ' · incidente', controllo: ' · controllo della polizia', blocco: ' · posto di blocco' }[I.id] || '';
        this.say(I.v === null ? 'Fine dei limiti: autostrada libera' : `Limite ${I.v} km/h${perche}`, I.v !== null && I.v <= 110 ? 'police' : 'info');
      }
    }
    // un salto di strada (traino, «Vai a») o la strada svuotata: i cartelli si rimettono da qui
    if (S.d0 === undefined || Math.abs(d - S.d0) > 200 || !this.ents.some((e) => e.kind === 'limsign' || e.kind === 'limcono')) { if (S.d0 === undefined || Math.abs(d - S.d0) > 200) S.fino = Math.min(S.fino, d - 400); }
    S.d0 = d;
    // cartelli e cantieri sulla strada, quando si avvicinano
    if (S.fino < d + LIM.preavviso) {
      const da = Math.max(S.fino, d), a = d + LIM.preavviso;
      for (const T of limPiano(a)) {
        if (T.a <= da || T.a > a || T.a < 50 || this.ents.some((e) => e.kind === 'limsign' && e.x === T.a + LIM.cartello)) continue;
        this.ents.push({ id: this.id++, kind: 'limsign', lane: 0, x: T.a + LIM.cartello, v: 0, lim: T.v, why: T.id, keep: true });
        if (T.id === 'lavori') for (let x = T.a + 20; x < T.b; x += LIM.coni) this.ents.push({ id: this.id++, kind: 'limcono', lane: 0, x, v: 0, keep: true, primo: x === T.a + 20 });
      }
      S.fino = a;
    }
    return r;
  };
})();

// ---------------------------------------------------------------- disegno: cartelli e coni (solo nel browser)
(function limDisegno() {
  if (typeof Street2D === 'undefined') return;
  const S = Street2D.prototype, prev = S.drawTripEnt;
  S.drawTripEnt = function (g, e, x, st) {
    if (e.kind !== 'limsign' && e.kind !== 'limcono') return prev ? prev.call(this, g, e, x, st) : false;
    const C = this.C, X = Math.round(x), t = this.st.t;
    if (e.kind === 'limcono') {                       // cono arancione a strisce sul ciglio lontano; il primo col lampeggiante giallo
      const y = 228;
      g.fillStyle = C.ink; g.beginPath(); g.moveTo(X - 4, y + 1); g.lineTo(X + 4, y + 1); g.lineTo(X + 1, y - 9); g.lineTo(X - 1, y - 9); g.fill();
      g.fillStyle = '#ff6a1a'; g.beginPath(); g.moveTo(X - 3, y); g.lineTo(X + 3, y); g.lineTo(X + 0.5, y - 8); g.lineTo(X - 0.5, y - 8); g.fill();
      g.fillStyle = '#f4f1e6'; g.fillRect(X - 2, y - 5, 4, 1.5);
      g.fillStyle = C.ink; g.fillRect(X - 5, y, 10, 2);
      if (e.primo) {
        const on = Math.floor(t * 2.4) % 2 === 0;
        g.fillStyle = C.ink; g.fillRect(X + 6, y - 18, 7, 19); g.fillStyle = '#3a3a40'; g.fillRect(X + 7, y - 17, 5, 17);
        g.fillStyle = on ? '#ffd23f' : '#6a5a20'; g.fillRect(X + 7, y - 17, 5, 4);
        if (on && this.lightAdd) this.lightAdd(X + 9, y - 15, 50, 34, '255,200,60', 0.5);
      }
      return true;
    }
    // cartello rotondo sul palo: limite (bordo rosso), fine dei limiti (bianco con le righe nere); fondo giallo nei lavori
    const r = 12, cy = 194, bottom = 228, giallo = e.why === 'lavori' || e.why === 'rientro';
    g.fillStyle = C.ink; g.fillRect(X - 2, cy, 4, bottom - cy);
    g.fillStyle = '#8a9099'; g.fillRect(X - 1, cy, 2, bottom - cy);
    g.fillStyle = C.ink; g.beginPath(); g.arc(X, cy, r + 1, 0, Math.PI * 2); g.fill();
    g.fillStyle = giallo ? '#f2c230' : '#f4f1e6'; g.beginPath(); g.arc(X, cy, r, 0, Math.PI * 2); g.fill();
    if (e.lim === null) {
      g.save(); g.beginPath(); g.arc(X, cy, r - 1, 0, Math.PI * 2); g.clip();
      g.strokeStyle = '#2a2a30'; g.lineWidth = 1;
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(X - r + k * 3.2, cy + r); g.lineTo(X + r + k * 3.2, cy - r); g.stroke(); }
      g.restore();
    } else {
      g.strokeStyle = '#d8282b'; g.lineWidth = 3; g.beginPath(); g.arc(X, cy, r - 1.5, 0, Math.PI * 2); g.stroke();
      const s = String(e.lim); this.text(g, s, X - Math.round(this.textW(s) / 2), cy - 2, '#141414');
    }
    // targhetta sotto: perché
    const tg = { lavori: 'LAVORI', rientro: 'LAVORI 400 M', libero: 'LIBERO' }[e.why];
    if (tg) {
      const w = this.textW(tg) + 6, ty = cy + r + 4;
      g.fillStyle = C.ink; g.fillRect(X - w / 2 - 1, ty - 1, w + 2, 9);
      g.fillStyle = giallo ? '#f2c230' : '#1d4fa8'; g.fillRect(X - w / 2, ty, w, 7);
      this.text(g, tg, X - Math.round(this.textW(tg) / 2), ty + 1, giallo ? '#141414' : '#f4f1e6');
    }
    if (this.lightAdd) this.lightAdd(X, cy, 60, 40, '255,240,220', 0.22);
    return true;
  };
})();

if (typeof module !== 'undefined') module.exports = { LIM, limPiano, limTratto, limRnd };
