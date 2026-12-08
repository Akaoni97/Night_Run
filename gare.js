// ============================================================================
//  Night Run · Gare in strada (dopo ritrovo.js, v0.284, chiesto dal proprietario)
//  Ogni tanto, più spesso di notte, un'auto preparata ti si affianca nella corsia accanto, sfanala due volte e sgasa
//  (scoppio e fiammata): è una sfida. In alto la domanda con le puntate; se non rispondi in pochi secondi se ne va.
//  Solo dove si può correre: tratti senza limite o a 150-160 (limiti.js), mai in città (capitali) né nei lavori.
//  Due tipi:
//    · SPRINT: partenza lanciata affiancati (conto alla rovescia 3-2-1 con le frecce del rivale), traguardo a 1,2-2,2 km,
//      segnato sul radar;
//    · STACCO: vince chi si porta 200 m avanti (al massimo 4 km, poi vince chi è davanti).
//  Il rivale è un'auto vera del gioco, preparata: rapporto peso/potenza vicino al tuo (un po' meglio o un po' peggio),
//  si muove con la sua fisica semplice (potenza, peso, aria: `garaAcc`) e scarta il traffico come te; il traffico è un
//  ostacolo per tutti e due. Gli urti sono quelli veri di game.js: se fai un incidente la gara è persa.
//  Soldi: la puntata la scegli tu, il tetto cresce coi km (`garaTetto`), mai a credito (si paga al VIA, vincendo il
//  doppio). Autovelox e Tutor multano come sempre; una volante vicina può metterti a inseguire (ricercato).
//  Radar: il rivale in rosso, il traguardo come la meta, in basso GARA col distacco (`garaRadar`).
//  Stato salvato in game.s.vg.gare (vinte, perse, guadagno, record); la gara in corso in game.gara (non si salva).
//  Si spegne in Impostazioni → Guida («Sfide in strada», localStorage nr_gare_off).
// ============================================================================
const GARA = {
  primaKm: 8,                         // prima nessuna sfida (il tutorial e i primi lavori)
  ogniKm: [7, 14],                    // km tra una sfida e l'altra, di notte
  giornoK: 1.8,                       // di giorno più rare
  vOff: [55, 150],                    // km/h a cui ti si affianca (fuori da qui non ti sfida)
  arrivo: 45,                         // m dietro da cui arriva
  offerta: 6,                         // secondi per rispondere, poi se ne va
  conto: 3,                           // secondi del conto alla rovescia
  sprint: [1200, 2200],               // m del traguardo
  stacco: 200, staccoMax: 4000,       // m di vantaggio per vincere lo stacco, m oltre i quali vince chi è davanti
  sprintP: 0.6,                       // quante sfide sono sprint (le altre stacco)
  quote: [0.25, 0.5, 1],              // puntate in parti del tetto
  forza: [0.86, 1.06],                // rapporto potenza/peso del rivale rispetto al tuo (v0.314: prima 0,88-1,12, con le auto potenti era imprendibile)
  punta: [0.95, 1.03],                // velocità di punta del rivale rispetto alla tua (rapporti e limitatore veri della tua auto)
  elastico: { m: 250, giu: 0.16, su: 0.06 }, // gara viva: davanti di tanti m il rivale molla fino a giu, dietro spinge fino a su (solo in accelerazione)
  eff: 0.77,                          // potenza che arriva a terra (cambiate, perdite): tarata sulla fisica vera, test/gare.test.js
  cda: 0.72, roll: 0.012, presa: 7.5, // aria (m²), rotolamento, accelerazione massima (aderenza) del rivale
  frenata: 7,                         // m/s² del rivale quando deve accodarsi
  polizia: { raggio: 90, p: 0.6 },    // una volante a meno di tanti m durante la gara ti vede (probabilità)
  auto: ['golf', 'p205', 'p106', 'uno', 'williams', 'cinquecento', 'r5', 'e30', 'e36', 'e34', 'b2002', 'supra', 'a3', 'clio', 'p206', 'p308', 'v850', 'a80', 'corsa', 'punto', 'polo', 'v40'],
};

// accelerazione del rivale a velocità v (m/s): R = { w (watt), kg }
// v0.314: R.presa (m/s², aderenza vera della tua auto), R.cda (la tua aria), R.vmax (m/s: la tua punta ai rapporti veri) se ci sono
function garaAcc(v, R) {
  const P = R.w * GARA.eff, m = R.kg, vv = Math.max(4, v);
  let spinta = Math.min((R.presa || GARA.presa) * m, P / vv);
  if (R.vmax) spinta *= Math.max(0, Math.min(1, (R.vmax - v) / (R.vmax * 0.04)));   // come al limitatore in ultima: oltre la punta non spinge
  const aria = 0.5 * 1.2 * (R.cda || GARA.cda) * v * v, rot = m * 9.81 * GARA.roll;
  return (spinta - aria - rot) / m;
}
// i limiti veri della tua auto (sim = SupraSim): aderenza in spinta, aria, velocità di punta coi rapporti e il limitatore
function garaLimiti(sim) {
  const P = sim.P || {}, top = (P.gears || []).length - 1, rat = top > 0 ? P.gears[top] * (P.fd || 1) : 0;
  const vmax = rat > 0 && P.limiter && P.r ? P.limiter * P.r / (rat * 9.5493) : 0;
  const mu = (P.mu || 1) * (P.tr ?? 1.08);
  const presa = Math.max(4, Math.min(GARA.presa + 1.5, 9.81 * mu * (P.rearW || 0.5) * (P.fwd ? 0.92 : 1.12)));
  return { presa, cda: P.cd && P.A ? P.cd * P.A : GARA.cda, vmax };
}
// gara viva (v0.314): quanto il rivale spinge secondo il distacco (m, positivo = è davanti lui)
function garaElastico(dist) {
  const E = GARA.elastico, k = Math.max(-1, Math.min(1, dist / E.m));
  return k > 0 ? 1 - E.giu * k : 1 - E.su * k;
}
// il tetto della puntata coi km (come il Ritrovo)
function garaTetto(km) { return km >= 120 ? 1000 : km >= 60 ? 600 : km >= 30 ? 300 : 150; }
// le puntate possibili (mai più dei soldi che hai): [0 = per l'onore, ...]
function garaPuntate(km, soldi) {
  const T = garaTetto(km), out = [];
  for (const q of GARA.quote) { const p = Math.round(T * q / 10) * 10; if (p <= soldi && !out.includes(p)) out.push(p); }
  return out;
}
// si può essere sfidati qui? lim = limite del tratto (null = libero), cap = in una capitale
function garaPosto(lim, cap) { return !cap && (lim === null || lim >= 150); }
// esito: chi ha vinto. G = { tipo, fine (x del traguardo), x0 }, io e lui = posizioni ora, ioP e luiP = un attimo prima
function garaEsito(G, io, lui, ioP, luiP) {
  if (G.tipo === 'sprint') {
    const a = io >= G.fine, b = lui >= G.fine;
    if (!a && !b) return null;
    if (a && b) {                                  // tutti e due nello stesso fotogramma: chi ci è arrivato prima
      const fa = (G.fine - ioP) / Math.max(1e-6, io - ioP), fb = (G.fine - luiP) / Math.max(1e-6, lui - luiP);
      return fa <= fb ? 'io' : 'lui';
    }
    return a ? 'io' : 'lui';
  }
  const dv = io - lui;
  if (dv >= GARA.stacco) return 'io';
  if (dv <= -GARA.stacco) return 'lui';
  if (Math.max(io, lui) - G.x0 > GARA.staccoMax) return dv > 0 ? 'io' : dv < 0 ? 'lui' : 'pari';
  return null;
}

(function gareLogica() {
  if (typeof StreetGame === 'undefined') return;
  const P = StreetGame.prototype;
  const nome = (id) => (typeof CARS !== 'undefined' && CARS[id] && CARS[id].short) || 'Un\'auto';
  const fmt = (n) => Math.round(n).toLocaleString('it-IT');
  const mov = (o) => o.kind === 'traffic' || o.kind === 'police';

  P.gare = function () { const v = this.s.vg || this.s; return v.gare || (v.gare = { vinte: 0, perse: 0, soldi: 0, best: 0, forti: 0, n: 0 }); };
  P.garaOff = false;                    // l'interfaccia lo accende da Impostazioni → Guida
  P.garaKmProssima = function (km) {
    const [a, b] = GARA.ogniKm, k = this.notte && !this.notte() ? GARA.giornoK : 1;
    return km + (a + Math.random() * (b - a)) * k;
  };
  // si può partire con una sfida adesso?
  P.garaQui = function () {
    const sim = this.sim, kmh = sim.v * 3.6, d = this.s.dist;
    if (!this.s.vg || !this.s.vg.firstDone || this.mode !== 'career' || this.inside || this.ap || this.prompt || this.rulli) return false;
    if (d / 1000 < GARA.primaKm || kmh < GARA.vOff[0] || kmh > GARA.vOff[1]) return false;
    if (this.pol && (this.pol.stop || (this.pol.cs && this.pol.cs.length))) return false;
    if (this.polState && this.polState().fuga) return false;
    const lim = this.speedLimit ? this.speedLimit(d) : 130;
    if (!garaPosto(lim === undefined ? 130 : lim, !!(this.loc && this.loc.cap))) return false;
    if (this.limInfo) { const L = this.limInfo(d + 1500); if (L && L.v !== null && L.v < 150) return false; }   // tra poco si rallenta: non vale
    return true;
  };
  // la corsia accanto alla tua libera per un'auto che arriva da dietro
  const libera = (g, lane, x0, x1, salta) => lane >= 1 && lane <= 3 && !g.ents.some((o) => o !== salta && mov(o) && (o.lane === lane || o.to === lane) && o.x > x0 && o.x < x1);
  // l'avversario: un'auto del gioco, col motore preparato quanto basta per stare vicino a te
  P.garaRivale = function (rnd = Math.random) {
    const sim = this.sim, kgP = sim.P.mass || 1300;
    let cvP = 0; try { cvP = sim.estimatePeak().cv; } catch (e) { cvP = 120; }
    cvP = (cvP || 120) * (1 + (sim.extraPw || 0));
    const ok = GARA.auto.filter((id) => typeof CARS !== 'undefined' && CARS[id] && (typeof GAME_TRAFFIC === 'undefined' || GAME_TRAFFIC.some((t) => t.vt === id)));
    const vt = ok.length ? ok[Math.floor(rnd() * ok.length)] : 'golf';
    const kg = (CARS[vt] && (CARS[vt].mass || (CARS[vt].P && CARS[vt].P.mass))) || 1200;
    const f = GARA.forza[0] + rnd() * (GARA.forza[1] - GARA.forza[0]);
    const cv = Math.max(60, Math.round(kg * cvP / kgP * f));
    const L = garaLimiti(sim), vmax = L.vmax ? L.vmax * (GARA.punta[0] + rnd() * (GARA.punta[1] - GARA.punta[0])) : 0;
    return { vt, kg, cv, w: cv * 735.5, f, presa: L.presa, cda: L.cda, vmax, cvP: Math.round(cvP), len: (typeof GAME_TRAFFIC !== 'undefined' && (GAME_TRAFFIC.find((t) => t.vt === vt) || {}).len) || 4.3 };
  };
  // arriva lo sfidante: si mette dietro nella corsia accanto e ti raggiunge
  P.garaArriva = function (rnd = Math.random) {
    const d = this.s.dist, R = this.garaRivale(rnd);
    const lati = [this.lane + 1, this.lane - 1].filter((l) => libera(this, l, d - GARA.arrivo - 25, d + 25));
    if (!lati.length) return null;
    const lane = lati[0], e = { id: this.id++, kind: 'traffic', vt: R.vt, len: R.len, lane, x: d - GARA.arrivo, v: this.sim.v + 7, vT: 40, vBase: 40, color: 'orig', racing: true, gara: true,
      drv: { t: 'aggressivo', T: 0.75, a: 2.4, b: 3.8 } };
    this.ents.push(e);
    this.gara = { fase: 'arriva', e, R, t: 0, tipo: rnd() < GARA.sprintP ? 'sprint' : 'stacco', pop: 0, conto: 0, falsa: 0 };
    this.garaCb('arriva');
    return this.gara;
  };
  P.garaCb = function (k, x) { if (this.onGara) try { this.onGara(k, x); } catch (e) { /* solo effetti */ } };
  // la domanda con le puntate
  P.garaOfferta = function () {
    const G = this.gara, km = this.s.dist / 1000, soldi = this.s.money || 0, P0 = garaPuntate(km, soldi);
    const L = G.tipo === 'sprint' ? (GARA.sprint[0] + Math.random() * (GARA.sprint[1] - GARA.sprint[0])) : 0;
    G.len = Math.round(L / 100) * 100;
    const cosa = G.tipo === 'sprint' ? `sprint fino a ${(G.len / 1000).toFixed(1).replace('.', ',')} km` : `stacco: vince chi si porta ${GARA.stacco} m avanti`;
    const opz = P0.map((p) => ({ label: `Accetta · € ${fmt(p)}`, act: () => this.garaAccetta(p) }));
    if (!P0.length) opz.push({ label: 'Per l\'onore (senza soldi)', act: () => this.garaAccetta(0) });
    opz.push({ label: 'Lascia perdere', act: () => this.garaRifiuta() });
    const ok = this.ask({ kind: 'gara', title: 'Sfida!', time: GARA.offerta,
      text: `${nome(G.e.vt)} preparata (circa ${fmt(G.R.cv)} CV) ti sfanala e sgasa: ${cosa}. Partenza lanciata, affiancati.`,
      options: opz, onTimeout: () => this.garaRifiuta(true) });
    if (!ok) { this.garaVia(); return false; }
    G.fase = 'offerta'; G.t = 0;
    return true;
  };
  P.garaAccetta = function (p) {
    const G = this.gara; if (!G || G.fase !== 'offerta') return false;
    if (p > (this.s.money || 0)) { this.say('Non hai abbastanza soldi per questa puntata', 'info'); this.garaVia(); return false; }
    G.p = p; G.fase = 'conto'; G.t = 0; G.conto = GARA.conto;
    this.say(p ? `Sfida accettata: € ${fmt(p)}. Al VIA si parte!` : 'Sfida accettata, per l\'onore. Al VIA si parte!', 'info');
    this.garaCb('accetta');
    return true;
  };
  P.garaRifiuta = function (tempo) {
    const G = this.gara; if (!G) return;
    this.say(tempo ? `${nome(G.e.vt)} si stufa di aspettare e se ne va` : `Lasci perdere: ${nome(G.e.vt)} sgasa e se ne va`, 'info');
    this.garaVia();
  };
  // il rivale torna traffico normale (un po' arrabbiato) e la gara finisce
  P.garaVia = function () {
    const G = this.gara; if (!G) return;
    const e = G.e; e.racing = false; e.gara = false; e.sig = 0; e.to = 0;
    e.vBase = e.vT = Math.max(e.v, Math.min(48, this.sim.v + 6));
    this.gara = null;
  };
  // fine della gara: soldi, statistiche, diario, pensieri
  P.garaFine = function (esito, perche) {
    const G = this.gara; if (!G) return null;
    const S = this.gare(), p = G.fase === 'corsa' ? G.p || 0 : 0, n = nome(G.e.vt);   // la puntata si paga al VIA
    if (G.fase === 'corsa') S.n++;
    if (esito === 'io') {
      this.s.money += p * 2; S.vinte++; S.soldi += p; S.best = Math.max(S.best, p);
      if (G.R.cv > G.R.cvP) S.forti++;
      this.say(p ? `Hai battuto la ${n}! + € ${fmt(p * 2)}` : `Hai battuto la ${n}!`, 'money');
      if (this.vgThink) this.vgThink(S.vinte === 1 ? 'Ah! Si è visto chi ha il pedale più pesante.' : 'Un\'altra. La macchina va, e lo sa anche lui.');
      if (this.diaAdd) this.diaAdd('gara', `Vinta una sfida contro una ${n}${p ? ` (€ ${fmt(p)})` : ''}`);
      if (this.statAdd) this.statAdd('gareVinte');
    } else if (esito === 'pari') {
      this.s.money += p; this.say(`Pari con la ${n}: la puntata torna a te`, 'info');
    } else if (esito === 'annullata') {
      this.s.money += p; this.say(perche || 'Sfida annullata', 'info');
    } else {
      S.perse++; S.soldi -= p;
      this.say(perche || (p ? `La ${n} ti ha battuto: € ${fmt(p)} persi` : `La ${n} ti ha battuto`), 'police');
      if (this.vgThink) this.vgThink('Andava più di quanto sembrava. Da Luca qualcosa da fare c\'è.');
      if (this.statAdd) this.statAdd('garePerse');
    }
    G.e.flashT = 1.2; this.garaCb('fine', esito);
    this.garaVia();
    return esito;
  };

  // il rivale nel traffico: la sua accelerazione, scarta chi va piano se la corsia accanto è libera, se no si accoda
  P.garaGuida = function (e, R, dt) {
    const d = this.s.dist, sim = this.sim, look = 30 + e.v * 1.4;
    let gap = Infinity, vl = 0;
    for (const o of this.ents) {
      if (o === e || !mov(o) || o.chase || (o.lane !== e.lane && o.to !== e.lane) || o.x <= e.x) continue;
      const s = o.x - e.x - ((o.len || 4.6) + (e.len || 4.4)) / 2; if (s < gap) { gap = s; vl = o.v || 0; }
    }
    if (!this.inside && d > e.x && Math.abs(this.laneZ - GAME_LANE_Z[e.lane]) < 1.7) {
      const s = d - e.x - ((e.len || 4.4) + 4.5) / 2; if (s < gap) { gap = s; vl = sim.v; }
    }
    if (e.sig > 0) { e.sig -= dt; if (e.sig <= 0 && e.to) { e.lane = e.to; e.to = 0; } }
    let a = garaAcc(e.v, R);
    const G = this.gara;
    if (G && G.fase === 'corsa' && a > 0) a *= garaElastico(e.x - d);
    if (gap < look && vl < e.v + 0.5) {
      if (!e.to) {
        for (const l of [e.lane + 1, e.lane - 1]) {
          if (l < 1 || l > 3) continue;
          const vicino = Math.abs(this.laneZ - GAME_LANE_Z[l]) < 1.7 && d > e.x - 12 - Math.max(0, sim.v - e.v) * 2 && d < e.x + 14;
          if (!vicino && libera(this, l, e.x - 12 - 15, e.x + 30 + e.v * 0.6, e)) { e.to = l; e.sig = 0.35; break; }
        }
      }
      if (!e.to || e.sig > 0.2) {                  // si accoda: frena quanto basta
        const need = (e.v - vl) > 0 ? (e.v - vl) * (e.v - vl) / (2 * Math.max(1, gap - 5)) : 0;
        if (gap < 8 + e.v * 0.5 || need > 0.5) a = Math.min(a, -Math.min(GARA.frenata, need + (gap < 8 ? 2 : 0)));
      }
    }
    e.acc = a; e.v = Math.max(0, e.v + a * dt);
  };

  // un passo: chiamato dopo update
  P.garaPasso = function (dt) {
    const G = this.gara, sim = this.sim, d = this.s.dist;
    if (!G) {
      if (this.garaOff) return;
      const km = d / 1000;
      if (this._garaKm === undefined) this._garaKm = Math.max(GARA.primaKm, this.garaKmProssima(km));
      if (km > this._garaKm && this.garaQui()) { this._garaKm = this.garaKmProssima(km); this.garaArriva(); }
      else if (km > this._garaKm + 3) this._garaKm = this.garaKmProssima(km);   // qui non si poteva: la prossima più avanti
      return;
    }
    const e = G.e;
    G.t += dt;
    if (!this.ents.includes(e)) {                  // tolto dalla strada (troppo indietro o troppo avanti)
      if (G.fase === 'corsa') this.garaFine(G.prevLui < d - 150 ? 'io' : G.prevLui > d + 150 ? 'lui' : 'annullata', G.prevLui < d - 150 || G.prevLui > d + 150 ? null : 'Lo sfidante è sparito: sfida annullata');
      else if (G.fase === 'conto') this.garaFine('annullata', 'Lo sfidante è sparito: sfida annullata');
      else this.gara = null;
      return;
    }
    // affiancato: velocità e posizione per stare accanto a te, nella corsia vicina
    const affianca = () => {
      if (e.sig > 0) { e.sig -= dt; if (e.sig <= 0 && e.to) { e.lane = e.to; e.to = 0; } }
      if (e.lane === this.lane && !e.to) {
        const l = [this.lane + 1, this.lane - 1].find((q) => libera(this, q, e.x - 20, e.x + 20, e)); if (l) { e.to = l; e.sig = 0.4; }
      }
      const dx = d + 1.8 - e.x, vt = sim.v + Math.max(-4, Math.min(4, dx * 1.2));   // un filo avanti: nella corsia più lontana sembra affiancato
      e.acc = Math.max(-6, Math.min(6, (vt - e.v) * 3 + (this.meAcc || 0))); e.v = Math.max(0, e.v + e.acc * dt);
    };
    if (G.fase === 'arriva') {
      const dx = d - e.x;
      if (this.inside || this.ap || G.t > 30) { this.garaVia(); return; }
      if (G.affianco || Math.abs(dx) < 2.5 || dx < 0) {
        G.affianco = true; affianca();
        if (this.prompt) return;                   // c'è già una domanda aperta: ti resta accanto e aspetta
        e.flashT = 1.0; G.pop++; this.garaCb('sgasa');
        this.garaOfferta();
      } else e.v += (sim.v + Math.max(4, Math.min(9, dx * 0.4)) - e.v) * Math.min(1, dt * 3) + Math.max(0, this.meAcc || 0) * dt;
      return;
    }
    if (G.fase === 'offerta') {
      affianca();
      if (G.t > 1.2 && !G.pop2) { G.pop2 = true; G.pop++; e.flashT = 0.8; this.garaCb('sgasa'); }
      if (this.inside || this.ap) { this.prompt = null; this.garaVia(); }
      return;
    }
    if (G.fase === 'conto') {
      affianca();
      e.sig = 0; const prima = Math.ceil(G.conto); G.conto -= dt;
      e.blink = true;
      if (Math.ceil(G.conto) !== prima && G.conto > 0) this.garaCb('conto', Math.ceil(G.conto));
      const kmh = sim.v * 3.6;
      if (this.inside || this.ap || kmh < 35) { this.garaFine('annullata', 'Ti sei fermato prima del VIA: sfida annullata'); return; }
      if (d - e.x > 9) {                           // falsa partenza
        G.falsa++;
        if (G.falsa > 1) { this.garaFine('annullata', 'Due false partenze: lo sfidante ti manda a quel paese e se ne va'); return; }
        this.say('Falsa partenza! Si rifà il conto', 'info'); G.conto = GARA.conto; this.garaCb('falsa');
        return;
      }
      if (G.conto <= 0) {
        if (G.p) this.s.money -= G.p;
        G.fase = 'corsa'; G.t = 0; G.x0 = Math.min(d, e.x); G.fine = G.x0 + (G.len || 0); G.crash = this.s.crashes || 0; G.prevIo = d; G.prevLui = e.x;
        e.blink = false; G.pop++; this.garaCb('via');
      }
      return;
    }
    if (G.fase === 'corsa') {
      const luiP = G.prevLui;
      this.garaGuida(e, G.R, dt);
      if ((this.s.crashes || 0) > G.crash) { this.garaFine('lui', 'Incidente: la sfida è persa' + (G.p ? ` (€ ${fmt(G.p)})` : '')); return; }
      if (this.inside || this.ap) { this.garaFine('lui', 'Ti sei fermato: la sfida è persa' + (G.p ? ` (€ ${fmt(G.p)})` : '')); return; }
      // la polizia: una volante vicina vi vede correre
      if (typeof POL === 'undefined' || !POL.off) for (const o of this.ents) {
        if (o.kind !== 'police' || o.busy || o.chase || o.pursuit || o.garaVista || Math.abs(o.x - d) > GARA.polizia.raggio) continue;
        o.garaVista = true;
        if (Math.random() < GARA.polizia.p && this.polJoin) {
          if (this.polStelle) this.polStelle(1); else { this.polState().fuga = true; this.s.heat = 1; }
          if (this.polJoin(o, 25, 0, true)) this.say('Una volante vi ha visto correre: sirena accesa, ti sta dietro!', 'police');
        }
      }
      const r = garaEsito(G, d, e.x, G.prevIo, luiP);
      G.prevIo = d; G.prevLui = e.x;
      if (r) this.garaFine(r);
    }
  };
  // per il radar: il traguardo e il distacco
  P.garaRadar = function () {
    const G = this.gara; if (!G || !G.e) return null;
    const d = this.s.dist, dv = d - G.e.x;
    return { fase: G.fase, tipo: G.tipo, conto: G.conto, distacco: dv, fine: G.fase === 'corsa' && G.tipo === 'sprint' ? G.fine : null, manca: G.fase === 'corsa' && G.tipo === 'sprint' ? G.fine - d : null };
  };

  const up = P.update;
  P.update = function (dt) {
    up.call(this, dt);
    if (this.track !== 'city' || !(dt > 0)) return;
    this.garaPasso(dt);
  };
})();

// traguardi delle gare
(function gareTraguardi() {
  if (typeof TRG_LIST === 'undefined') return;
  const S = (g) => ((g.s.vg && g.s.vg.gare) || {});
  TRG_LIST.push(
    { id: 'gara1', name: 'Fari negli specchietti', text: 'Vinci la prima sfida in strada.', prize: { soldi: 300 }, check: (g) => (S(g).vinte || 0) >= 1 },
    { id: 'gara10', name: 'Re dell\'autostrada', text: 'Vinci 10 sfide in strada.', prize: { cassa: 'argento' }, check: (g) => [Math.min(10, S(g).vinte || 0), 10] },
    { id: 'garaForte', name: 'Davide e Golia', text: 'Batti in una sfida un\'auto con più cavalli della tua.', prize: { cassa: 'oro' }, check: (g) => (S(g).forti || 0) >= 1 },
  );
})();
if (typeof STAT_VOCI !== 'undefined' && !STAT_VOCI.some((v) => v[0] === 'gareVinte')) STAT_VOCI.push(['gareVinte', 'Sfide vinte', (v) => v], ['garePerse', 'Sfide perse', (v) => v]);

// ============================================================================
//  Nel browser: fiammata e scoppio del rivale quando sgasa, conto alla rovescia, interruttore in Impostazioni → Guida
// ============================================================================
(function gareSchermo() {
  if (typeof document === 'undefined' || typeof Street2D === 'undefined') return;
  const KEY = 'nr_gare_off', S2 = Street2D.prototype, prev = S2.drawComics;
  const spento = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const avvisi = [];                                   // scritte grandi in mezzo: { txt, col, t }
  const fiamme = [];                                   // fiammate sul rivale: { e, t }

  // ---- suono: lo scoppio del rivale e il bip del conto, fatti a codice
  function suono(tipo) {
    const A = window.nightRun && window.nightRun.audio; if (!A || !A.ctx || A.ctx.state !== 'running') return;
    let V = 0.8; try { const S = JSON.parse(localStorage.getItem('banco2jz') || '{}'); if (S.muted) return; if (S.vol >= 0) V = S.vol / 100; } catch (e) { /* ignora */ }
    const ctx = A.ctx, t = ctx.currentTime + 0.01, out = ctx.createGain(); out.gain.value = V; out.connect(A.comp || ctx.destination);
    if (tipo === 'bip' || tipo === 'via') {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = tipo === 'via' ? 1320 : 880;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.005); g.gain.setValueAtTime(0.06, t + (tipo === 'via' ? 0.32 : 0.12)); g.gain.linearRampToValueAtTime(0, t + (tipo === 'via' ? 0.36 : 0.15));
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.4); return;
    }
    // sgasata: ringhio che sale e scende, poi due scoppi
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(190, t + 0.28); o.frequency.exponentialRampToValueAtTime(80, t + 0.7);
    lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.05); g.gain.linearRampToValueAtTime(0.0, t + 0.75);
    o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + 0.8);
    for (const [dt, k] of [[0.62, 1], [0.78, 0.7]]) {
      const n = ctx.createBufferSource(), b = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.12), ctx.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
      const gg = ctx.createGain(), bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 1800;
      n.buffer = b; gg.gain.value = 0.22 * k; n.connect(bp).connect(gg).connect(out); n.start(t + dt);
    }
  }

  function aggancia(game) {
    if (!game || game._gareUI) return;
    game._gareUI = true; game.garaOff = spento();
    game.onGara = (k, x) => {
      const G = game.gara;
      if (k === 'sgasa' && G) { fiamme.push({ e: G.e, t: 0 }); suono('sgasa'); }
      else if (k === 'conto') { avvisi.push({ txt: String(x), col: '#ffd23f', t: 0 }); suono('bip'); }
      else if (k === 'accetta') { avvisi.push({ txt: String(GARA.conto), col: '#ffd23f', t: 0 }); suono('bip'); }
      else if (k === 'via' && G) { avvisi.push({ txt: 'VIA!', col: '#b8ff3a', t: 0 }); suono('via'); fiamme.push({ e: G.e, t: 0 }); }
      else if (k === 'falsa') avvisi.push({ txt: 'FALSA!', col: '#ff4d4d', t: 0 });
      else if (k === 'fine') avvisi.push(x === 'io' ? { txt: 'VINTA!', col: '#b8ff3a', t: 0 } : x === 'lui' ? { txt: 'PERSA', col: '#ff4d4d', t: 0 } : { txt: 'ANNULLATA', col: '#cfd6ff', t: 0 });
    };
  }

  S2.drawComics = function (g, dt) {
    const game = window.nightRun && window.nightRun.game;
    if (game && this === window.nightRun.view2d) {
      aggancia(game);
      // fiammata e scoppio dal terminale del rivale (le auto guardano a destra: lo scarico è a sinistra in basso)
      for (let i = fiamme.length - 1; i >= 0; i--) {
        const F = fiamme[i]; F.t += dt;
        if (F.t > 0.9) { fiamme.splice(i, 1); continue; }
        const sc = F.e._scr; if (!sc) continue;
        const x = sc.left + 1, y = sc.y - 9 * sc.k, on = (F.t > 0.55 && F.t < 0.7) || (F.t > 0.72 && F.t < 0.84);
        if (!F.cm && F.t > 0.6) { F.cm = true; if (this.comicEv) this.comicEv('scoppioL', x - 30, y - 26, 1.1); }
        if (on) {
          const L = (14 + 10 * Math.random()) * sc.k;
          g.fillStyle = '#ff8a1a'; g.beginPath(); g.moveTo(x, y - 3 * sc.k); g.lineTo(x - L, y); g.lineTo(x, y + 3 * sc.k); g.closePath(); g.fill();
          g.fillStyle = '#ffe07a'; g.beginPath(); g.moveTo(x, y - 1.5 * sc.k); g.lineTo(x - L * 0.55, y); g.lineTo(x, y + 1.5 * sc.k); g.closePath(); g.fill();
          if (this.light) this.light(g, x - L * 0.4, y, 22, 12, '#ff9a3a', 0.5, 3);
          if (this.lightAdd) this.lightAdd(x - L * 0.4, y, 50, 26, '255,150,60', 0.9);
        }
      }
      // rivale: frecce accese nel conto alla rovescia (tutte e due, come le quattro frecce)
      const G = game.gara;
      if (G && G.e && G.e.blink && G.e._scr && Math.floor(performance.now() / 300) % 2 === 0) {
        const sc = G.e._scr; g.fillStyle = '#ffa020';
        g.fillRect(sc.left + 1, sc.y - 20 * sc.k, 3, 2); g.fillRect(sc.left + sc.w - 4, sc.y - 20 * sc.k, 3, 2);
        if (this.light) { this.light(g, sc.left + 2, sc.y - 20 * sc.k, 9, 6, '#ffa020', 0.35, 3); this.light(g, sc.left + sc.w - 3, sc.y - 20 * sc.k, 9, 6, '#ffa020', 0.35, 3); }
      }
    }
    prev.call(this, g, dt);
    // scritte grandi del conto alla rovescia, sopra a tutto
    if (game && this === window.nightRun.view2d && avvisi.length) {
      const W = this.LW || 640;
      for (let i = avvisi.length - 1; i >= 0; i--) {
        const A = avvisi[i]; A.t += dt; if (A.t > 0.95) { avvisi.splice(i, 1); continue; }
        if (i < avvisi.length - 1) continue;           // solo l'ultima
        const sc = A.txt.length > 3 ? 7 : 12, pop = A.t < 0.08 ? 1.3 : 1, s = Math.round(sc * pop), w = this.textW(A.txt, s), x = Math.round(W / 2 - w / 2), y = 92;
        g.save(); g.globalAlpha = A.t > 0.7 ? Math.max(0, 1 - (A.t - 0.7) / 0.25) : 1;
        this.text(g, A.txt, x + 3, y + 3, '#0a0d18', s); this.text(g, A.txt, x, y, A.col, s);
        g.restore();
      }
    }
  };

  // Impostazioni → Guida: «Sfide in strada»
  function interruttore() {
    if (document.getElementById('gareSel')) return true;
    const sugg = document.getElementById('suggSel'), lab = sugg && sugg.closest('label'); if (!lab) return false;
    const L = document.createElement('label'); L.className = lab.className; L.textContent = 'Sfide in strada ';
    const s = document.createElement('select'); s.id = 'gareSel'; s.setAttribute('aria-label', 'Sfide in strada: auto che ti sfidano in autostrada');
    s.innerHTML = '<option value="si">accese</option><option value="no">spente</option>'; s.value = spento() ? 'no' : 'si';
    s.addEventListener('change', () => {
      const off = s.value === 'no'; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) { /* ignora */ }
      const game = window.nightRun && window.nightRun.game; if (game) { game.garaOff = off; if (off && game.gara) { if (game.prompt && game.prompt.kind === 'gara') game.prompt = null; game.garaVia(); } }
    });
    L.appendChild(s); lab.after(L); return true;
  }
  let prove = 0; const tm = setInterval(() => { if (interruttore() || ++prove > 60) clearInterval(tm); }, 500);

  window.NightGare = {
    GARA,
    sfida() { const g = window.nightRun && window.nightRun.game; if (!g || g.gara) return null; return g.garaArriva(); },   // prova a mano dalla console
    get stato() { const g = window.nightRun && window.nightRun.game; return g ? { gara: g.gara && { fase: g.gara.fase, tipo: g.gara.tipo, p: g.gara.p, rivale: g.gara.R }, gare: g.gare(), prossima: g._garaKm } : null; },
    suono,
  };
})();

if (typeof module !== 'undefined') module.exports = { GARA, garaAcc, garaLimiti, garaElastico, garaTetto, garaPuntate, garaPosto, garaEsito };
if (typeof window !== 'undefined') Object.assign(window, { GARA, garaAcc, garaLimiti, garaElastico, garaTetto, garaPuntate, garaPosto, garaEsito });
