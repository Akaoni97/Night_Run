// ============================================================================
//  SupraSim · fisica di Toyota Supra RZ (JZA80) con 2JZ-GTE e cambio Getrag V160
//  Passo d'integrazione 1/4000 s: motore, turbo, frizione, ruote, gomme, auto.
// ============================================================================
// calore del motore (v0.300, rivisto v0.301): bilancio vero di acqua e olio, scarico/turbina e calore che si accumula nel
// vano motore (soak). Tarato così: l'auto DI SERIE a tavoletta sta a 100 °C; ogni radiatore regge una certa potenza
// (coolW = quante volte i kW di serie tiene a 100 °C); un motore spinto senza precauzioni scalda in fretta; col
// kit completo, radiatore dell'olio maggiorato, intercooler da gara e bendaggi regge ~5 minuti a tavoletta e poi il
// soak lo porta piano oltre le soglie. simCalore() dà le temperature a regime per i consigli di Luca (salute.js).
const SIM_TH = {
  aria: 20, pieno: 100, margine: 1.6, quota: 0.6, fondo: 3, cap: 2.5, chiuso: 0.25,   // radiatore di serie: tiene a «pieno» °C margine × i kW di serie (di serie a tavoletta resta sui 90); kW all'acqua per kW; kW di fondo; kJ/°C per kW; capacità col termostato chiuso
  apre: 87, tutto: 92, trafila: 0.03,                                // termostato: comincia ad aprire a 87 °C, tutto aperto a 92 (l'acqua sta sui 90)
  ventOn: 99, ventOff: 95, ventDopo: 20, ventola: 0.45,                 // ventola: °C, s a motore spento, flusso in più (da fermo)
  fermo: 0.35, spento: 0.04, vPiena: 25,                              // flusso d'aria da fermo, a motore spento, m/s a cui è pieno
  olio: { base: 6, giri: 3, pw: 8, soak: 20, su: 0.035, giu: 0.02 },   // v0.304: pw 11 → 8 (col carico degli alti giri l'olio correva troppo)  // olio = acqua + base + giri + pw × (kW/P0) / radiatore dell'olio + soak
  egt: { base: 300, pieno: 480, turbo: 80, oltre: 110, max: 1120 },   // scarico: base + (pieno + turbo) × min(1, r) + oltre × log2(r) oltre la potenza di serie (turbo di serie a tavoletta ~860 °C)
  soak: { da: 0.5, a: 2, su: 420, giu: 180, acqua: 0.35, egt: 160 },   // vano motore: sale sopra metà potenza (pieno a 2×) in ~7 min, scende in ~3; toglie il 35 % al radiatore, +160 °C allo scarico, +20 all'olio
  ic: { acqua: 0.1, egt: 0.12 },                                      // intercooler da gara (icF 1): −10 % di calore all'acqua, −12 % allo scarico
  // v0.304 (Luca): in alto di giri a gas aperto (anche fermo al limitatore, dove la potenza che esce è poca) un motore spinto
  // scalda come se desse la sua potenza: carico = gas × quanto sei negli alti giri (da `da` a `pieno` del limitatore) ×
  // (CV di picco / CV di serie)^`esp`. Tarato: V40 al massimo senza raffreddamento a 120 °C in ~3 min al limitatore; preparazione
  // media col radiatore in alluminio resta sui 90-100; di serie non si muove.
  alti: { da: 0.55, pieno: 0.95, esp: 0.65, max: 2.6 },   // max: tetto del carico (una Panda col quintuplo dei CV non deve esplodere in un minuto)
};
// temperature a regime a tavoletta (pura, per i consigli): o = { r: kW/kW di serie, coolW, coolO, bendEgt, icF, turbo, soak }
function simCalore(o) {
  const TH = SIM_TH, r = Math.max(0, o.r || 0), soak = o.soak || 0, bend = o.bendEgt || 0, icF = o.icF || 0;
  const Qin = TH.quota * r * (1 - TH.ic.acqua * icF) + TH.fondo / 150, K = TH.margine * (TH.quota + TH.fondo / 150) / (TH.pieno - TH.aria) * (o.coolW || 1) * (1 - TH.soak.acqua * soak);
  const acqua = Math.max(89, TH.aria + Qin / K);
  const olio = acqua + TH.olio.base + TH.olio.giri + TH.olio.pw * r / (o.coolO || 1) + TH.olio.soak * soak;
  const E = TH.egt, pieno = (E.pieno + (o.turbo ? E.turbo : 0)) * Math.min(1, r) + E.oltre * Math.log2(Math.max(1, r));
  const egt = Math.min(E.max, E.base + pieno * (1 - TH.ic.egt * icF - bend) + E.soak * soak);
  return { acqua, olio, egt };
}
SIM_TH.egt.soak = SIM_TH.soak.egt;
const SIM_CLAMP = (x, a, b) => (x < a ? a : x > b ? b : x);
const SIM_SS = (a, b, x) => { const t = SIM_CLAMP((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// limitatore a ritmo (v0.272): a che passo della sequenza siamo dopo t secondi e a che punto del passo (fase 0-1). sq.ms = durata
// di un passo, sq.sw = swing (0-0,45: i passi dispari partono più tardi di sw × ms e durano di meno). dsp.js ha la stessa regola
function seqPasso(sq, t) {
  const ms = sq.ms / 1000, sw = SIM_CLAMP(sq.sw || 0, 0, 0.45), pair = 2 * ms, tp = t % pair, a = ms * (1 + sw), odd = tp >= a;
  return { k: Math.floor(t / pair) * 2 + (odd ? 1 : 0), fase: odd ? (tp - a) / (ms * (1 - sw)) : tp / a };
}

// turbo (v0.106): fb = quanto la pressione aumenta il flusso allo scarico, over = quanto il compressore potrebbe
// superare il target, crack = da che frazione del target comincia ad aprire la wastegate, wgLag = ritardo della capsula (s),
// wgBypass = quanto gas toglie alla turbina tutta aperta, fill = tempo di riempimento del collettore (s), rip = tremolio
const SIM_TB = { fb: 0.3, over: 1.35, crack: 0.95, wgLag: 0.12, wgBypass: 0.85, fill: 0.06, rip: 0.02 };

// v0.280: la cambiata di ogni tipo di cambio (cars.js, `sim.tipo` del pezzo → tune.gbTipo). t = secondi di una cambiata in salita
// con la frizione automatica; vecchio = i tempi si allungano sulle auto che di serie cambiano piano (P.shiftK0); dct = doppia frizione.
// Senza gbTipo (fisica nuda, prove vecchie) la cambiata resta quella di prima.
const SIM_GB = { serie: { t: 0.4, vecchio: true }, lungo: { t: 0.32, vecchio: true }, sport: { t: 0.26 }, race: { t: 0.16 }, dct: { t: 0.08, dct: true } };
class SupraSim {
  constructor() {
    this.P = {
      idle: 750, limiter: 7000, limHyst: 300, launchRpm: 4300,
      Ie: 0.21, Iw: 3.0, mass: 1570, r: 0.322, cd: 0.31, A: 1.95, crr: 0.012, mu: 1.1, cgH: 0.48, wb: 2.55, rearW: 0.47,
      tank: 70, gears: [0, 3.827, 2.360, 1.685, 1.312, 1.000, 0.793], rev: -3.280, fd: 3.133, clutchMax: 820,
      // freni: decelerazione massima a pedale pieno (in g, pastiglie fredde), quota sull'anteriore, ABS di serie (RZ '93);
      // Iwf: inerzia delle ruote non motrici (kg·m²); cl: coefficiente di portanza (alleggerisce gli assi in velocità)
      bk: 1.2, bf: 0.64, abs: true, Iwf: 2.4, cl: 0.1,
      // coppia indicata a pieno carico atmosferico (Nm) — il turbo la moltiplica
      tq: [[0, 140], [500, 160], [1000, 212], [1500, 240], [2000, 258], [2500, 270], [3000, 281], [3500, 290],
        [4000, 296], [4500, 298], [5000, 295], [5500, 287], [6000, 275], [6500, 260], [7000, 244], [7500, 225]],
    };
    // parti montate (default: Supra originale). tuning.js → tuningParams(sel).sim
    this.tune = { turbo: { max: 0.75, a: 1500, b: 3000, up: 0.26, down: 0.75, twin: true }, limiter: 7000, sparkCut: false,
      ecuLaunch: false, ecuPops: false, idle: 750, camLow: 1, camHigh: 1, lope: 0, Ie: 0.21, valve: 'recirc', pw: 1 };
    this.cfg = { valve: 'recirc', pops: false, launch: false, autoClutch: true, revMatch: true, tc: true };
    this.in = { thr: 0, brake: 0, clutch: 0 };
    this.reset();
  }

  reset() {
    Object.assign(this, {
      we: 0, ww: 0, wo: 0, phi: 0, v: 0, acc: 0, theta: 0, gear: 0, ign: false, running: false, starter: false, crankT: 0, catchAt: 0.6,
      thr: 0, air: 0, iacI: 0, tur: 0, pipeP: 0, sec: 0, wg: 0, cut: 0, cutLim: false, cutLaunch: false, dfco: false, ovr: 9,
      clutch: 0, lock: false, shiftSeq: null, events: [], runT: 0, pumpT: 0, bovLatch: false, launchArmed: false,
      Tc: 0, Tnet: 0, charge: 0, stalled: false, bumpU: 0, scrapeT: 0,
      fuel: 0.72, waterT: 74, oilT: 69, oilP: 0, volt: 12.5, odo: 48213.4, trip: 0,
      tireT: 24, tireWear: 0, park: false, damage: 0, slipPow: 0, skid: 0, brakeT: 28, winPos: 0, winT: 0, winMot: 0, lockF: false, lockR: false, locked: false, lockPow: 0, brakePow: 0, abs: false,
      run0: null, best100: null, best400: null, last100: null, last400: null,
    });
  }

  // l'auto si ferma di colpo per decisione del gioco (passaggio di Luca Garage, tutorial, "Vai a", fondo della retro):
  // insieme alla velocità si fermano ruote, trasmissione e gomma, la frizione si apre e il motore torna al minimo.
  // Azzerare solo v lasciava le ruote lanciate: gomme che fumavano e auto trascinata appena ripartiva la fisica
  ferma() {
    Object.assign(this, { v: 0, ww: 0, wo: 0, phi: 0, kap: 0, acc: 0, pz: 0, pzV: 0, whTh: 0, whV: 0, whK: 0, whScena: false, hopE: 0, slipNow: 0, slipPow: 0, skid: 0,
      tcCut: 0, Tc: 0, lock: false, shiftSeq: null, flatCut: false, lockF: false, lockR: false, locked: false, lockPow: 0 });
    if (this.cfg && this.cfg.autoClutch) this.clutch = 1;
    this.we = this.running ? Math.min(this.we, (this.P.idle || 850) / 9.5493) : 0;
    if (this.run0) this.run0 = null;
  }

  // cambio d'auto: parametri della scocca, del motore e del cambio (null = Supra di serie)
  setCar(over) {
    if (!this.P0) this.P0 = JSON.parse(JSON.stringify(this.P));
    this.P = Object.assign(JSON.parse(JSON.stringify(this.P0)), over || {});
    this.P.tankBase = this.P.tank;
    if (this.gear > this.P.gears.length - 1) this.gear = this.P.gears.length - 1;
  }
  topGear() { return this.P.gears.length - 1; }
  // giunto o buca sotto le ruote (I 0..1 dal gioco): un assetto duro o radente fa saltellare la gomma, e se l'auto è troppo
  // bassa il fondo tocca. Ritorna true se ha strisciato (il gioco ci aggiunge le scintille).
  roadBump(I) {
    const sp = this.tune.susp || {};
    this.bumpU = Math.min(0.45, (this.bumpU || 0) + I * (sp.rough || 0) * 0.5);
    if ((sp.scrapeK || 0) > 0 && this.v > 10 && I > 0.4 && Math.random() < sp.scrapeK) {
      this.scrapeT = 0.22; this.events.push({ type: 'bump', I: Math.min(1, I * 1.5) });
      return true;
    }
    return false;
  }
  // massa vera in movimento: l'auto (P.mass: peso a secco col 90 % di carburante, più il carico) + pilota 75 kg
  // + il carburante che c'è davvero (0,74 kg/l). Il rimorchio (trailerKg) ha le sue ruote: spinge e frena, ma non pesa sugli assi.
  massNow() { const P = this.P, t = P.tank || 60; return Math.max(P.mass * 0.6, P.mass + 75 + (this.fuel * t - 0.9 * (P.tankBase || t)) * 0.74); }   // tankBase: col serbatoio maggiorato conta solo la benzina in più (v0.316)
  // finestrini: si aprono e si chiudono col motorino elettrico (2,6 s per tutta la corsa); si può invertire a metà
  setWindows(open) { this.winT = open ? 1 : 0; }
  toggleWindows() { this.winT = this.winT > 0.5 ? 0 : 1; return this.winT > 0.5; }
  // efficacia delle pastiglie con la temperatura dei dischi: un filo meno da fredde, piena fino a 380 °C, poi il fading
  // impianto montato (tune.brakes, v0.208): fade = inizio del fading, span = quanto lento, cold = pastiglie da gara che vogliono il caldo
  padK() {
    const T = this.brakeT, B = (this.tune && this.tune.brakes) || {}, f0 = B.fade || 380, sp = 320 * (B.span || 1);
    const fred = B.cold ? (T < B.cold.t ? B.cold.k + (1 - B.cold.k) * Math.max(0, T - 25) / (B.cold.t - 25) : 1) : (T < 60 ? 0.94 + 0.06 * T / 60 : 1);
    return T < f0 ? fred : Math.max(0.55, 1 - (T - f0) / sp * 0.4);
  }
  // auto rimasta spenta in officina (v0.311, Luca: «uscivo da Nico con l'acqua ancora al massimo»): tutto all'aria
  raffredda() {
    const a = (typeof SIM_TH !== 'undefined' && SIM_TH.aria) || 20;
    this.waterT = a; this.oilT = a; this.egt = a; this.brakeT = a; this.tireT = a; this.fanT = 0;
    if ('saluteStress' in this) this.saluteStress = 0;
  }
  setTune(t) {
    Object.assign(this.tune, t);
    this.P.limiter = this.tune.limiter; this.P.idle = this.tune.idle; this.P.Ie = this.tune.Ie;
    if (this.tune.mu) this.P.mu = this.tune.mu;
    // serbatoio maggiorato (benzina.js, v0.316): tankK × il serbatoio dell'auto; cambiandolo sulla stessa auto i litri restano quelli
    if (this.P.tankBase === undefined) this.P.tankBase = this.P.tank;
    { const k = this.tune.tankK || 1, nuovo = Math.round(this.P.tankBase * k);
      if (this._tankB === this.P.tankBase && this._tankK !== undefined && this._tankK !== k && nuovo > 0) this.fuel = Math.min(1, this.fuel * Math.round(this._tankB * this._tankK) / nuovo);
      this._tankB = this.P.tankBase; this._tankK = k; this.P.tank = nuovo; }
    if (this.tune.fd) this.P.fd = this.tune.fd;
    if (this.tune.clutchMax) this.P.clutchMax = this.tune.clutchMax;
    if (Array.isArray(this.tune.gears)) this.P.gears = this.tune.gears.slice();
    if (this.P.shiftK0 === undefined) this.P.shiftK0 = this.P.shiftK || 1;
    this.P.shiftK = this.P.shiftK0 * (t.shiftMul || 1);              // cambio sport o da corsa: cambiate più rapide (Supra e V40 non lo passano)
    if (this.tune.tyre && this.tune.tyre.crr) this.P.crr = this.tune.tyre.crr;
    this.cfg.valve = this.tune.valve;
    this._cvT = null;                                                   // [IMPENNATA] potenza da ricalcolare
  }
  // potenza e coppia massime a regime stabilizzato, per la scheda del tuning
  // pressione massima in tubo: la mappa ECO / NORMALE / FORTE moltiplica quella del turbo, ma non supera il limite della centralina (`tc.cap`, se c'è)
  boostTop(tc) { const v = tc.max * (this.boostCtl || 1); return tc.cap > 0 ? Math.min(v, Math.max(tc.cap, tc.max)) : v; }
  // [IMPENNATA] il muso che si alza (progetto in prova, docs/fisica/IMPENNATA.md). Momento attorno alle gomme posteriori:
  // alza  m·a·h·G (a = accelerazione della cassa sulle molle, pz; G = il colpo in più che un ponte anti-squat dà alla cassa
  // nella partenza, 1 di serie: è una semplificazione del transitorio, il carico sulle gomme non lo cambia)
  // tiene giù  W·(b·cosθ − h·sinθ)  (b = baricentro → asse posteriore). Finché il muso è a terra il carico dietro è quello
  // di sempre (fino a tutto il peso); quando la gomma davanti non porta più niente l'auto ruota attorno alle ruote dietro,
  // con il momento d'inerzia di beccheggio, uno smorzamento e un tetto (rotelline della wheelie bar o paraurti). Ricade con
  // una botta. Le gomme decidono tutto: la spinta che serve la danno solo se tengono (Fmax), quindi pioggia, gomme fredde o
  // trazione anteriore non impennano da sole. Ritorna il carico sulle gomme posteriori.
  impennata(h, m, lift, Nr0, cgE, hopF, wl) {
    const P = this.P, W = m * 9.81 - lift, b = P.wb * (1 - P.rearW), G = wl.G || 1;
    const Ir = m * ((wl.k || 1.1) ** 2 + b * b + cgE * cgE);
    const Mup = m * this.pz * cgE * G, th = this.whTh || 0;
    const Mdown = W * (b * Math.cos(th) - cgE * Math.sin(th));
    this.whK = Mdown > 0 ? SIM_CLAMP(Mup / Mdown, 0, 1.5) : 1.5;                  // quanto manca: sopra 0,85 il muso è leggero ("tentenna")
    // [IMPENNATA] scena (v0.159): niente mosse. Il muso si alza quando la spinta di adesso supera quella che serve a
    // quell'auto, col suo baricentro, il suo passo, il suo peso dietro e la sua geometria (G). La spinta è l'accelerazione
    // della cassa addolcita su un decimo di secondo (whPzS): sale col turbo che carica, col colpo di frizione anche da
    // lanciati in seconda, con le gomme da drag che mordono; cala al limitatore, nella cambiata, se le gomme pattinano.
    // «film» compensa quello che la fisica semplice del gioco non ha (il ponte che si torce e spinge la cassa in su, il
    // rimbalzo delle molle nella partenza): senza, le accelerazioni del gioco (1,2-1,6 g) non alzerebbero mai una BMW.
    // Sotto la soglia, tra 85 e 100 %, il muso si alleggerisce soltanto (whK, street2d.js): il «cenno».
    const thMax = (wl.bar ? (wl.barDeg || 2.5) : (wl.maxDeg || 7.5)) * Math.PI / 180, sc = wl.scena;
    if (sc) {
      this.whPzS = (this.whPzS || 0) + (this.pz - (this.whPzS || 0)) * Math.min(1, h / (sc.tauA || 0.1));
      // il ponte che si torce spinge di più quanta più coppia c'è: «film» cresce con i CV per tonnellata (rif. 450 CV/t)
      if (this._cvT !== this.tune.pw + '|' + this.P.limiter) { this._cvT = this.tune.pw + '|' + this.P.limiter; this._cv = this.estimatePeak().cv; }
      const filmK = SIM_CLAMP(this._cv / ((P.mass + 75) / 1000) / (sc.pwRif || 450), sc.filmMin || 0.7, sc.filmMax || 1.2);
      // e conta nelle partenze e nei colpi a bassa velocità: oltre i 60 km/h svanisce (a 100 ne resta il 40 %), lì il muso al
      // massimo si alleggerisce
      // v0.287: il colpo e la tenuta in velocità vengono dalla geometria del ponte (gG: 0 col ponte di serie, 1 col 4-link da drag):
      // col ponte di serie il calo resta quello di prima (vCala0) e niente colpo
      const gG = SIM_CLAMP((G - 1) / 0.6, 0, 1), vCala = (sc.vCala0 ?? sc.vCala ?? 0.6) + ((sc.vCala ?? 0.6) - (sc.vCala0 ?? sc.vCala ?? 0.6)) * gG;
      const filmV = 1 - vCala * SIM_SS(sc.v0 || 11, sc.v1 || 25, Math.abs(this.v));
      // colpo di coppia (v0.287, Luca: «in terza e quarta il turbo prende coppia e la macchina si alza di potenza»): quando la
      // spinta sale in fretta (turbo che entra, frizione che attacca) il ponte si torce e il 4-link scalcia la cassa in su
      // più di quanto dica la spinta media. Spinta veloce (sc.tauF) meno spinta lenta (sc.tauL), in g, × sc.colpo. Solo
      // lanciati (da colpoV0 a colpoV1 m/s): la partenza resta com'era
      this.whPzF = (this.whPzF || 0) + (this.pz - (this.whPzF || 0)) * Math.min(1, h / (sc.tauF || 0.06));
      this.whPzL = (this.whPzL || 0) + (this.pz - (this.whPzL || 0)) * Math.min(1, h / (sc.tauL || 0.8));
      const colpo = 1 + (sc.colpo || 0) * gG * SIM_SS(sc.colpoV0 || 8, sc.colpoV1 || 20, Math.abs(this.v)) * SIM_CLAMP((this.whPzF - this.whPzL) / 9.81, 0, 0.6);
      const need = W * b, push = m * Math.max(0, this.whPzS) * cgE * G * (sc.film || 1.5) * filmK * filmV * colpo * (1 + 0.15 * ((wl.drag || 1) > 1 ? 1 : 0));
      const ratio = need > 0 ? push / need : 0;
      this.whK = SIM_CLAMP(ratio, 0, 1.5);
      const ok = this.running && (this.wet || 0) < 0.5;
      const tgt = ok ? thMax * SIM_CLAMP((ratio - 1) / (sc.pieno || 0.3), 0, 1) : 0;
      if (tgt > 0 || th > 0) {
        let v = (this.whV || 0) + h * ((sc.k || 70) * (tgt - th) - (sc.c || 10) * (this.whV || 0));
        let t = th + h * v;
        if (th === 0 && t > 0) this.events.push({ type: 'wheelie', on: 1 });
        if (t >= thMax) { if (v > 0.25) this.events.push({ type: wl.bar ? 'wheeliebar' : 'scrape', I: Math.min(1, v * 0.6) }); t = thMax; v = Math.min(0, -0.25 * v); }
        if (t <= 0) { if (th > 0 && v < -0.12) this.events.push({ type: 'bump', I: Math.min(1, -v * 0.9), wheelie: 1 }); t = 0; v = 0; }
        this.whTh = t; this.whV = v;
        if (t > 0) return W * hopF;
      }
      return SIM_CLAMP((Nr0 + m * this.pz * cgE / P.wb) * hopF, Nr0 * 0.3, W);
    }
    if (th > 0 || Mup > Mdown) {
      let v = (this.whV || 0) + h * ((Mup - Mdown) / Ir - (wl.c || 3) * (this.whV || 0));
      let t = th + h * v;
      if (th === 0 && t > 0) this.events.push({ type: 'wheelie', on: 1 });
      if (t >= thMax) {                                                   // rotelline o paraurti per terra
        if (v > 0.25) this.events.push({ type: wl.bar ? 'wheeliebar' : 'scrape', I: Math.min(1, v * 0.6) });
        t = thMax; v = Math.min(0, -0.25 * v);
      }
      if (t <= 0) {                                                       // il muso ricade sulla gomma davanti
        if (v < -0.12) this.events.push({ type: 'bump', I: Math.min(1, -v * 0.9), wheelie: 1 });
        t = 0; v = 0;
      }
      this.whTh = t; this.whV = v;
    }
    if (this.whTh > 0) return W * hopF;                                  // tutto il peso sulle ruote dietro
    // il carico sulle gomme dipende solo da accelerazione e baricentro (G no: la geometria cambia il colpo sulla cassa,
    // non il peso che passa dietro), ma qui può arrivare fino a tutto il peso invece del tetto di 1,9 volte
    return SIM_CLAMP((Nr0 + m * this.pz * cgE / P.wb) * hopF, Nr0 * 0.3, W);
  }

  estimatePeak() {
    const tn = this.tune, tc = tn.turbo, P = this.P;
    let best = { cv: 0, nm: 0, rpmCv: 0, rpmNm: 0 };
    for (let rpm = 1000; rpm <= P.limiter; rpm += 50) {
      const frac = tc.twin ? SIM_SS(tc.a, tc.b, rpm) * 0.6 + 0.4 * SIM_SS(3800, 4400, rpm) : Math.pow(SIM_SS(tc.a, tc.b, rpm), 1.3);
      const boost = this.boostTop(tc) * Math.min(1, frac * 1.18);      // la mappa del turbo (ECO / NORMALE / FORTE) cambia la pressione
      const camK = SIM_SS(3000, 5500, rpm), camF = tn.camLow * (1 - camK) + tn.camHigh * camK;
      const T = this.tqAt(rpm) * tn.pw * (this.extraPw || 1) * camF * Math.max(0, (1 + 0.78 * (tn.boostK || 1) * boost) - 0.1) / 0.9 - (16 + 0.0035 * rpm + 0.9e-6 * rpm * rpm);
      const cv = T * rpm / 7023;
      if (cv > best.cv) { best.cv = cv; best.rpmCv = rpm; }
      if (T > best.nm) { best.nm = T; best.rpmNm = rpm; }
    }
    return best;
  }
  // aderenza da temperatura (ottimo verso 90 °C) e usura (fino a −30 %)
  tireGrip() {
    const ty = this.tune.tyre || {}, d = (this.tireT - (ty.opt || 90)) / (ty.win || 65);
    const cooked = this.tireT > 110 ? (this.tireT - 110) * 0.004 : 0;
    // asfalto bagnato: un quinto di aderenza in meno (wet da 0 a 1), e sopra i 130 km/h un velo d'acqua
    // (aquaplaning) ne toglie fino a un altro 7 % verso i 190. ty.wet (v0.287): semi-slick e gomme da drag sull'acqua perdono
    // di più (slick lisce più della metà)
    const wet = this.wet || 0, aqua = wet ? 0.07 * wet * SIM_CLAMP((Math.abs(this.v) - 36) / 17, 0, 1) : 0;
    return SIM_CLAMP(1.03 - 0.08 * d * d - cooked, 0.7, 1.03) * (1 - 0.3 * this.tireWear) * (1 - (ty.wet ?? 0.2) * wet - aqua) * (this.tyreK ?? 1);   // tyreK: gomme sgonfie
  }
  get rpm() { return Math.max(0, this.we) * 9.5493; }
  get kmh() { return Math.abs(this.v) * 3.6; }
  ratio(g) { return g === 0 ? 0 : (g < 0 ? this.P.rev : this.P.gears[g]) * this.P.fd; }
  tqAt(rpm) {
    const t = this.P.tq;
    if (rpm >= t[t.length - 1][0]) return t[t.length - 1][1];
    for (let i = 1; i < t.length; i++) if (rpm < t[i][0]) {
      const [a, ta] = t[i - 1], [b, tb] = t[i];
      return ta + (tb - ta) * (rpm - a) / (b - a);
    }
    return t[0][1];
  }

  setIgnition(on) {
    if (on && !this.ign) { this.ign = true; this.pumpT = 2.2; this.events.push({ type: 'click' }); }
    if (!on && this.ign) { this.ign = false; this.running = false; this.starter = false; this.pumpT = 0; }
  }
  setStarter(on) {
    if (on && !this.ign) this.setIgnition(true);
    if (on && !this.starter && !this.running) { this.events.push({ type: 'click' }); this.crankT = 0; this.catchAt = 0.45 + Math.random() * 0.5; this.stalled = false; }
    this.starter = on && this.ign;
  }

  shift(target) {
    target = SIM_CLAMP(target, -1, this.P.gears.length - 1);
    if (target === this.gear || this.shiftSeq) return false;
    if (target === -1 && Math.abs(this.v) > 1.2) { this.events.push({ type: 'grind' }); return false; }
    if (this.gear === -1 && target > 0 && this.v < -1.2) { this.events.push({ type: 'grind' }); return false; }
    // scalata che manderebbe il motore fuori giri ("money shift"): il sincronizzatore non entra, gratta
    if (target > 0 && this.gear > 0 && target < this.gear && Math.abs(this.wo * this.ratio(target)) * 9.5493 > this.P.limiter + 900) { this.events.push({ type: 'grind' }); return false; }
    if (this.cfg.autoClutch) {
      const down = target > 0 && this.gear > 0 && target < this.gear;
      this.shiftSeq = { t: 0, target, down, done: false, fast: !!this.fastShift && !down, quick: !!this.quickShift };
      this.shiftN = (this.shiftN | 0) + 1;                                           // contatore delle cambiate (v0.208): un id per cambiata, per gli eventi di after-fire
      this.shiftDownLast = down; this.shiftFlatLast = false;                         // com'era l'ultima cambiata (scalata? flat-shift?): la flat si decide al primo passo
      this.fastShift = false;
      return true;
    }
    if (target === 0 || this.in.clutch > 0.65) { this.gear = target; this.lock = false; if (target !== 0) this.events.push({ type: 'clunk' }); return true; }
    this.events.push({ type: 'grind' });
    return false;
  }

  update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    const n = Math.max(1, Math.ceil(dt * 4000)), h = dt / n;
    for (let i = 0; i < n; i++) this.step(h);
    // grandezze lente: temperature, carburante, cronometri
    // ---- calore (v0.300-v0.301, SIM_TH): acqua, olio, scarico/turbina e vano motore. P0 = kW dell'auto di serie (salute.js);
    // il calore viene dalla potenza di ADESSO (kWV), il radiatore porta via K × (acqua − aria) × aria che passa (velocità,
    // ventola), il termostato tiene l'acqua sui 90. tune.coolW/coolO = radiatori, tune.bendSoak/bendEgt = bendaggi, ic.heat = intercooler.
    const TH = SIM_TH, raff = this.saluteRaff || 1, P0 = this.saluteP0 || this._p0kW || (this._p0kW = Math.max(30, this.estimatePeak().cv * 0.7355));
    const turbo = !!(this.tune.turbo && this.tune.turbo.max > 0.05), bendS = this.tune.bendSoak || 0, bendE = this.tune.bendEgt || 0;
    const icH = this.tune.ic ? this.tune.ic.heat : 1.5, icF = turbo ? SIM_CLAMP(1 - icH / 1.5, 0, 1) : 0;
    const kW = this.running ? Math.max(0, this.Tc || 0) * this.rpm * Math.PI / 30000 : 0;
    this.kWV = (this.kWV || 0) + (kW - (this.kWV || 0)) * Math.min(1, dt * 1.5);
    const pk = this._pkT === this.tune ? this._pk : (this._pkT = this.tune, this._pk = Math.max(1, this.estimatePeak().cv * 0.7355));   // kW di picco con questi pezzi
    const AL = TH.alti, alti = this.running ? SIM_CLAMP(this.thr ?? this.in.thr ?? 0, 0, 1) * SIM_CLAMP((this.rpm / (this.P.limiter || 7000) - AL.da) / (AL.pieno - AL.da), 0, 1) : 0;
    const rP = Math.max((this.kWV || 0) / P0, alti * Math.min(AL.max, Math.pow(Math.max(1, pk / P0), AL.esp)));   // carico termico in «potenze di serie» (v0.304)
    this.caloreR = rP;
    // vano motore: sopra metà potenza accumula calore piano (~7 min), i bendaggi lo frenano (tune.bendSoak); mollando scende in ~3
    const soakT = this.running ? SIM_CLAMP((rP - TH.soak.da) / (TH.soak.a - TH.soak.da), 0, 1) * (1 - bendS) : 0;
    this.soak = (this.soak || 0) + (soakT - (this.soak || 0)) * dt / (soakT > (this.soak || 0) ? TH.soak.su : TH.soak.giu);
    const aperto = this.running ? TH.trafila + (1 - TH.trafila) * SIM_CLAMP((this.waterT - TH.apre) / (TH.tutto - TH.apre), 0, 1) : TH.trafila;
    const Kst = TH.margine * (TH.quota * P0 + TH.fondo) / (TH.pieno - TH.aria), C = TH.cap * P0 * (TH.chiuso + (1 - TH.chiuso) * aperto);   // col termostato chiuso il radiatore è fuori dal giro: scalda prima
    if (this.waterT > TH.ventOn || (this.tune.fanSempre && this.running)) this.fanT = this.running ? 1e9 : TH.ventDopo;
    else if (this.running && this.waterT < TH.ventOff) this.fanT = 0;
    if (!this.running && this.fanT > TH.ventDopo) this.fanT = TH.ventDopo;
    if (!this.running) this.fanT = Math.max(0, (this.fanT || 0) - dt);
    this.fan = (this.fanT || 0) > 0 ? 1 : 0;
    const vF = Math.min(1, Math.abs(this.v) / TH.vPiena), flusso = (this.running ? TH.fermo + (1 - TH.fermo) * vF : TH.spento) + TH.ventola * this.fan * (1 - 0.8 * vF);   // la ventola conta da fermo e piano, in velocità c'è già l'aria
    const K = Kst * (this.tune.coolW || 1) * raff * Math.max(0.6, 1 - 0.025 * (this.saluteAcqua || 0)) * (1 - TH.soak.acqua * this.soak);
    let Qin = this.running ? TH.quota * rP * P0 * (1 + 0.15 * (this.tune.heat || 0)) * (1 - TH.ic.acqua * icF) + TH.fondo * (0.4 + 0.6 * Math.min(1, this.rpm / 3000)) : 0;
    const Qout = K * aperto * flusso * (this.waterT - TH.aria);
    if (this.saluteProt && Qin > Qout) Qin = Qout + (Qin - Qout) * 0.15;   // protezione: la centralina toglie finché il radiatore ce la fa
    this.waterT += (Qin - Qout) / C * dt;
    // olio: segue l'acqua più un salto che cresce con la potenza e coi giri (il radiatore dell'olio lo accorcia) e col vano caldo
    const O = TH.olio, oilEq = this.running ? this.waterT + O.base + O.giri * Math.min(1, this.rpm / 7000) + O.pw * rP / (this.tune.coolO || 1) + O.soak * this.soak : TH.aria;
    this.oilT += (oilEq - this.oilT) * dt * (this.running ? (oilEq > this.oilT ? O.su : O.giu) : 0.004);
    // collettore e turbina: dalla potenza di adesso rispetto a quella di serie; intercooler e bendaggi tolgono, il vano caldo
    // aggiunge. Scalda in fretta, raffredda più piano (al minimo ~15-20 s per scendere: turbo timer di salute.js)
    const EG = TH.egt, egtP = (EG.pieno + (turbo ? EG.turbo : 0)) * Math.min(1, rP) + EG.oltre * Math.log2(Math.max(1, rP));
    const egtT = this.running ? Math.min(EG.max, EG.base + egtP * (1 - TH.ic.egt * icF - bendE) * (1 + 0.1 * (this.tune.heat || 0)) + EG.soak * this.soak) : 40;
    this.egt = (this.egt ?? 40) + (egtT - (this.egt ?? 40)) * dt * (this.running ? (egtT > (this.egt ?? 40) ? 0.12 : 0.05) : 0.03);
    const mt = this.tune.maint || {}, oilK = 0.35 + 0.65 * Math.min(1, (mt.oil ?? 1) / 0.25);
    const oilTarget = (this.running ? (this.oilT > 85 ? 0.9 : 1.4) + 4.0 * Math.min(1, this.rpm / 5500) : (this.starter ? 0.35 : 0)) * oilK;
    this.oilP += (oilTarget * (this.saluteOilP ?? 1) - this.oilP) * Math.min(1, dt * 4);   // saluteOilP: olio bollente (salute.js, v0.296)
    // temperatura delle gomme: scaldano con lo slittamento e con la frenata, raffreddano con l'aria
    // dischi: ricevono quasi tutta l'energia della frenata (capacità termica ~7 J/K per kg d'auto), l'aria li raffredda
    const BKt = this.tune.brakes || {};                                    // dischi più grossi: scaldano più piano e si raffreddano prima
    this.brakeT += ((this.brakePow || 0) * 0.9 / (7 * this.P.mass * (BKt.cap || 1)) - (this.brakeT - 25) * (0.006 + 0.001 * Math.abs(this.v)) * (BKt.cool || 1)) * dt;
    this.brakeT = SIM_CLAMP(this.brakeT, 10, 900);
    const heatIn = (this.slipPow + (this.lockPow || 0)) * 0.00028 + (this.in.brake || 0) * Math.abs(this.v) * 0.12 + Math.abs(this.v) * 0.035;
    this.tireT += (heatIn - (this.tireT - 22) * (0.035 + Math.abs(this.v) * 0.0012)) * dt;
    this.tireT = SIM_CLAMP(this.tireT, 15, 160);
    this.tireWear = Math.min(1, this.tireWear + (this.slipPow + (this.lockPow || 0) * 1.5) * dt * 4e-8 + Math.abs(this.v) * dt * 1.5e-7);
    this.skid = SIM_CLAMP(Math.max(this.slipPow, (this.lockPow || 0) * 2) / 60000, 0, 1);
    const voltT = !this.ign ? 12.5 : this.starter && !this.running ? 10.3 : this.running ? 14.1 : 12.2;
    this.volt += (voltT - this.volt) * Math.min(1, dt * 6);
    // consumo: ~300 g/kWh di potenza effettiva + minimo; serbatoio da 70 litri
    if (this.running) {
      const kw = Math.max(0, this.Tnet) * this.rpm / 9549;
      this.fuelRate = (0.00035 + kw * 300 / 740 / 3600) * (this.tune.fuelK || 1);   // litri al secondo (fuelK: miscela della centralina, v0.260)
      this.fuel = Math.max(0, this.fuel - dt * this.fuelRate / this.P.tank);
    } else this.fuelRate = 0;
    const dist = Math.abs(this.v) * dt / 1000;
    this.odo += dist; this.trip += dist;
    this.pumpT = Math.max(0, this.pumpT - dt);
    // motorino dei finestrini (va solo col quadro acceso, come nelle auto vere)
    const wd = (this.winT || 0) - (this.winPos || 0);
    if (Math.abs(wd) > 1e-4 && this.ign) { this.winPos += Math.sign(wd) * Math.min(Math.abs(wd), dt / 2.6); this.winMot = 1; if (Math.abs(this.winT - this.winPos) < 1e-4) this.events.push({ type: 'click' }); }
    else { this.winPos = this.winT || 0; this.winMot = 0; }
    // 0-100 km/h e 400 m da fermo
    if (Math.abs(this.v) < 0.05 && !this.in.thr) this.run0 = { armed: true, t: 0, d: 0 };
    if (this.run0) {
      const r = this.run0;
      if (r.armed && this.v > 0.05) { r.armed = false; this.last100 = null; this.last400 = null; }
      if (!r.armed) {
        r.t += dt; r.d += this.v * dt;
        if (!r.done100 && this.kmh >= 100) { r.done100 = true; this.last100 = r.t; if (!this.best100 || r.t < this.best100) this.best100 = r.t; }
        if (!r.done400 && r.d >= 402.3) { r.done400 = true; this.last400 = { t: r.t, v: this.kmh }; if (!this.best400 || r.t < this.best400.t) this.best400 = { t: r.t, v: this.kmh }; }
        if (this.v < -0.1 || r.t > 60) this.run0 = null;
      }
    }
  }

  step(h) {
    const P = this.P, I = this.in, cfg = this.cfg, tn = this.tune, tc = tn.turbo;
    const rpm = this.rpm;
    let thrCmd = I.thr;
    const wheelRpm = (g) => Math.abs(this.wo * this.ratio(g)) * 9.5493;

    // ---- frizione (automatica o pedale) ----------------------------------------
    let clutchPos;
    if (cfg.autoClutch) {
      if (this.shiftSeq && tn.gbTipo && SIM_GB[tn.gbTipo]) {
        // v0.280 (Luca): la cambiata del cambio montato. Con la frizione automatica: si stacca e si taglia il gas, il motore
        // scende di giri da solo (a frizione aperta), a metà entra la marcia (clac: l'evento clunk porta il tipo, dsp.js
        // fa il suono), poi la frizione riattacca piano e la coppia torna. Tempi in SIM_GB (serie 0,40 s → corsa 0,16 s).
        // Doppia frizione: la marcia entra subito, la seconda frizione slitta un attimo, niente gas tagliato.
        const s = this.shiftSeq, G = SIM_GB[tn.gbTipo]; s.t += h;
        if (s.flat === undefined) s.flat = !!tn.flatShift && !s.down && I.thr > 0.8 && this.running;
        this.shiftFlatLast = !!s.flat;
        const T = G.t * (G.vecchio ? SIM_CLAMP(P.shiftK0 || 1, 0.8, 1.4) : 1) * (s.fast ? 0.6 : s.quick ? 0.8 : 1) * (s.flat ? 0.7 : 1) * (s.down ? 0.85 : 1);
        if (G.dct) {
          if (!s.done) { s.done = true; this.gear = s.target; this.lock = false; if (s.target !== 0) this.events.push({ type: 'clunk', gb: tn.gbTipo }); this.clutch = Math.max(this.clutch, 0.38); }
          if (this.gear !== 0) {
            const floor = wheelRpm(this.gear) < 1100 ? 1 - SIM_SS(1050, 2700, rpm) : 0;     // in partenza slitta come una frizione vera, se no il motore si spegne
            this.clutch = Math.max(floor, this.clutch - h / Math.max(0.02, T));
          }
          if (s.down && cfg.revMatch) thrCmd = Math.max(thrCmd, SIM_CLAMP((wheelRpm(s.target) - rpm) / 650, 0, 1));
          this.flatCut = false;
        } else {
          const tStacca = T * 0.18, tInnesto = T * 0.5;
          if (s.t < tInnesto) {
            this.clutch = Math.min(1, this.clutch + h / Math.max(0.01, tStacca));      // si stacca, poi resta aperta: il motore scala da solo
            if (!s.down && !s.flat) thrCmd = 0;
          } else {
            if (!s.done) { s.done = true; this.gear = s.target; this.lock = false; if (s.target !== 0) this.events.push({ type: 'clunk', gb: tn.gbTipo }); }
            if (this.gear !== 0) {
              const floor = wheelRpm(this.gear) < 1100 ? 1 - SIM_SS(1050, 2700, rpm) : 0;
              this.clutch = Math.max(floor, this.clutch - h / Math.max(0.01, T - tInnesto));   // riattacca piano: la coppia torna
            }
            if (!s.down && !s.flat) thrCmd *= SIM_CLAMP((s.t - tInnesto) / Math.max(0.01, T - tInnesto), 0, 1);
          }
          this.flatCut = s.flat && s.t < tInnesto;
          if (s.down && cfg.revMatch && s.t < T * 0.9) thrCmd = Math.max(thrCmd, SIM_CLAMP((wheelRpm(s.target) - rpm) / 650, 0, 1));
        }
        if (s.t > T) {
          this.shiftSeq = null; this.flatCut = false;
          if (this.gear !== 0 && Math.abs(rpm - wheelRpm(this.gear)) < 250 && rpm > 950) this.lock = true;
        }
      } else if (this.shiftSeq) {
        const s = this.shiftSeq; s.t += h;
        // 3-step (flat shift): in salita col gas a fondo non si alza il piede, la centralina taglia l'accensione
        if (s.flat === undefined) s.flat = !!tn.flatShift && !s.down && I.thr > 0.8 && this.running;
        this.shiftFlatLast = !!s.flat;
        const f = (s.fast ? 0.55 : s.quick ? 0.75 : 1) * (s.flat ? 0.7 : 1) * (P.shiftK || 1) * 0.8;   // cambiata perfetta: frizione aperta per meno tempo
        if (s.t < 0.07 * f) { this.clutch = Math.min(1, this.clutch + h / (0.045 * f)); if (!s.down && !s.flat) thrCmd = 0; }
        else {
          if (!s.done) { s.done = true; this.gear = s.target; this.lock = false; if (s.target !== 0) this.events.push({ type: 'clunk' }); }
          if (this.gear !== 0) {
            const floor = wheelRpm(this.gear) < 1100 ? 1 - SIM_SS(1050, 2700, rpm) : 0;
            this.clutch = Math.max(floor, this.clutch - h / (0.2 * f));
          }
          if (!s.down && s.t < 0.15 * f && !s.flat) thrCmd = 0;
        }
        this.flatCut = s.flat && s.t < 0.16 * f;
        if (s.down && cfg.revMatch && s.t < 0.27) {
          const tg = wheelRpm(s.target);
          thrCmd = Math.max(thrCmd, SIM_CLAMP((tg - rpm) / 650, 0, 1));
        }
        if (s.t > 0.3 * f) {
          this.shiftSeq = null; this.flatCut = false;
          if (this.gear !== 0 && Math.abs(rpm - wheelRpm(this.gear)) < 250 && rpm > 950) this.lock = true;
        }
      } else if (this.gear !== 0) {
        const slip = Math.abs(rpm - wheelRpm(this.gear));
        if (I.brake > 0.25 && Math.abs(this.v) < 1.0) { this.lock = false; this.clutch = Math.min(1, this.clutch + h / 0.08); }
        else if (this.lock) {
          this.clutch = Math.max(0, this.clutch - h / 0.1);
          // antistallo: le soglie seguono il minimo vero del motore (camme da corsa, volano leggero: minimo a 1.100 e oltre).
          // Prima erano fisse a 880 e 700 giri: un motore così era già spento quando la frizione cominciava ad aprirsi.
          // Con un minimo normale (fino a ~950 giri) restano 880 e 700, come prima
          const idleE = P.idle + (tn.flyIdle || 0);
          if (rpm < Math.max(880, idleE * 0.92)) this.lock = false;
          if (rpm < Math.max(700, idleE * 0.8)) this.clutch = 1;
        } else {
          const tgt = 1 - SIM_SS(1050, 2700, rpm);
          // sotto il minimo vero (volano leggero, camme da corsa) la frizione si riapre in fretta, se no il motore si spegne
          const idleE = P.idle + (tn.flyIdle || 0), apri = rpm < idleE * 0.95 ? 30 : 8;
          this.clutch += SIM_CLAMP(tgt - this.clutch, -h * 5, h * apri);
          if (slip < 70 && this.clutch < 0.35 && rpm > 950) this.lock = true;
        }
      } else this.clutch = Math.max(0, this.clutch - h / 0.2);
      clutchPos = this.clutch;
    } else {
      clutchPos = I.clutch;
      this.clutch = clutchPos;
    }
    if (this.frizioneAccosto) {
      this.clutch = clutchPos = 1;
      this.lock = false;
    }


    // ---- controllo di trazione (TRC): oltre il picco della gomma toglie gas finché le ruote riprendono ----
    // vicino al minimo il TC non taglia: col gas tolto e la frizione chiusa trascinerebbe giù il motore fino a spegnerlo
    const tcOn = cfg.tc && this.gear > 0 && this.running && Math.abs(this.v) > 0.3 && !this.shiftSeq && rpm > P.idle + (tn.flyIdle || 0) + 350;
    // taglio progressivo: sotto il picco della gomma (~0,10) nessun taglio, poi cresce fino al massimo verso lo 0,22 di slittamento;
    // si riprende in fretta (prima era tutto o niente e restava un 0,3 s di gas tolto dopo ogni piccolo slittamento)
    const over = tcOn ? SIM_SS(0.10, 0.22, this.slipNow || 0) : 0;
    this.tcCut = (this.tcCut || 0) + (over - (this.tcCut || 0)) * Math.min(1, h / (over > (this.tcCut || 0) ? 0.03 : 0.07));
    this.tcAct = this.tcCut > 0.15;
    if (this.tcCut > 0.01) thrCmd *= 1 - 0.8 * this.tcCut;
    // ---- launch control (2-step) -------------------------------------------------
    this.launchArmed = cfg.launch && tn.ecuLaunch && this.running && this.gear >= 1 && Math.abs(this.v) < 1.5 &&
      (cfg.autoClutch ? I.brake > 0.25 : clutchPos > 0.5);

    // limitatore di velocità (camion, autobus): oltre la soglia il gas non c'è più
    if (P.vmax && Math.abs(this.v) * 3.6 > P.vmax - 1) thrCmd *= SIM_CLAMP((P.vmax + 1 - Math.abs(this.v) * 3.6) / 2, 0, 1);
    // limitatore della retromarcia (m/s): lo decide il gioco (manovre lente; 0 = niente gas in retro). Di serie spento
    if (this.revMax != null && this.gear === -1) thrCmd *= this.revMax <= 0.05 ? 0 : SIM_CLAMP((this.revMax + 0.15 + this.v) / 0.5, 0, 1);
    // ---- farfalla e aria ------------------------------------------------------------
    // esitazione: gas spalancato di colpo ai bassi giri, la miscela si smagrisce per un attimo e il motore "si siede"
    const dThr = thrCmd - this.thr;
    if (dThr > 0.02 && rpm < 3400 && this.running) this.hes = Math.max(this.hes || 0, Math.min(0.6, dThr * (P.hesK ?? 0.3) * (1 - rpm / 3400) * 0.8));   // indipendente dal passo d'integrazione
    this.hes = (this.hes || 0) * Math.exp(-h / 0.16);
    this.thr += (thrCmd - this.thr) * Math.min(1, h / 0.018);
    const rk = Math.max(rpm / 3000, 0.35), k = 4.2 / rk;
    const aThr = (1 - Math.exp(-k * this.thr)) / (1 - Math.exp(-k));
    let iac = 0;
    // volano (v0.105): pesante = minimo più basso e rotondo, leggero = più alto e ballerino (tn.flyIdle, tn.flyHunt; di serie 0)
    const idleT = P.idle + 520 * Math.exp(-this.runT / 4) + tn.lope * 45 * Math.sin(this.runT * 4.1) * Math.sin(this.runT * 1.3)
      + (tn.flyIdle || 0) + (tn.flyHunt || 0) * Math.sin(this.runT * 9.3) * (0.6 + 0.4 * Math.sin(this.runT * 2.2));
    if (this.running) {
      const err = (idleT - rpm) / idleT;
      if (this.thr < 0.03 && !this.dfco) this.iacI = SIM_CLAMP(this.iacI + err * h * 1.2, -0.08, 0.25);
      iac = SIM_CLAMP(0.1 + err * 0.7 + this.iacI, 0, 0.45);
    } else if (this.starter) iac = 0.18;
    const airT = SIM_CLAMP(aThr + iac * (1 - aThr), 0.015, 1);
    this.air += (airT - this.air) * Math.min(1, h / 0.035);

    // ---- tagli d'iniezione/accensione -------------------------------------------------
    // tipi di limitatore: taglio d'iniezione (di serie), soft cut a ritardo d'accensione, hard cut d'accensione (MSD),
    // stutter box ritmato; il 2-step è un secondo limitatore per la partenza, il 3-step taglia durante le cambiate
    const lt = tn.limType || (tn.sparkCut ? 'spark' : 'fuel');
    this.softK = 1;
    if (this.running) {
      // discesa (giri) e durata minima (ms) del taglio sono scelte dal pilota (P.limDrop, P.limMs); se non le ha toccate
      // restano i valori del tipo di limitatore. Il taglio finisce quando i giri sono scesi abbastanza E il tempo è passato:
      // discesa 0 = cadenza fissa a tempo, durata 0 = rimbalzo deciso solo dai giri
      const lim = P.limiter, hyst = P.limDrop != null && lt !== 'soft' ? P.limDrop : lt === 'spark' || lt === 'stutter' ? 240 : lt === 'soft' ? 60 : P.limHyst;
      const holdT = lt === 'soft' ? 0 : (P.limMs || 0) / 1000;
      if (lt === 'soft') {
        // toglie anticipo negli ultimi 300 giri: la coppia sparisce senza strappi e il motore "galleggia" vibrando
        this.softK = 1 - 0.95 * SIM_SS(lim - 300, lim + 40, rpm);
        if (this.softK < 0.9 && Math.random() < h * 60 * (1 - this.softK)) this.misT = Math.max(this.misT || 0, 0.012);
        const hard = lim + 140;
        if (this.cutLim) { if (rpm < hard - 100) this.cutLim = false; } else if (rpm > hard) this.cutLim = true;
      } else if (this.cutLim) { this.cutT = (this.cutT || 0) + h; if (rpm < lim - hyst && this.cutT >= holdT) this.cutLim = false; } else if (rpm > lim) { this.cutLim = true; this.cutT = 0; }
      // stutter box: da fermo (o in folle) limita ai giri di launch con un taglio a tempo, regolare come una mitragliatrice
      // v0.158: solo col launch inserito (prima in folle limitava i giri anche col launch spento)
      this.stutter = lt === 'stutter' && cfg.launch && Math.abs(this.v) < 1.5 && (this.gear === 0 || this.launchArmed) && I.thr > 0.5;
      if (this.stutter) { this.stuT = ((this.stuT || 0) + h) % 0.13; this.cutLaunch = rpm > P.launchRpm - 350 && (this.stuT < 0.065 || rpm > P.launchRpm); }
      else if (this.launchArmed) { if (this.cutLaunch) { if (rpm < P.launchRpm - 150) this.cutLaunch = false; } else if (rpm > P.launchRpm) this.cutLaunch = true; }
      else this.cutLaunch = false;
      // limitatore a ritmo (v0.260, centralina.js): al limitatore o al launch taglia seguendo una sequenza di passi (0 = spinge,
      // 1 = colpo, 2 = BOTTO con l'accento). Nei passi «spinge» oltre il limite toglie coppia senza tagliare (softK, muto),
      // così il ritmo non si rompe; oltre il limite + 300 giri taglia comunque. Senza P.limSeq tutto come prima.
      // v0.272: ogni colpo taglia solo la prima parte del suo passo (metà; l'accento l'80 %, il motore cala di più), così due
      // colpi di fila restano due scoppi e non un taglio lungo; swing (sq.sw): i passi dispari partono un po' più tardi.
      // seqN conta i colpi (seqBig = l'ultimo era un accento); i botti li suona dsp.js col suo orologio (T.seq, T.seqT)
      const sq = P.limSeq;
      if (sq && (lt === 'spark' || lt === 'stutter') && I.thr > 0.5) {
        // si entra a 180 giri dal limite e si resta finché il gas è giù e i giri non crollano (il ritmo non riparte da capo a ogni rimbalzo)
        const giu = this.seqT > 0 ? 900 : 180;
        const zL = sq.lch && Math.abs(this.v) < 1.5 && (this.launchArmed || (lt === 'stutter' && cfg.launch && this.gear === 0)) && rpm > P.launchRpm - giu;
        const zM = sq.lim && !zL && rpm > lim - giu;
        if (zL || zM) {
          const top = zL ? P.launchRpm : lim, n = sq.passi.length, st = seqPasso(sq, this.seqT || 0);
          this.seqT = (this.seqT || 0) + h + 1e-9;
          const v = sq.passi[st.k % n] | 0;
          if (v && st.k !== this.seqK) { this.seqK = st.k; this.seqN = (this.seqN | 0) + 1; this.seqBig = v >= 2; }
          const taglia = (v > 0 && st.fase < (v >= 2 ? 0.8 : 0.5)) || rpm > top + 300;
          if (!taglia && rpm > top) this.softK = Math.min(this.softK, 1 - SIM_SS(top, top + 220, rpm));
          if (zL) { this.cutLaunch = taglia; this.cutLim = false; } else { this.cutLim = taglia; this.cutT = 0; }
        } else { this.seqT = 0; this.seqK = -1; }
      } else { this.seqT = 0; this.seqK = -1; }
      if (this.thr < 0.02 && rpm > 1700 && !this.shiftSeq) this.dfco = true;
      if (this.thr > 0.03 || rpm < 1250) this.dfco = false;
    } else { this.cutLim = this.cutLaunch = this.dfco = false; }
    // contatore dei tagli (v0.208): +1 a ogni taglio d'accensione/benzina del limitatore o del launch, per fronte di salita. Serve agli eventi di after-fire
    // (afterfire.js): uno per taglio, anche con 20 fotogrammi al secondo; non cambia la fisica
    const tagliNow = this.running && (this.cutLim || this.cutLaunch);
    if (tagliNow && !this._tagliWas) this.cutN = (this.cutN | 0) + 1;
    this._tagliWas = tagliNow;
    this.cut = !this.running ? 0 : this.cutLaunch || this.flatCut ? 3 : this.cutLim ? 2 : this.dfco ? 1 : 0;
    this.ovr = this.cut === 1 ? this.ovr + h : 0;
    if (this.running && this.fuel <= 0) { this.running = false; this.stalled = true; this.dry = true; }
    if (this.running && this.rotto) { this.running = false; this.stalled = true; }   // motore fuso (rottura.js, v0.303)
    const burning = this.running && this.cut === 0;

    // ---- turbo (v0.106) -------------------------------------------------------------------
    // La girante la muove l'energia dei gas di scarico, non i giri: il flusso cresce con giri, aria e pressione stessa
    // (più pressione = più gas = turbina più forte: il «calcio» quando entra). Il compressore potrebbe dare più del target
    // (SIM_TB.over): la wastegate comincia ad aprire poco prima (SIM_TB.crack) e la sua capsula risponde in ritardo
    // (SIM_TB.wgLag), quindi la pressione sale, sfora un attimo e si assesta, con un filo di tremolio intorno al target.
    // A gas chiuso la valvola sfiata, la girante continua a girare per inerzia e nel collettore c'è depressione (mapB).
    const TB = SIM_TB, B = tc.max > 0 ? this.boostTop(tc) * (this.saluteBoostK ?? 1) : 0;   // saluteBoostK: turbina stanca (salute.js)
    if (tc.sc && B > 0) {
      // compressore a cinghia (tc.sc, v0.107): la girante va coi giri, niente ritardo, niente wastegate né picchi. Il volumetrico
      // dà quasi tutto dai bassi e cala un filo in cima, il centrifugo cresce col quadrato dei giri; a farfalla chiusa la valvola
      // di bypass riporta l'aria in aspirazione (nessuno sfiato)
      const lim = P.limiter || 7000, x = Math.min(1.1, rpm / lim);
      const shape = tc.sc === 'cen' ? x * x : SIM_SS(700, 2600, rpm) * (1 - 0.12 * SIM_SS(0.7, 1, x));
      this.tur += (Math.min(1.05, x * 1.05) - this.tur) * Math.min(1, h / 0.04);
      const closedS = this.thr < 0.12;
      const capS = closedS ? 0 : B * shape * SIM_SS(0.1, 0.8, this.thr);
      this.pipeP += (capS - this.pipeP) * Math.min(1, h / (closedS ? 0.08 : TB.fill));
      if (this.pipeP < 0) this.pipeP = 0;
      this.wg = 0; this.sec = 0; this.bovLatch = closedS;
      const vacS = this.running ? -0.72 * Math.max(0, 1 - this.air * 1.6) * Math.min(1, rpm / 700) : 0;
      this.mapB = (this.mapB || 0) + ((this.pipeP > 0.01 ? this.pipeP : vacS) - (this.mapB || 0)) * Math.min(1, h / 0.05);
    } else {
    const flow = rpm * (1 + TB.fb * Math.max(0, this.pipeP));                // scarico in «giri equivalenti»
    let frac;
    if (tc.twin) {
      const secT = rpm > 4000 && this.air > 0.55 ? 1 : rpm < 3700 || this.air < 0.35 ? 0 : this.sec;
      this.sec += (secT - this.sec) * Math.min(1, h / 0.25);
      frac = SIM_SS(tc.a, tc.b, flow) * 0.6 + 0.4 * this.sec * SIM_SS(3800, 4400, rpm);
    } else {
      frac = Math.pow(SIM_SS(tc.a, tc.b, flow), 1.3); this.sec = 0;
    }
    let drive = frac * Math.pow(this.air, 1.3) * 1.18;
    if (this.cut === 3) drive += (this.flatCut ? 0.8 : 0.45) * SIM_SS(3000, 4300, rpm);      // anti-lag del 2-step; nel flat shift la pressione resta
    else if (!burning) drive *= 0.15;
    const closed = this.thr < 0.12 && !this.flatCut;
    // wastegate: si apre tra crack·B e un filo sopra B; la capsula segue in ritardo e toglie gas alla turbina
    const wgCmd = B > 0 ? SIM_SS(B * TB.crack, B * 1.03, this.pipeP) : 0;
    this.wg += (wgCmd - this.wg) * Math.min(1, h / TB.wgLag);
    drive *= 1 - TB.wgBypass * this.wg;
    const tgtT = Math.min(1.05, Math.sqrt(SIM_CLAMP(drive, 0, 1.1))) * 0.92 + 0.08 * Math.min(1, rpm / 7000) * (0.3 + this.air);
    const tau = tgtT > this.tur ? tc.up * ((tn.ic && tn.ic.lag) || 1) : (closed && cfg.valve === 'flutter' ? 0.5 : tc.down * (closed ? 1.6 : 1));
    this.tur += (tgtT - this.tur) * Math.min(1, h / tau);
    if (!closed) {
      // quanto può spingere il compressore a questa velocità, la farfalla parzializza; il collettore si riempie in ~60 ms
      const cap = B * TB.over * this.tur * this.tur * SIM_SS(0.1, 0.8, this.thr);
      this.pipeP += (cap - this.pipeP) * Math.min(1, h / TB.fill);
      // tremolio: la capsula della wastegate «cerca» il target, un paio di centesimi di bar
      if (this.wg > 0.05 && B > 0) { this.tbRip = (this.tbRip || 0) * (1 - h * 9) + (Math.random() - 0.5) * h * 9; this.pipeP += this.tbRip * B * TB.rip * this.wg * h * 60; }
      if (tc.picco > 0 && this.pipeP > tc.picco) this.pipeP = tc.picco;   // Drag Competition: i picchi non passano i 5,2 bar (v0.307)
    }
    else this.pipeP += (0 - this.pipeP) * Math.min(1, h / (cfg.valve === 'flutter' ? 0.45 : 0.07));
    if (this.pipeP < 0) this.pipeP = 0;
    if (closed && !this.bovLatch && this.pipeP > (cfg.valve === 'flutter' ? 0.1 : 0.2)) {
      this.bovLatch = true;
      this.events.push({ type: 'bov', I: SIM_CLAMP(this.pipeP / tc.max * 1.1, 0.35, 1.25) });
    }
    if (this.thr > 0.3) this.bovLatch = false;
    // manometro: in pressione la sovralimentazione, a farfalla chiusa la depressione del collettore (fino a −0,7 bar)
    const vac = this.running ? -0.72 * Math.max(0, 1 - this.air * 1.6) * Math.min(1, rpm / 700) : 0;
    this.mapB = (this.mapB || 0) + ((this.pipeP > 0.01 ? this.pipeP : vac) - (this.mapB || 0)) * Math.min(1, h / 0.05);
    }
    this.charge = this.air * (1 + this.pipeP);

    // ---- coppia motore -------------------------------------------------------------------
    const Tind = this.tqAt(rpm);
    const camK = SIM_SS(3000, 5500, rpm), camF = tn.camLow * (1 - camK) + tn.camHigh * camK;
    // cilindri non perfettamente uguali: con camme lunghe al minimo uno "zoppica" (mezzo ordine)
    const lopeF = 1 + tn.lope * 0.22 * Math.sin(this.theta * 0.5) * (1 - SIM_SS(1200, 2600, rpm));
    // intercooler: con la pressione l'aria si scalda, il flusso d'aria la raffredda; aria calda = meno coppia
    const icH = tn.ic ? tn.ic.heat : 0;
    this.iat = Math.max(0, (this.iat || 0) + (Math.pow(Math.max(0, this.pipeP), 1.5) * this.air * 0.075 * icH - (this.iat || 0) * (0.05 + Math.abs(this.v) * 0.004)) * h);
    // manutenzione: olio vecchio (attriti, −6 %), candele consumate (accensioni perse a scatti)
    const mt = tn.maint || {};
    const maintK = 1 - Math.max(0, 0.25 - (mt.oil ?? 1)) * 0.25;
    if (burning && (mt.plugs ?? 1) < 0.4 && Math.random() < (0.4 - mt.plugs) * h * 30) this.misT = 0.04 + Math.random() * 0.05;
    this.misT = Math.max(0, (this.misT || 0) - h);
    const Tcomb = burning ? Tind * tn.pw * (this.extraPw || 1) * (this.salutePw ?? 1) * camF * lopeF * maintK * (1 - 0.18 * this.iat) * (this.misT > 0 ? 0.4 : 1) * this.softK * (1 - (this.hes || 0)) * Math.max(0, this.air * (1 + 0.78 * (tn.boostK || 1) * this.pipeP) - 0.1) / 0.9 : 0;
    const Tfric = rpm > 0 ? 16 + 0.0035 * rpm + 0.9e-6 * rpm * rpm + 9 * (1 - this.air) * (rpm / 3000) : 0;
    let Tcomp = 0;
    if (!this.running && rpm > 0.5) Tcomp = -38 * Math.sin(3 * this.theta) * SIM_CLAMP(1 - rpm / 700, 0, 1);
    const Tst = this.starter ? 150 * Math.max(0, 1 - rpm / 320) : 0;
    // NOS (nos.js, v0.305): kW in più a gas aperto, con la combustione (niente durante i tagli del limitatore)
    const Tnos = burning && (this.nosKW || 0) > 0 && rpm > 800 ? this.nosKW * 30000 / (Math.PI * rpm) : 0;
    const Te = Tcomb + Tnos + Tst + Tcomp - Tfric * Math.min(1, rpm / 30);
    this.Tnet = Tcomb + Tnos - Tfric;

    // ---- gomme posteriori ------------------------------------------------------------------
    const vw = this.ww * P.r;
    const slip = (vw - this.v) / Math.max(Math.abs(this.v), 2.5);
    // gomme: carico (con trasferimento in accelerazione), sensibilità al carico, temperatura e usura
    // carico sull'asse motore: in accelerazione il peso va dietro (aiuta la trazione posteriore, toglie a quella anteriore)
    // la cassa è una massa sulle molle: il trasferimento di carico segue il beccheggio (si siede, sorpassa un po' e si assesta)
    const pk = (tn.susp || {}).pitch || 1, wn = 2 * Math.PI * (1.8 / Math.sqrt(pk)), zeta = 0.42 + 0.28 * (1 - Math.min(1, pk));
    this.pzV = (this.pzV || 0) + h * (wn * wn * (this.acc - (this.pz || 0)) - 2 * zeta * wn * (this.pzV || 0));
    this.pz = (this.pz || 0) + h * this.pzV;
    // saltellamento dell'assale (wheel hop): gomma che aggrappa e molla oltre il picco, a bassa velocità e con tanta coppia
    const hopOn = this.gear > 0 && Math.abs(this.v) < 16 && Math.abs(this.kap || 0) > 0.08 && Math.abs(this.kap || 0) < 0.3 && this.Tc > 150;
    const hopK = (((tn.tyre || {}).C || 1.42) > 1.5 ? 1.4 : 1) * (tn.diff === 'open' ? 0.8 : tn.diff === 'saldato' ? 1.45 : 1.1) * (((tn.susp || {}).launch || 1) > 1.06 ? 0.3 : 1);
    this.hopE = SIM_CLAMP((this.hopE || 0) + h * (hopOn ? 1.1 * hopK : -4), 0, 0.8);
    this.hopPh = ((this.hopPh || 0) + h * 10.5) % 1;
    const hopF = 1 + 0.26 * this.hopE * Math.sin(this.hopPh * 6.2832);
    if (this.hopE > 0.3 && this.hopPh < h * 10.5) this.events.push({ type: 'bump', I: 0.25 * this.hopE });
    const m = this.massNow(), lift = 0.5 * 1.2 * (P.cl ?? 0.1) * P.A * this.v * this.v;   // portanza: metà per asse
    // trazione integrale (P.awd, v0.321: Delta, Escort Cosworth, Impreza): spingono tutte e quattro, quindi conta tutto il peso
    // e il trasferimento di carico in accelerazione non toglie né aggiunge niente. Di serie spento: tutto come prima
    const Nr0 = P.awd ? m * 9.81 - lift : m * 9.81 * P.rearW - lift * 0.5;
    const cgE = P.cgH + ((tn.susp || {}).dcg || 0);                  // baricentro: scende con l'altezza da terra
    let Nr = P.awd ? Nr0 * hopF : SIM_CLAMP((Nr0 + (P.fwd ? -1 : 1) * m * this.pz * cgE / P.wb) * hopF, Nr0 * 0.3, Nr0 * 1.9);
    // [IMPENNATA] progetto in prova (impennata.js): solo trazione posteriore e solo se l'auto ha tn.wheelie. Senza, tutto come sopra
    if (tn.wheelie && !P.fwd && !P.awd) Nr = this.impennata(h, m, lift, Nr0, cgE, hopF, tn.wheelie);
    // differenziale: aperto (la ruota scarica gira a vuoto), Torsen (ripartisce), autobloccante (blocca)
    const dk = tn.diff === 'saldato' ? 1.03 : tn.diff === 'lsd' ? 1 : tn.diff === 'torsen' ? 0.96 : 0.87;   // saldato (v0.299): bloccato al 100 %
    // assetto: in partenza un posteriore che si "siede" (o un anteriore che non si alza) carica le ruote motrici
    const launchK = 1 + (((tn.susp || {}).launch || 1) - 1) * (1 - SIM_SS(4, 22, Math.abs(this.v)));
    this.bumpU = Math.max(0, (this.bumpU || 0) - h * 3.2);          // assetto duro o radente: dopo una buca la gomma molla per un attimo
    this.scrapeT = Math.max(0, (this.scrapeT || 0) - h);
    const Fmax = P.mu * (P.tr ?? 1.08) * Nr * (1 - 0.08 * (Nr / (Math.max(7260, Nr0 * 1.05) * Math.sqrt((tn.tyre || {}).wk || 1)) - 1))   // gomma larga (wk, v0.287): regge più carico
      * this.tireGrip() * dk * launchK * (1 - this.bumpU)
      * (tn.wheelie && tn.wheelie.drag > 1 ? (1 + (tn.wheelie.drag - 1) * (1 - SIM_SS(6, 22, Math.abs(this.v))) * (1 - (this.wet || 0))) * (1 - 0.3 * (this.wet || 0)) : 1);   // [IMPENNATA] gomma da drag in partenza (impennata.js)
    // gomma: lo slittamento "visto" dal battistrada segue quello reale con un ritardo (lunghezza di rilassamento ~0,3 m),
    // poi curva di Pacejka della mescola: picco, e oltre la forza cala più o meno in fretta
    const ty = tn.tyre || { B: 20, C: 1.42, E: 0.1 };
    this.kap = (this.kap || 0) + (slip - (this.kap || 0)) * Math.min(1, h * (Math.abs(this.v) + 3) / 0.3);
    const bk = ty.B * this.kap;
    let fr = Math.sin(ty.C * Math.atan(bk - ty.E * (bk - Math.atan(bk))));
    const kpk = Math.tan(Math.PI / (2 * Math.max(1.05, ty.C))) / ty.B;      // slittamento del picco
    // quanto della caduta dopo il picco resta (1 = come prima). Col segno: con lo slittamento all'indietro (freno motore,
    // scalata, ruote lanciate su un'auto fermata) la gomma frena; prima di v0.104 qui diventava una spinta in avanti e la
    // ruota prendeva a girare all'indietro sempre più forte, sgommando anche a motore spento
    if (Math.abs(this.kap) > kpk) fr = Math.sign(fr) * (1 - (1 - Math.abs(fr)) * (ty.fall ?? 0.45));
    const Ft = Fmax * fr;
    this.slipNow = slip;
    this.slipPow = Math.abs(Ft * (vw - this.v));                          // potenza dissipata nello slittamento (W)
    // attriti di trasmissione, cuscinetti e gomme che rotolano; P.lossK li scala per le auto piccole e strette (di serie 1: Supra e V40 come prima)
    const Tloss = (6 + 0.35 * Math.abs(this.ww)) * Math.tanh(this.ww * 4) * (P.lossK ?? 1);
    const Tload = Ft * P.r + Tloss;

    // ---- frizione: coppia trasmessa (aggancio implicito, stabile) ------------------------------
    const G = this.ratio(this.gear);
    // semiassi e albero di trasmissione elastici: oscillazione di 3–5 Hz su attacco e stacco del gas
    const Ig = 0.5 * (P.Ks ? P.Ks / 16000 : 1), Ks = P.Ks || 16000, Cs = 260 * (P.Ks ? Math.sqrt(P.Ks / 16000) : 1);
    const Ts = Ks * this.phi + Cs * (this.wo - this.ww);
    const cap = P.clutchMax * (this.frizK ?? 1) * SIM_SS(0.15, 0.85, 1 - clutchPos);   // frizK: frizione consumata (frizione.js, v0.320)
    let Tc = 0;
    if (G !== 0 && cap > 0) {
      const s = this.we - this.wo * G;
      const Tlock = (s / h + Te / P.Ie + G * Ts / Ig) / (1 / P.Ie + G * G / Ig);
      Tc = SIM_CLAMP(Tlock, -cap, cap);
    }
    this.Tc = Tc;
    this.we += h * (Te - Tc) / P.Ie;
    if (this.we < 0) this.we = 0;
    this.wo += h * (Tc * G - Ts) / Ig;
    this.ww += h * (Ts - Tload) / P.Iw;
    this.phi += h * (this.wo - this.ww);
    this.theta = (this.theta + this.we * h) % (4 * Math.PI);

    // ---- vettura ---------------------------------------------------------------------------------
    const v0 = this.v;
    // resistenza dell'aria: in scia a un'auto davanti (draft, 0..1 deciso dal gioco) ne resta meno; il rimorchio ne aggiunge
    const tk = this.trailerKg || 0;
    // vento (meteo2d.js): windV = componente contro la marcia in m/s (negativo = a favore), windX = di traverso. L'aria che
    // conta è quella relativa all'auto; il vento di traverso aggiunge un po' di resistenza. Di serie 0: tutto come prima
    const vr = this.v + (this.windV || 0), crossK = 1 + 0.12 * Math.min(1, Math.abs(this.windX || 0) / 15);
    const drag = 0.5 * 1.2 * (P.cd * ((tn.susp || {}).cdK || 1) * (1 + this.damage * 0.25 + 0.04 * (this.winPos || 0)) * P.A * (1 - (this.draft || 0)) * crossK + (tk ? 0.85 : 0)) * vr * Math.abs(vr)
      + (this.scrapeT > 0 ? Math.sign(this.v) * 0.06 * this.massNow() * 9.81 : 0);   // fondo che striscia: frena un po'
    // ---- freni: ogni asse frena fino a quanto tiene la sua gomma, col carico che in frenata va avanti ----------------------
    // ripartizione fissa (P.bf sull'anteriore). Con l'ABS l'asse al limite lavora a impulsi; senza ABS si blocca e striscia
    // (attrito radente, circa tre quarti), finché il pedale non si alleggerisce. I dischi si scaldano e perdono efficacia.
    const ty2 = tn.tyre || {}, mu = (P.mu * 0.92 + 0.08) * this.tireGrip() * (ty2.brake || 1) * (1 - 0.6 * this.bumpU);
    const wf0 = P.fwd ? P.rearW : 1 - P.rearW, W = m * 9.81 - lift;
    const Nf = this.whTh > 0 ? 0 : SIM_CLAMP(W * wf0 - m * this.pz * cgE / P.wb, W * 0.15, W * 0.95), Nrb = W - Nf;   // [IMPENNATA] muso su: davanti non frena
    const pads = (tn.maint || {}).pads ?? 1;
    const BK = tn.brakes || {};                                           // impianto montato da Luca (v0.208), di serie {}
    const req = I.brake * m * 9.81 * (P.bk ?? 1.15) * (BK.bk || 1) * (0.7 + 0.3 * Math.min(1, pads / 0.3)) * this.padK();
    if (pads < 0.1 && I.brake > 0.3 && Math.abs(this.v) > 3 && Math.random() < h * 3) this.events.push({ type: 'grind' });   // ferro su ferro
    const av = Math.abs(this.v), bf = (P.bf ?? 0.65) + (BK.bf || 0), slide = 0.75;
    const axle = (rq, grip, key) => {
      if (P.abs !== false) {
        const on = rq > grip * 0.97 && av > 1.5;
        if (on) this.absOn = true;
        return on ? grip * (this.absPh < 0.7 ? 0.97 + (BK.absHi || 0) : 0.8 + (BK.absK || 0)) : rq;
      }
      if (!this[key] && rq > grip && av > 1) this[key] = true;
      else if (this[key] && (rq < grip * 0.7 || av < 0.4)) this[key] = false;
      return this[key] ? grip * slide : rq;
    };
    this.absOn = false;
    if (P.abs !== false) this.absPh = ((this.absPh || 0) + h * 14) % 1;
    const FbF = axle(req * bf, mu * Nf, 'lockF'), FbR = axle(req * (1 - bf), mu * Nrb, 'lockR');
    let Fb = FbF + FbR;
    this.abs = this.absOn;
    this.locked = this.lockF || this.lockR;
    this.lockPow = ((this.lockF ? FbF : 0) + (this.lockR ? FbR : 0)) * av;     // potenza che le gomme bloccate consumano strisciando
    this.brakePow = Fb * av;
    const Froll = P.crr * (1 + Math.abs(this.v) / 120) * (m + tk) * 9.81 * (this.crrK ?? 1);
    // massa da muovere: auto, rimorchio, e l'inerzia delle ruote non motrici (quelle motrici girano già nel loro modello)
    const mI = m + tk + (P.Iwf ?? P.Iw * 0.75) / (P.r * P.r);
    if (Math.abs(this.v) < 0.03) {
      const Fs = Fb + Froll;
      if (Math.abs(Ft) <= Fs) this.v = 0;
      else this.v += h * (Ft - Math.sign(Ft) * Fs) / mI;
    } else {
      let nv = this.v + h * (Ft - drag - Math.sign(this.v) * (Froll + Fb) - (m + tk) * 9.81 * (this.grade || 0)) / mI;
      if (Math.sign(nv) !== Math.sign(this.v) && Math.abs(Ft) < Fb + Froll) nv = 0;
      this.v = nv;
    }
    // parcheggio (leva in P del cambio automatico, deciso fuori): il cambio è bloccato, le ruote motrici non girano e
    // l'auto resta ferma. Di serie è spento: Supra e V40 vanno come prima
    if (this.park && this.gear === 0) { this.wo = 0; this.ww = 0; this.phi = 0; this.v *= Math.max(0, 1 - h * 40); if (Math.abs(this.v) < 0.02) this.v = 0; }
    this.acc += ((this.v - v0) / h - this.acc) * Math.min(1, h / 0.05);

    // ---- accensione, avviamento, stallo ---------------------------------------------------------------
    if (this.running) this.runT += h;
    if (this.ign && this.starter && !this.running) {
      this.crankT += h;
      const assist = SIM_SS(0.03, 0.25, I.thr);
      if (this.crankT > this.catchAt * (1 - 0.25 * assist) && rpm > 110 && this.fuel > 0 && !this.rotto) { this.running = true; this.runT = 0; this.iacI = 0.05; }
    }
    if (this.running && this.starter && rpm > 500) this.starter = false;
    if (this.running && rpm < 300 && !this.starter) { this.running = false; this.stalled = true; }
    if (!this.ign) this.running = false;
  }

  // parametri per il motore audio
  audioParams() {
    const P = this.P, vw = this.ww * P.r;
    return {
      knock: Math.min(1, (this.tune.knock || 0) + (this.saluteKnock || 0)) * (this.running && this.thr > 0.6 && this.rpm > 2500 ? 1 : 0),   // battito in testa (centralina.js, v0.260)
      rpm: this.rpm, charge: this.charge * (0.35 + 0.65 * (this.softK ?? 1)), soft: 1 - (this.softK ?? 1), air: this.air, thr: this.thr, boost: this.pipeP, turbo: this.tur,
      seq: this.seqT > 0 ? 1 : 0, seqT: this.seqT || 0,   // limitatore a ritmo (v0.272): dsp.js suona i colpi della sequenza col suo orologio
      cut: this.cut, ovr: this.ovr, running: this.running ? 1 : 0, starter: this.starter ? 1 : 0,
      speed: Math.abs(this.v), spin: Math.max(SIM_CLAMP((Math.abs(vw - this.v) - 1.5) / 5, 0, 1), this.locked ? SIM_CLAMP(Math.abs(this.v) / 10, 0, 0.9) : 0), abs: this.abs ? 1 : 0, tc: this.tcAct ? 1 : 0, iat: this.iat || 0,
      drive: Math.abs(this.Tc * this.ratio(this.gear)) / 3000, gearRpm: this.ww * this.ratio(this.gear) * 9.5493,
      rev: this.gear === -1 ? 1 : 0, wg: this.wg, sec: this.tune.turbo.twin ? this.sec : 0,
      rattle: this.running && (this.gear === 0 || this.shiftSeq) && this.clutch < 0.3 ? 1 - SIM_SS(900, 1600, this.rpm) : 0,
      pump: this.pumpT > 0 ? 1 : this.running ? 0.25 : 0, win: this.winPos || 0, winMot: this.winMot || 0,
    };
  }
}

