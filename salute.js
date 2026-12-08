'use strict';
// ============================================================================
//  Night Run · La salute del motore (v0.292, sintomi e protezione v0.296; dopo game.js e prima di tachimetro.js)
//  Il calore lo fa sim.js (acqua, olio, collettore/turbina: waterT, oilT, egt); qui si decide quanto è spinto il motore
//  e cosa succede se lo tieni troppo caldo. Leggero, alla BeamNG ma in piccolo, il motore non muore mai.
//  - stress (sim.saluteStress): 0 sulle auto di serie o quasi, cresce coi CV in più rispetto a quelli di serie.
//  - PROTEZIONE MOTORE (di serie accesa, carState().protOff = tolta): un filo prima delle zone critiche la centralina
//    toglie il 25 % e smorza il calore; niente fumo, niente usura. Da Luca Tuning, scheda Centralina, si compra la
//    «Protezione motore disattivata» (SAL.protezione.prezzo, poi si riaccende e rispegne gratis: carState().protComprata).
//  - Senza protezione, i SINTOMI (salSintomi): acqua bollente = vapore dal cofano, −10 %, singhiozzi sempre più fitti;
//    turbina rovente = fumata bianca da dietro, collettori incandescenti, −20 % e pressione che «respira» (aspirato:
//    collettori, −10 %); olio bollente = pressione che cala, ticchettio, olio che si consuma, −5 %. Si sommano.
//    Acqua e olio caldi a tavoletta = battito in testa con strappetti. Finché fuma l'usura corre ×SAL.fumoUsura.
//  - tre componenti con la loro salute (game.maint(): testata, turbina, blocco; maint.motore = il peggiore → «Revisione
//    motore» da Nico): calano oltre le soglie di danno, col battito, coi km se molto spinto, spegnendo la turbina rovente
//    (turbo timer). Danni permanenti leggeri: turbina stanca (meno pressione), guarnizione (acqua più calda, vapore),
//    blocco (battito, sbuffata azzurrina all'avvio).
//  - ventola che parte con l'acqua calda e gira ancora un po' a motore spento; pioggia raffredda, galleria scalda.
//  - problemi() per il contachilometri (tachimetro.js): cosa sta andando storto e quanto (sev 0-1), il peggiore prima.
//  Funzioni pure provate in test/salute.test.js: salStress, salSev, salProblemi, salDanno, salSintomi.
// ============================================================================
const SAL = {
  stress: { da: 1.15, k: 0.55, max: 2.2 },                 // stress = (CV / CV di serie − da) × k, tra 0 e max
  acqua: { avviso: 104, rosso: 118, danno: 112, tempo: 80 },   // °C; tempo = s per consumare tutta la testata a 15 °C oltre
  olio: { avviso: 122, rosso: 140, danno: 130, tempo: 120 },
  egt: { avviso: 950, rosso: 1050, danno: 1000, tempo: 90 },   // v0.301: una turbina sta bene fino a ~950 °C, sopra i 1000 continui si rovina
  // protezione (di serie): oltre una soglia toglie potenza (pw) e smorza lo stress (calore) finché non scende di «fuori»
  protezione: { acqua: 110, olio: 128, egt: 985, pw: 0.75, stress: 0.25, fuori: { acqua: 6, olio: 8, egt: 80 }, prezzo: 400 },
  // sintomi senza protezione: potenza tolta a pieno (pw) tra «da» e «pieno»; si sommano (acqua + turbina = 30 %)
  sintomi: { acqua: { pw: 0.10, da: 104, pieno: 111 }, egt: { pw: 0.20, pwAsp: 0.10, da: 960, pieno: 1040 }, olio: { pw: 0.05, da: 124, pieno: 136 } },
  singhiozzi: { base: 0.3, k: 2.6, min: 0.07, max: 0.17, pw: 0.3 },   // al secondo con l'acqua appena calda / in più al massimo; durata; potenza nel vuoto
  respiro: 0.09,                                           // quanto oscilla la pressione con la turbina rovente
  fumoUsura: 3,                                            // usura × finché esce fumo
  olioConsumo: 1 / 1500,                                   // olio consumato al secondo con l'olio bollente al massimo
  battito: 1 / 400,                                        // salute del blocco persa al secondo col battito pieno
  turboTimer: { egt: 620, danno: 0.04 },                   // spegnere con la turbina oltre questi °C: salute persa (× quanto oltre / 300)
  avvio: { blocco: 0.6, s: 2.5 },                          // sbuffata azzurrina all'avvio con le fasce segnate
  clima: { pioggia: 0.3, galleria: 0.25 },                 // raffreddamento in più col bagnato, in meno in galleria
  km: { stress: 0.4, testata: 0.0008, turbina: 0.0012, blocco: 0.0008 },   // usura per km (× stress) sopra stress 0,4
  servizio: { id: 'motore', name: 'Revisione motore', km: 0, price: 650, note: 'Testata, turbina e blocco: guarnizione, girante, fasce e bronzine nuove.' },
};

function salStress(cv, cv0) {
  if (!(cv > 0) || !(cv0 > 0)) return 0;
  return Math.max(0, Math.min(SAL.stress.max, (cv / cv0 - SAL.stress.da) * SAL.stress.k));
}
// gravità 0-1 di una grandezza fra la soglia d'avviso e quella rossa
function salSev(v, avviso, rosso) {
  return Math.max(0, Math.min(1, (v - avviso) / (rosso - avviso)));
}
// salute persa in dt secondi stando a v oltre la soglia di danno (tutta in «tempo» secondi a 15 unità oltre;
// per il collettore la scala è 150 °C)
function salDanno(v, soglia, tempo, scala = 15, dt = 1) {
  return v > soglia ? (v - soglia) / scala * dt / tempo : 0;
}
// i problemi da mostrare: d = { waterT, oilT, egt, oilP, turbo, testata, turbina, blocco, olioVecchio, protezione }
// torna [{ id, sev }] col peggiore prima (solo quelli con sev > 0)
function salProblemi(d) {
  const p = [];
  const add = (id, sev) => { if (sev > 0.01) p.push({ id, sev: Math.min(1, sev) }); };
  // v0.301 (Luca): i manometrini delle temperature vanno in allarme solo quando è caldo davvero; i pezzi rovinati li dicono
  // le spie (motore, turbo, olio) e i messaggi, non un allarme fisso a motore freddo
  add('acqua', salSev(d.waterT, SAL.acqua.avviso, SAL.acqua.rosso));
  add('olioT', salSev(d.oilT, SAL.olio.avviso, SAL.olio.rosso));
  add('egt', salSev(d.egt, SAL.egt.avviso, SAL.egt.rosso));
  add('oilP', Math.max(d.olioVecchio ? 0.5 : 0, (d.blocco ?? 1) < 0.5 ? 0.35 + (0.5 - d.blocco) : 0));
  p.sort((a, b) => b.sev - a.sev);
  return p;
}

// consiglio di Luca sulle temperature (v0.301): o = { r: CV di picco / CV di serie, coolW, coolO, bendSoak, bendEgt, icF, turbo }.
// A tavoletta per un po' si fa circa il 55 % del picco (cambiate, curve di coppia, traffico). Guarda il primo minuto
// (vano motore freddo) e dopo ~5 minuti (vano caldo). Torna { subito: [zone], dopo: [zone] } con zone 'acqua', 'olio', 'egt'
function salConsiglio(o) {
  if (typeof simCalore !== 'function') return { subito: [], dopo: [] };
  const r = Math.max(0, (o.r || 0) * 0.55), base = Object.assign({}, o, { r });
  const sT = Math.min(1, Math.max(0, (r - SIM_TH.soak.da) / (SIM_TH.soak.a - SIM_TH.soak.da))) * (1 - (o.bendSoak || 0));
  const a = simCalore(Object.assign({}, base, { soak: 0.1 * sT })), b = simCalore(Object.assign({}, base, { soak: sT * (1 - Math.exp(-300 / SIM_TH.soak.su)) }));
  const zone = (c) => [c.acqua > SAL.acqua.avviso && 'acqua', c.olio > SAL.olio.avviso && 'olio', c.egt > SAL.egt.avviso && 'egt'].filter(Boolean);
  const subito = zone(a), dopo = zone(b).filter((z) => !subito.includes(z));
  return { subito, dopo, a, b };
}

// sintomi senza protezione: d = { waterT, oilT, egt, turbo }. Torna { acqua, egt, olio } (0-1 ciascuno) e pw (potenza
// rimasta, i tagli si sommano)
function salSintomi(d) {
  const S = SAL.sintomi, f = (v, q) => Math.max(0, Math.min(1, (v - q.da) / (q.pieno - q.da)));
  const acqua = f(d.waterT, S.acqua), egt = f(d.egt || 0, S.egt), olio = f(d.oilT, S.olio);
  return { acqua, egt, olio, pw: 1 - S.acqua.pw * acqua - (d.turbo ? S.egt.pw : S.egt.pwAsp) * egt - S.olio.pw * olio };
}

// ---- pezzi nuovi da Luca Tuning (v0.299, Luca): radiatore dell'acqua e dell'olio (gruppo Raffreddamento di officina.js),
// differenziale saldato, frizione da drag. Si aggiungono a tutte le auto come fa impennata.js; la fisica li legge in sim.js
// (tune.coolW, tune.coolO, diff 'saldato'). Prezzi in euro × c.priceK, km per sbloccarli in carriera
const SAL_PEZZI = {
  radiatore: { label: 'Radiatore dell\'acqua', items: [
    { id: 'oem', price: 0, km: 0, brand: '—', name: 'Originale', coolW: 1, note: 'Fatto per il motore di serie. Se il motore fa molti più cavalli, tirando a lungo l\'acqua sale fino a farlo bollire.' },
    { id: 'alu', price: 700, km: 15, brand: 'Mishimoto', name: 'Radiatore maggiorato in alluminio', coolW: 1.4, note: 'Più grande e tutto in alluminio: con una preparazione media (una volta e mezza i cavalli di serie) l\'acqua resta sui 90 anche tirando.' },
    { id: 'gara', price: 1600, km: 35, brand: 'Setrab', name: 'Radiatore da gara a doppio passaggio', coolW: 2, note: 'Più spesso, a doppio passaggio: tiene sui 90 un motore con il doppio dei cavalli di serie e regge anche i tiri lunghi di quelli più spinti, finché il vano motore non si scalda (bendaggi).' },
    { id: 'kit', price: 2900, km: 50, brand: 'Setrab', name: 'Kit raffreddamento completo', coolW: 2.8, fan: true, note: 'Radiatore da gara, radiatore ausiliario davanti alla ruota, pompa dell\'acqua elettrica e due ventole elettriche sempre accese: raffredda anche da fermo e nel traffico. Con radiatore dell\'olio maggiorato, intercooler da gara e bendaggi tiene anche i motori più spinti per qualche minuto a tavoletta.' },
  ] },
  radolio: { label: 'Radiatore dell\'olio', items: [
    { id: 'no', price: 0, km: 0, brand: '—', name: 'Niente radiatore dell\'olio', coolO: 1, note: 'L\'olio si raffredda solo nella coppa. Con tanti cavalli in più, tirando a lungo scalda: perde pressione, le punterie ticchettano e si consuma.' },
    { id: 'olio', price: 550, km: 12, brand: 'Setrab', name: 'Radiatore dell\'olio', coolO: 2.2, note: 'Un radiatorino davanti con il suo filtro: l\'olio resta più basso di una ventina di gradi. Pressione stabile, niente ticchettio, l\'olio dura.' },
    { id: 'olio2', price: 1100, km: 30, brand: 'Mocal', name: 'Radiatore dell\'olio maggiorato con termostato', coolO: 4.5, note: 'Più grande, con il termostato che lo apre solo a motore caldo: l\'olio non arriva più a scaldare neanche con i motori più spinti, e il blocco si consuma meno.' },
  ] },
  // bendaggi (v0.301, Luca): tengono il calore dentro collettore, downpipe e turbina invece di spargerlo nel vano motore.
  // Fino a metà del calore in meno nel vano (soak): aria d'aspirazione, acqua e olio restano freschi più a lungo nei tiri
  // lunghi; l'aria più fresca abbassa un filo anche i picchi dello scarico (egt). Non raffreddano la turbina in sé.
  bendaggi: { label: 'Bendaggi termici', items: [
    { id: 'no', price: 0, km: 0, brand: '—', name: 'Niente bendaggi', soak: 0, egt: 0, note: 'Collettore e turbina nudi: a tavoletta scaldano tutto il vano motore, e quel calore fa salire piano l\'aria d\'aspirazione, l\'acqua, l\'olio e anche lo scarico.' },
    { id: 'benda', price: 300, km: 8, brand: 'DEI', name: 'Base: bendaggio in fibra di vetro', soak: 0.2, egt: 0.01, note: 'Per ridurre i picchi di temperatura: fascia in fibra di vetro su collettore e downpipe. Un quinto del calore in meno nel vano motore.' },
    { id: 'lava', price: 650, km: 18, brand: 'DEI', name: 'Medio: bendaggio in basalto e scudi termici', soak: 0.35, egt: 0.02, note: 'Per ridurre i picchi di temperatura: fibra di basalto (lava) che regge più calore, più gli scudi sopra i tubi vicini. Un terzo del calore in meno nel vano: acqua e olio reggono di più nei tiri lunghi.' },
    { id: 'titanio', price: 1100, km: 30, brand: 'PTP', name: 'Racing: titanio e coperta termica della turbina', soak: 0.5, egt: 0.03, note: 'Per ridurre i picchi di temperatura: collettore fasciato in titanio e coperta sulla chiocciola della turbina. Metà del calore resta nello scarico: vano motore fresco, aria d\'aspirazione fresca, turbo che risponde prima.' },
    { id: 'drag', price: 2200, km: 45, brand: 'Zircotec', name: 'Drag: rivestimento ceramico, titanio, coperta e scudi riflettenti', soak: 0.65, egt: 0.04, note: 'Per ridurre i picchi di temperatura: collettore e turbina rivestiti in ceramica al plasma, poi titanio, coperta della turbina e scudi d\'oro riflettenti. Il vano motore quasi non si scalda: il massimo per i tiri lunghi di un motore da drag.' },
  ] },
  saldato: { id: 'saldato', price: 300, km: 8, brand: 'Officina', name: 'Differenziale saldato', note: 'I satelliti saldati: le due ruote girano sempre insieme, in partenza non ne pattina mai una sola e tutta la coppia va a terra. Costa poco, ma saltella di più (wheel hop) e consuma le gomme.' },
  drag: { id: 'drag', price: 3800, km: 45, brand: 'Tilton', name: 'Frizione da drag a tre dischi', note: 'Tre dischi sinterizzati: non slitta mai, a nessuna coppia. Attacca come un interruttore: partenze secche, cambiate che non perdono niente. Pedale durissimo.' },
};
(function salutePezzi() {
  if (typeof CARS === 'undefined') return;
  for (const id of Object.keys(CARS)) {
    const c = CARS[id];
    if (!c || !c.tuning || typeof c.params !== 'function' || c.tuning.radiatore) continue;
    const $ = (p) => Math.round(p * (c.priceK || 1) / 10) * 10, T = c.tuning;
    const cat = (k) => ({ label: SAL_PEZZI[k].label, items: SAL_PEZZI[k].items.map((x) => ({ id: x.id, price: $(x.price), km: x.km, brand: x.brand, name: x.name, note: x.note, sim: { coolW: x.coolW, coolO: x.coolO, fanSempre: !!x.fan, bendSoak: x.soak, bendEgt: x.egt }, dsp: {} })) });
    T.radiatore = cat('radiatore'); T.radolio = cat('radolio'); T.bendaggi = cat('bendaggi');
    if (T.final && T.final.items && T.final.items[0] && !T.final.items.some((x) => x.id === 'saldato')) {
      const o = T.final.items[0], S = SAL_PEZZI.saldato;
      T.final.items.push({ id: S.id, price: $(S.price), km: S.km, brand: S.brand, name: `${S.name}, finale ${String(o.sim.fd).replace('.', ',')}`, note: S.note, sim: Object.assign({}, o.sim, { diff: 'saldato' }), dsp: Object.assign({}, o.dsp || {}) });
    }
    if (T.clutch && T.clutch.items && T.clutch.items.length && !T.clutch.items.some((x) => x.id === 'drag')) {
      const o = T.clutch.items[0], u = T.clutch.items[T.clutch.items.length - 1], D = SAL_PEZZI.drag;
      const cap = Math.max((u.sim.clutch || 0) * 2, (o.sim.clutch || 400) * 6);
      T.clutch.items.push({ id: D.id, price: $(D.price), km: D.km, brand: D.brand, name: D.name, note: D.note, sim: Object.assign({}, u.sim, { clutch: cap }), dsp: Object.assign({}, u.dsp || {}, { rattle: 0.6 }) });
    }
    const p0 = c.params;
    c.params = (sel, adj) => {
      const r = p0(sel, adj), s = sel || {};
      const w = SAL_PEZZI.radiatore.items.find((x) => x.id === s.radiatore) || SAL_PEZZI.radiatore.items[0];
      const o = SAL_PEZZI.radolio.items.find((x) => x.id === s.radolio) || SAL_PEZZI.radolio.items[0];
      const b = SAL_PEZZI.bendaggi.items.find((x) => x.id === s.bendaggi) || SAL_PEZZI.bendaggi.items[0];
      r.sim.coolW = w.coolW; r.sim.coolO = o.coolO; r.sim.fanSempre = !!w.fan; r.sim.bendSoak = b.soak; r.sim.bendEgt = b.egt;
      return r;
    };
  }
})();

// il servizio «Revisione motore» da Nico (game.service lo gestisce: maint.motore = la salute peggiore)
if (typeof GAME_SERVICES !== 'undefined' && !GAME_SERVICES.some((s) => s.id === SAL.servizio.id)) GAME_SERVICES.push(SAL.servizio);

(function saluteGioco() {
  if (typeof window === 'undefined') return;
  const cv0Cache = {};
  let cvKey = '', cvNow = 0, odoPrima = null, prot = 0, msgT = {}, problemiUltimi = [], fumo = null, cofano = 0, collettori = 0, last = 0;
  let sint = { acqua: 0, egt: 0, olio: 0, pw: 1 }, buco = 0, prossimo = 1, battito = 0, giravaPrima = false, avvioT = 0, ventola = 0, ventolaT = 0;
  const caldoF = { acqua: false, egt: false, olio: false };

  function cvSerie(car) {
    if (cv0Cache[car]) return cv0Cache[car];
    try {
      const c = CARS[car]; if (!c || !c.tuning || typeof c.params !== 'function') return 0;
      const sel = {}; for (const k of Object.keys(c.tuning)) sel[k] = c.tuning[k].items[0].id;
      const s = new SupraSim(); if (c.P) s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim);
      return (cv0Cache[car] = s.estimatePeak().cv || 0);
    } catch (e) { return 0; }
  }
  // CV di serie del motore montato: con uno swap il motore arriva col suo raffreddamento, quindi vale quello del donatore
  // se è più potente (v0.302: altrimenti un motore di serie da un'altra auto sembrava un motore tirato e scaldava sempre)
  function cv0Di(car) {
    const g = window.nightRun && window.nightRun.game, d = typeof offSwapOf === 'function' && g ? offSwapOf(g, car) : null;
    return Math.max(cvSerie(car), d ? cvSerie(d) : 0);
  }
  const avvisa = (id, testo, ogni = 60) => {
    const t = performance.now() / 1000; if (t - (msgT[id] || -1e9) < ogni) return;
    msgT[id] = t; const g = window.nightRun && window.nightRun.game; if (g && g.say) g.say(testo, 'info');
  };
  const cs = () => { const g = window.nightRun && window.nightRun.game; return g && g.carState ? g.carState() : {}; };
  const protAttiva = () => !cs().protOff;
  const tunnel = () => { try { const g = window.nightRun.game, v2 = window.nightRun.view2d; const T = v2 && v2.tunnelSpan ? v2.tunnelSpan(g, g.s.dist, g.s.dist) : null; return !!(T && g.s.dist > T.a && g.s.dist < T.b); } catch (e) { return false; } };

  function passo() {
    requestAnimationFrame(passo);
    const R = window.nightRun, sim = R && R.sim, game = R && R.game; if (!sim || !game || !game.maint) return;
    const now = performance.now(), dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    const m = game.maint(), t = now / 1000;
    for (const k of ['testata', 'turbina', 'blocco']) if (typeof m[k] !== 'number') m[k] = 1;
    if (typeof m.motore !== 'number') m.motore = Math.min(m.testata, m.turbina, m.blocco);
    const tn = sim.tune || {}, tc = tn.turbo || {};
    const key = [game.car, tn.pw, tc.max, sim.P && sim.P.limiter, sim.extraPw, tn.boostK].join('|');
    if (key !== cvKey) { cvKey = key; try { cvNow = sim.estimatePeak().cv; } catch (e) { cvNow = 0; } }
    const stress = salStress(cvNow, cv0Di(game.car)), turbo = !!(tc.max > 0.05), egtV = sim.egt || 0;
    // clima: la pioggia raffredda, la galleria scalda
    sim.saluteRaff = 1 + SAL.clima.pioggia * Math.min(1, sim.wet || 0) - (tunnel() ? SAL.clima.galleria : 0);
    // ventola: parte con l'acqua calda, a motore spento gira ancora un po'
    ventola = sim.fan ? 1 : 0;   // la ventola la decide sim.js (SIM_TH: 99/95 °C, col kit sempre accesa, 20 s dopo lo spegnimento)
    sim.saluteP0 = cv0Di(game.car) * 0.7355 || undefined;   // kW di serie: dimensiona il radiatore di serie (sim.js)
    // spegnendo con la turbina rovente (turbo timer) e accendendo con le fasce segnate (sbuffata azzurrina)
    if (giravaPrima && !sim.running && turbo && egtV > SAL.turboTimer.egt) {
      m.turbina = Math.max(0, m.turbina - SAL.turboTimer.danno * Math.min(2, (egtV - SAL.turboTimer.egt) / 300));
      if (!msgT.timerVisto) { msgT.timerVisto = 1; avvisa('timer', 'Hai spento con la turbina rovente: dopo una tirata lascia il motore al minimo una ventina di secondi', 1); }
      else avvisa('timer', 'Turbina spenta rovente: si rovina un po\'', 120);
    }
    if (!giravaPrima && sim.running && m.blocco < SAL.avvio.blocco) avvioT = SAL.avvio.s;
    giravaPrima = !!sim.running; avvioT = Math.max(0, avvioT - dt);
    if (!sim.running || !(dt > 0)) {
      sim.saluteStress = stress; sim.salutePw = sim.salutePw ?? 1;
      cofano = Math.max(0, cofano - dt * 0.15); collettori = Math.max(0, collettori - dt * 0.05); fumo = null; battito = 0; sim.saluteKnock = 0;
      return;
    }
    // protezione (di serie) o sintomi (tolta da Luca)
    const PA = protAttiva(), P = SAL.protezione, F = P.fuori;
    if (PA) {
      const caldo = sim.waterT > P.acqua || sim.oilT > P.olio || (turbo && egtV > P.egt);
      const fresco = sim.waterT < P.acqua - F.acqua && sim.oilT < P.olio - F.olio && (!turbo || egtV < P.egt - F.egt);
      if (caldo) prot = 1; else if (fresco) prot = 0;
      sint = { acqua: 0, egt: 0, olio: 0, pw: 1 };
    } else { prot = 0; sint = salSintomi({ waterT: sim.waterT, oilT: sim.oilT, egt: egtV, turbo }); }
    sim.saluteStress = stress * (prot ? P.stress : 1); sim.saluteProt = !!prot;
    const fuma = sint.acqua > 0.15 || sint.egt > 0.15;
    // singhiozzi con l'acqua bollente: vuoti brevi sempre più fitti
    const SG = SAL.singhiozzi;
    if (buco > 0) buco -= dt;
    else if (sint.acqua > 0.05 && sim.thr > 0.2) { prossimo -= dt * (SG.base + SG.k * sint.acqua); if (prossimo <= 0) { prossimo = 0.4 + Math.random(); buco = SG.min + Math.random() * (SG.max - SG.min); } }
    // battito in testa: acqua e olio caldi a tavoletta (strappetti)
    const batte = !PA && sint.acqua > 0.4 && sint.olio > 0.15 && sim.thr > 0.85 && sim.rpm > 2500;
    battito += ((batte ? 1 : 0) - battito) * Math.min(1, dt * 3);
    // componenti: calano oltre la soglia (×fumoUsura finché fuma), col battito e coi km se molto spinto
    const uK = fuma ? SAL.fumoUsura : 1;
    m.testata = Math.max(0, m.testata - salDanno(sim.waterT, SAL.acqua.danno, SAL.acqua.tempo, 15, dt) * uK);
    m.blocco = Math.max(0, m.blocco - salDanno(sim.oilT, SAL.olio.danno, SAL.olio.tempo, 15, dt) * uK - Math.max(tn.knock || 0, battito) * (sim.thr > 0.6 && sim.rpm > 2500 ? 1 : 0) * SAL.battito * dt);
    if (turbo) m.turbina = Math.max(0, m.turbina - salDanno(egtV, SAL.egt.danno, SAL.egt.tempo, 150, dt) * uK);
    if (sint.olio > 0 && typeof m.oil === 'number') m.oil = Math.max(0, m.oil - SAL.olioConsumo * sint.olio * dt);
    const odo = game.odo || 0;
    if (odoPrima !== null && odo > odoPrima && odo - odoPrima < 1 && stress > SAL.km.stress) {
      const km = (odo - odoPrima) * stress;
      m.testata = Math.max(0, m.testata - km * SAL.km.testata); m.blocco = Math.max(0, m.blocco - km * SAL.km.blocco);
      if (turbo) m.turbina = Math.max(0, m.turbina - km * SAL.km.turbina);
    }
    odoPrima = odo;
    m.motore = Math.min(m.testata, m.blocco, turbo ? m.turbina : 1);
    // potenza: danni permanenti × protezione × sintomi (che tornano piano col raffreddarsi) × singhiozzi e strappetti
    const pwDanni = (0.95 + 0.05 * Math.min(1, m.testata / 0.5)) * (0.85 + 0.15 * Math.min(1, m.blocco / 0.5));
    const strappo = battito > 0.3 && Math.sin(t * 9.1) * Math.sin(t * 3.7) > 0.82 ? 0.85 : 1;
    const pwT = pwDanni * (prot ? P.pw : 1) * sint.pw;
    const liscio = (sim.saluteLiscio ?? 1) + (pwT - (sim.saluteLiscio ?? 1)) * Math.min(1, dt * (pwT < (sim.saluteLiscio ?? 1) ? 1.5 : 0.4));
    sim.saluteLiscio = liscio;
    sim.salutePw = liscio * (buco > 0 ? SG.pw : 1) * strappo;
    // pressione: turbina stanca (permanente) e turbina rovente che «respira»
    const respiro = turbo ? 1 - SAL.respiro * sint.egt * (0.5 + 0.5 * Math.sin(t * 2.1) * Math.sin(t * 0.73 + 1)) : 1;
    sim.saluteBoostK = turbo ? (0.7 + 0.3 * Math.min(1, m.turbina / 0.5)) * respiro : 1;
    sim.saluteAcqua = m.testata < 0.5 ? (0.5 - m.testata) * 24 : 0;
    sim.saluteKnock = Math.max(m.blocco < 0.5 ? (0.5 - m.blocco) * 0.8 : 0, battito * 0.55);
    sim.saluteOilP = 1 - 0.45 * sint.olio;
    // fumo: dietro la turbina rovente (bianco) o i danni; davanti il vapore dal cofano; sotto i collettori incandescenti
    cofano += ((!PA ? sint.acqua : 0) - cofano) * Math.min(1, dt * (sint.acqua > cofano ? 1 : 0.15));
    collettori += ((!PA ? sint.egt : 0) - collettori) * Math.min(1, dt * (sint.egt > collettori ? 0.8 : 0.08));
    const danno = m.testata < 0.35 ? { tipo: 'steam', n: 0.6 + (0.35 - m.testata) * 3 } : m.blocco < 0.3 ? { tipo: 'mist', n: 0.5 + (0.3 - m.blocco) * 3 } : turbo && m.turbina < 0.3 ? { tipo: 'soot', n: 0.4 + (0.3 - m.turbina) * 2 } : null;
    const turbFumo = sint.egt > 0.15 ? { tipo: 'steam', n: 0.5 + 2.2 * sint.egt } : null;
    fumo = avvioT > 0 ? { tipo: 'mist', n: 2.5 * avvioT / SAL.avvio.s + 0.4 } : turbFumo && (!danno || turbFumo.n > danno.n) ? turbFumo : danno;
    // problemi per il contachilometri e avvisi a voce (rari)
    problemiUltimi = salProblemi({ waterT: sim.waterT, oilT: sim.oilT, egt: egtV, turbo, testata: m.testata, turbina: m.turbina, blocco: m.blocco, olioVecchio: (m.oil ?? 1) < 0.12 });
    if (prot) { avvisa('prot', msgT.protVista ? 'Protezione motore: la centralina toglie potenza finché non si raffredda' : 'Protezione motore: la centralina toglie potenza finché non si raffredda. Da Luca Tuning, in Centralina, la puoi togliere', 40); msgT.protVista = 1; }
    if (!PA) {
      for (const [id, on, off] of [['acqua', sint.acqua > 0.3, sint.acqua === 0], ['egt', sint.egt > 0.3, sint.egt === 0], ['olio', sint.olio > 0.3, sint.olio === 0]]) {
        if (on && !caldoF[id]) { caldoF[id] = true; avvisa(id, { acqua: 'Acqua bollente: esce vapore dal cofano e il motore singhiozza', egt: turbo ? 'Turbina rovente: fuma e la pressione va e viene' : 'Collettori di scarico incandescenti: il motore perde colpi', olio: 'Olio bollente: la pressione cala e le punterie ticchettano' }[id], 45); }
        else if (off) caldoF[id] = false;
      }
      if (battito > 0.6) avvisa('battito', 'Battito in testa: molla il gas, sta soffrendo', 60);
    } else if (sim.waterT > SAL.acqua.avviso + 2) avvisa('acqua', 'L\'acqua sta salendo: molla un po\' il gas');
    if (m.testata < 0.5) avvisa('testata', 'La guarnizione della testa non tiene più: Revisione motore da Nico', 300);
    if (turbo && m.turbina < 0.5) avvisa('turbina', 'La turbina è stanca: spinge meno. Revisione motore da Nico', 300);
    if (m.blocco < 0.5) avvisa('blocco', 'Il motore batte: fasce e bronzine da rifare. Revisione motore da Nico', 300);
  }

  // suoni (chiamato dal giro principale di index.html come frenata.js): ventola e ticchettio delle punterie con l'olio bollente
  let A = null, tickT = 0;
  function suono(audio, sim, vol, muto) {
    const c = audio && audio.ctx; if (!c || c.state !== 'running' || !audio.comp) return;
    if (!A) {
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      let b = 0; for (let i = 0; i < len; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6; }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 0.7;
      const g = c.createGain(); g.gain.value = 0; src.connect(bp); bp.connect(g); g.connect(audio.comp); src.start();
      A = { g, bp };
    }
    const vf = muto ? 0 : ventola * 0.05 * vol;
    A.g.gain.setTargetAtTime(vf, c.currentTime, 0.6);
    A.bp.frequency.setTargetAtTime(560 + 120 * ventola, c.currentTime, 0.5);
    // ticchettio: colpetti metallici al ritmo dei giri
    if (!muto && sim.running && sint.olio > 0.2) {
      const now = c.currentTime;
      if (now > tickT) {
        tickT = now + Math.max(0.045, 60 / Math.max(800, sim.rpm) * 2);
        const o = c.createOscillator(), g = c.createGain(), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
        o.type = 'square'; o.frequency.value = 3200 + Math.random() * 900;
        g.gain.setValueAtTime(0.012 * vol * sint.olio, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
        o.connect(hp); hp.connect(g); g.connect(audio.comp); o.start(now); o.stop(now + 0.03);
      }
    }
  }

  window.NightSalute = {
    SAL,
    problemi: () => problemiUltimi,
    get fumo() { return fumo; },
    get cofano() { return cofano; },           // 0-1 vapore dal cofano (acqua bollente)
    get collettori() { return collettori; },
    raffredda() { cofano = 0; collettori = 0; fumo = null; },   // uscendo da Nico (game.exitPlace, v0.311): niente vapore né collettori rossi   // 0-1 collettori incandescenti (calore rosso sotto l'auto)
    get protezione() { return !!prot; },
    get sintomi() { return sint; },
    get ventola() { return ventola; },
    suono,
    // protezione motore (Luca Tuning, scheda Centralina): attiva di serie; si compra la disattivazione, poi si cambia gratis
    prot() { const c = cs(); return { attiva: !c.protOff, comprata: !!c.protComprata, prezzo: SAL.protezione.prezzo }; },
    protCambia() {
      const g = window.nightRun && window.nightRun.game, c = cs(); if (!g) return { ok: false };
      if (!c.protComprata) {
        const p = SAL.protezione.prezzo;
        if (g.mode === 'career' && p > g.s.money) return { ok: false, why: `Servono € ${p}, ne hai ${Math.floor(g.s.money)}` };
        if (g.mode === 'career') g.s.money -= p;
        c.protComprata = true; c.protOff = true; return { ok: true, off: true, pagato: g.mode === 'career' ? p : 0 };
      }
      c.protOff = !c.protOff; return { ok: true, off: c.protOff };
    },
    // il riquadro dei consigli in officina (officina.js): '' se il motore regge, altrimenti dove scalda e cosa montare
    consiglio(sim, car) {
      try {
        const cv0 = cv0Di(car), cv = sim.estimatePeak().cv; if (!(cv0 > 0)) return '';
        const tn = sim.tune || {}, turbo = !!(tn.turbo && tn.turbo.max > 0.05), icH = tn.ic ? tn.ic.heat : 1.5;
        const c = salConsiglio({ r: cv / cv0, coolW: tn.coolW || 1, coolO: tn.coolO || 1, bendSoak: tn.bendSoak || 0, bendEgt: tn.bendEgt || 0, icF: turbo ? Math.max(0, Math.min(1, 1 - icH / 1.5)) : 0, turbo });
        if (!c.subito.length && !c.dopo.length) return '';
        const dove = { acqua: 'l\'<b>acqua</b> (Raffreddamento: radiatore dell\'acqua)', olio: 'l\'<b>olio</b> (Raffreddamento: radiatore dell\'olio)', egt: turbo ? 'la <b>turbina</b> (Turbo: intercooler e bendaggi termici)' : 'i <b>collettori</b> (Turbo: bendaggi termici)' };
        const lista = (z) => z.map((k) => dove[k]).join(', ');
        const st = (col, bg) => `margin:6px 2px 2px;padding:6px 8px;border:1px solid ${col};border-radius:8px;color:${bg};font-size:12px;line-height:1.35`;
        if (c.subito.length) return `<p class="of-warn" style="${st('#ff9f0a', '#ffd9a0')}">⚠ Attenzione, temperature elevate: con ${Math.round(cv)} CV (${(cv / cv0).toFixed(1).replace('.', ',')} volte quelli di serie) a tavoletta scaldano in fretta ${lista(c.subito)}${c.dopo.length ? `; dopo qualche minuto anche ${lista(c.dopo)}` : ''}.${protAttiva() ? ' La protezione motore toglierà potenza.' : ' Senza protezione il motore si rovina in fretta.'}</p>`;
        return `<p class="of-warn" style="${st('#5fd4ff', '#bfeeff')}">Regge qualche minuto a tavoletta, poi il vano motore si scalda e salgono ${lista(c.dopo)}.</p>`;
      } catch (e) { return ''; }
    },
    stato() { const g = window.nightRun && window.nightRun.game, m = g && g.maint ? g.maint() : {}; return { testata: m.testata ?? 1, turbina: m.turbina ?? 1, blocco: m.blocco ?? 1, stress: (window.nightRun && window.nightRun.sim && window.nightRun.sim.saluteStress) || 0, protezione: protAttiva() }; },
  };
  requestAnimationFrame(passo);
})();

if (typeof module !== 'undefined') module.exports = { SAL, SAL_PEZZI, salConsiglio, salStress, salSev, salDanno, salProblemi, salSintomi };
