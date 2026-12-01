// ============================================================================
//  Night Run · L'entrata nei locali, nel 2D (dopo street2d.js)
//  Ogni locale ha il suo posto auto accanto alla porta (`GAME_POSTI` in game.js, con le strisce per terra; al
//  benzinaio è la pompa). L'auto si ferma qualche metro prima e da lì entra nel posto come una manovra vera: avanti o
//  in retro, attraversando le corsie se serve, con le ruote che girano. Poi il protagonista scende, va a piedi fino
//  alla porta ed entra; lo schermo si scurisce e si apre l'interno. Uscendo il contrario: esce dalla porta, torna
//  all'auto, sale, e l'auto scende dal posto in avanti fino alla corsia di destra. U durante la camminata la salta.
//  Tempi in `GAME_ENT`, posti e porte in `GAME_POSTI` (game.js); i tempi di ogni entrata in `inside.dur`/`durOut`.
//  L'inquadratura resta sulla facciata per tutta la manovra (`camHold`, solo durante la manovra). Il protagonista è
//  quello dell'editor (`pgStanding` di personaggio.js); mentre è a piedi il posto di guida resta vuoto.
// ============================================================================
(() => {
  if (typeof Street2D === 'undefined') return;
  const P = Street2D.prototype;
  const cl = (x) => Math.max(0, Math.min(1, x));
  const ez = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
  const E = () => (typeof GAME_ENT !== 'undefined' ? GAME_ENT : { drive: 1.9, getOut: 0.5, walkV: 1.5, door: 0.35, dark: 0.45, getIn: 0.4, back: 1.5 });
  const Z3 = () => (typeof GAME_LANE_Z !== 'undefined' ? GAME_LANE_Z[3] : 0);
  const LIFT = (IN) => (IN.id === 'fuel' ? 10 : 14);       // pixel tra la corsia di destra e il posto auto
  const GY = 216;                                          // dove poggiano le facciate (locali2d.js): lì c'è la porta
  const GAR = { su: 12, attesa: 0.3 };                     // officina: quanto sale l'auto entrando dal portone (pixel) e dopo quanto riesce (s)
  const ENT_BUIO = 0.38, ENT_FERMO = 0.7;                   // penombra del passaggio e secondi di strada ferma sotto l'interno che entra (v0.188)

  // i momenti dell'entrata e dell'uscita (secondi dall'inizio della fase)
  const tl = (IN) => {
    const e = E(), w = IN.walk || 0;
    if (IN.phase === 'in') { const a = IN.drive || e.drive, b = a + e.getOut, c = b + w, d = c + e.door; return { a, b, c, d, end: IN.dur || d + e.dark }; }
    const b = 0.35, c = b + w, d = c + e.getIn; return { a: 0, b, c, d, end: IN.durOut || d + e.back };
  };

  // l'auto: posizione nel mondo (metri), salita verso il posto (pixel), corsia (z)
  P.entWhere = function (IN, dist) {
    const L = LIFT(IN), T = tl(IN), e = E();
    if (IN.phase === 'in') {
      const x0 = IN.x + (IN.from ?? dist - IN.x), x1 = IN.x + (IN.park ?? 0);
      const u = ez(IN.t / (IN.drive || e.drive)), z3 = Z3();
      // da un'altra corsia: prima attraversa le corsie fino a quella di destra, poi sale nel posto
      const z0 = IN.z0 ?? z3, far = cl(Math.abs(z0 - z3) / 7), l0 = 0.12 + 0.3 * far;
      const w = { x: x0 + (x1 - x0) * u, lift: L * ez((u - l0) / (1 - l0)), z: z0 + (z3 - z0) * ez(u / (0.25 + 0.4 * far)) };
      // in officina (v0.189): dal posto davanti al portone l'auto sale verso il fondo (la prospettiva la rimpicciolisce) e sparisce dentro
      if (IN.garage && IN.t > T.a) { const q = cl((IN.t - T.a) / Math.max(0.3, T.end - T.a - 0.35)); w.lift = L + GAR.su * ez(q); w.a = 1 - ez((q - 0.35) / 0.65); }
      return w;
    }
    if (IN.phase === 'out') {
      const x0 = IN.outFrom ?? IN.x, x1 = IN.outTo ?? dist;
      if (IN.garage && IN.t < T.d) { const q = ez(cl((IN.t - GAR.attesa) / Math.max(0.2, T.d - GAR.attesa))); return { x: x0, lift: L + GAR.su * (1 - q), a: ez(q / 0.6) }; }   // esce dal portone
      const u = ez((IN.t - T.d) / (T.end - T.d));
      return { x: x0 + (x1 - x0) * u, lift: L * (1 - ez(u / 0.8)) };     // scende presto e si raddrizza in corsia
    }
    if (IN.garage && IN.phase === 'shop') return { x: IN.x + (IN.park ?? 0), lift: L + GAR.su, a: 0 };
    return { x: IN.x + (IN.park ?? 0), lift: L };
  };

  // il protagonista a piedi: posizione (metri), avanzamento verso la porta (0 accanto all'auto, 1 alla porta), trasparenza
  P.entMan = function (IN) {
    if (!IN || !IN.dur || IN.garage || (IN.phase !== 'in' && IN.phase !== 'out')) return null;   // in officina resta in macchina
    const T = tl(IN), t = IN.t, car = IN.x + (IN.park ?? 0) + 0.3, door = IN.x + (IN.door ?? IN.park ?? 0), w = IN.walk || 0;
    const at = (f) => car + (door - car) * f;
    if (IN.phase === 'in') {
      if (t < T.a || t >= T.d) return null;
      if (t < T.b) return { x: car, f: 0, a: cl((t - T.a) / (T.b - T.a) * 1.6), walk: false, dir: Math.sign(door - car) || 1 };   // scende
      if (t < T.c) { const f = w > 0 ? (t - T.b) / w : 1; return { x: at(f), f, a: 1, walk: true, dir: Math.sign(door - car) || 1, ph: Math.abs(door - car) * f / 1.1 }; }
      return { x: door, f: 1, a: 1 - cl((t - T.c) / (T.d - T.c)), walk: false, dir: 1, inDoor: cl((t - T.c) / (T.d - T.c)) };       // entra
    }
    if (t >= T.d) return null;
    if (t < T.b) return { x: door, f: 1, a: cl(t / T.b), walk: false, dir: Math.sign(car - door) || -1 };                              // esce dalla porta
    if (t < T.c) { const f = 1 - (w > 0 ? (t - T.b) / w : 1); return { x: at(f), f, a: 1, walk: true, dir: Math.sign(car - door) || -1, ph: Math.abs(door - car) * (1 - f) / 1.1 }; }
    return { x: car, f: 0, a: 1 - cl((t - T.c) / (T.d - T.c) * 1.4), walk: false, dir: 1 };                                           // sale
  };

  // chiamata da street2d.js mentre disegna l'auto: spostamento sullo schermo, salita e trasparenza
  P.entPose = function (IN, wx, carX, dist) {
    const w = this.entWhere(IN, dist);
    // dove disegnare l'omino (lo disegna `present`, sopra all'auto): i piedi davanti all'auto, poi alla base della facciata
    const m = this.entMan(IN);
    this._entDoorX = wx(IN.x + (IN.door ?? IN.park ?? 0));
    if (m) {
      const y0 = this.laneY(this.st.lz) - w.lift;
      this._entMan = Object.assign(m, { sx: wx(m.x), sy: y0 + 3 + (GY + 1 - (y0 + 3)) * m.f });
    } else this._entMan = null;
    return { dx: Math.round(wx(w.x) - carX), lift: Math.round(w.lift), a: w.a ?? 1 };
  };

  // il posto di guida resta vuoto mentre il protagonista è a piedi
  const dd = P.drawDriver;
  if (dd) P.drawDriver = function (...a) { if (this._entOut || (a[0] && a[0].globalAlpha < 0.99)) return; return dd.apply(this, a); };   // sfuma con l'auto (officina)

  // le strisce del posto auto davanti a ogni locale (sopra la facciata, sotto l'auto)
  P.entStall = function (g, e, x) {
    const Pp = typeof GAME_POSTI !== 'undefined' && GAME_POSTI[e.id];
    if (!Pp || e.id === 'fuel' || !this.laneY || e.twin) return;   // la piazzetta (piazzetta.js) disegna le strisce di ognuno dei suoi due negozi
    const yb = 231, yt = 214, n = 1 - (this.day || 0) * 0.4;                    // sul marciapiede lontano (y 216-232), sotto le ruote
    // parcheggio a mano (v0.189): avvicinandosi piano nella corsia di destra le strisce diventano gialle, verdi quando l'auto è dentro
    const G = this._parkGuida, mio = G && Math.abs(G.x - e.x) < 1, tol = typeof GAME_PARK !== 'undefined' ? GAME_PARK.tol : 0.6;
    const col = mio && Math.abs(G.d) <= tol ? (G.fermo ? '120,255,150' : '160,255,170') : mio && Math.abs(G.d) <= 3 ? '255,206,90' : '226,228,236';
    g.fillStyle = `rgba(${col},${(mio ? 0.85 : 0.5) * n})`;
    for (const s of [-1, 1]) { const x0 = Math.round(x + ((Pp.park ?? 0) + s * 2.55) * 30); for (let yy = yt; yy <= yb; yy++) g.fillRect(x0 + Math.round((yb - yy) * 0.6), yy, 2, 1); }
    const xl = Math.round(x + ((Pp.park ?? 0) - 2.55) * 30) + 10, xr = Math.round(x + ((Pp.park ?? 0) + 2.55) * 30) + 10;
    g.fillRect(xl, yt, xr - xl, 1);                                               // riga di fondo
    if (this.text) this.text(g, 'P', Math.round(x + (Pp.park ?? 0) * 30) + 2, yb - 9, `rgba(${col},${(mio ? 0.8 : 0.4) * n})`);
    if (mio && Math.abs(G.d) <= tol && G.fermo && this.text) this.text(g, 'U', Math.round(x + (Pp.park ?? 0) * 30) + 2, yt - 8, `rgba(${col},${0.6 + 0.4 * Math.sin(performance.now() / 160)})`);
  };

  // ---- v0.188: la manovra viva. Suoni brevi fatti a codice (portiera, chiusura centralizzata, porta del locale) nel mix
  // del gioco (nightRun.audio: passano dal compressore e dal volume); luci dell'auto comandate qui (freccia, stop,
  // retromarcia, lampeggio della chiusura) attraverso lo stato di render `s`; motore spento davvero da parcheggiati
  // (tranne da Luca, dove serve acceso per i rulli) e riavviato con l'avviamento vero quando si risale.
  const ENT_SUONI = { portaAuto: 0.5, chiusura: 0.32, porta: 0.4 };
  const suono = (tipo, IN) => {
    const au = window.nightRun && window.nightRun.audio, c = au && au.ctx; if (!c || c.state !== 'running') return;
    try {
      const out = c.createGain(); out.connect(au.comp || c.destination);
      const t = c.currentTime;
      const rumore = (dur, f, q, vol, t0 = 0, tipoF = 'bandpass') => {
        const n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        const src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); src.buffer = b; fl.type = tipoF; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol;
        src.connect(fl).connect(g).connect(out); src.start(t + t0);
      };
      const tono = (f, dur, vol, t0 = 0, tipoO = 'sine', f2) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = tipoO; o.frequency.setValueAtTime(f, t + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + t0 + dur);
        g.gain.setValueAtTime(0.0001, t + t0); g.gain.exponentialRampToValueAtTime(vol, t + t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + dur);
        o.connect(g).connect(out); o.start(t + t0); o.stop(t + t0 + dur + 0.02);
      };
      const V = ENT_SUONI;
      if (tipo === 'apri') { rumore(0.05, 2400, 3, 0.5 * V.portaAuto); rumore(0.09, 900, 1.5, 0.3 * V.portaAuto, 0.03); }                 // scatto della maniglia
      else if (tipo === 'chiudi') { tono(70, 0.16, 0.9 * V.portaAuto, 0, 'sine', 45); rumore(0.12, 380, 1, 0.7 * V.portaAuto); rumore(0.05, 2600, 4, 0.25 * V.portaAuto, 0.01); }   // TUNF
      else if (tipo === 'chiave') { tono(2350, 0.07, 0.5 * V.chiusura); tono(2350, 0.07, 0.5 * V.chiusura, 0.13); rumore(0.05, 1500, 2, 0.4 * V.chiusura, 0.02); }   // bip-bip e serrature
      else if (tipo === 'apriChiave') { tono(2350, 0.09, 0.5 * V.chiusura); rumore(0.05, 1500, 2, 0.4 * V.chiusura, 0.01); }
      else if (tipo === 'porta') {
        const id = IN && IN.id;
        if (id === 'fuel' || id === 'grill' || id === 'dealer') { tono(1320, 0.9, 0.22 * V.porta, 0, 'triangle'); tono(1047, 1.1, 0.2 * V.porta, 0.22, 'triangle'); }   // din-don della porta automatica
        else if (id === 'bar' || id === 'motel') { tono(2637, 0.5, 0.12 * V.porta, 0, 'triangle'); tono(3136, 0.45, 0.08 * V.porta, 0.05, 'triangle'); rumore(0.08, 1200, 1.2, 0.3 * V.porta, 0.02); }   // campanello sulla porta
        else { rumore(0.5, 520, 0.8, 0.5 * V.porta); tono(95, 0.35, 0.25 * V.porta, 0.05, 'sawtooth', 70); }                 // portone d'officina
      }
    } catch (e) { /* niente suono */ }
  };
  // i momenti di ogni entrata: una volta sola (IN._fatto), anche se un fotogramma salta
  const una = (IN, k, quando) => { const F = IN._fatto || (IN._fatto = {}); if (F[k] || !quando) return false; F[k] = true; return true; };
  P.entScena = function (IN, T, w, s, game, dt) {
    const t = IN.t, e = E(), sim = game && game.sim, NR = window.nightRun;
    const indietro = this._entX !== undefined && w.x < this._entX - 1e-4, avanti = this._entX !== undefined && w.x > this._entX + 1e-4;
    let segnale = false, frenoL = 0, lampo = null;
    this._entDoor = null;
    if (IN.garage) {
      // in officina si entra con l'auto: niente portiere né chiusura; il portone si richiude dietro e il motore si spegne dentro (non da Luca)
      if (IN.phase === 'in') {
        const u = t / (IN.drive || e.drive); segnale = u < 0.85; if (u > 0.62 && u < 1.05) frenoL = 1;
        if (una(IN, 'chiudi', t >= T.end - 0.3)) { IN.chiudi = true; suono('porta', IN); }
        if (una(IN, 'spento', t >= T.end - 0.25) && sim && sim.running && IN.id !== 'shop' && NR && NR.engineTap) { IN._spento = true; NR.engineTap(); }
      } else if (IN.phase === 'out') {
        if (una(IN, 'apriP', true)) { IN.chiudi = false; suono('porta', IN); }
        if (una(IN, 'avvia', true) && sim && !sim.running && (sim.fuel ?? 1) > 0 && IN.id !== 'shop') { IN._avvio = { t: 0, ok: 0 }; if (sim.gear !== 0) sim.shift(0); sim.setIgnition(true); sim.setStarter(true); }
        const A = IN._avvio; if (A && !A.fine) { A.t += dt; A.ok = sim.running ? A.ok + dt : 0; if (A.ok > 0.3 || A.t > 2.5) { A.fine = true; sim.setStarter(false); } }
        segnale = t > T.d - 0.2 && t < T.end - 0.3;
      }
    } else if (IN.phase === 'in') {
      const u = t / (IN.drive || e.drive);
      segnale = u < 0.85;                                                     // freccia mentre accosta
      if (u > 0.62 && u < 1.15) frenoL = 1;                                    // si ferma: stop accesi
      if (una(IN, 'spento', t >= T.a + 0.12) && sim && sim.running && IN.id !== 'shop' && NR && NR.engineTap) { IN._spento = true; NR.engineTap(); }
      if (una(IN, 'apri', t >= T.a + 0.08)) suono('apri');
      if (una(IN, 'chiudi', t >= T.b - 0.06)) suono('chiudi');
      const tk = T.b + 0.3; if (una(IN, 'chiave', t >= tk)) suono('chiave');
      if (t >= tk && t < tk + 0.42) lampo = (t - tk) % 0.21 < 0.11;               // due lampi delle frecce: chiusa
      // la porta del locale si apre quando arriva e la luce di dentro esce sul marciapiede
      const ap = cl((t - (T.c - 0.3)) / 0.3);
      if (ap > 0) { this._entDoor = { k: ap * (t > T.d ? 1 - cl((t - T.d) / 0.6) * 0.3 : 1) }; if (una(IN, 'porta', true)) suono('porta', IN); }
    } else if (IN.phase === 'out') {
      const cs = cl(1 - t / (T.b + 0.25)); if (cs > 0) this._entDoor = { k: cs };   // esce: la porta si richiude dietro di lui
      if (una(IN, 'portaO', t >= 0.02)) suono('porta', IN);
      const tk = T.b + (T.c - T.b) * 0.55; if (una(IN, 'apriChiave', t >= tk)) suono('apriChiave');
      if (t >= tk && t < tk + 0.2) lampo = true;                               // un lampo: aperta
      if (una(IN, 'apriO', t >= T.c)) suono('apri');
      if (una(IN, 'chiudiO', t >= T.d - 0.08)) suono('chiudi');
      // risale e mette in moto: chiave e motorino veri della fisica, in folle; il motorino resta finché il motore gira da 0,3 s
      // (poi la leva o il cambio rimettono la marcia da soli). Durante la manovra la leva è tenuta in D: engineTap rifiuterebbe
      if (una(IN, 'avvia', t >= T.c + 0.1) && sim && !sim.running && (sim.fuel ?? 1) > 0 && IN.id !== 'shop') { IN._avvio = { t: 0, ok: 0, g: sim.gear }; if (sim.gear !== 0) sim.shift(0); sim.setIgnition(true); sim.setStarter(true); }
      const A = IN._avvio;
      if (A && !A.fine) { A.t += dt; A.ok = sim.running ? A.ok + dt : 0; if (A.ok > 0.3 || A.t > 2.5) { A.fine = true; sim.setStarter(false); } }
      segnale = t > T.d - 0.2 && t < T.end - 0.3;                             // freccia per rientrare in corsia
    }
    // dentro lo stato di render: street2d.js disegna freccia, stop e retromarcia (le luci dei freni del pedale non contano qui)
    s.signal = segnale || lampo != null; if (lampo != null) s.blinkNow = lampo;
    s.brake = frenoL; s.rev = indietro && !avanti;
  };

  const up = P.update;
  P.update = function (dt, s, game) {
    // le strisce: aggancio a `drawTripPlace` al primo disegno, quando gli altri file l'hanno già avvolto (così è l'ultimo)
    if (!P._entStallOn && P.drawTripPlace) {
      P._entStallOn = true; const o = P.drawTripPlace;
      P.drawTripPlace = function (g, e, x, ...r) { const res = o.call(this, g, e, x, ...r); try { this.entStall(g, e, x); } catch (err) { /* niente strisce */ } return res; };
    }
    const IN = game && game.inside, man = IN && (IN.phase === 'in' || IN.phase === 'out');
    let hold = false;
    this._entMan = null;
    if (man) {
      const dist = game.s.dist, w = this.entWhere(IN, dist), st = this.st, T = tl(IN);
      // ruote che girano con la manovra (l'auto per la fisica è ferma)
      if (this._entX !== undefined && this._entIN === IN) st.spin = (st.spin || 0) + (w.x - this._entX) / 0.31;
      try { this.entScena(IN, T, w, s, game, dt); } catch (err) { /* la manovra resta muta */ }
      this._entX = w.x; this._entIN = IN;
      if (w.z !== undefined) { st.lz = w.z; st.lzV = 0; }                  // la corsia la tiene la manovra, non la molla del cambio corsia
      this._entOut = !!IN.dur && !IN.garage && (IN.phase === 'in' ? IN.t >= T.a + 0.15 : IN.t < T.d - 0.1);
      // inquadratura sulla facciata, come quando sei fermo davanti (stessa regola di street2d.js)
      if (!this.camHold) {
        const prev = st.cam, W = this.LW;
        this.camHold = (cam, d) => { const tg = Math.max(0.3, Math.min(0.5, 0.64 - (IN.x - d) * 30 / W)); return (prev ?? cam) + (tg - (prev ?? cam)) * Math.min(1, dt * 1.6); };
        hold = true;
      }
      const dk = E().dark;
      // v0.188: niente più nero pieno; si abbassa un poco la luce mentre la porta si chiude, l'interno arriva in dissolvenza
      this._entDark = IN.phase === 'in' ? ENT_BUIO * cl((IN.t - (T.end - dk)) / dk) : ENT_BUIO * (1 - cl(IN.t / 0.5));
    } else {
      // guida del parcheggio a mano: quanto manca al centro del posto del locale vicino (corsia di destra, piano)
      this._parkGuida = null;
      if (!IN && game && game.parkScarto && game.lane === 3 && Math.abs(game.sim.v) < 6) {
        const p = game.nearPlace && game.nearPlace();
        if (p && p.ok) { const d = game.parkScarto(p); if (d != null) this._parkGuida = { x: p.x, d, fermo: Math.abs(game.sim.v) < 0.6 }; }
      }
      this._entDark = 0; this._entDoor = null;
      this._entX = undefined; this._entOut = false;
      // appena dentro: la strada resta ferma com'era (ultimo fotogramma, già in penombra) e l'interno ci si posa sopra
      if (IN && IN.phase === 'shop' && IN.t < ENT_FERMO && !game.rulliVista && this._entPrima) return;
    }
    this._entPrima = !!man;
    try { return up.call(this, dt, s, game); } finally { if (hold) this.camHold = null; }
  };

  // l'omino (sopra a tutto il disegno della strada) e il buio di passaggio tra la strada e l'interno
  const pr = P.present;
  P.present = function (...a) {
    const m = this._entMan, g = this.g;
    // la porta del locale aperta: luce calda nel vano e una lama di luce sul marciapiede (dietro all'omino)
    const D = this._entDoor;
    if (D && D.k > 0.01 && g && this._entDoorX != null) {
      const x = Math.round(this._entDoorX), k = D.k, nt = 1 - (this.day || 0) * 0.6, w = 11, h = 30;
      g.save();
      g.fillStyle = `rgba(255,214,150,${0.42 * k * nt})`; g.fillRect(x - Math.round(w / 2), GY - h, Math.max(1, Math.round(w * k)), h);   // il vano che si apre
      g.fillStyle = `rgba(255,236,200,${0.25 * k * nt})`; g.fillRect(x - Math.round(w / 2), GY - h, Math.max(1, Math.round(w * k * 0.4)), h);
      g.fillStyle = `rgba(255,206,140,${0.16 * k * nt})`;                                                                // lama sul marciapiede
      g.beginPath(); g.moveTo(x - w / 2, GY); g.lineTo(x + w / 2 * (2 * k - 1), GY); g.lineTo(x + w * 1.6 * k, GY + 16); g.lineTo(x - w * 1.3, GY + 16); g.closePath(); g.fill();
      if (this.light) this.light(g, x, GY - h / 2, 26 * k + 4, 22, '#ffcf8a', 0.08 * k * nt, 3);
      g.restore();
    }
    if (m && g && typeof pgStanding === 'function' && m.a > 0.01) {
      const look = window.NightPG ? NightPG.now() : null, sc = 0.47 * (1 - 0.15 * (m.inDoor || 0));
      g.save(); g.globalAlpha = m.a;
      if (m.dir < 0) { g.translate(Math.round(m.sx) * 2, 0); g.scale(-1, 1); }            // cammina verso sinistra: specchiato
      pgStanding(g, Math.round(m.sx), Math.round(m.sy), sc, m.ph || 0, !!m.walk, look, 0.12, performance.now() / 1000, undefined, false);   // il protagonista resta com'è (v0.198)
      g.restore();
    }
    const r = pr.apply(this, a);
    const k = this._entDark || 0;
    if (k > 0.001 && this.visible && this.ctx) { const c = this.ctx; c.save(); c.globalAlpha = Math.min(1, k); c.fillStyle = '#04060b'; c.fillRect(0, 0, this.canvas.width, this.canvas.height); c.restore(); }
    return r;
  };
})();
