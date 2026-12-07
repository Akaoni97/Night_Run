// ============================================================================
//  Night Run · Le fiamme dello scarico secondo il tuning (prima di effetti2d.js)
//  Funzioni pure, provate in test/fiamme.test.js. Il disegno (fxFlame, fxTorch, fxBang) è in effetti2d.js, la scelta
//  del momento in `index.html` (blocco delle fiammate).
//    flameTier(sim, catPop)     quanto è preparata l'auto: 0 leggero, 1 medio, 2 spinto (da potenza, bar del turbo, centralina,
//                               scarico; la mappa ECO / FORTE del turbo conta)
//    flameStyle(tier, kind, rpmFrac, r)   che tipo di fiammata esce (rpmFrac non serve più: i 5.000 giri li decide il kind):
//        'torch'  OSSIDRICA   getto sottile, veloce, blu-bianco, con i «diamanti» del getto e scintille incandescenti
//        'free'   LIBERA      la fiammata larga di sempre (arancio, gialla, a volte blu alla radice), in quattro versioni
//        'bang'   BOTTO       niente fiamma: un piccolo scoppio quasi circolare dietro il tubo
//        'big'    GROSSA      la bella fiammata: libera e grande, con l'anello d'urto (e l'ossidrica insieme, nello spinto)
//    kind = in che momento: 'limiter' (taglio d'accensione), 'lift' (rilascio sotto i 5.000 giri), 'liftHigh' (rilascio sopra), 'shift' (cambiata)
//    marmittaPasso / marmittaRossa   il terminale che si arroventa tenendo i giri alti (MARMITTA)
//    FIAMME_KIT, fiammeKit, fiammeMonta, fiammeScegli, fiammePal   i kit delle fiamme di Luca Tuning (v0.143, scheda Fiamme)
//  Leggero: soprattutto botti. Medio: fiammate libere, diverse tra loro. Spinto: ossidrica, e fiamma libera quando si rilascia
//  ai giri medi; qualche botto nelle cambiate.
// ============================================================================
const FLAME_TIERS = ['leggero', 'medio', 'spinto'];
function flameTier(sim, catPop) {
  const tn = (sim && sim.tune) || {}, tc = tn.turbo || {}, boost = (tc.max || 0) * ((sim && sim.boostCtl) || 1);
  const score = ((tn.pw || 1) - 1) * 5 + (((sim && sim.extraPw) || 1) - 1) * 5 + boost * 0.55 + (tn.sparkCut ? 0.45 : 0) + (tn.ecuPops ? 0.25 : 0) + Math.max(0, (catPop || 0) - 1) * 0.8;
  return { score, tier: score >= 2 ? 2 : score >= 0.5 ? 1 : 0 };
}
const FLAME_BIG_RPM = 5000;                                                     // rilascio sopra questi giri: una bella fiammata grossa
const FLAME_W = [[0, 0.12, 0.88, 0], [0.14, 0.64, 0.22, 0], [0.56, 0.28, 0.16, 0]];    // limitatore e cambiate, per livello: [ossidrica, libera, botto, grossa]
function flameStyle(tier, kind, rpmFrac, r) {
  const t = Math.max(0, Math.min(2, tier | 0));
  let w;
  if (kind === 'liftHigh') w = [[0, 0.15, 0.6, 0.25], [0, 0.25, 0.1, 0.65], [0.25, 0.1, 0.05, 0.6]][t];     // rilascio sopra i 5.000 giri: la grossa
  else if (kind === 'lift') w = [[0, 0.12, 0.88, 0], [0.04, 0.86, 0.1, 0], [0.12, 0.8, 0.08, 0]][t];       // rilascio sotto i 5.000: fiamme di livello medio
  else {
    w = FLAME_W[t].slice();
    if (kind === 'limiter') { w[0] *= 1.5; w[2] *= 0.5; }
    else if (kind === 'shift') { w[2] *= 1.6; w[0] *= 0.7; }
  }
  let x = r * (w[0] + w[1] + w[2] + w[3]);
  if ((x -= w[0]) < 0) return 'torch';
  if ((x -= w[1]) < 0) return 'free';
  if ((x -= w[2]) < 0) return 'bang';
  return 'big';
}
// versione della fiamma libera: 0 classica, 1 doppia lingua, 2 lunga e sottile, 3 corta e tozza
function flameVariant(tier, r) {
  const c = tier >= 2 ? [0.5, 0.7, 1, 1] : tier === 1 ? [0.35, 0.6, 0.85, 1] : [0.45, 0.6, 0.7, 1];
  return r < c[0] ? 0 : r < c[1] ? 1 : r < c[2] ? 2 : 3;
}
// colore della fiamma libera: spinto blu alla radice (magra), medio arancio e giallo, leggero arancio
function flamePalFor(tier, r) {
  if (tier >= 2) return r < 0.7 ? 'blu' : 'arancio';
  if (tier === 1) return r < 0.45 ? 'arancio' : r < 0.85 ? 'gialla' : 'blu';
  return 'arancio';
}
// ---------------------------------------------------------------- marmitta rovente
// Tenendo il gas negli ultimi MARMITTA.banda giri prima del limitatore (limitatore compreso) lo scarico si scalda: dopo
// `inizio` secondi il terminale comincia a diventare rosso, a `picco` è incandescente. Per livello dell'auto (flameTier):
// di serie o poco preparata da 13 s a 21 s (passaggio lento, 8 s), media da 9,5 a 15, spinta da 3 a 7 (v0.130). Fuori dal tiro si raffredda (`fredda` secondi di
// calore persi al secondo, più piano dello scaldarsi) e il calore non sale oltre il picco + `margine`: dal massimo il rosso
// si spegne in una decina di secondi.
const MARMITTA = { banda: 1500, gas: 0.5, inizio: [13, 9.5, 3], picco: [21, 15, 7], fredda: 0.6, margine: 1 };
// calore accumulato (in secondi di tiro) dopo dt: o = { rpm, lim (giri del limitatore), gas (pedale 0-1), acceso, tier }
function marmittaPasso(h, dt, o) {
  const t = Math.max(0, Math.min(2, (o && o.tier) | 0)), M = MARMITTA;
  const tira = o && o.acceso && o.gas >= M.gas && o.rpm >= o.lim - M.banda;
  const top = M.picco[t] + M.margine;
  const n = tira ? Math.min(top, (h || 0) + dt) : Math.max(0, Math.min(top, h || 0) - dt * M.fredda);
  return n;
}
// quanto è rosso il terminale (0 freddo, 1 incandescente), con una curva morbida tra inizio e picco
function marmittaRossa(h, tier, tp) {
  const t = Math.max(0, Math.min(2, tier | 0)), a = tp ? tp.a : MARMITTA.inizio[t], b = tp ? tp.b : MARMITTA.picco[t];
  const u = Math.max(0, Math.min(1, ((h || 0) - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// v0.275-v0.277 (Luca): prima che il terminale si arrossi, il calore corre sotto l'auto. Un riflesso rosso sull'asfalto parte
// dietro la ruota davanti e va indietro lungo lo scarico (`s`: 0 = dentro il motore, 1 = arrivato alla marmitta).
// Sale solo tirando in alto (stessa regola della marmitta: gas almeno MARMITTA.gas negli ultimi MARMITTA.banda giri): in una
// marcia tirata arriva quasi in fondo, alla cambiata i giri scendono e il riflesso torna dentro il motore in `scende` s.
// Restando su, arriva alla marmitta e SOLO DA LÌ la marmitta comincia a scaldarsi, dal minimo (h = inizio, rosso 0) al
// massimo coi tempi di sempre (da inizio a picco: 8 s di serie, 5,5 media, 4 spinta). Mollando, prima si spegne la marmitta
// (fredda come prima) e quando è tornata al minimo il riflesso rientra nel motore.
// v0.280 (Luca): scaldandosi resta così (dal motore verso lo scarico), ma raffreddandosi non rientra più nel motore: il riflesso
// resta dov'è arrivato e si spegne TUTTO INSIEME (`i`: intensità 1 → 0), un filo più a lungo verso il motore (lo fa il disegno,
// fxSottoCalore). Mollando, la marmitta comincia subito a raffreddarsi e il calore sotto con lei: arriva a zero quando la marmitta
// è tornata al minimo più `coda` s (sfumatura morbida, lineare); a marmitta fredda si spegne in `coda` s. Spento del tutto, `s` torna a 0.
MARMITTA.sotto = { sale: [3.5, 2.8, 2], accende: 0.35, coda: 2.2 };
// v0.288 (Luca, ripetuto: «il riscaldamento è troppo rapido»): i secondi contano da quando entri negli alti giri (MARMITTA.banda
// prima del limitatore, gas almeno MARMITTA.gas) a quando COMINCIA il lumino rosso sotto l'auto, dal motore (`attesa`): prima di
// allora non si vede niente. Dal punteggio di preparazione di flameTier (potenza, turbo, centralina, scarico): normale di serie
// 19 s (le moderne non si scaldano), turbo di serie 15 (Uno Turbo), medio tuning 12 → 9, tanto lavorata 5 → 4. Poi il calore
// corre sotto l'auto (`sale`) e la marmitta si arrossa (da `a` a `b`) in tempi proporzionali all'attesa, mai sotto `minimi`.
// Mollando prima del lumino l'attesa torna indietro piano (`riposo` s per ogni secondo): ritirando subito riparte quasi da lì.
MARMITTA.tempo = [[0, 19], [0.3, 15.5], [0.45, 15], [0.5, 12], [2, 9], [2.01, 5], [3.5, 4]];   // [punteggio, secondi prima del lumino]
// v0.290 (Luca): la corsa del rosso dal motore allo scarico il doppio più lenta (sale 0,18 → 0,36, minimo 1,5 → 3 s) e il lumino
// che comincia un po' prima (`anticipo`: il 10 % dell'attesa, tra 1 e 2 s), così i tempi complessivi restano quelli che gli piacciono.
MARMITTA.dopo = { sale: 0.36, rosso: 0.42, minimi: [3, 3], riposo: 1, anticipo: [0.1, 1, 2] };
function marmittaTempi(score) {
  const P = MARMITTA.tempo, x = Math.max(0, score || 0), D = MARMITTA.dopo;
  let T = P[P.length - 1][1];
  for (let k = 1; k < P.length; k++) if (x <= P[k][0]) { const [x0, y0] = P[k - 1], [x1, y1] = P[k]; T = y0 + (y1 - y0) * (x - x0) / (x1 - x0); break; }
  const a = MARMITTA.inizio[0];
  const ant = Math.max(D.anticipo[1], Math.min(D.anticipo[2], T * D.anticipo[0]));
  return { attesa: Math.max(0, T - ant), sale: Math.max(D.minimi[0], T * D.sale), a, b: a + Math.max(D.minimi[1], T * D.rosso) };
}
function marmittaCalore(st, dt, o) {
  const t = Math.max(0, Math.min(2, (o && o.tier) | 0)), M = MARMITTA, tp = o && o.tempi;   // tempi = marmittaTempi(score) (v0.285)
  const a = tp ? tp.a : M.inizio[t], b = tp ? tp.b : M.picco[t], top = b + M.margine, sale = tp ? tp.sale : M.sotto.sale[t];
  const tira = !!(o && o.acceso && o.gas >= M.gas && o.rpm >= o.lim - M.banda);
  let s = Math.max(0, Math.min(1, (st && st.s) || 0)), h = Math.max(0, Math.min(top, (st && st.h) || 0));
  let i = st && st.i != null ? Math.max(0, Math.min(1, st.i)) : (s > 0 ? 1 : 0);
  const att = tp && tp.attesa ? tp.attesa : 0;
  let w = Math.max(0, Math.min(att, (st && st.w) || 0));     // secondi già passati negli alti giri prima del lumino (v0.288)
  if (tira && w < att && i <= 0) { w = Math.min(att, w + dt); return { s, h, i, w }; }   // si scalda, ma ancora non si vede
  if (!tira) w = Math.max(0, w - dt / M.dopo.riposo);
  if (tira) {
    i = Math.min(1, i + dt / M.sotto.accende);
    if (s < 1) s = Math.min(1, s + dt / sale);
    else h = Math.min(top, Math.max(h, a) + dt);              // la marmitta parte dal minimo quando il calore arriva
  } else {
    h = Math.max(0, h - dt * M.fredda);
    const resta = Math.max(0, Math.min(h, b) - a) / M.fredda;   // secondi alla marmitta per tornare al minimo
    i = Math.max(0, i - dt * i / Math.max(0.05, resta + M.sotto.coda * i));   // cala insieme alla marmitta, poi la coda
    if (i < 0.004) { i = 0; s = 0; }
  }
  return { s, h, i, w };
}
// ---------------------------------------------------------------- gli stili di tuning e i tipi di fiammata (Da Luca Tuning, scheda Fiamme)
// v0.199: la scheda Fiamme è organizzata per STILE DI TUNING, come nella realtà ogni scena ha le sue fiamme: la hot hatch con la mappa crackle, la
// giapponese col flat-shift giallo, l'auto da drift che pulsa al limitatore con la miscela grassa, la dragster con le colonne di nitro, il Gruppo B
// con l'anti-lag, la supercar che crepita allo scalare, il V8 americano con la palla di fuoco grassa, il lanciafiamme da spettacolo.
// Ogni TIPO (FIAMME_KIT) appartiene a uno stile (`stile`) e ha la sua miscela di caratteri PER MOMENTO (`mom`): al rilascio del gas sotto e sopra i 5.000
// giri (`lift`, `liftHigh`), al limitatore (`limiter`), alla cambiata in salita a gas aperto (`shift`: la flat-shift) e alla scalata di marcia (`shiftDown`).
// Un momento che manca = a quel momento quel tipo non spara (la carta lo mostra con i pallini RILASCIO · LIMITATORE · CAMBIATA). Il COLORE (FIAMME_COLORI)
// è una piccola sezione a parte e vale per ogni tipo. «Quando escono» (fiammeQuando) spegne per auto uno dei tre momenti.
// Si compra una volta e resta tuo; si monta auto per auto (gratis). Stato in game.s.fiamme = { own: { id: true }, mont: { auto: tipo }, col: { auto: colore }, qd: { auto: { lift: 0 } } }.
// mom = pesi dei caratteri di fiamme2d.js (burble, tuner, rally, drag, race, torch, drago, mitraglia, jdm, drift, super, muscle, nitro); scala = misura generale;
// pref = varianti preferite di un carattere ({ tuner: ['crackle'] }); w = pesi del vecchio disegno [ossidrica, libera, botto, grossa] (solo con `Street2D.fiammeVecchie`);
// rate = più fitte; len = fiamma libera più lunga (vecchio disegno); turbo/cilMin = requisiti (fiammeAdatta).
const FIAMME_STILI = [
  { id: 'strada', nome: 'Strada', testo: 'L\'auto di tutti i giorni con la mappa «pops & bangs»: borbottio a gas mollato, scoppiettii gialli, qualche botto secco. Discreta, ma si sente e si vede.' },
  { id: 'tuner', nome: 'Tuner', testo: 'La preparazione da raduno, a tre misure: la fiammata di mezzo metro, quella piena da officina, quella delle auto da 600 CV con foglio di cambiata e ossidrica.' },
  { id: 'jdm', nome: 'JDM', testo: 'Le giapponesi del Wangan: a gas pieno, a ogni cambiata, la flat-shift, una lingua gialla netta e appuntita; il popcorn al limitatore.' },
  { id: 'drift', nome: 'Drift', testo: 'Miscela grassa e limitatore a ritmo: fuoco arancio, grosso e sfrangiato, che pulsa a ogni taglio mentre l\'auto va di traverso in curva.' },
  { id: 'drag', nome: 'Drag', testo: 'Dal foglio sottile della cambiata a 2 passi all\'ossidrica blu del protossido, fino ai funny car col nitro che sparano il fuoco in alto dai collettori.' },
  { id: 'rally', nome: 'Rally', testo: 'L\'anti-lag: a gas chiuso il turbo resta in pressione e il fuoco scoppia dentro la turbina. Brandelli che salgono, pezzi incandescenti, scintille; il Gruppo B spara cannonate.' },
  { id: 'super', nome: 'Supercar', testo: 'Due tubi, due fiammelle nette e simmetriche: allo scalare di marcia il crepitio secco e fitto delle sportive da pista, con la radice blu.' },
  { id: 'muscle', nome: 'Muscle V8', testo: 'Sei cilindri o più: palla di fuoco grassa e lenta, rossa e arancio, col ritmo storto del V8: ba-dum, ba-dum. Il compressore la fa ruggire.' },
  { id: 'show', nome: 'Show', testo: 'Per far girare la gente al parcheggio: il lanciafiamme (l\'unico che funziona anche sui diesel) e la mitragliatrice.' },
];
const FIAMME_KIT = [
  { id: 'serie', nome: 'Come viene', prezzo: 0, testo: 'Le fiamme le decide la preparazione: botti sull\'auto poco toccata, fiammate medie sulla media, foglio lungo e ossidrica sulla spinta. Su un\'auto di serie niente fiamme.' },
  // ---- Strada
  { id: 'borbottio', stile: 'strada', nome: 'Borbottio', prezzo: 500, w: [0, 0.2, 0.8, 0], scala: 1, testo: 'Lingue basse, blu alla radice e arancio in punta, a gas mollato: lo scarico libero di un\'aspirata che borbotta.',
    mom: { lift: { burble: 1 }, liftHigh: { burble: 0.7, tuner: 0.3 }, limiter: { burble: 0.5, tuner: 0.5 } } },
  { id: 'crackle', stile: 'strada', nome: 'Crackle da mappa', prezzo: 800, w: [0, 0.2, 0.8, 0], scala: 0.95, rate: 1.15, pref: { tuner: ['crackle', 'rimbalzo', 'doppietta'] }, testo: 'Raffiche di scoppiettii gialli, a ritmo, come la mappa pops & bangs di una hot hatch: al rilascio, al limitatore e a ogni cambiata.',
    mom: { lift: { tuner: 1 }, liftHigh: { tuner: 1 }, limiter: { tuner: 1 }, shift: { tuner: 0.6, burble: 0.4 }, shiftDown: { tuner: 1 } } },
  { id: 'botto', stile: 'strada', nome: 'Botto', prezzo: 900, w: [0, 0.1, 0.9, 0], scala: 0.95, pref: { tuner: ['colpo', 'sparata'] }, testo: 'Un colpo secco dal tubo: palla di fuoco corta e larga con un lampo che illumina la strada, come il backfire di un\'auto che sputa.',
    mom: { lift: { race: 0.5, tuner: 0.5 }, liftHigh: { race: 0.7, tuner: 0.3 }, limiter: { race: 0.6, tuner: 0.4 } } },
  // ---- Tuner
  { id: 'media', stile: 'tuner', nome: 'Fiammata media', prezzo: 1300, w: [0.04, 0.8, 0.12, 0.04], scala: 1, testo: 'Fiammate arancio e gialle, a raffiche brevi: l\'auto da strada ben fatta che sputa al rilascio.',
    mom: { lift: { tuner: 0.6, rally: 0.2, burble: 0.2 }, liftHigh: { tuner: 0.4, rally: 0.3, race: 0.3 }, limiter: { tuner: 0.45, race: 0.35, drag: 0.2 }, shift: { tuner: 0.4, drag: 0.6 } } },
  { id: 'grossa', stile: 'tuner', nome: 'Fiammata grossa', prezzo: 2000, w: [0.05, 0.25, 0.1, 0.6], scala: 1.3, testo: 'Fiammata piena e larga, con scintille e pezzi di fuoco: la fiammata da officina che fa girare la gente.',
    mom: { lift: { tuner: 0.3, rally: 0.4, race: 0.3 }, liftHigh: { rally: 0.45, race: 0.35, drag: 0.2 }, limiter: { race: 0.4, rally: 0.3, drag: 0.3 }, shift: { drag: 0.6, tuner: 0.2, race: 0.2 } } },
  { id: 'spinta', stile: 'tuner', nome: 'Fiammata spinta', prezzo: 2800, w: [0.4, 0.2, 0.1, 0.3], scala: 1.15, rate: 1.25, testo: 'Quella delle auto da 600 CV: foglio lungo di cambiata con i diamanti, anti-lag, ossidrica blu e botti secchi al limitatore.',
    mom: { lift: { tuner: 0.2, rally: 0.45, race: 0.2, torch: 0.15 }, liftHigh: { rally: 0.4, drag: 0.15, race: 0.25, torch: 0.2 }, limiter: { rally: 0.15, drag: 0.35, race: 0.2, torch: 0.3 }, shift: { tuner: 0.15, drag: 0.65, torch: 0.2 } } },
  // ---- JDM
  { id: 'jdm', stile: 'jdm', nome: 'Flat-shift JDM', prezzo: 1700, scala: 1, testo: 'La flat-shift delle giapponesi: a gas pieno, a ogni cambiata, una lingua gialla netta e appuntita con due scoppietti dietro. Al rilascio un crepitio giallo, al limitatore il popcorn.',
    mom: { shift: { jdm: 1 }, shiftDown: { jdm: 0.6, tuner: 0.4 }, lift: { jdm: 0.55, tuner: 0.45 }, liftHigh: { jdm: 0.75, tuner: 0.25 }, limiter: { jdm: 0.7, tuner: 0.3 } } },
  { id: 'jdmboost', stile: 'jdm', nome: 'Big turbo JDM', prezzo: 2500, turbo: true, scala: 1.15, rate: 1.2, pref: { jdm: ['lingua', 'flat', 'doppia'] }, testo: 'Dopo ogni cambiata il turbo sputa il suo after-fire: lingua lunga e sottile, gialla con la radice blu. Al rilascio l\'anti-lag stradale di una Lancer o di una Supra col turbo grosso.',
    mom: { shift: { jdm: 1 }, shiftDown: { jdm: 0.5, rally: 0.5 }, lift: { rally: 0.45, jdm: 0.55 }, liftHigh: { rally: 0.5, jdm: 0.5 }, limiter: { jdm: 0.6, rally: 0.4 } } },
  // ---- Drift
  { id: 'drift', stile: 'drift', nome: 'Ritmo da drift', prezzo: 2300, scala: 1.1, rate: 1.3, testo: 'Miscela grassa e limitatore a ritmo: fuoco arancio, grosso e sfrangiato, che pulsa a ogni taglio come un\'auto che va di traverso in curva.',
    mom: { limiter: { drift: 1 }, lift: { drift: 0.6, tuner: 0.4 }, liftHigh: { drift: 0.85, tuner: 0.15 } } },
  { id: 'driftpro', stile: 'drift', nome: 'Drift da gara', prezzo: 3100, scala: 1.3, rate: 1.2, pref: { drift: ['ondata', 'lingua', 'ritmo'] }, testo: 'Fiamme che crescono battuta dopo battuta e salgono in lingue: lo spettacolo alla fine della curva, col fumo e i pezzi incandescenti.',
    mom: { limiter: { drift: 1 }, lift: { drift: 1 }, liftHigh: { drift: 1 } } },
  // ---- Drag
  { id: 'drag', stile: 'drag', nome: 'Cambiata da drag', prezzo: 2200, w: [0.3, 0.2, 0.1, 0.4], scala: 1.1, testo: 'Foglio lungo e sottile, blu alla radice e arancio in punta, coi diamanti: la fiammata di cambiata e di 2-step. Non spara al rilascio: la dragster il gas lo tiene aperto.',
    mom: { limiter: { drag: 1 }, shift: { drag: 1 } } },
  { id: 'ossidrica', stile: 'drag', nome: 'Ossidrica blu', prezzo: 1800, w: [0.8, 0, 0.08, 0.12], scala: 1, testo: 'Getto sottile e dritto, blu col cuore bianco e i «diamanti». Secco al limitatore, una lama al rilascio.',
    mom: { lift: { torch: 0.55, drag: 0.45 }, liftHigh: { torch: 0.55, drag: 0.45 }, limiter: { torch: 0.55, drag: 0.45 }, shift: { torch: 0.55, drag: 0.45 } } },
  { id: 'nitro', stile: 'drag', nome: 'Nitro da funny car', prezzo: 3000, scala: 1.2, rate: 0.9, testo: 'I collettori verticali sparano il fuoco in alto, enorme, giallo e bianco, a ogni cambiata e al limitatore: la colonna che si vede da fondo pista.',
    mom: { shift: { nitro: 1 }, limiter: { nitro: 1 } } },
  // ---- Rally
  { id: 'rally', stile: 'rally', nome: 'Anti-lag da rally', prezzo: 2400, turbo: true, w: [0, 0.4, 0.1, 0.5], scala: 1.1, rate: 1.2, testo: 'Fiamma larga e a brandelli che sale, con grumi di fuoco e doccia di scintille: il turbo tenuto in pressione da un Gruppo B.',
    mom: { lift: { rally: 1 }, liftHigh: { rally: 1 }, limiter: { rally: 0.8, race: 0.2 }, shift: { rally: 0.6, tuner: 0.4 }, shiftDown: { rally: 0.5, tuner: 0.5 } } },
  { id: 'gruppob', stile: 'rally', nome: 'Gruppo B', prezzo: 3300, turbo: true, scala: 1.3, rate: 1.15, pref: { rally: ['cannone', 'esplosione', 'raffica'] }, testo: 'Cannonate di fuoco che salgono, pezzi incandescenti, doccia di scintille: a gas chiuso il turbo resta in pressione e spara. Al rilascio, a ogni cambiata, al limitatore.',
    mom: { lift: { rally: 1 }, liftHigh: { rally: 1 }, limiter: { rally: 1 }, shift: { rally: 1 }, shiftDown: { rally: 1 } } },
  // ---- Supercar
  { id: 'super', stile: 'super', nome: 'Crepitio da supercar', prezzo: 2600, scala: 1, testo: 'Due tubi, due fiammelle nette e simmetriche: allo scalare di marcia e al rilascio il crepitio secco delle sportive da pista, giallo con la radice blu.',
    mom: { shiftDown: { super: 1 }, shift: { super: 0.8, race: 0.2 }, lift: { super: 1 }, liftHigh: { super: 1 }, limiter: { super: 0.7, race: 0.3 } } },
  { id: 'hyper', stile: 'super', nome: 'Sinfonia da hypercar', prezzo: 4000, scala: 1.1, rate: 1.4, pref: { super: ['sinfonia', 'lancio', 'scalata'] }, testo: 'Dodici cilindri: una sinfonia fittissima di scoppi piccoli e duri a ogni rilascio e a ogni scalata, e il botto di lancio con la stella di luce.',
    mom: { shiftDown: { super: 1 }, shift: { super: 1 }, lift: { super: 1 }, liftHigh: { super: 1 }, limiter: { super: 1 } } },
  // ---- Muscle V8 (serve un 6 cilindri o più)
  { id: 'muscle', stile: 'muscle', nome: 'Palla di fuoco V8', prezzo: 2500, cilMin: 6, scala: 1.1, testo: 'Palla di fuoco grassa e lenta, rossa e arancio, col ritmo storto del V8: ba-dum, ba-dum. A ogni rilascio, cambiata e taglio del limitatore.',
    mom: { lift: { muscle: 1 }, liftHigh: { muscle: 1 }, limiter: { muscle: 1 }, shift: { muscle: 1 }, shiftDown: { muscle: 1 } } },
  { id: 'blower', stile: 'muscle', nome: 'Compressore e collettori', prezzo: 3400, cilMin: 6, scala: 1.3, rate: 1.1, pref: { muscle: ['ruggito', 'palla', 'sbuffata'] }, testo: 'Compressore sul cofano e collettori aperti: una fiamma lunga e grassa che ruggisce, sale e si porta dietro pezzi incandescenti.',
    mom: { lift: { muscle: 1 }, liftHigh: { muscle: 1 }, limiter: { muscle: 1 }, shift: { muscle: 1 }, shiftDown: { muscle: 1 } } },
  // ---- Show
  { id: 'lancia', stile: 'show', nome: 'Lanciafiamme', prezzo: 2600, w: [0, 0.5, 0, 0.5], len: 1.7, rate: 1.2, scala: 1, testo: 'Fuoco lunghissimo che ribolle e sale a grumi. Al rilascio sopra i 5.000 giri sembra un drago. Ha la sua candela nello scarico: funziona anche sui diesel.',
    mom: { lift: { drago: 1 }, liftHigh: { drago: 1 }, limiter: { drago: 0.8, race: 0.2 }, shift: { drago: 0.6, race: 0.4 } } },
  { id: 'mitraglia', stile: 'show', nome: 'Mitraglia', prezzo: 1500, w: [0, 0.1, 0.9, 0], rate: 2.2, scala: 1, testo: 'Poca fiamma e tanti botti a raffica, con le scintille. Al limitatore fa la mitragliatrice.',
    mom: { lift: { mitraglia: 0.8, tuner: 0.2 }, liftHigh: { mitraglia: 0.8, tuner: 0.2 }, limiter: { mitraglia: 1 }, shift: { mitraglia: 1 }, shiftDown: { mitraglia: 1 } } },
];
// la miscela di default di un tipo (tutti i momenti sommati): serve a chi non conosce i momenti (anteprime vecchie, prove)
for (const k of FIAMME_KIT) if (k.mom && !k.tipi) { k.tipi = {}; for (const m in k.mom) for (const t in k.mom[m]) k.tipi[t] = (k.tipi[t] || 0) + k.mom[m][t]; }
// Coerenza con la meccanica (v0.175): un diesel non ha niente che accenda la miscela nello scarico (niente candele, niente scoppi: il gioco lo dice già
// alla centralina), quindi sui diesel funziona solo il Lanciafiamme, che è proprio un kit con la sua candela nello scarico (quello dei camion americani);
// l'anti-lag brucia benzina dentro la turbina: senza turbo non esiste; la palla di fuoco da V8 vuole un motore grosso (v0.199: 6 cilindri o più, anche con lo swap).
// info = { diesel, turbo, cyl } dell'auto (fiammeInfo). req dice quale requisito manca: 'diesel' | 'turbo' | 'cil'.
function fiammeAdatta(kit, info) {
  if (!kit) return { ok: true };
  const i = info || {};
  if (i.diesel && kit.id !== 'lancia') return { ok: false, req: 'diesel', why: 'Sui diesel non c\'è niente che accenda la miscela: niente scoppi. Funziona solo il Lanciafiamme (candela nello scarico).' };
  if (kit.turbo && !i.turbo) return { ok: false, req: 'turbo', why: 'Serve il turbo: l\'anti-lag brucia benzina dentro la turbina.' };
  if (kit.cilMin && i.cyl !== undefined && i.cyl < kit.cilMin) return { ok: false, req: 'cil', why: `Serve un motore da ${kit.cilMin} cilindri o più: la palla di fuoco da V8 non esce da un ${i.cyl} cilindri (con lo swap motore sì).` };
  return { ok: true };
}
// com'è fatta quest'auto per le fiamme: diesel (CARS[..].voice.diesel), turbo montato (sim.tune.turbo.max) e cilindri (TP.dsp.cyl segue lo swap motore)
function fiammeInfo(carId, sim) {
  const c = typeof CARS !== 'undefined' ? CARS[carId] : null, t = sim && sim.tune && sim.tune.turbo;
  const cyl = (typeof TP !== 'undefined' && TP && TP.dsp && TP.dsp.cyl) || (c && c.cyl) || (carId === 'supra' ? 6 : undefined);
  return { diesel: !!(c && c.voice && c.voice.diesel), turbo: ((t && t.max) || 0) > 0, cyl };
}
// in che momenti spara un tipo: { lift, limiter, shift } (il tipo nullo = «Come viene»: decide la preparazione, tutti e tre possibili)
function fiammeMomenti(kit) {
  const m = kit && kit.mom; if (!m) return { lift: true, limiter: true, shift: true };
  return { lift: !!(m.lift || m.liftHigh), limiter: !!m.limiter, shift: !!(m.shift || m.shiftDown) };
}
// la miscela di caratteri di un tipo in un momento (null = a quel momento non spara): il rilascio sotto e sopra i 5.000 giri si coprono a vicenda,
// la scalata ha la sua (un tipo senza scalata non spara quando scali)
function fiammaMom(kit, kind) {
  const m = kit && kit.mom; if (!m) return null;
  return m[kind] || (kind === 'liftHigh' ? m.lift : kind === 'lift' ? m.liftHigh : null) || null;
}
// le varianti preferite del tipo per un carattere (null = tutte): { tuner: ['crackle'] } o per momento { rally: { limiter: [...] } }
function fiammaPref(kit, tipo, kind) {
  const p = kit && kit.pref && kit.pref[tipo]; if (!p) return null;
  return Array.isArray(p) ? p : p[kind] || p._ || null;
}
const FIAMME_COLORI = [
  { id: 'naturale', nome: 'Naturale', prezzo: 0, pal: null, testo: 'Quello vero: arancio e giallo, blu alla radice dove la miscela è magra.' },
  { id: 'blu', nome: 'Blu', prezzo: 600, pal: 'blu', testo: 'Miscela magra, come l\'alcool o il metano.' },
  { id: 'verde', nome: 'Verde', prezzo: 1400, pal: 'verde', testo: 'I sali di rame.' },
  { id: 'viola', nome: 'Viola', prezzo: 1600, pal: 'viola', testo: 'Viola e rosa, con qualche lingua blu: si sposa col neon di Russian Kùstòm.' },
  { id: 'rosa', nome: 'Rosa', prezzo: 1600, pal: 'rosa', testo: 'Rosa acceso con il cuore bianco.' },
  { id: 'ghiaccio', nome: 'Ghiaccio', prezzo: 1200, pal: 'ciano', testo: 'Azzurro chiaro, quasi bianco.' },
  { id: 'rosso', nome: 'Rosso fuoco', prezzo: 900, pal: 'ricca', testo: 'Miscela grassa: rosso scuro, arancio e giallo caldo. Il fuoco dei V8 e delle auto da drift.' },
];
// i vecchi kit colorati (v0.143): se qualcuno li aveva montati diventano «Fiammata media» col loro colore
const FIAMME_VECCHI = { smeraldo: { kit: 'media', col: 'verde' }, neon: { kit: 'media', col: 'viola' } };
const fiammeDi = (id) => FIAMME_KIT.find((k) => k.id === id) || null;
const fiammeColDi = (id) => FIAMME_COLORI.find((k) => k.id === id) || null;
// porta i salvataggi vecchi al nuovo modello (una volta, in silenzio)
function fiammeMigra(s) {
  const f = s && s.fiamme; if (!f || f.mig) return f;
  f.own = f.own || {}; f.mont = f.mont || {}; f.col = f.col || {};
  for (const id in FIAMME_VECCHI) {
    const v = FIAMME_VECCHI[id];
    if (f.own[id]) { f.own[v.kit] = true; f.own[v.col] = true; delete f.own[id]; }
    for (const car in f.mont) if (f.mont[car] === id) { f.mont[car] = v.kit; f.col[car] = v.col; }
  }
  f.mig = 1; return f;
}
// il tipo montato sull'auto (null = «come viene»)
function fiammeKit(s, car) {
  const f = fiammeMigra(s), id = f && f.mont && f.mont[car], k = fiammeDi(id);
  return k && k.id !== 'serie' ? k : null;
}
// il colore montato sull'auto: il nome della tavolozza (null = naturale)
function fiammeColore(s, car) {
  const f = fiammeMigra(s), id = f && f.col && f.col[car], c = fiammeColDi(id);
  return c && c.pal ? c.pal : null;
}
// Regolazione visiva per auto, indipendente dal tipo montato (v0.200, Luca): la fiamma si stira in lunghezza attorno alla bocca del tubo.
const FIAMME_LUNGHEZZE = [
  { id: 'corta', nome: 'Corta', scala: 0.7 },
  { id: 'standard', nome: 'Standard', scala: 1 },
  { id: 'lunga', nome: 'Lunga', scala: 1.3 },
];
function fiammeLunghezza(s, car) {
  const id = s && s.fiamme && s.fiamme.lung && s.fiamme.lung[car];
  return FIAMME_LUNGHEZZE.find((l) => l.id === id) || FIAMME_LUNGHEZZE[1];
}
function fiammeRegola(s, car, id) {
  if (!s || !FIAMME_LUNGHEZZE.some((l) => l.id === id)) return;
  if (id === 'standard') {
    if (s.fiamme && s.fiamme.lung) delete s.fiamme.lung[car];
    return;
  }
  const f = fiammeMigra(s) || (s.fiamme = { own: {}, mont: {}, col: {}, mig: 1 });
  (f.lung || (f.lung = {}))[car] = id;
}
// compra (se non è tuo) e monta un tipo. gratis = partita libera. Dice { ok, why, spesa }
function fiammeMonta(s, car, id, gratis) {
  const k = fiammeDi(id); if (!k || !s) return { ok: false, why: 'Kit sconosciuto' };
  const f = fiammeMigra(s) || (s.fiamme = { own: {}, mont: {}, col: {}, mig: 1 });
  const mio = k.prezzo === 0 || f.own[id];
  if (!mio && !gratis && (s.money || 0) < k.prezzo) return { ok: false, why: `Mancano € ${Math.ceil(k.prezzo - (s.money || 0)).toLocaleString('it-IT')}` };
  const spesa = mio || gratis ? 0 : k.prezzo;
  s.money = (s.money || 0) - spesa; if (k.prezzo) f.own[id] = true;
  if (id === 'serie') delete f.mont[car]; else f.mont[car] = id;
  return { ok: true, spesa };
}
// lo stesso per il colore
function fiammeColoreMonta(s, car, id, gratis) {
  const c = fiammeColDi(id); if (!c || !s) return { ok: false, why: 'Colore sconosciuto' };
  const f = fiammeMigra(s) || (s.fiamme = { own: {}, mont: {}, col: {}, mig: 1 });
  const mio = c.prezzo === 0 || f.own[id];
  if (!mio && !gratis && (s.money || 0) < c.prezzo) return { ok: false, why: `Mancano € ${Math.ceil(c.prezzo - (s.money || 0)).toLocaleString('it-IT')}` };
  const spesa = mio || gratis ? 0 : c.prezzo;
  s.money = (s.money || 0) - spesa; if (c.prezzo) f.own[id] = true;
  if (id === 'naturale') delete f.col[car]; else f.col[car] = id;
  return { ok: true, spesa };
}
// «Quando escono» (v0.199): i tre momenti in cui l'auto può sputare, accesi o spenti auto per auto (di serie tutti accesi). Un momento spento non spara
// niente, né col tipo montato né con «Come viene». Si salva solo quello che è spento: game.s.fiamme.qd[auto] = { lift: 0, shift: 0 }.
const FIAMME_QUANDO = [
  { id: 'lift', nome: 'Al rilascio del gas', testo: 'Quando molli il gas ai giri alti: borbottio, crackle, la fiammata dell\'anti-lag.' },
  { id: 'limiter', nome: 'Al limitatore', testo: 'Quando il motore picchia sul limitatore: il taglio d\'accensione fa sputare a ritmo.' },
  { id: 'shift', nome: 'Alle cambiate', testo: 'Cambiata in salita a gas aperto (la flat-shift) e scalata di marcia.' },
];
function fiammeQuando(s, car) {
  const f = fiammeMigra(s), q = (f && f.qd && f.qd[car]) || {};
  return { lift: q.lift !== 0, limiter: q.limiter !== 0, shift: q.shift !== 0 };
}
function fiammeQuandoSet(s, car, momento, acceso) {
  if (!s || !FIAMME_QUANDO.some((m) => m.id === momento)) return false;
  const f = fiammeMigra(s) || (s.fiamme = { own: {}, mont: {}, col: {}, mig: 1 });
  const q = (f.qd || (f.qd = {}))[car] || (f.qd[car] = {});
  if (acceso) delete q[momento]; else q[momento] = 0;
  if (!Object.keys(q).length) delete f.qd[car];
  return true;
}
// che fiammata esce col vecchio disegno (Street2D.fiammeVecchie): come flameStyle, ma coi pesi del kit (al rilascio sopra i 5.000 giri la grossa conta il doppio)
function fiammeScegli(kit, tier, kind, r) {
  if (!kit || !kit.w) return flameStyle(tier, kind, 0.6, r);
  const w = kit.w.slice();
  if (kind === 'liftHigh') w[3] *= 2;
  else if (kind === 'limiter') { w[0] *= 1.3; w[2] *= 1.2; }
  let x = r * (w[0] + w[1] + w[2] + w[3]);
  if ((x -= w[0]) < 0) return 'torch';
  if ((x -= w[1]) < 0) return 'free';
  if ((x -= w[2]) < 0) return 'bang';
  return 'big';
}
// il colore della fiamma: prima quello scelto nella sezione Colore, poi quello del kit (nessuno, adesso), poi il solito (null = quello di sempre)
function fiammePal(kit, r, colore) {
  if (colore) return colore;
  if (!kit || !kit.pal) return null;
  return Array.isArray(kit.pal) ? kit.pal[Math.min(kit.pal.length - 1, Math.floor(r * kit.pal.length))] : kit.pal;
}
// ---------------------------------------------------------------- i caratteri delle fiamme (v0.169)
// Prima ogni fiammata era la stessa lingua dritta, cambiava solo il colore. Ora ogni fiammata è una SCENA che dura qualche
// decimo di secondo e cambia forma mentre vive (nasce alla bocca, si gonfia, si stacca dal tubo e se ne va, si sfrangia),
// con un carattere preso dalle fiamme vere delle auto preparate:
//   burble     borbottio a gas mollato: lingue basse, blu alla radice e arancio in punta, piccole, a sbuffi (auto quasi di serie)
//   tuner      crackle da strada: raffica di 2-5 scoppietti gialli e arancio, ognuno con la sua direzione e la sua misura
//   rally      anti-lag da Gruppo B: lingua larga e a brandelli che sale, pezzi di fuoco che volano, doccia di scintille, spesso un secondo e un terzo sparo
//   drag       fiammata di cambiata / 2-step: foglio lungo e sottile, blu alla radice e arancio in punta, coi diamanti, che pulsa
//   race       botto da supercar: palla di fuoco corta e larga, spigolosa, con la stella di raggi e l'anello d'urto
//   drago      lanciafiamme (kit): fuoco lunghissimo che ribolle e sale a grumi
//   mitraglia  raffica fittissima di scoppietti minuscoli (kit)
//   torch      ossidrica (resta quella di sempre, in effetti2d.js)
// fiammaTipo sceglie il carattere (livello, momento, turbo, kit); fiammaCopione scrive la scena: gli «spari» (pops) con tempi,
// lunghezze, spessori, direzione e quello che lanciano (scintille, grumi, fuliggine). Il disegno è in fiamme2d.js.
const FIAMME_TIPI = ['burble', 'tuner', 'rally', 'drag', 'race', 'torch', 'drago', 'mitraglia', 'jdm', 'drift', 'super', 'muscle', 'nitro'];
// (v0.199, gli stili di tuning) altri cinque caratteri, ognuno con la sua forma:
//   jdm     flat-shift giapponese: lingua gialla netta e appuntita a ogni cambiata a gas pieno, due scoppietti dietro; popcorn al limitatore
//   drift   miscela grassa al limitatore: fuoco arancio grosso e sfrangiato che pulsa a ritmo, crescendo e lingue lunghe che salgono
//   super   supercar: due tubi, due fiammelle nette e simmetriche, crepitio secco e fitto allo scalare di marcia, botto di lancio con la stella
//   muscle  V8 americano: palla di fuoco grassa e lenta che sale, il ritmo storto «ba-dum», il ruggito lungo del compressore
//   nitro   funny car: colonne di fuoco in alto dai collettori verticali, gialle e bianche, con la pioggia di scintille
// pesi per livello (0 leggero, 1 medio, 2 spinto) e momento: [burble, tuner, rally, drag, race, torch]
const FT_PESI = {
  0: { lift: [0.75, 0.25, 0, 0, 0, 0], liftHigh: [0.5, 0.5, 0, 0, 0, 0], limiter: [0.3, 0.7, 0, 0, 0, 0], shift: [0.4, 0.6, 0, 0, 0, 0] },
  1: { lift: [0.2, 0.6, 0.2, 0, 0, 0], liftHigh: [0, 0.35, 0.3, 0, 0.35, 0], limiter: [0, 0.45, 0, 0.2, 0.35, 0], shift: [0, 0.4, 0, 0.6, 0, 0] },
  2: { lift: [0, 0.2, 0.45, 0, 0.2, 0.15], liftHigh: [0, 0, 0.4, 0.15, 0.25, 0.2], limiter: [0, 0, 0.15, 0.35, 0.2, 0.3], shift: [0, 0.15, 0, 0.65, 0, 0.2] },
};
// ctx = { turbo: l'auto ha il turbo } : l'anti-lag è roba da turbo, il botto secco da aspirato.
// Con un tipo montato il carattere dipende dal momento (kind: lift, liftHigh, limiter, shift, shiftDown): la scalata di una supercar non è la cambiata di una dragster.
function fiammaTipo(tier, kind, kit, ctx, r) {
  let nomi, w;
  const turbo = !ctx || ctx.turbo !== false;
  if (kit && (kit.mom || kit.tipi)) {
    const mix = fiammaMom(kit, kind) || kit.tipi;
    nomi = Object.keys(mix); w = nomi.map((n) => mix[n] * (n === 'rally' ? (turbo ? 1 : 0.25) : n === 'race' ? (turbo ? 0.8 : 1.25) : 1));   // l'anti-lag è da turbo, il botto secco da aspirato
  } else {
    const t = Math.max(0, Math.min(2, tier | 0)), tab = FT_PESI[t][kind] || FT_PESI[t].lift;
    nomi = FIAMME_TIPI.slice(0, 6); w = tab.slice();
    w[2] *= turbo ? 1.7 : 0.35; w[4] *= turbo ? 0.75 : 1.4;
  }
  const tot = w.reduce((a, b) => a + b, 0) || 1;
  let x = r * tot;
  for (let i = 0; i < nomi.length; i++) if ((x -= w[i]) < 0) return nomi[i];
  return nomi[nomi.length - 1];
}
// colore naturale del carattere (il kit, se ce l'ha, comanda)
function fiammaPalTipo(tipo, kit, r, colore) {
  const k = fiammePal(kit, r, colore); if (k) return k;
  if (tipo === 'drag') return 'blu';
  if (tipo === 'burble') return r < 0.55 ? 'blu' : 'arancio';
  if (tipo === 'tuner') return r < 0.5 ? 'gialla' : r < 0.85 ? 'arancio' : 'blu';
  if (tipo === 'race') return r < 0.7 ? 'gialla' : 'blu';
  if (tipo === 'jdm') return r < 0.8 ? 'gialla' : 'arancio';                       // la flat-shift giapponese è gialla
  if (tipo === 'super') return r < 0.75 ? 'gialla' : 'blu';                         // giallo con la radice blu
  if (tipo === 'drift' || tipo === 'muscle') return r < 0.7 ? 'ricca' : 'arancio'; // miscela grassa: rosso scuro e arancio
  if (tipo === 'nitro') return r < 0.75 ? 'gialla' : 'arancio';
  return r < 0.65 ? 'arancio' : 'gialla';                                        // rally, drago, mitraglia
}
const FIAMMA_POP = { t: 0, d: 0.15, len: 20, th: 3, ang: 0, dy: 0, ph0: 0, bulb: 1.3, grow: 0.3, detach: 0.55, taper: 0.8, rag: 0, curl: 0.5, wob: 1, diam: 0, cone: 0, jag: 0,
  lick: 0.5, flick: 0, cut: 0, sparks: 0, sparkV: 1, clumps: 0, soot: 0, ring: 0, star: 0, luce: 1 };
// la scena: { tipo, v (la variante), dur, cool (secondi prima della prossima), pops: [...] }. rn() = numeri a caso in [0,1) (nei test, un generatore con seme).
// Ogni carattere ha più varianti (v0.170): la stessa preparazione non rifà due volte di fila la stessa fiammata.
const FIAMMA_SCALA = { len: 1.25, th: 1.2 };                                      // misura generale: le fiamme della v0.169 erano troppo piccole sull'auto
// Lunghezze (v0.230, Luca): il metro di tutte le fiamme è il Borbottio dello stile Strada da Luca Tuning. FIAMMA_REF è la sua fiammata più lunga
// (a misura 1, in unità di strada: 30 = un metro) e ogni carattere ha il suo tetto in multipli di quella (FIAMMA_LUNG): nessuno la supera di più
// del 15 %, tranne il Lanciafiamme dello stile Show (`drago`), che arriva al triplo e non oltre. FIAMMA_LK porta le lunghezze grezze dei copioni
// (scritte per fiamme molto più lunghe) sotto il tetto senza cambiare le proporzioni tra le varianti; sotto il 70 % del tetto la lunghezza è libera,
// sopra si schiaccia piano contro il tetto (`fiammaMolla`), così le più lunghe non diventano tutte uguali. Il resto è forma, non lunghezza: ogni scena
// può essere aderente al tubo, normale o slanciata (`FIAMMA_ZL`) e ricca o spoglia di pezzi incandescenti (`FIAMMA_RICCA`).
const FIAMMA_REF = 45;
const FIAMMA_LUNG = { burble: 0.75, tuner: 1, jdm: 0.95, super: 0.85, race: 0.9, muscle: 0.95, drift: 1, rally: 1.05, drag: 1.1, nitro: 0.9, mitraglia: 0.5, drago: 3 };
const FIAMMA_LK = { burble: 1, tuner: 1, jdm: 0.7, super: 0.75, race: 0.7, muscle: 0.68, drift: 0.38, rally: 0.37, drag: 0.34, nitro: 0.42, mitraglia: 1, drago: 0.72 };
const FIAMMA_ZL = { burble: [1, 1], mitraglia: [1, 1], tuner: [0.8, 1], _: [0.62, 1.1] };      // quanto può cambiare la lunghezza di una scena rispetto alla sua misura (sotto 0,75: aderente al tubo)
const FIAMMA_RICCA = { burble: 0, mitraglia: 0, super: 0.15, tuner: 0.4, jdm: 0.4, race: 0.6, drag: 0.5, muscle: 0.7, drift: 0.8, nitro: 0.8, rally: 0.9, drago: 1 };   // quanti pezzi incandescenti e lingue in più può avere
const FIAMMA_COLPO_SOLO = ['colpo', 'sparata', 'cannone', 'esplosione', 'lingua', 'foglio', 'pennacchio', 'palla', 'ruggito', 'sbuffata', 'gola', 'torri', 'getto', 'rotolo', 'cono', 'lampo', 'flat', 'lancio', 'crack', 'ondata'];   // le varianti a colpo singolo: solo a loro si aggiunge una seconda lingua (quelle a battuta, come il ritmo del drift o il lope del V8, tengono il loro ritmo)
function fiammaMolla(L, tetto) { const k = tetto * 0.7; return L <= k ? L : k + (tetto - k) * (1 - Math.exp(-(L - k) / (tetto - k))); }
// opt = { kind: il momento (lift, liftHigh, limiter, shift, shiftDown), pref: varianti preferite del tipo montato }: i caratteri nuovi (v0.199) scelgono la variante
// secondo il momento (la flat-shift alla cambiata, il popcorn al limitatore, il crescendo del drift...), i vecchi la tirano a sorte tra quelle preferite
function fiammaCopione(tipo, tier, rn, scala, opt) {
  const sk = scala || 1, kind = (opt && opt.kind) || '', pf = opt && opt.pref && opt.pref.length ? opt.pref : null;                                                         // la misura del tipo scelto (kit.scala: media 1, grossa 1,3...) per i giri del motore
  // lunghezza: grezza × misura del tipo e dell'evento (a potenza 0,75: la forza dell'evento e il tipo grosso contano, ma non stirano più la fiamma) × forma della scena,
  // poi il tetto del carattere. Lo spessore segue la misura piena. Una scena aderente (zl < 0,75) resta attaccata al tubo e sale poco.
  const zr = rn(), zv = FIAMMA_ZL[tipo] || FIAMMA_ZL._, zl = zv[0] + (zv[1] - zv[0]) * zr, lk = FIAMMA_LK[tipo] || 1, tetto = FIAMMA_REF * (FIAMMA_LUNG[tipo] || 1), skL = Math.pow(sk, 0.75);
  const pop = (t, o) => {
    const q = Object.assign({}, FIAMMA_POP, { t }, o);
    q.len = Math.max(3.4, fiammaMolla(q.len * lk * FIAMMA_SCALA.len * skL * zl, tetto)); q.th *= FIAMMA_SCALA.th * (0.5 + 0.5 * sk);
    if (zl < 0.75) { q.detach = Math.max(q.detach, 0.78); q.curl *= 0.6; }
    return q;
  };
  const pops = []; let cool = 0.2, t = 0, v = '';
  const fine = () => pops.reduce((m, p) => Math.max(m, p.t + p.d), 0);
  const pick = (a) => { const b = pf ? a.filter((x) => pf.includes(x)) : a, c = b.length ? b : a; return c[Math.min(c.length - 1, Math.floor(rn() * c.length))]; };
  const ang = (m) => (rn() - 0.5) * m;
  if (tipo === 'burble') {
    v = pick(['fiammella', 'sbuffo', 'tremolio', 'sussurro']);
    if (v === 'sbuffo') { pops.push(pop(0, { d: 0.22, len: 12 + 8 * rn(), th: 3 + rn(), bulb: 1.5, grow: 0.3, detach: 0.5, rag: 0.3, curl: 0.8, cut: 0.35, luce: 0.45, lick: 0.4 })); cool = 0.22 + 0.2 * rn(); }
    else {
      const n = v === 'sussurro' ? 8 + Math.floor(rn() * 5) : v === 'tremolio' ? 6 + Math.floor(rn() * 4) : 3 + Math.floor(rn() * 4), gap = v === 'sussurro' ? 0.05 + 0.05 * rn() : v === 'tremolio' ? 0.03 + 0.04 * rn() : 0.05 + 0.08 * rn();
      for (let i = 0; i < n; i++) { pops.push(pop(t, { d: 0.12 + 0.08 * rn(), len: (v === 'tremolio' ? 4 : 5) + 7 * rn() * (v === 'sussurro' ? 0.6 : 1), th: 1.5 + 1.2 * rn(), ang: ang(0.2), dy: ang(0.8), bulb: 1.3, detach: 0.6, rag: 0.25, curl: 0.5 + rn() * 0.4, cut: 0.35, luce: 0.3, lick: 0.4 })); t += gap; }
      cool = 0.1 + 0.12 * rn();
    }
  } else if (tipo === 'tuner') {
    v = pick(['crackle', 'sparata', 'colpo', 'rimbalzo', 'doppietta']);
    if (v === 'colpo') {
      pops.push(pop(0, { d: 0.2 + 0.08 * rn(), len: 22 + 14 * rn(), th: 5 + 2 * rn(), ang: ang(0.2), bulb: 1.5, grow: 0.25, detach: 0.4, rag: 0.4, curl: 0.9, wob: 1.2, jag: 0.1, cut: rn() < 0.3 ? 0.35 : 0, sparks: 4 + Math.floor(rn() * 3), soot: 1, luce: 0.9 }));
      cool = 0.25 + 0.2 * rn();
    } else if (v === 'doppietta') {
      const L = 14 + 10 * rn();
      for (let i = 0; i < 2; i++) pops.push(pop(i * (0.055 + 0.03 * rn()), { d: 0.14 + 0.05 * rn(), len: L * (i ? 0.85 : 1), th: 3.4 + rn(), ang: ang(0.25), dy: ang(1), bulb: 1.5, grow: 0.28, detach: 0.42, rag: 0.4, curl: 0.8, wob: 1.2, jag: 0.12, sparks: 2, soot: i ? 0 : 1, luce: 0.75 }));
      cool = 0.2 + 0.15 * rn();
    } else if (v === 'rimbalzo') {                                               // come una pallina che rimbalza: i colpi si fanno più piccoli e più radi
      const n = 4 + Math.floor(rn() * 2);
      for (let i = 0; i < n; i++) { const f = 1 - i / (n + 1); pops.push(pop(t, { d: 0.1 + 0.05 * rn(), len: (8 + 14 * f) * (0.8 + 0.4 * rn()), th: 2 + 2.2 * f, ang: ang(0.3), dy: ang(1.2), bulb: 1.5, grow: 0.28, detach: 0.42, rag: 0.45, curl: 0.8, wob: 1.3, jag: 0.12, sparks: i < 2 ? 2 : 0, soot: i === 0 ? 1 : 0, luce: 0.35 + 0.5 * f })); t += 0.04 + 0.035 * i + 0.03 * rn(); }
      cool = 0.2 + 0.2 * rn();
    } else {
      const n = v === 'crackle' ? 4 + Math.floor(rn() * 3) : 2 + Math.floor(rn() * 2) + (tier >= 2 ? 1 : 0), big = v === 'crackle' ? 9 : 14;
      for (let i = 0; i < n; i++) {
        const g = i === 0 ? 0.6 + 0.4 * rn() : 0.3 + 0.7 * rn();
        pops.push(pop(t, { d: 0.1 + 0.07 * rn(), len: big - 3 + big * g, th: 2.4 + 2.2 * g, ang: ang(0.3), dy: ang(1.2), bulb: 1.5, grow: 0.28, detach: 0.42, rag: 0.45, curl: 0.7 + rn() * 0.6, wob: 1.3, jag: 0.12,
          cut: rn() < 0.25 ? 0.35 : 0, sparks: g > 0.6 ? 2 + Math.floor(rn() * 3) : Math.floor(rn() * 2), soot: i === 0 ? 1 : 0, luce: 0.5 + 0.5 * g }));
        t += (v === 'crackle' ? 0.03 : 0.05) + 0.06 * rn();
      }
      cool = 0.16 + 0.2 * rn();
    }
  } else if (tipo === 'rally') {
    v = pick(['cannone', 'raffica', 'lingua', 'continuo', 'esplosione']);
    if (v === 'cannone') {
      pops.push(pop(0, { d: 0.3 + 0.14 * rn(), len: 46 + 26 * rn(), th: 5.5 + 3 * rn(), bulb: 1.4, grow: 0.22, detach: 0.34, taper: 0.6, rag: 0.8, curl: 1.2, wob: 1.6, jag: 0.1, lick: 0.7,
        sparks: 10 + Math.floor(rn() * 10), sparkV: 1.2, clumps: 5 + Math.floor(rn() * 6), soot: 1, luce: 1 }));
      t = 0.09 + 0.07 * rn();
      pops.push(pop(t, { d: 0.2 + 0.08 * rn(), len: 28 + 14 * rn(), th: 4 + 2 * rn(), ang: ang(0.2), bulb: 1.3, grow: 0.25, detach: 0.4, taper: 0.7, rag: 0.7, curl: 1, wob: 1.4, lick: 0.7, sparks: 5, clumps: 2, luce: 0.8 }));
      if (rn() < 0.4) pops.push(pop(t + 0.1 + 0.06 * rn(), { d: 0.16, len: 16 + 10 * rn(), th: 3 + rn(), ang: ang(0.3), bulb: 1.4, rag: 0.6, curl: 0.9, sparks: 3, luce: 0.6 }));
    } else if (v === 'raffica') {
      const n = 4 + Math.floor(rn() * 3);
      for (let i = 0; i < n; i++) { pops.push(pop(t, { d: 0.18 + 0.08 * rn(), len: 26 + 20 * rn(), th: 4 + 2 * rn(), ang: ang(0.3), dy: ang(1.4), bulb: 1.4, grow: 0.25, detach: 0.4, rag: 0.75, curl: 1, wob: 1.4, lick: 0.7, sparks: 4, clumps: 2, soot: i === 0 ? 1 : 0, luce: 0.8 })); t += 0.06 + 0.04 * rn(); }
    } else if (v === 'continuo') {                                               // l'anti-lag che chiacchiera: spari sovrapposti, il fuoco non si spegne mai del tutto
      const n = 7 + Math.floor(rn() * 3);
      for (let i = 0; i < n; i++) { pops.push(pop(t, { d: 0.2 + 0.1 * rn(), len: 36 + 24 * rn(), th: 3.4 + 2 * rn(), ang: ang(0.3), dy: ang(1.6), bulb: 1.35, grow: 0.25, detach: 0.45, rag: 0.7, curl: 1, wob: 1.5, lick: 0.8, sparks: 3, clumps: i % 3 === 0 ? 2 : 0, soot: i === 0 ? 1 : 0, luce: 0.7 })); t += 0.07 + 0.06 * rn(); }
    } else if (v === 'esplosione') {                                             // un colpo solo, enorme, con un secondo dopo
      pops.push(pop(0, { d: 0.45 + 0.1 * rn(), len: 80 + 25 * rn(), th: 9 + 3 * rn(), bulb: 1.5, grow: 0.2, detach: 0.3, taper: 0.55, rag: 0.7, curl: 1.4, wob: 1.8, jag: 0.15, lick: 0.9, sparks: 18, sparkV: 1.4, clumps: 9, soot: 2, luce: 1.2 }));
      pops.push(pop(0.12 + 0.05 * rn(), { d: 0.25, len: 40 + 15 * rn(), th: 6, ang: ang(0.2), bulb: 1.3, rag: 0.7, curl: 1.2, lick: 0.8, sparks: 6, clumps: 3, luce: 0.9 }));
    } else {
      pops.push(pop(0, { d: 0.42 + 0.16 * rn(), len: 70 + 30 * rn(), th: 4 + rn(), ang: 0.05, bulb: 1.3, grow: 0.3, detach: 0.5, taper: 0.55, rag: 0.6, curl: 1.8, wob: 1.6, lick: 0.8, sparks: 14, sparkV: 1.3, clumps: 3, soot: 1, luce: 1 }));
    }
    cool = 0.14 + 0.16 * rn();
  } else if (tipo === 'drag') {
    v = pick(['foglio', 'doppio', 'pennacchio', 'pulsante']);
    if (v === 'doppio') {
      const d = 0.3 + 0.18 * rn(), L = 66 + 30 * rn();
      pops.push(pop(0, { d, len: L, th: 2.4 + 0.6 * rn(), dy: -2.2, bulb: 1.2, grow: 0.16, detach: 0.82, taper: 0.55, rag: 0.1, curl: 0.25, wob: 0.6, diam: 3, flick: 20 + rn() * 10, ph0: 1, cut: 0.42, lick: 0.3, luce: 1 }));
      pops.push(pop(0.02, { d: d * 0.95, len: L * 0.9, th: 2.4 + 0.6 * rn(), dy: 2.2, bulb: 1.2, grow: 0.16, detach: 0.82, taper: 0.55, rag: 0.1, curl: 0.2, wob: 0.6, diam: 3, flick: 22 + rn() * 10, ph0: 4, cut: 0.42, lick: 0.3, sparks: 2, luce: 0.9 }));
    } else if (v === 'pennacchio') {
      pops.push(pop(0, { d: 0.32 + 0.2 * rn(), len: 44 + 20 * rn(), th: 4 + 1.5 * rn(), bulb: 1.3, grow: 0.2, detach: 0.7, taper: 0.6, rag: 0.35, curl: 1.1, wob: 1, flick: 14, cut: 0.5, lick: 0.8, sparks: 3 + Math.floor(rn() * 3), luce: 1 }));
    } else if (v === 'pulsante') {                                               // tre pulsazioni, come la cambiata senza alzare il piede
      for (let i = 0; i < 3; i++) { pops.push(pop(t, { d: 0.2 + 0.05 * rn(), len: 62 + 24 * rn() - i * 8, th: 3 + rn(), bulb: 1.35, grow: 0.14, detach: 0.78, taper: 0.55, rag: 0.12, curl: 0.3, wob: 0.7, diam: 3, flick: 18 + rn() * 10, ph0: i, cut: 0.42, lick: 0.4, sparks: 2, luce: 0.9 - i * 0.12 })); t += 0.17 + 0.05 * rn(); }
    } else {
      pops.push(pop(0, { d: 0.3 + 0.22 * rn(), len: 78 + 38 * rn(), th: 3.4 + 1.2 * rn(), bulb: 1.3, grow: 0.16, detach: 0.82, taper: 0.5, rag: 0.12, curl: 0.25, wob: 0.6,
        diam: 4, flick: 22 + rn() * 10, cut: 0.42, lick: 0.3, sparks: 2 + Math.floor(rn() * 3), luce: 1 }));
      if (rn() < 0.6) pops.push(pop(pops[0].d * 0.8, { d: 0.12 + 0.05 * rn(), len: 22 + 14 * rn(), th: 1.8 + 0.6 * rn(), bulb: 1.4, grow: 0.3, detach: 0.5, rag: 0.3, curl: 0.5, cut: 0.4, sparks: 1, luce: 0.6 }));
    }
    cool = fine() * 0.7;
  } else if (tipo === 'race') {
    v = pick(['palla', 'cono', 'doppio', 'lampo']);
    if (v === 'cono') {
      pops.push(pop(0, { d: 0.3 + 0.08 * rn(), len: 38 + 14 * rn(), th: 7 + 2 * rn(), cone: 1, bulb: 1.1, grow: 0.42, detach: 0.58, taper: 0.9, rag: 0.25, jag: 0.35, curl: 0.4, wob: 0.5, diam: 3, sparks: 6 + Math.floor(rn() * 4), soot: 1, luce: 1.2 }));
    } else if (v === 'lampo') {                                                  // il botto secco: tutto in pochi fotogrammi, più luce che fuoco
      pops.push(pop(0, { d: 0.16 + 0.04 * rn(), len: 16 + 8 * rn(), th: 7 + 2 * rn(), cone: 1, bulb: 1.2, grow: 0.4, detach: 0.6, taper: 0.9, rag: 0.2, jag: 0.4, curl: 0.3, wob: 0.4, star: 1, sparks: 5, soot: 1, luce: 1.3 }));
    } else {
      pops.push(pop(0, { d: 0.24 + 0.08 * rn(), len: 24 + 12 * rn(), th: 6.5 + 2.5 * rn(), cone: 1, bulb: 1.1, grow: 0.4, detach: 0.52, taper: 0.9, rag: 0.3, jag: 0.4, curl: 0.4, wob: 0.5, star: 1, sparks: 6 + Math.floor(rn() * 6), soot: 1, luce: 1.2 }));
      if (v === 'doppio' || rn() < 0.4) pops.push(pop(0.09 + 0.05 * rn(), { d: 0.2, len: 18 + 10 * rn(), th: 5 + 2 * rn(), cone: 1, ang: ang(0.3), grow: 0.4, jag: 0.4, rag: 0.3, star: v === 'doppio' ? 1 : 0, sparks: 3, luce: 0.8 }));
    }
    cool = 0.25 + 0.2 * rn();
  } else if (tipo === 'drago') {
    v = pick(['rotolo', 'getto', 'sbuffo']);
    if (v === 'getto') {
      pops.push(pop(0, { d: 0.55 + 0.25 * rn(), len: 120 + 30 * rn(), th: 5 + rn(), bulb: 1.2, grow: 0.3, detach: 0.7, taper: 0.5, rag: 0.3, curl: 1.2, wob: 0.8, diam: 5, flick: 12, lick: 0.7, sparks: 6, clumps: 4, soot: 2, luce: 1.2 }));
    } else if (v === 'sbuffo') {
      pops.push(pop(0, { d: 0.3 + 0.1 * rn(), len: 60 + 20 * rn(), th: 5.5, bulb: 1.4, grow: 0.28, detach: 0.5, taper: 0.55, rag: 0.4, curl: 1.6, wob: 1.2, lick: 0.9, sparks: 5, clumps: 3, soot: 1, luce: 1 }));
    } else {
      pops.push(pop(0, { d: 0.55 + 0.25 * rn(), len: 92 + 36 * rn(), th: 6 + 2.5 * rn(), bulb: 1.25, grow: 0.34, detach: 0.5, taper: 0.5, rag: 0.5, curl: 2.4, wob: 1.3, lick: 0.9, sparks: 8, clumps: 8, soot: 2, luce: 1.2 }));
      pops.push(pop(0.18 + 0.1 * rn(), { d: 0.4, len: 56 + 20 * rn(), th: 5, ang: 0.08, bulb: 1.3, grow: 0.3, detach: 0.45, rag: 0.55, curl: 2.8, wob: 1.5, lick: 0.9, clumps: 4, sparks: 4, luce: 0.9 }));
    }
    cool = pops[0].d * 0.85;
  } else if (tipo === 'mitraglia') {
    v = pick(['raffica', 'sventagliata', 'martellata']);
    const n = v === 'raffica' ? 6 + Math.floor(rn() * 5) : v === 'martellata' ? 9 + Math.floor(rn() * 4) : 10 + Math.floor(rn() * 5), am = v === 'sventagliata' ? 1 : 0.4;
    for (let i = 0; i < n; i++) { pops.push(pop(t, { d: 0.09 + 0.04 * rn(), len: v === 'martellata' ? 11 : 7 + 9 * rn(), th: v === 'martellata' ? 2.6 : 1.8 + 1.4 * rn(), ang: ang(am), dy: v === 'sventagliata' ? ang(2.4) : 0, bulb: 1.6, grow: 0.25, detach: 0.4, rag: 0.3, jag: 0.15, curl: 0.5, sparks: 2 + Math.floor(rn() * 2), luce: 0.5 })); t += v === 'martellata' ? 0.035 : 0.04 + 0.035 * rn(); }
    cool = fine() * 0.9;
  } else if (tipo === 'jdm') {                                                   // flat-shift giapponese: lingua gialla appuntita, scoppietti dietro
    v = pick(kind === 'shift' ? ['flat', 'flat', 'doppia', 'lingua'] : kind === 'shiftDown' ? ['scarica', 'doppia', 'popcorn'] : kind === 'limiter' ? ['popcorn', 'popcorn', 'flat'] : ['scarica', 'flat', 'doppia', 'lingua']);
    const dart = (t0, L, th, o) => pop(t0, Object.assign({ d: 0.15 + 0.06 * rn(), len: L, th, ang: ang(0.14), dy: ang(0.8), bulb: 1.5, grow: 0.14, detach: 0.5, taper: 0.95, rag: 0.15, curl: 0.4, wob: 0.9, jag: 0.12, lick: 0.3, sparks: 2 + Math.floor(rn() * 3), luce: 0.85 }, o));
    if (v === 'flat') {                                                          // il colpo della cambiata: una lingua netta e due scoppietti che calano
      pops.push(dart(0, 29 + 11 * rn(), 6.2 + 1.2 * rn(), { d: 0.17 + 0.04 * rn(), sparks: 4, soot: 1, luce: 1 }));
      const n = 2 + Math.floor(rn() * 2); t = 0.12 + 0.05 * rn();
      for (let i = 0; i < n; i++) { pops.push(dart(t, (17 - 4 * i) * (0.8 + 0.4 * rn()), 2.4, { d: 0.11, sparks: 0, luce: 0.5 })); t += 0.05 + 0.04 * rn(); }
    } else if (v === 'doppia') {                                                 // due lingue ravvicinate, la seconda un po' più corta e storta
      pops.push(dart(0, 26 + 9 * rn(), 5.6, { d: 0.16, sparks: 3, soot: 1, luce: 1 }));
      pops.push(dart(0.075 + 0.03 * rn(), 21 + 8 * rn(), 4.6, { d: 0.14, ang: ang(0.3), sparks: 2, luce: 0.8 }));
    } else if (v === 'lingua') {                                                 // after-fire lungo e sottile, radice blu
      pops.push(dart(0, 44 + 14 * rn(), 3.6, { d: 0.3 + 0.08 * rn(), grow: 0.16, detach: 0.66, taper: 0.7, rag: 0.12, curl: 0.35, diam: 2, flick: 16, cut: 0.4, lick: 0.3, sparks: 4, luce: 1 }));
      t = 0.2 + 0.08 * rn();
      for (let i = 0; i < 2; i++) { pops.push(dart(t, 14 - 4 * i, 2.2, { d: 0.1, sparks: 0, luce: 0.45 })); t += 0.06 + 0.03 * rn(); }
    } else if (v === 'scarica') {                                                // al rilascio: 4-6 lingue gialle piccole, sempre più rade
      const n = 4 + Math.floor(rn() * 3);
      for (let i = 0; i < n; i++) { const f = 1 - i / (n + 1); pops.push(dart(t, (12 + 14 * f) * (0.8 + 0.4 * rn()), 2.2 + 1.2 * f, { d: 0.12 + 0.05 * rn(), sparks: i < 2 ? 2 : 0, luce: 0.4 + 0.4 * f })); t += 0.04 + 0.05 * rn(); }
    } else {                                                                     // popcorn al limitatore: raffica di dardi gialli, uno sopra e uno sotto
      const n = 7 + Math.floor(rn() * 4);
      for (let i = 0; i < n; i++) { pops.push(dart(t, 14 + 12 * rn(), 2.4 + 1.2 * rn(), { d: 0.1 + 0.04 * rn(), dy: i % 2 ? 0.9 : -0.9, sparks: i % 3 === 0 ? 2 : 0, luce: 0.55 })); t += 0.045 + 0.025 * rn(); }
    }
    cool = fine() * 0.6 + 0.08;
  } else if (tipo === 'drift') {                                                 // miscela grassa: fuoco arancio grosso e sfrangiato, a ritmo
    v = pick(kind === 'limiter' ? ['ritmo', 'ritmo', 'serie', 'ondata'] : kind === 'shift' || kind === 'shiftDown' ? ['serie', 'lingua'] : ['lingua', 'serie', 'ondata']);
    const fat = (t0, L, th, o) => pop(t0, Object.assign({ d: 0.26 + 0.1 * rn(), len: L, th, ang: ang(0.2), dy: ang(1.2), bulb: 1.5, grow: 0.24, detach: 0.4, taper: 0.55, rag: 0.12, curl: 1.7, wob: 1.4, lick: 0.3, jag: 0.18,
      sparks: 3 + Math.floor(rn() * 4), clumps: 2 + Math.floor(rn() * 3), soot: 1, luce: 1 }, o));
    if (v === 'ritmo') {                                                         // a ogni taglio del limitatore un colpo grosso, alternati
      const n = 6 + Math.floor(rn() * 3);
      for (let i = 0; i < n; i++) { pops.push(fat(t, 22 + 16 * rn(), 5 + 1.5 * rn(), { d: 0.11 + 0.03 * rn(), grow: 0.2, detach: 0.32, taper: 0.7, dy: i % 2 ? 1 : -1, sparks: 2 + Math.floor(rn() * 2), clumps: i % 2 ? 1 : 2, soot: i === 0 ? 1 : 0, luce: 0.8 })); t += 0.12 + 0.02 * rn(); }
    } else if (v === 'serie') {                                                  // tre o quattro colpi grossi, a battuta
      const n = 3 + Math.floor(rn() * 2);
      for (let i = 0; i < n; i++) { pops.push(fat(t, 40 + 20 * rn(), 6 + 2 * rn(), { sparks: 5, clumps: 3, soot: i === 0 ? 2 : 0 })); t += 0.13 + 0.04 * rn(); }
    } else if (v === 'ondata') {                                                 // un crescendo: ogni colpo più grosso del precedente
      const n = 4;
      for (let i = 0; i < n; i++) { pops.push(fat(t, 22 + 17 * i + 6 * rn(), 4.5 + 1.2 * i, { d: 0.22 + 0.04 * i, sparks: 2 + i * 2, clumps: i, soot: i === n - 1 ? 2 : 0, luce: 0.6 + 0.15 * i })); t += 0.075 + 0.02 * rn(); }
    } else {                                                                     // la lingua: un colpo enorme che sale, poi due più piccoli
      pops.push(fat(0, 84 + 24 * rn(), 7 + 2 * rn(), { d: 0.5 + 0.14 * rn(), grow: 0.3, detach: 0.5, taper: 0.5, curl: 2.6, lick: 0.45, sparks: 10, clumps: 7, soot: 2, luce: 1.15 }));
      t = 0.2 + 0.06 * rn();
      for (let i = 0; i < 2; i++) { pops.push(fat(t, 30 + 12 * rn(), 5, { d: 0.26, sparks: 3, clumps: 2, soot: 0, luce: 0.8 })); t += 0.1 + 0.03 * rn(); }
    }
    cool = fine() * 0.35 + 0.08;
  } else if (tipo === 'super') {                                                 // supercar: due tubi, fiammelle nette e simmetriche, crepitio secco
    v = pick(kind === 'shiftDown' ? ['scalata', 'scalata', 'sinfonia', 'crack'] : kind === 'shift' ? ['crack', 'scalata'] : kind === 'limiter' ? ['sinfonia', 'crack', 'lancio'] : ['sinfonia', 'scalata', 'crack', 'lancio']);
    const tubo = (t0, L, th, dy, o) => pop(t0, Object.assign({ d: 0.13 + 0.05 * rn(), len: L, th, ang: 0.03, dy, bulb: 1.25, grow: 0.3, detach: 0.5, taper: 0.7, rag: 0.12, curl: 0.2, wob: 0.6, jag: 0.28, lick: 0.25, sparks: 1 + Math.floor(rn() * 2), luce: 0.75 }, o));
    const coppia = (t0, L, th, o) => { pops.push(tubo(t0, L, th, -2.3, o)); pops.push(tubo(t0 + 0.008, L * (0.85 + 0.2 * rn()), th, 2.3, Object.assign({}, o, { sparks: 0, star: 0 }))); };
    if (v === 'scalata') {                                                       // quattro-sei colpi doppi che calano, il primo con la stella di luce
      const n = 4 + Math.floor(rn() * 3);
      for (let i = 0; i < n; i++) { const f = 1 - i / (n + 0.6); coppia(t, (10 + 16 * f) * (0.85 + 0.3 * rn()), 1.9 + 1.5 * f, { star: i === 0 ? 1 : 0, luce: 0.45 + 0.45 * f }); t += 0.05 + 0.03 * rn(); }
    } else if (v === 'crack') {                                                  // un colpo doppio secco, e due braci dietro
      coppia(0, 22 + 8 * rn(), 3.8, { d: 0.17, star: 1, sparks: 3, soot: 1, luce: 1.1 });
      t = 0.12 + 0.04 * rn();
      for (let i = 0; i < 2; i++) { pops.push(tubo(t, 10 - 3 * i, 1.8, i ? 2.3 : -2.3, { d: 0.1, sparks: 0, luce: 0.4 })); t += 0.05 + 0.03 * rn(); }
    } else if (v === 'sinfonia') {                                                 // l'overrun dei dodici cilindri: scoppietti minuscoli e fittissimi, un tubo e poi l'altro
      const n = 9 + Math.floor(rn() * 4);
      for (let i = 0; i < n; i++) { pops.push(tubo(t, 7 + 6 * rn(), 1.7 + 0.5 * rn(), i % 2 ? 2.3 : -2.3, { d: 0.09 + 0.03 * rn(), sparks: i % 4 === 0 ? 1 : 0, luce: 0.35 + 0.15 * rn() })); t += 0.032 + 0.016 * rn(); }
    } else {                                                                     // il botto di lancio: un lampo enorme, poi una piccola sinfonia
      coppia(0, 40 + 12 * rn(), 5.5, { d: 0.22, cone: 0.5, grow: 0.36, jag: 0.35, star: 1, sparks: 6, soot: 1, luce: 1.3 });
      t = 0.16 + 0.04 * rn();
      for (let i = 0; i < 5; i++) { pops.push(tubo(t, 8 + 6 * rn(), 1.8, i % 2 ? 2.3 : -2.3, { d: 0.09, sparks: 0, luce: 0.4 })); t += 0.04 + 0.02 * rn(); }
    }
    cool = fine() * 0.5 + 0.08;
  } else if (tipo === 'muscle') {                                                // V8 americano: palla di fuoco grassa e lenta, ritmo storto
    v = pick(kind === 'limiter' ? ['lope', 'sbuffata', 'palla'] : kind === 'shift' || kind === 'shiftDown' ? ['palla', 'sbuffata'] : ['ruggito', 'palla', 'sbuffata', 'lope']);
    const grassa = (t0, L, th, o) => pop(t0, Object.assign({ d: 0.36 + 0.12 * rn(), len: L, th, ang: ang(0.1), bulb: 1.9, grow: 0.3, detach: 0.6, taper: 0.55, rag: 0.1, curl: 2.5, wob: 1.2, lick: 0.3, jag: 0.12, sparks: 3, clumps: 3 + Math.floor(rn() * 3), soot: 3, luce: 1.1 }, o));
    if (v === 'palla') {
      pops.push(grassa(0, 32 + 10 * rn(), 12 + 3 * rn(), { d: 0.46 + 0.1 * rn(), sparks: 5, clumps: 6 }));
      pops.push(grassa(0.12 + 0.04 * rn(), 20 + 8 * rn(), 8, { d: 0.3, clumps: 2, soot: 0, luce: 0.8 }));
      if (rn() < 0.5) pops.push(grassa(0.22 + 0.05 * rn(), 13 + 5 * rn(), 5.5, { d: 0.22, clumps: 1, soot: 0, luce: 0.55 }));
    } else if (v === 'lope') {                                                   // il ritmo storto: due colpi ravvicinati, pausa, due colpi
      const g = 2 + Math.floor(rn() * 2);
      for (let i = 0; i < g; i++) { pops.push(grassa(t, 24 + 8 * rn(), 10 + 1.5 * rn(), { d: 0.3, clumps: 3, soot: i === 0 ? 2 : 0, luce: 0.95 })); pops.push(grassa(t + 0.085, 16 + 7 * rn(), 7.5, { d: 0.26, clumps: 1, soot: 0, luce: 0.7 })); t += 0.32 + 0.1 * rn(); }
    } else if (v === 'ruggito') {                                                // un ruggito lungo che sale, e uno più piccolo dietro
      pops.push(grassa(0, 40 + 10 * rn(), 11 + 2 * rn(), { d: 0.52 + 0.1 * rn(), grow: 0.34, detach: 0.6, taper: 0.5, curl: 3, lick: 0.2, rag: 0.12, sparks: 6, clumps: 7 }));
      pops.push(grassa(0.2 + 0.06 * rn(), 22 + 8 * rn(), 7.5, { d: 0.32, curl: 2.2, lick: 0.2, clumps: 2, soot: 0, luce: 0.8 }));
    } else {                                                                     // tre sbuffate grosse sovrapposte
      for (let i = 0; i < 3; i++) { pops.push(grassa(t, 26 + 12 * rn(), 10 + 2 * rn(), { d: 0.42 + 0.08 * rn(), clumps: 2, soot: i === 0 ? 2 : 0, luce: 0.9 })); t += 0.12 + 0.04 * rn(); }
    }
    cool = fine() * 0.5 + 0.1;
  } else if (tipo === 'nitro') {                                                 // funny car: colonne di fuoco verso l'alto dai collettori verticali
    v = pick(kind === 'limiter' ? ['raffica', 'torri'] : kind === 'shift' ? ['torri', 'gola', 'raffica'] : ['gola', 'torri']);
    const su = (t0, L, th, a, o) => pop(t0, Object.assign({ d: 0.3 + 0.1 * rn(), len: L, th, ang: a, bulb: 1.3, grow: 0.22, detach: 0.62, taper: 0.5, rag: 0.45, curl: 0.4, wob: 1, jag: 0.2, lick: 1, sparks: 6, clumps: 4, soot: 1, luce: 1.2 }, o));
    if (v === 'torri') {                                                         // due collettori, due colonne, la seconda più alta
      pops.push(su(0, 50 + 14 * rn(), 6, 0.58 + ang(0.1), { dy: -2.2 }));
      pops.push(su(0.015, 44 + 12 * rn(), 5.5, 0.72 + ang(0.1), { dy: 1.6, sparks: 5, clumps: 3, soot: 0 }));
      pops.push(su(0.14 + 0.04 * rn(), 32 + 12 * rn(), 5, 0.65, { d: 0.24, sparks: 3, clumps: 2, soot: 0, luce: 0.8 }));
    } else if (v === 'gola') {                                                   // una colonna sola, enorme
      pops.push(su(0, 66 + 8 * rn(), 10, 0.52 + ang(0.08), { d: 0.5 + 0.1 * rn(), grow: 0.26, detach: 0.66, sparks: 16, clumps: 8, soot: 2, luce: 1.35 }));
      pops.push(su(0.16 + 0.04 * rn(), 28 + 10 * rn(), 5, 0.6, { d: 0.24, sparks: 3, clumps: 2, soot: 0, luce: 0.8 }));
    } else {                                                                     // quattro colpi in alto in rapida successione
      const n = 4;
      for (let i = 0; i < n; i++) { pops.push(su(t, 36 + 20 * rn(), 5.2, 0.5 + ang(0.3), { d: 0.2 + 0.06 * rn(), dy: i % 2 ? 1.4 : -1.4, sparks: 4, clumps: 2, soot: i === 0 ? 1 : 0, luce: 0.9 })); t += 0.07 + 0.03 * rn(); }
    }
    cool = fine() * 0.5 + 0.1;
  } else return null;
  // Pezzi incandescenti (v0.230): a volte la fiammata ne lancia tanti (grumi e scintille), a volte pochi o nessuno; a volte ha una seconda lingua
  // più corta e storta. La lunghezza resta la stessa: cambia la forma.
  const ri = FIAMMA_RICCA[tipo] || 0;
  if (ri && pops.length) {
    const m = pops.reduce((a, p) => (p.len > a.len ? p : a), pops[0]), x = rn();
    if (x < 0.3 * ri + 0.1) { m.clumps += 2 + Math.floor(rn() * 4); m.sparks += 3 + Math.floor(rn() * 5); m.sparkV = Math.max(m.sparkV, 1.2); }
    else if (x > 0.78) { m.clumps = Math.max(0, m.clumps - 2); m.sparks = Math.max(0, m.sparks - 2); }
    if (FIAMMA_COLPO_SOLO.includes(v) && rn() < 0.35 * ri) pops.push(Object.assign({}, m, { t: m.t + 0.04 + 0.07 * rn(), d: m.d * 0.7, len: m.len * (0.35 + 0.25 * rn()), th: m.th * 0.55, ang: ang(0.7), dy: ang(2.4), ph0: m.ph0 + 3, sparks: 2, clumps: 1, soot: 0, star: 0, luce: m.luce * 0.7 }));
  }
  // Una fiammata vera ha un prima e un dopo, e sono i fotogrammi che la fanno sembrare viva: PRIMA una scintilla blu-bianca alla bocca (la candela,
  // il gas che prende), POI la coda: fiammelle sempre più piccole che si spengono dopo il colpo, il fuoco che non muore di colpo (v0.175).
  const conAccensione = ['rally', 'race', 'drag', 'drago', 'nitro', 'muscle'].includes(tipo) || (tipo === 'tuner' && (v === 'colpo' || v === 'sparata')) || (tipo === 'jdm' && (v === 'flat' || v === 'lingua'))
    || (tipo === 'drift' && (v === 'lingua' || v === 'ondata')) || (tipo === 'super' && v === 'lancio');
  if (conAccensione) {
    for (const q of pops) q.t += 0.05;
    pops.unshift(pop(0, { d: 0.07, len: 4.5, th: 1.8, bulb: 1.9, grow: 0.4, detach: 0.95, rag: 0, curl: 0, lick: 0, cut: 0.15, luce: 0.5 }));
  }
  const coda = { rally: [4, 20], race: [3, 11], drag: [4, 18], drago: [5, 24], tuner: [v === 'colpo' ? 3 : 2, 9], jdm: [v === 'flat' || v === 'lingua' ? 3 : 0, 12], drift: [4, 20], muscle: [3, 16], nitro: [4, 24], super: [v === 'crack' || v === 'lancio' ? 2 : 0, 8] }[tipo];
  if (coda && coda[0] > 0) {
    const tc = fine() * 0.82;
    for (let i = 0; i < coda[0]; i++) { const f = 1 - i / (coda[0] + 0.5); pops.push(pop(tc + i * (0.05 + 0.04 * rn()), { d: 0.08 + 0.05 * rn(), len: coda[1] * f * (0.7 + 0.5 * rn()), th: 1.3 + 1.4 * f, ang: ang(0.25), dy: ang(0.8), bulb: 1.5, grow: 0.3, detach: 0.55, rag: 0.25, curl: 0.6, wob: 1, cut: 0.4, lick: 0.4, luce: 0.12 + 0.28 * f })); }
    cool = Math.max(cool, 0.1);
  }
  pops.sort((x, y) => x.t - y.t);
  const dur = fine() + 0.04;
  return { tipo, v, dur, cool: Math.max(cool, 0.08), pops };
}
// generatore con seme (mulberry32): per le prove e per riprodurre una scena
function fiammaRnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
if (typeof window !== 'undefined') Object.assign(window, { flameTier, flameStyle, flameVariant, flamePalFor, FLAME_TIERS, FLAME_BIG_RPM, MARMITTA, marmittaPasso, marmittaRossa, marmittaCalore, marmittaTempi, FIAMME_KIT, fiammeKit, fiammeMonta, fiammeScegli, fiammePal, FIAMME_COLORI, fiammeAdatta, fiammeInfo, fiammeColore, fiammeColoreMonta, fiammeMigra, FIAMME_TIPI, fiammaTipo, fiammaPalTipo, fiammaCopione, fiammaRnd, FIAMME_LUNGHEZZE, fiammeLunghezza, fiammeRegola, FIAMME_STILI, FIAMME_QUANDO, fiammeQuando, fiammeQuandoSet, fiammeMomenti, fiammaMom, fiammaPref });
