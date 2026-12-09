// ============================================================================
//  Garage · le auto del giocatore
//  Tutte le auto hanno la stessa struttura:
//    tuning   catalogo prestazioni (categorie → tendine; ogni pezzo: prezzo, km per sbloccarlo, nota)
//    presets  preparazioni pronte
//    params   selezione → parametri di fisica, suono e aspetto
//    body     estetica propria dell'auto (oltre a quella comune del Russian Kùstòm)
//  Per aggiungere un'auto basta un'altra voce con questi campi.
// ============================================================================
/* global TUNING_SUPRA, SUPRA_PRESETS, supraParams, tuningItemOf */
let ACTIVE_CAR = 'supra';

// ---------------------------------------------------------------- Volvo V40 SW 2.0
// Note da preparatore: il B4204S è un aspirato da 140 CV con testata buona e basamento solido (lo stesso
// blocco della T4 sovralimentata). Aspirato rende poco con scarico e filtro (+3-5 % in tutto): il salto vero
// è il turbo. La trazione anteriore è il limite: oltre ~220 CV serve l'autobloccante, e un posteriore
// alleggerito toglie ancora peso dalle ruote motrici.
const TUNING_V40 = {
  exhaust: {
    label: 'Scarico',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Volvo', name: 'Originale', note: 'Silenziatore centrale e terminale chiusi: voce sorda e educata.', sim: { pw: 1 }, dsp: 'stock' },
      { id: 'terminale', price: 350, km: 3, brand: 'Simons', name: 'Terminale sportivo in inox', note: 'Solo il silenziatore finale al posto di quello originale: voce un po\' più piena, qualche cavallo (+2 %).', sim: { pw: 1.02 }, dsp: 'ter', look: { tip: 1 } },
      { id: 'catback', price: 700, km: 8, brand: 'Simons', name: 'Catback in inox da 63 mm', note: 'Terminale ovale grande: voce piena e ruvida, rimbombo verso i 3000. Sull\'aspirato vale un +3 %.', sim: { pw: 1.03 }, dsp: 'sport', look: { tip: 1 } },
      { id: 'turboback', price: 1300, km: 30, brand: 'Ferrita', name: 'Turboback 76 mm senza silenziatore centrale', note: 'Tutto lo scarico dal turbo in giù: col turbo +6 % e spool più pronto, da aspirata solo rumore (+3 %).', sim: { pw: 1.03, pwTurbo: 1.06, spool: 0.92 }, dsp: 'race', look: { tip: 2 } },
    ],
  },
  intake: {
    label: 'Aspirazione',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Volvo', name: 'Airbox originale', note: 'Chiusa e silenziosa.', sim: { pw: 1 }, dsp: { in: 1, roar: 1, wh: 1 } },
      { id: 'pf', price: 250, km: 4, brand: 'K&N', name: 'Filtro a fungo', note: 'Risucchio forte ai bassi, col turbo il fischio si sente il doppio. +2 % (aria più calda nel vano: niente miracoli).', sim: { pw: 1.02 }, dsp: { in: 2.2, roar: 2.4, wh: 1.7 } },
      { id: 'ram', price: 600, km: 12, brand: 'Forge', name: 'Airbox sportivo con presa d\'aria fredda', note: 'Pesca l\'aria da dietro il faro, lontano dal calore del motore: +4 % e un risucchio pieno senza rumore da fungo.', sim: { pw: 1.04 }, dsp: { in: 1.7, roar: 1.8, wh: 1.4 } },
    ],
  },
  cat: {
    label: 'Downpipe e catalizzatore',
    items: [
      { id: 'oem', price: 0, km: 0, pw: 1, pwTurbo: 1, brand: 'Volvo', name: 'Catalizzatore originale', note: 'Ceramico stretto vicino al collettore: pulito ma strozza un po\'.', dsp: { lp: 0, g: 1, pop: 1 } },
      { id: 'sport', price: 650, km: 10, pw: 1.02, pwTurbo: 1.06, brand: 'Ferrita', name: 'Downpipe da 76 mm con cat sportivo a 200 celle', note: 'Senza il collo di bottiglia dopo la turbina: col turbo +6 % e spool più pronto, da aspirata +2 %. Il tono sale un po\' e si fa più duro.', dsp: { lp: 5200, g: 1.0, pop: 1.25, len: 0.92, tone: 1.15, bark: 3, edge: 0.5, rasp: 0.12, jet: 0.1 } },
      { id: 'tubolare', price: 900, km: 18, pw: 1.025, pwTurbo: 1.075, brand: 'Ferrita', name: 'Collettore tubolare con downpipe e cat a 100 celle', note: 'Tubi di lunghezza uguale e filtro quasi aperto: tono più alto, cattivo e ruggente. Col turbo +7 %.', dsp: { lp: 6500, g: 1.12, pop: 1.4, len: 0.82, tone: 1.35, bark: 6, edge: 0.95, rasp: 0.26, jet: 0.22 } },
      { id: 'decat', price: 250, km: 15, pw: 1.03, pwTurbo: 1.09, brand: 'Su misura', name: 'Downpipe senza catalizzatore (solo pista)', note: 'Nessun filtro: col turbo +9 %, tono altissimo, suono crudo e scoppi forti. Non è omologato.', dsp: { lp: 0, g: 1.3, pop: 1.7, len: 0.72, tone: 1.6, bark: 9, edge: 1.5, rasp: 0.45, jet: 0.38 } },
    ],
  },
  cams: {
    label: 'Alberi a camme',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Volvo', name: 'Originali', note: 'Minimo regolare e coppia piena ai bassi.', sim: { idle: 800, low: 1, high: 1, lope: 0 }, dsp: { lope: 0 } },
      { id: 'sport', price: 900, km: 14, brand: 'Kelford', name: 'Fase sportiva (252°)', note: 'Un filo di irregolarità al minimo, un po\' meno coppia in basso e più potenza in alto (+6 %).', sim: { idle: 850, low: 0.97, high: 1.06, lope: 0.3 }, dsp: { lope: 0.3 } },
      { id: 'race', price: 1900, km: 32, brand: 'Kelford', name: 'Fase da corsa (272°)', note: 'Minimo zoppo e ballerino, sotto i 3000 giri è pigra: in alto +14 %.', sim: { idle: 1000, low: 0.9, high: 1.14, lope: 0.9 }, dsp: { lope: 0.9 } },
    ],
  },
  ecu: {
    label: 'Centralina',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Bosch', name: 'Motronic originale', note: 'Limitatore a 6500, taglio d\'iniezione morbido. Col turbo grosso non regge più di 1 bar.', sim: { lim: 6500, pw: 1, spark: false, maxBoost: 1.0 } },
      { id: 'remap', price: 450, km: 6, brand: 'Su misura', name: 'Rimappatura', note: 'Anticipo e benzina rivisti, limitatore a 6900: +4 % e allungo. Col turbo regge 1,2 bar.', sim: { lim: 6900, pw: 1.04, spark: false, maxBoost: 1.2 } },
      { id: 'standalone', price: 1800, km: 30, brand: 'Link', name: 'G4X stand-alone', note: 'Taglio d\'accensione a 7200, launch control. Gli scoppi in rilascio vogliono la mappa pop & bang (livello dopo).', sim: { lim: 7200, pw: 1.05, spark: true, maxBoost: 2.2 } },
      { id: 'popbang', price: 2250, km: 30, brand: 'Link', name: 'G4X + mappa pop & bang', note: 'La stand-alone più la mappa in più: in rilascio anticipo ritardato e benzina che brucia nello scarico, scoppi e fiammate (col turbo ancora di più). Niente potenza in più.', sim: { lim: 7200, pw: 1.05, spark: true, maxBoost: 2.2, pops: true } },
    ],
  },
  limiter: LIMITER_CAT,

  turbo: {
    label: 'Turbo',
    items: [
      { id: 'none', price: 0, km: 0, brand: '—', name: 'Aspirato', note: '140 CV a 6000 giri, coppia piatta ma modesta.', sim: { turbo: null } },
      { id: 'mini05', price: 2200, km: 12, brand: 'Garrett', name: 'Turbo piccolo da 0,5 bar', note: 'Il più dolce: spinta pronta da 1800 giri, circa 185 CV. Regge con la centralina originale. Fischio e valvola a ricircolo.', sim: { turbo: { max: 0.5, a: 1800, b: 2600, up: 0.25, down: 0.7, twin: false }, flow: 1 }, dsp: { tb: { f0: 2700, f1: 9000, w: 0.03, wh: 0.05, damp: 1900, twin: 0, mani: 1 } }, look: { badge: 'T' } },
      { id: 'td04', price: 3800, km: 28, brand: 'Mitsubishi', name: 'Kit TD04HL della V40 T4 (0,7 bar)', note: 'Collettore, turbo, iniettori da 400 cc e pistoni bassi della T4: circa 210 CV, spinta da 2500. Fischio e valvola a ricircolo.', sim: { turbo: { max: 0.7, a: 2000, b: 3000, up: 0.3, down: 0.75, twin: false }, flow: 1 }, dsp: { tb: { f0: 2600, f1: 8800, w: 0.04, wh: 0.06, damp: 2000, twin: 0, mani: 1 } }, look: { badge: 'T4' } },
      { id: 'bar10', price: 4600, km: 36, brand: 'Garrett', name: 'Turbo medio da 1,0 bar (GT2860)', note: 'Un bar di pressione, arriva pieno a 2600: forte e ancora guidabile. La centralina originale lo tiene a 1 bar, la rimappata a 1,2.', sim: { turbo: { max: 1.0, a: 2600, b: 3600, up: 0.36, down: 0.8, twin: false }, flow: 1.2 }, dsp: { tb: { f0: 2300, f1: 8200, w: 0.045, wh: 0.07, damp: 2100, twin: 0, mani: 1 } }, look: { badge: 'T10' } },
      { id: 'td04_19t', price: 5500, km: 45, brand: 'Mitsubishi', name: 'TD04HL-19T (fino a 1,5 bar)', note: 'La turbina più grande della famiglia: arriva a 3000, poi spinge forte fino al limitatore. Serve una centralina per sfruttarlo e un intercooler serio.', sim: { turbo: { max: 1.5, a: 2800, b: 4000, up: 0.42, down: 0.85, twin: false }, flow: 1.3 }, dsp: { tb: { f0: 2100, f1: 7600, w: 0.05, wh: 0.08, damp: 2200, twin: 0, mani: 1 } }, look: { badge: 'T5' } },
      { id: 'big15', price: 8200, km: 60, brand: 'Garrett', name: 'Turbo grosso da 1,5 bar (GT3582)', note: 'Pigro sotto i 3500 e poi un calcio: 1,5 bar con una turbina da 450 CV. Vuole centralina stand-alone, intercooler frontale, scarico libero e un po\' di coraggio.', sim: { turbo: { max: 1.5, a: 3400, b: 4600, up: 0.5, down: 0.9, twin: false }, flow: 1.85 }, dsp: { tb: { f0: 1900, f1: 7000, w: 0.055, wh: 0.09, damp: 2300, twin: 0, mani: 1 } }, look: { badge: 'T15' } },
    ],
  },
  intercooler: {
    label: 'Intercooler',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Volvo', name: 'Laterale piccolo (col kit turbo)', note: 'Quello della T4 dietro il paraurti: in un allungo l\'aria scalda e si perde fino al 10 %.', sim: { ic: { heat: 1.5 } } },
      { id: 'race', price: 2400, km: 48, brand: 'Wagner', name: 'Intercooler da competizione aria-acqua', note: 'Scambiatore aria-acqua col suo radiatore e la sua pompa: tubi cortissimi e aria quasi a temperatura esterna anche a 2 bar, allungo dopo allungo. La potenza non cala più e il turbo risponde come col piccolo di serie. L\'aria quasi fredda abbassa molto la temperatura di collettori e turbina e toglie un po\' di calore anche all\'acqua del motore: con tanta pressione la turbina rovente (fumata, potenza che cala) arriva molto più tardi. Il suo radiatore raffredda l\'aria, non il motore: per l\'acqua che bolle c\'è il radiatore maggiorato (Raffreddamento).', sim: { ic: { heat: 0.12, lag: 1.0 } }, look: { fmic: 1 } },
      { id: 'fmic', price: 900, km: 32, brand: 'Forge', name: 'Frontale maggiorato', note: 'Si vede dietro la griglia del paraurti: aria fresca anche a 1,5 bar, potenza costante tirando le marce. Aria più fresca vuol dire combustione più fresca: collettori e turbina scaldano meno (la turbina rovente e la protezione arrivano più tardi) e l\'acqua del motore un filo meno. Per l\'acqua che bolle serve il radiatore (Raffreddamento).', sim: { ic: { heat: 0.4, lag: 1.05 } }, look: { fmic: 1 } },
    ],
  },
  tires: {
    label: 'Gomme anteriori',
    w0: 195,
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Michelin', name: 'Energy 195/55 R15', note: 'Da turismo: lavorano bene da fredde, ma oltre il 15 % di slittamento la presa cala e il muso allarga.', sim: { mu: 1.0, tyre: { B: 17, C: 1.4, E: 0.05, opt: 70, win: 75, crr: 0.011, brake: 0.95 } } },
      { id: 'sport', price: 650, km: 2, brand: 'Toyo', name: 'Proxes T1-R 205/45 R16', note: 'Sportive su cerchio da 16: grip ×1,15, sterzo più pronto, si scaldano a 85 °C.', sim: { mu: 1.15, tyre: { B: 20, C: 1.45, E: 0.2, opt: 85, win: 60, crr: 0.012, fall: 0.42 } } },
      { id: 'semislick', price: 1100, km: 25, brand: 'Toyo', name: 'Proxes R888R 205/45 R16', note: 'Semi-slick: grip ×1,35 calde, scivolose da fredde. Con la trazione anteriore fanno la differenza in partenza.', sim: { mu: 1.35, tyre: { B: 22, C: 1.5, E: 0.4, opt: 95, win: 45, crr: 0.013, fall: 0.38, wet: 0.3 } } },
      { id: 'drag', price: 1800, km: 38, brand: 'Mickey Thompson', name: 'ET Street R 225/50 R15 (drag)', note: 'Radiali da drag: fianco morbido, picco largo e calo minimo, grip ×1,6 da tiepide (70 °C). In curva e in frenata sono le peggiori: servono per partire.', sim: { mu: 1.6, tyre: { B: 15, C: 1.3, E: -0.3, opt: 70, win: 55, crr: 0.016, brake: 0.88, fall: 0.3, wet: 0.35 } } },
      { id: 'slick', price: 2400, km: 48, brand: 'Mickey Thompson', name: 'Gomme da drag slick', note: 'Slick lisce da drag: la presa più alta di tutte, in partenza si piantano e in frenata mordono. Da fredde scivolano: scaldale (ideali 80 °C). Non omologate.', sim: { mu: 1.9, tyre: { B: 13, C: 1.35, E: -0.2, opt: 80, win: 50, crr: 0.017, brake: 1.0, fall: 0.28, wet: 0.45 } }, dsp: {} },
    ],
  },
  suspension: suspCat({ make: 'Volvo', ids: ['oem', 'springs', 'dampers', 'coilover', 'race', 'pro'], pitch: 1.1, fwd: true,
    note0: 'Morbido da familiare: in partenza il muso si alza e scarica le ruote motrici. Nessuna regolazione.',
    brand: { 1: 'Eibach', 3: 'Bilstein' }, name: { 1: 'Molle sportive −35 mm', 3: 'Coilover B14' } }),
  final: {
    label: 'Differenziale e finale',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Volvo', name: 'Aperto, finale 4,0', note: 'Con tanta coppia la ruota interna pattina da sola.', sim: { fd: 4.0, diff: 'open' } },
      { id: 'quaife', price: 1800, km: 40, brand: 'Quaife', name: 'Autobloccante ATB e finale 4,45', note: 'Tiene giù la ruota scarica e accorcia tutte le marce: partenze piantate, 10 % in meno di velocità massima.', sim: { fd: 4.45, diff: 'lsd' } },
    ],
  },
  gearbox: {
    label: 'Cambio',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Volvo', name: 'M56 a 5 marce originale', note: 'Rapporti di serie: prima lunga e comoda, quinta di riposo.', sim: { gears: null } },
      { id: 'close', price: 3200, km: 24, brand: 'Quaife', name: 'Ravvicinato a 5 marce', note: 'Marce più vicine: a ogni cambiata i giri calano poco e il turbo resta in pressione. Perdi un po\' di comodità.', sim: { gears: [0, 3.25, 2.18, 1.62, 1.28, 1.0] } },
      { id: 'drag', price: 4800, km: 44, brand: 'Su misura', name: 'Corto da drag a 5 marce', note: 'Prima cortissima e rapporti ravvicinati: partenza violenta, ma a 180 km/h sei già al limitatore.', sim: { gears: [0, 3.9, 2.55, 1.85, 1.4, 1.1] } },
    ],
  },
  clutch: {
    label: 'Frizione',
    items: [
      { id: 'oem', price: 0, km: 0, brand: 'Sachs', name: 'Originale', note: 'Morbida e silenziosa; con il turbo grosso slitta.', sim: { Ie: 0.16, clutch: 420 }, dsp: { rattle: 0 } },
      { id: 'sport', price: 900, km: 20, brand: 'Sachs', name: 'Rinforzata', note: 'Spingidisco più duro: regge 620 Nm. Il volano è un reparto a parte.', sim: { Ie: 0.16, clutch: 620 }, dsp: { rattle: 0 } },
      { id: 'race', price: 2400, km: 40, brand: 'Sachs', name: 'Bidisco da corsa', note: 'Due dischi in ceramica: regge 920 Nm, pedale duro e attacco secco. Serve con i turbo grossi.', sim: { Ie: 0.16, clutch: 920 }, dsp: { rattle: 0.4 } },
    ],
  },
  flywheel: volanoCat(0.16, null, null, 'Sachs'),
  brakes: freniCat(null, null, 'Volvo'),
  weight: {
    label: 'Alleggerimento',
    items: [
      { id: 'oem', price: 0, km: 0, brand: '—', name: 'Di serie', note: '1290 kg.', sim: { dm: 0, cabin: 1 } },
      { id: 's1', price: 400, km: 10, brand: '—', name: 'Via sedili posteriori, ruota di scorta e moquette', note: '−55 kg, quasi tutti dal posteriore: buono per la trazione anteriore.', sim: { dm: -55, cabin: 1.15, rearOff: 0.8 } },
      { id: 's2', price: 2200, km: 35, brand: 'Su misura', name: 'Cofano in fibra, sedili racing, batteria al litio', note: '−105 kg: rimbomba tutto, ma 1185 kg con 260 CV fanno paura.', sim: { dm: -105, cabin: 1.3, rearOff: 0.55 } },
    ],
  },
};
const V40_PRESETS = [
  { id: 'stock', name: 'Di serie', sel: { exhaust: 'oem', cat: 'oem', intake: 'oem', cams: 'oem', ecu: 'oem', turbo: 'none', intercooler: 'oem', tires: 'oem', suspension: 'oem', final: 'oem', gearbox: 'oem', clutch: 'oem', weight: 'oem' } },
  { id: 'street', name: 'Street aspirata', sel: { exhaust: 'catback', cat: 'oem', cams: 'oem', gearbox: 'oem', intake: 'pf', ecu: 'remap', turbo: 'none', intercooler: 'oem', tires: 'sport', suspension: 'springs', final: 'oem', clutch: 'oem', weight: 'oem' } },
  { id: 'sleeper', name: 'Sleeper T4', sel: { exhaust: 'oem', cat: 'oem', cams: 'oem', gearbox: 'oem', intake: 'oem', ecu: 'remap', turbo: 'td04', intercooler: 'oem', tires: 'sport', suspension: 'oem', final: 'quaife', clutch: 'sport', weight: 'oem' } },
  { id: 'full', name: 'Familiare cattiva', sel: { exhaust: 'turboback', cat: 'sport', intake: 'pf', cams: 'sport', ecu: 'standalone', turbo: 'td04_19t', intercooler: 'fmic', tires: 'semislick', suspension: 'coilover', final: 'quaife', gearbox: 'close', clutch: 'sport', weight: 's2' } },
  { id: 'drag', name: 'Drag 450', sel: { exhaust: 'turboback', cat: 'decat', intake: 'ram', cams: 'race', ecu: 'standalone', turbo: 'big15', intercooler: 'fmic', tires: 'drag', suspension: 'race', final: 'quaife', gearbox: 'drag', clutch: 'race', weight: 's2' } },
];
// scoppi delle Volvo: boato basso (boom), poco schiocco e poco passaggio dal silenziatore, così non sembrano petardi
const VOLVO_POP = { f: 0.8, crack: 0.45, len: 1.3, thump: 1.2, boom: 0.85, bf: 1, mid: 0.6 };
const V40_EX = {
  stock: { L: 3.6, r: -0.4, m: [['lp', 900, 0.6], ['lp', 1600, 0.5], ['peak', 130, 1.0, 3], ['peak', 480, 2, -4]], g: 1.5, jet: 0.1, rasp: 0.05, tips: 1 },
  ter: { L: 3.5, r: -0.5, m: [['lp', 1700, 0.6], ['peak', 150, 1.0, 3.5], ['peak', 900, 1.4, 4], ['peak', 2800, 2, 0]], g: 1.85, jet: 0.35, rasp: 0.25, tips: 1 },   // terminale: già più pieno e ruvido dell'originale
  sport: { L: 3.4, r: -0.6, m: [['lp', 2600, 0.6], ['peak', 170, 1.0, 4], ['peak', 1100, 1.4, 5], ['peak', 3200, 2, 1]], g: 2.2, jet: 0.6, rasp: 0.5, tips: 1 },
  race: { L: 3.1, r: -0.66, m: [['lp', 4600, 0.55], ['peak', 190, 0.9, 3], ['peak', 1500, 1.4, 6], ['peak', 3600, 2, 2]], g: 2.5, jet: 0.9, rasp: 0.75, tips: 1 },
};
function v40Params(sel, adj) {
  const g0 = (k) => tuningItemOf(TUNING_V40, k, (sel || {})[k]);
  return applyLimiter(v40ParamsBase(sel, adj), g0('limiter'), g0('ecu').sim);
}
function v40ParamsBase(sel, adj) {
  const g = (k) => tuningItemOf(TUNING_V40, k, (sel || {})[k]);
  const ex = g('exhaust'), ct = g('cat'), cm = g('cams'), gb = g('gearbox'), ecu = g('ecu'), tb = g('turbo'), ic = g('intercooler'), ty = g('tires'), su = suspResolve(g('suspension'), adj), fin = g('final'), cl = g('clutch'), wt = g('weight');
  const inn = g('intake'), dp = g('displacement'), fu = g('fuel'), cap = dragCap(tb.sim, ecu.sim, fu.sim, Math.min(ecu.sim.maxBoost, (fu.sim && fu.sim.cap) || 99));   // reparti di Luca Tuning (v0.91)
  const turbo = tb.sim.turbo ? Object.assign({}, tb.sim.turbo, { max: Math.min(tb.sim.turbo.max, cap), cap }) : { max: 0, a: 9000, b: 9900, up: 1, down: 1, twin: false };
  if (tb.sim.turbo && ex.sim.spool) { turbo.up *= ex.sim.spool; turbo.a *= 0.97; }
  const hasT = !!tb.sim.turbo;
  const pw = (hasT ? (ex.sim.pwTurbo || ex.sim.pw) : ex.sim.pw) * (hasT ? (ct.pwTurbo || ct.pw || 1) : (ct.pw || 1)) * inn.sim.pw * ecu.sim.pw * ((dp.sim && dp.sim.pw) || 1) * ((fu.sim && fu.sim.pw) || 1);
  const pops = !!ecu.sim.pops;                                           // solo con la mappa pop & bang montata (v0.105)
  return {
    sim: {
      turbo, pw, limiter: ecu.sim.lim, sparkCut: ecu.sim.spark, ecuLaunch: ecu.sim.spark, ecuPops: pops,
      idle: cm.sim.idle, camLow: cm.sim.low * (inn.sim.low || 1), camHigh: cm.sim.high * (inn.sim.high || 1), lope: cm.sim.lope, Ie: volanoIe(g('flywheel'), cl), flyIdle: g('flywheel').sim.idle || 0, flyHunt: g('flywheel').sim.hunt || 0, clutchMax: cl.sim.clutch,
      mu: gommaResolve(ty, adj, TUNING_V40.tires.w0).mu * su.susp.grip, tyre: gommaResolve(ty, adj, TUNING_V40.tires.w0).tyre, susp: su.susp, brakes: g('brakes').sim, ic: hasT ? ic.sim.ic : null,
      diff: fin.sim.diff, fd: fin.sim.fd, gears: gbGears(gb, adj), shiftMul: gb.sim.shift || 1, gbTipo: gb.sim.tipo || 'serie', dm: wt.sim.dm, rearOff: wt.sim.rearOff || 1,
      valve: hasT ? 'bov' : 'recirc', boostK: 0.42 * ((tb.sim.flow) || 1),     // 1.9-2.0 litri: la stessa pressione rende meno che sul 3.0 della Supra
    },
    dsp: {
      voice: inn.dsp.howl ? { pop: VOLVO_POP, howl: inn.dsp.howl, howlF: inn.dsp.howlF } : { pop: VOLVO_POP },
      cyl: 4, ex: V40_EX[ex.dsp], cat: { lp: ct.dsp.lp || (ex.dsp === 'stock' ? 2400 : 3800), g: ct.dsp.g > 1 ? 0.9 * ct.dsp.g : 0.9, pop: (pops ? 1.4 : hasT ? 0.7 : 0.25) * (ct.dsp.pop || 1), len: ct.dsp.len, tone: ct.dsp.tone, bark: ct.dsp.bark, edge: ct.dsp.edge, rasp: ct.dsp.rasp, jet: ct.dsp.jet },
      tb: hasT ? tb.dsp.tb : { f0: 2500, f1: 8000, w: 0, wh: 0, damp: 1700, twin: 0, mani: 1 },
      bov: hasT ? { v: 1, f0: 2200, sw: 900, q: 0.8, g: 0.7, chirp: 0.3 } : { v: 0, f0: 1800, sw: 600, q: 0.7, g: 0.05, chirp: 0 },
      intake: inn.dsp, scream: 0, lope: cm.dsp.lope, rattle: volanoRattle(g('flywheel'), cl), spark: ecu.sim.spark ? 1 : 0, cabin: wt.sim.cabin,
    },
    look: {
      low: su.low, susp: su.susp.pitch, exhaust: (ex.look || {}).tip || 0, scarico: ex.id,
      turbo: hasT, turbo2: tb.id === 'td04_19t' || tb.id === 'big15', badge: (tb.look || {}).badge || '', fmic: hasT && !!(ic.look || {}).fmic,
    },
  };
}


// ---------------------------------------------------------------- auto con disegno del giocatore: costruttore comune
// Ogni auto descrive motore, cambio e i nomi dei suoi pezzi; catalogo, parametri e suono si costruiscono da qui.
const GEN_DATA = {"r5":{"tq":[[0,60],[500,80],[1000,100],[1500,118],[2000,147],[2500,189],[3000,163],[3500,152],[4000,153],[4500,152],[5000,152],[5500,151],[6000,151],[6500,146],[7000,138],[7500,131]],"sprite":{"w":170,"h":63,"wy":48.8,"wr":14.3,"ax":[31,137.9],"head":[159,33],"tail":[5,24,5,5],"ex":[4,50],"hx":93,"hy":-1,"refL":136.8,"slots":{"st_door":[93,35,25,11],"st_rear":[30,26,20,10],"st_glass":[46,13,20,6]},"ws":16,"fixed":1,"hd":2},"spriteT":{"w":172,"h":65,"wy":50.8,"wr":14,"ax":[33,139.9],"head":[160,36],"tail":[7,27,5,5],"ex":[15,56],"hx":95,"hy":1,"refL":141.7,"slots":{"st_door":[95,37,25,11],"st_rear":[32,28,20,10],"st_glass":[48,15,20,6]},"ws":16,"fixed":1,"hd":2,"off":[2,2]}},"b2002":{"tq":[[0,77],[500,103],[1000,130],[1500,148],[2000,167],[2500,180],[3000,200],[3500,203],[4000,199],[4500,199],[5000,199],[5500,194],[6000,187],[6500,178],[7000,168],[7500,159]],"sprite":{"w":186,"h":63,"wy":48.4,"wr":14.1,"ax":[37.9,147.9],"head":[174,31],"tail":[2,31,5,5],"ex":[3,51],"hx":105,"hy":-7,"refL":177,"slots":{"st_door":[102,35,27,11],"st_rear":[37,26,19,9],"st_glass":[49,7,19,6]},"ws":16,"fixed":1,"hd":2},"spriteT":{"w":186,"h":63,"wy":49.4,"wr":13.9,"ax":[39,149],"head":[172,34],"tail":[3,31,5,5],"ex":[19,55],"hx":106,"hy":-6,"refL":184.5,"slots":{"st_door":[103,36,27,11],"st_rear":[38,27,19,9],"st_glass":[50,8,19,6]},"ws":15,"fixed":1,"hd":2,"off":[1,1]}},"e30":{"tq":[[0,98],[500,134],[1000,170],[1500,193],[2000,212],[2500,226],[3000,240],[3500,253],[4000,266],[4500,277],[5000,284],[5500,287],[6000,285],[6500,284],[7000,279],[7500,265]],"sprite":{"w":190,"h":66,"wy":51,"wr":14.6,"ax":[41.5,154.3],"head":[175,36],"tail":[3,31,5,5],"ex":[4,55],"hx":90,"hy":-1,"refL":192.3,"slots":{"st_door":[104,37,28,11],"st_rear":[41,28,20,10],"st_glass":[57,13,20,6]},"ws":16,"fixed":1,"hd":2},"spriteT":{"w":193,"h":69,"wy":53,"wr":14.4,"wk":0.935,"ax":[43.5,156.3],"head":[177,40],"tail":[5,33,5,5],"ex":[22,59],"hx":92,"hy":1,"refL":206.3,"slots":{"st_door":[106,39,28,11],"st_rear":[43,30,20,10],"st_glass":[59,15,20,6]},"ws":17,"fixed":1,"hd":2,"off":[2,2]}},"e36":{"tq":[[0,137],[500,188],[1000,240],[1500,273],[2000,299],[2500,320],[3000,340],[3500,357],[4000,364],[4500,368],[5000,370],[5500,372],[6000,373],[6500,375],[7000,372],[7500,351]],"sprite":{"w":194,"h":57,"wy":43,"wr":14.2,"ax":[39.2,158.4],"head":[183,32],"tail":[11,23,5,5],"ex":[6,47],"hx":91,"hy":-4,"refL":47.8,"slots":{"st_door":[106,30,29,11],"st_rear":[39,21,19,9],"st_glass":[60,10,19,6]},"ws":16,"fixed":1,"hd":2},"spriteT":{"w":198,"h":59,"wy":45,"wr":14,"ax":[41.2,160.5],"head":[184,35],"tail":[13,25,5,5],"ex":[59,52],"hx":93,"hy":-2,"refL":59,"slots":{"st_door":[108,32,29,11],"st_rear":[41,23,19,9],"st_glass":[62,12,19,6]},"ws":16,"fixed":1,"hd":2,"off":[2,2]}},"e34":{"tq":[[0,154],[500,212],[1000,270],[1500,303],[2000,327],[2500,345],[3000,365],[3500,379],[4000,394],[4500,407],[5000,414],[5500,416],[6000,413],[6500,411],[7000,399],[7500,375]],"sprite":{"w":203,"h":60,"wy":46.1,"wr":14.1,"ax":[43.2,164.7],"head":[192,33],"tail":[3,25,5,5],"ex":[6,50],"hx":113,"hy":-7,"refL":20.7,"slots":{"st_door":[111,33,30,11],"st_rear":[43,24,19,9],"st_glass":[57,7,19,6]},"ws":16,"fixed":1,"hd":2},"spriteT":{"w":205,"h":63,"wy":48.1,"wr":14.7,"ax":[45.2,166.7],"head":[194,36],"tail":[5,29,5,5],"ex":[62,55],"hx":115,"hy":-5,"refL":38.8,"slots":{"st_door":[113,35,30,11],"st_rear":[45,26,19,9],"st_glass":[59,9,19,6]},"ws":16,"fixed":1,"hd":2,"off":[2,2]}}};
const GEN_EX = {
  old4: { L: 3.8, r: -0.45, m: [['lp', 1300, 0.6], ['peak', 120, 1.0, 4], ['peak', 600, 1.4, 2], ['peak', 2200, 2, -4]], g: 1.7, jet: 0.2, rasp: 0.2, tips: 1 },
  rally4: { L: 3.2, r: -0.55, m: [['lp', 2400, 0.6], ['peak', 150, 1.0, 3], ['peak', 1300, 1.4, 4], ['peak', 3200, 2, 1]], g: 2.0, jet: 0.5, rasp: 0.5, tips: 1 },
  bmw4: { L: 3.6, r: -0.5, m: [['lp', 2600, 0.6], ['peak', 140, 1.0, 3], ['peak', 1200, 1.4, 4], ['peak', 3000, 2, 0]], g: 1.9, jet: 0.45, rasp: 0.4, tips: 1 },
  bmw6: { L: 4.2, r: -0.5, m: [['lp', 2200, 0.6], ['peak', 150, 1.0, 3], ['peak', 900, 1.3, 3], ['peak', 2600, 2, -2]], g: 1.9, jet: 0.35, rasp: 0.25, tips: 2 },
  sport4: { L: 3.4, r: -0.6, m: [['lp', 3000, 0.6], ['peak', 160, 1.0, 4], ['peak', 1300, 1.4, 5], ['peak', 3400, 2, 2]], g: 2.2, jet: 0.7, rasp: 0.6, tips: 1 },
  diesel: { L: 4.6, r: -0.4, m: [['lp', 900, 0.6], ['peak', 90, 1.0, 6], ['peak', 380, 1.4, 3], ['peak', 1800, 2, -6]], g: 1.9, jet: 0.25, rasp: 0.35, tips: 1 },
  sport6: { L: 4.0, r: -0.6, m: [['lp', 3200, 0.6], ['peak', 140, 1.0, 4], ['peak', 1400, 1.5, 6], ['peak', 3800, 2.5, 3]], g: 2.1, jet: 0.7, rasp: 0.55, tips: 2 },
  race: { L: 3.1, r: -0.66, m: [['lp', 4800, 0.55], ['peak', 180, 0.9, 3], ['peak', 1600, 1.4, 6], ['peak', 3800, 2, 2]], g: 2.5, jet: 1.0, rasp: 0.8, tips: 1 },
};
// ---------------------------------------------------------------- pezzi comuni a tutte le auto da disegno (v0.91, Luca Tuning)
// Ogni pezzo cambia qualcosa di vero: potenza (sim.pw), dove arriva (camme, turbo), quanta pressione regge il motore, rapporti e gomme.
const gnum = (v, d = 1) => v.toFixed(d).replace('.', ',');
// aspirazione: dal pannello nell'airbox ai corpi farfallati. L'id 'pf' resta il pezzo «suo» dell'auto (nome dalla scheda) com'era:
// i generici dello stesso tipo non si ripetono.
function genIntake(c, M, n, $, kk, dz) {
  const suo = M.in ? M.in[1] : 'Filtro a fungo', is = (t) => new RegExp(t, 'i').test(suo);
  const L = [
    { id: 'oem', price: 0, km: 0, brand: c.make, name: n.inOem || 'Airbox originale', note: 'Chiusa e silenziosa: pesca aria fresca ma agli alti strozza un filo.', sim: { pw: 1 }, dsp: c.inStock || { in: 1, roar: 1, wh: 1 } },
    { id: 'pannello', price: $(120), km: 0, brand: 'K&N', name: 'Filtro sportivo a pannello nell\'airbox', note: 'Cotone al posto della carta, scatola originale: respira meglio e la voce resta quella. +1 %.', sim: { pw: 1.01 }, dsp: { in: 1.2, roar: 1.15, wh: 1.1 } },
  ];
  if (!is('cono')) L.push({ id: 'cono', price: $(180), km: kk(2), brand: 'Pipercross', name: 'Filtro a cono nel vano motore', note: 'Libero e rumoroso, ma pesca l\'aria calda del vano motore: un risucchio ruvido e un filo di potenza in più. +1,5 %.', sim: { pw: 1.015 }, dsp: { in: 1.9, roar: 2.1, wh: 1.5 } });
  L.push({ id: 'pf', price: $(300), km: kk(4), brand: M.in ? M.in[0] : 'K&N', name: suo, note: 'Risucchio forte ai bassi, fischio del turbo più presente. +2 %.', sim: { pw: 1.02 }, dsp: { in: 2.2, roar: 2.4, wh: 1.7 } });
  if (!is('fungo')) L.push({ id: 'fungo', price: $(340), km: kk(6), brand: 'K&N', name: 'Filtro a fungo con tubo diretto', note: 'Tubo liscio dritto in collettore: il risucchio più cattivo che si possa fare senza toccare il motore. +2 %.', sim: { pw: 1.02 }, dsp: { in: 2.4, roar: 2.6, wh: 1.8 } });
  if (!is('airbox')) L.push({ id: 'airbox', price: $(650), km: kk(14), brand: 'Eventuri', name: 'Airbox in carbonio con presa d\'aria fredda', note: 'Scatola chiusa che respira dal paraurti: aria fredda e densa anche nel traffico. È il filtro che rende di più: +3 %.', sim: { pw: 1.03 }, dsp: { in: 1.7, roar: 1.8, wh: 1.5 } });
  if (!dz && !is('trombett|cornett')) L.push({ id: 'cornetti', price: $(2200), km: kk(35), brand: 'Jenvey', name: 'Corpi farfallati singoli con cornetti', note: 'Una farfalla per cilindro e i cornetti a vista: risposta istantanea e l\'ululato da moto. Ai bassi perde un filo (−4 %), sopra i 5.000 giri regala +6 %.', sim: { pw: 1.03, low: 0.96, high: 1.06 }, dsp: { in: 2.8, roar: 3.0, wh: 1.6, howl: 0.75, howlF: 900 } });
  return L;
}
// turbo in più per tutte: dal piccolo che tira subito al 2 bar da drag. I giri dove si svegliano scalano col limitatore dell'auto.
function GEN_TURBO_PIU(c, dz) {
  const L = c.P.limiter || 6500, r = (f) => Math.round(L * f / 50) * 50;
  const T = (id, brand, name, max, a, b, up, down, price, km, note, tb, badge, twin) => ({ id, brand, name, price, km, note, sim: { turbo: { max, a, b, up, down, twin: !!twin } }, dsp: { tb: Object.assign({ damp: 2300, twin: 0, mani: 1 }, tb) }, look: { badge } });
  return [
    T('tb_basso', 'Garrett', 'GT2560R Quick Spool (1,1 bar)', 1.1, r(0.26), r(0.46), 0.26, 0.7, 2400, 14, `Il piccolo che tira dal basso. Girante leggera: spinge già a ${r(0.3).toLocaleString('it-IT')} giri, perfetto in città e in uscita dai tornanti. In alto finisce il fiato.`, { f0: 2600, f1: 8800, w: 0.05, wh: 0.06, damp: 2500 }, 'TURBO'),
    T('tb_alto', 'Precision', 'PT6266 Top End (1,6 bar)', 1.6, r(0.56), r(0.82), 0.62, 0.95, 3900, 30, `Il grosso che tira in alto. Sotto i ${r(0.55).toLocaleString('it-IT')} giri dorme, poi arriva tutto insieme e ti stacca la schiena dal sedile. Lag vero, da anni 90.`, { f0: 1700, f1: 6800, w: 0.07, wh: 0.1, damp: 2100 }, 'TURBO'),
    T('tb_twin', 'IHI', 'Twin RHF5 Sequential (1,7 bar)', 1.7, r(0.27), r(0.46), 0.34, 0.85, 5600, 45, 'Biturbo sequenziale: il piccolo spinge subito, il grande entra verso i 4.000 giri: coppia piena dal basso fino in cima, con lo scalino del secondo turbo che si sente.', { f0: 2100, f1: 7800, w: 0.06, wh: 0.09, twin: 1 }, 'TWIN TURBO', true),
    T('tb_vgt', 'BorgWarner', 'VNT Rally Spec (1,8 bar)', 1.8, r(0.3), r(0.56), 0.3, 0.8, 6400, 55, 'Geometria variabile da corsa: le palette mobili chiudono ai bassi e aprono in alto: risposta da turbo piccolo e fiato da turbo grosso. Quello che usano i rally.', { f0: 2300, f1: 8400, w: 0.075, wh: 0.09, damp: 2400 }, 'VGT'),
    // Drag Competition (v0.307, Luca): 4 bar di suo, FORTE 4,8, e solo lui ha la mappa DRAG (comandi.js): 5 bar con picchi fino
    // a 5,2 (TURBO_DRAG). Oltre i 2,2-2,4 bar lo lasciano andare solo centralina stand-alone e iniettori grossi (dragCap).
    Object.assign(T('tb_dragc', 'Precision', 'Pro Mod 98 Drag Competition (4,0 bar · DRAG 5,2)', 4.0, r(0.6), r(0.86), 0.95, 1.05, 15500, 110, 'Il turbo delle gare di drag vere: una chiocciola da 98 mm che sotto i due terzi del contagiri non fa niente e poi ti spacca in due. 4 bar di suo, 4,8 in FORTE e, solo lui, la mappa DRAG: 5 bar con picchi a 5,2. Senza centralina stand-alone e iniettori da 1000 cc la centralina lo tiene basso (da 1 a 2,4 bar, secondo quello che hai). Il motore di serie non lo regge a lungo: fai attenzione ai manometri.', { f0: 1250, f1: 5600, w: 0.1, wh: 0.15, damp: 1700 }, 'DRAG COMP'), { dragc: true }),
    T('tb_drag', 'Garrett', 'GTX4294R Drag Monster (2,0 bar)', 2.0, r(0.6), r(0.9), 0.8, 1.0, 8200, 70, 'Il turbo da drag. Chiocciola enorme: sotto metà contagiri non c\'è niente, poi è un muro. Vuole la centralina stand-alone e gli iniettori grossi, se no non arriva a 2 bar.', { f0: 1450, f1: 6200, w: 0.09, wh: 0.13, damp: 1900 }, 'DRAG'),
  ].map((u) => (u.dragc ? (delete u.dragc, Object.assign(u, { sim: { turbo: Object.assign({}, u.sim.turbo, { drag: true, picco: TURBO_DRAG.picco }) } })) : u));
}
// Drag Competition: bar della mappa DRAG e tetto dei picchi; dragCap = pressione che lasciano centralina e benzina con lui
// montato (stand-alone, cioè col taglio d'accensione, e iniettori da 2,4 bar in su: allora fino al tetto dei picchi)
const TURBO_DRAG = { bar: 5.2, picco: 5.2 };   // la mappa DRAG punta a 5,2: con la wastegate che cerca il target balla tra 5 e 5,2, mai sopra
function dragCap(tbSim, ecuSim, fuSim, cap) {
  return tbSim && tbSim.turbo && tbSim.turbo.drag && ecuSim && ecuSim.spark && (!fuSim || (fuSim.cap || 0) >= 2.4) ? TURBO_DRAG.picco : cap;
}
// benzina: quanta pressione regge il motore prima che la centralina smagrisca e tagli. Quella di serie regge già i turbo che l'auto aveva.
function genFuel(c, $, kk, dz, bar0, capFisso) {
  const cap0 = capFisso || Math.round(Math.max(1.6, bar0 * 1.2) * 10) / 10, cap1 = Math.max(cap0, 1.9);
  return { label: dz ? 'Pompa e iniettori' : 'Benzina e iniettori', items: [
    { id: 'oem', price: 0, km: 0, brand: c.make, name: 'Pompa e iniettori di serie', note: `Reggono fino a ${gnum(cap0)} bar: oltre, la centralina taglia la pressione per non bucare un pistone.`, sim: { pw: 1, cap: cap0 } },
    { id: 'pompa', price: $(450), km: kk(8), brand: dz ? 'Bosch' : 'Walbro', name: dz ? 'Pompa alta pressione maggiorata' : 'Pompa benzina da 255 l/h con regolatore', note: `Pressione costante anche a gas spalancato: +1 % e regge ${gnum(cap1)} bar.`, sim: { pw: 1.01, cap: cap1 } },
    { id: 'iniettori', price: $(1100), km: kk(22), brand: 'Bosch Motorsport', name: dz ? 'Iniettori maggiorati e rail rinforzato' : 'Iniettori da 1000 cc e doppia pompa', note: 'Benzina a volontà: +2 % e regge fino a 2,4 bar. Senza, i turbo da 2 bar non arrivano in fondo.', sim: { pw: 1.02, cap: 2.4 } } ] };
}
// la maggiorazione: sempre 300 cc in più, la coppia cresce con la cilindrata
function genCc300(c, cc, $, kk, dz) {
  const k = Math.round((cc + 300) / cc * 1000) / 1000;
  return { id: 'cc300', price: $(3200), km: kk(40), brand: 'Su misura', name: `Maggiorazione +300 cc (${(cc + 300).toLocaleString('it-IT')} cc)`, note: `Canne alesate, albero a corsa lunga e piano della testata spianato: 300 cc in più. La coppia cresce con la cilindrata, a tutti i giri: +${Math.round((k - 1) * 100)} %.`, cc: 300, pw: k, sim: { pw: k } };
}
function genCilindrata(c, cc, $, kk, dz) {
  return { label: 'Cilindrata', items: [
    { id: 'oem', price: 0, km: 0, brand: c.make, name: `${cc.toLocaleString('it-IT')} cc di serie`, note: 'Alesaggio e corsa come escono dalla fabbrica.', cc: 0, sim: { pw: 1 } },
    { id: 'alesata', price: $(1400), km: kk(18), brand: 'Su misura', name: 'Alesatura di 1 mm e pistoni maggiorati', note: `Canne ripassate di un millimetro e pistoni forgiati più larghi: circa ${Math.round(cc * 0.025 / 10) * 10} cc in più e coppia piena dappertutto: +${dz ? '2,5' : '3,5'} %.`, cc: Math.round(cc * 0.025), sim: { pw: dz ? 1.025 : 1.035 } },
    genCc300(c, cc, $, kk, dz) ] };
}
// slick da drag: la presa più alta del gioco, anche in frenata; da fredde scivolano
// v0.287 (Luca: «sgomma sempre»): scala della mescola più ampia, grip dell'originale × GOMMA.mescola (tuning.js);
// la larghezza si regola a parte (gommaState). fall = quanta forza resta oltre il picco (meno = tiene di più)
const genSlick = (mu0, price, km, brand) => ({ id: 'slick', price, km, brand, name: 'Gomme da drag slick', note: 'Slick lisce da drag: la presa più alta di tutte (grip ×1,9), in partenza si piantano e in frenata mordono. Da fredde scivolano: scaldale (ideali 80 °C). Non omologate.', sim: { mu: Math.round(mu0 * 1.9 * 100) / 100, tyre: { B: 13, C: 1.35, E: -0.2, opt: 80, win: 50, crr: 0.017, brake: 1.0, fall: 0.28, wet: 0.45 } } });
const genDrag = (mu0, price, km, brand) => ({ id: 'drag', price, km, brand, name: 'Radiali da drag', note: 'Radiali da drag omologate: fianco morbido, picco largo e calo minimo, grip ×1,6 da tiepide (70 °C). In curva e in frenata sono le peggiori: servono per partire e per scaricare i cavalli.', sim: { mu: Math.round(mu0 * 1.6 * 100) / 100, tyre: { B: 15, C: 1.3, E: -0.3, opt: 70, win: 55, crr: 0.016, brake: 0.88, fall: 0.3, wet: 0.35 } } });
// cambio: di serie, (quelli della scheda), sport col rapporto unico regolabile, da corsa marcia per marcia (gbState in tuning.js)
// velocità in ultima al limitatore dei cambi di Luca (v0.107), km/h: belle sportive (≥ 200 CV) 350, piccole (≤ 90 CV) 300,
// mezzi pesanti 300 col da corsa e 200 con lo sport tutto lungo, le altre 320. Il cambio sport resta corto di serie: la sua
// ghiera arriva fino a quella velocità; il da corsa ha di serie l'ultima tarata lì e le marce in mezzo in progressione
const GB_VMAX = { super: { sport: 300, race: 350 }, normale: { sport: 275, race: 320 }, piccola: { sport: 255, race: 300 }, pesante: { sport: 200, race: 300 } };
const GB_PESANTI = ['bus', 'van', 'doblo', 'ambulanza'];
const GB_400 = 400;   // km/h al limitatore in ultima: fin dove si allungano cambio da corsa e doppia frizione (v0.295)
function gbClasse(id, cv) { return GB_PESANTI.includes(id) ? 'pesante' : cv >= 200 ? 'super' : cv && cv <= 90 ? 'piccola' : 'normale'; }
// km/h in ultima al limitatore con questi rapporti (fd = rapporto al ponte, r = raggio della ruota in m)
function gbVtop(P, g) { return (P.limiter || 6500) / 9.5493 / (g[g.length - 1] * (P.fd || 4)) * (P.r || 0.3) * 3.6; }
// v0.280 (Luca): cinque livelli di cambio per ogni auto, ognuno con la sua cambiata (`sim.tipo`, letta da sim.js con la
// frizione automatica: tempo, giri che scendono, coppia che torna; e da dsp.js: il suono dell'innesto).
//   originale ('serie')       i rapporti di fabbrica, cambiata 0,40 s, innesto morbido e corposo
//   lunghi ('lungo')          tutte le marce un po' più lunghe (fisse), sincronizzatori sportivi, 0,32 s
//   finale regolabile ('sport') una ghiera sposta tutte le marce insieme (come il rapporto finale), 0,26 s
//   da corsa ('race')         6 marce su ogni auto, regolabili una per una, innesti frontali, 0,16 s, innesto secco «ta-tac»
//   doppia frizione ('dct')   7 marce, la marcia dopo è già pronta: 0,08 s senza buco di coppia; frizione sempre automatica
const GB_TEMPI = { serie: 0.4, lungo: 0.32, sport: 0.26, race: 0.16, dct: 0.08 };   // secondi di una cambiata in salita (frizione automatica)
function gbSerie(a, b, n) { const g = [0]; for (let i = 0; i < n; i++) g.push(Math.round(a * Math.pow(b / a, n > 1 ? i / (n - 1) : 0) * 1000) / 1000); return g; }
function genGearbox(c, $, kk) {
  const g0 = c.P.gears, n = g0.length - 1;
  const V = GB_VMAX[c.gbClasse || 'normale'], v0 = gbVtop(c.P, g0);
  const items = [{ id: 'oem', price: 0, km: 0, brand: c.gearbox ? c.gearbox.brand0 : c.make, name: c.gearbox ? c.gearbox.name0 : `Originale a ${n} marce`, note: c.gearbox ? c.gearbox.note0 : 'I rapporti di fabbrica: cambiata tranquilla, l\'innesto morbido della leva che entra.', sim: { gears: null, tipo: 'serie' } }];
  if (c.gearbox) for (const g of c.gearbox.items) items.push(Object.assign({ km: kk(g.km), price: $(g.price) }, g, { sim: { gears: g.gears, tipo: g.tipo || 'lungo' } }));
  // lunghi: ogni marcia l'8 % più lunga (rapporto più basso), la prima un filo meno per non perdere la partenza
  const lg = { id: 'lungo', price: $(900), km: kk(6), brand: 'Sachs', name: 'Cambio sportivo a rapporti lunghi', note: `Sincronizzatori sportivi e rapporti allungati: ogni marcia arriva più in là, a 130 il motore gira più basso e in cima guadagni velocità. Cambiate un po' più svelte (${GB_TEMPI.lungo} s).`,
    sim: { gears: g0.map((g, i) => (i ? Math.round(g * (i === 1 ? 0.95 : 0.92) * 1000) / 1000 : 0)), shift: GB_TEMPI.lungo / GB_TEMPI.serie, tipo: 'lungo' } };
  const sp = { id: 'sport', price: $(1800), km: kk(12), brand: 'Drenth', name: 'Cambio sport a rapporto finale regolabile', note: `Una ghiera sola che sposta tutte le marce insieme, come cambiare il rapporto finale: corte per scattare, lunghe per arrivare a ${V.sport} all'ora. Innesti più corti (${GB_TEMPI.sport} s).`, gb: { mode: 'all', k0: 1.06, base: g0, lo: Math.min(0.8, Math.floor(v0 / V.sport * 100) / 100) } };
  // da corsa: 6 marce su ogni auto. Base in progressione geometrica dalla prima all'ultima di serie; di serie la prima un filo più
  // corta e l'ultima allungata fino alla velocità della classe; ogni marcia si regola da sola
  const b6 = gbSerie(g0[1], g0[n], 6), v6 = gbVtop(c.P, b6), top = Math.min(1.05, v6 / V.race);
  const m0 = b6.map((g, i) => (i ? Math.round((i === 1 ? 1.03 : Math.pow(top, (i - 1) / 5)) * 1000) / 1000 : 1));
  // la ghiera verso il lungo arriva fino a GB_400 km/h al limitatore in ultima (v0.295, Luca: «arriva a 400 e lì te la gestisci te»)
  const rc = { id: 'race', price: $(4200), km: kk(40), brand: 'Quaife', name: 'Cambio da corsa a 6 marce, innesti frontali', note: `Sei marce su qualunque auto, denti dritti e innesti frontali: cambiate da ${GB_TEMPI.race} s, l'innesto secco «ta-tac» e il fischio da pista. Di serie l'ultima tira fino a ${V.race} all'ora; ogni marcia si regola da sola, l'ultima fino a ${GB_400} all'ora.`, gb: { mode: 'each', m0, base: b6, lo: Math.min(0.7, Math.floor(Math.min(...m0.slice(1)) * 0.9 * 100) / 100, Math.floor(v6 / GB_400 * 1000) / 1000) } };
  // doppia frizione: 7 marce, prima corta, settima lunga fino alla velocità della classe; dalla v0.295 regolabili una per una
  // come il cambio da corsa, l'ultima fino a GB_400 km/h al limitatore
  const b7 = gbSerie(g0[1] * 1.06, g0[n], 7), v7 = gbVtop(c.P, b7), t7 = Math.min(1.05, v7 / V.race);
  const m7 = b7.map((g, i) => (i ? Math.round((i === 7 ? t7 : Math.pow(t7, (i - 1) / 6)) * 1000) / 1000 : 1));
  const dc = { id: 'dct', price: $(7500), km: kk(60), brand: 'Getrag', name: 'Doppia frizione a 7 marce', note: `Due frizioni: mentre una tira, la marcia dopo è già innestata. Cambiate da ${GB_TEMPI.dct} s senza buco di coppia, sette marce dalla prima corta all'ultima che arriva a ${V.race} all'ora; ogni marcia si regola da sola, l'ultima fino a ${GB_400} all'ora. Va da solo in D o con le palette (E/Q), frizione sempre automatica.`,
    gb: { mode: 'each', m0: m7, base: b7, lo: Math.min(0.7, Math.floor(Math.min(...m7.slice(1)) * 0.9 * 100) / 100, Math.floor(v7 / GB_400 * 1000) / 1000) } };
  sp.sim = { gears: gbGears(sp, null), shift: GB_TEMPI.sport / GB_TEMPI.serie, tipo: 'sport' }; rc.sim = { gears: gbGears(rc, null), shift: GB_TEMPI.race / GB_TEMPI.serie, tipo: 'race' };
  dc.sim = { gears: gbGears(dc, null), shift: GB_TEMPI.dct / GB_TEMPI.serie, tipo: 'dct' };
  return { label: 'Cambio', items: items.concat([lg, sp, rc, dc]) };
}
// la V40 ha il suo catalogo: le aggiunte di Luca Tuning (v0.91) si mettono qui, coi suoi giri e i suoi rapporti.
// La benzina di serie regge 1,5 bar come la vecchia centralina stand-alone: chi ha già i turbo grossi non cambia niente.
(function v40Piu() {
  const T = TUNING_V40, id = (x) => x, c = { make: 'Volvo', P: { limiter: 6500, gears: [0, 3.385, 1.905, 1.233, 0.906, 0.730], r: 0.308, fd: 4 }, gearbox: null, gbClasse: gbClasse('v40', 140) };
  const I = genIntake(c, {}, {}, id, id, false), pick = (L, ids) => L.filter((x) => ids.includes(x.id));
  const [pan, con, cor] = pick(I, ['pannello', 'cono', 'cornetti']);
  T.intake.items.splice(1, 0, pan, con); T.intake.items.push(cor);
  T.displacement = genCilindrata(c, 1948, id, id, false);
  T.turbo.items.push(...pick(GEN_TURBO_PIU(c, false), ['tb_twin', 'tb_vgt', 'tb_drag', 'tb_dragc']));
  { const L = T.turbo.items, first = L.shift(); L.sort((x, y) => x.price - y.price); L.unshift(first); }
  T.fuel = genFuel(c, id, id, false, 1.5, 1.5);
  // il bidisco da corsa deve reggere anche il Drag Competition a 4 bar (~970 Nm) con margine, come le altre auto (genCar)
  { const fr = T.clutch.items[T.clutch.items.length - 1]; fr.sim.clutch = Math.max(fr.sim.clutch, 1300); fr.note = fr.note.replace('920 Nm', fr.sim.clutch.toLocaleString('it-IT') + ' Nm'); }
  T.gearbox.items.push(...pick(genGearbox(c, id, id).items, ['lungo', 'sport', 'race', 'dct']));
  for (const it of T.gearbox.items) it.sim.tipo = it.sim.tipo || { oem: 'serie', close: 'sport', drag: 'race' }[it.id] || 'serie';   // v0.280: la cambiata di ogni cambio
  for (const p of V40_PRESETS) Object.assign(p.sel, { displacement: 'oem', fuel: 'oem' });
  // volano (v0.105): le preparazioni con la frizione rinforzata o da corsa avevano già il volano alleggerito
  for (const p of V40_PRESETS) p.sel.flywheel = { sleeper: 'leggero', full: 'leggero', drag: 'super' }[p.id] || 'oem';
  for (const p of V40_PRESETS) p.sel.brakes = { street: 'pastiglie', full: 'sport', drag: 'race' }[p.id] || 'oem';   // freni (v0.208)
})();

// la Supra ha il suo catalogo (tuning.js): le aggiunte di Luca Tuning arrivano anche a lei (v0.107), prima le mancavano
// aspirazioni, cilindrata, benzina e i cambi regolabili. La benzina di serie regge già il T51R: chi ha i turbo grossi non perde niente
(function supraPiu() {
  if (typeof TUNING_SUPRA === 'undefined') return;
  const T = TUNING_SUPRA, id = (x) => x, P0 = (typeof SupraSim !== 'undefined' ? new SupraSim().P : { gears: [0, 3.827, 2.36, 1.685, 1.312, 1, 0.793] });
  const c = { id: 'supra', make: 'Toyota', P: { limiter: 7000, gears: P0.gears, r: 0.322, fd: 3.133 }, gearbox: null, gbClasse: gbClasse('supra', 280) };
  const pf = T.intake.items.find((x) => x.id === 'pf');
  const I = genIntake(c, { in: ['HKS', pf ? pf.name : 'Super Power Flow'] }, { inOem: T.intake.items[0].name }, id, id, false);
  // la Supra ha già il suo filtro a fungo (il Power Flow): si aggiungono gli altri, nell'ordine di sempre
  const nuovi = I.filter((x) => !T.intake.items.some((y) => y.id === x.id) && x.id !== 'fungo');
  for (const x of nuovi) T.intake.items.push(x);
  const ord = ['oem', 'pannello', 'cono', 'pf', 'airbox', 'cornetti'];
  T.intake.items.sort((x, y) => ord.indexOf(x.id) - ord.indexOf(y.id));
  T.displacement = genCilindrata(c, 2997, id, id, false);
  T.fuel = genFuel(c, id, id, false, 2.1, 2.2);
  T.gearbox.items.push(...genGearbox(c, id, id).items.filter((x) => ['lungo', 'sport', 'race', 'dct'].includes(x.id)));
  for (const it of T.gearbox.items) it.sim.tipo = it.sim.tipo || (it.id === 'oem' ? 'serie' : 'sport');   // v0.280
  if (typeof TUNING_PRESETS !== 'undefined') for (const p of TUNING_PRESETS) Object.assign(p.sel, { displacement: p.sel.displacement || 'oem', fuel: p.sel.fuel || 'oem' });
})();

// catalogo con le stesse categorie per ogni auto (nomi, prezzi e chilometri dalla scheda dell'auto)
function genCatalog(c) {
  const M = c.mods || {}, dz = !!(c.voice && c.voice.diesel), n = c.names || {}, $ = (base) => Math.round(base * (c.priceK || 1) * (M.pk || 1) / 10) * 10, kk = (base) => Math.round(base * (c.kmK || 1) * (M.kk || 1));   // M = la personalità di quest'auto (schede.js)
  const T = c.turbo;                                // turbo di serie (o null se aspirata)
  const tb = [];
  if (T) tb.push({ id: 'stock', price: 0, km: 0, brand: T.brand, name: T.name, note: T.note, sim: { turbo: T.sim }, dsp: { tb: T.dsp } });
  else if (M.turboSerie) tb.push({ id: 'none', price: 0, km: 0, brand: M.turboSerie[0], name: M.turboSerie[1], note: M.turboSerie[2] + ' La sua spinta è già nella curva di coppia.', sim: { turbo: null } });
  else tb.push({ id: 'none', price: 0, km: 0, brand: '—', name: 'Aspirato', note: c.naNote || 'Nessuna sovralimentazione.', sim: { turbo: null } });
  for (const u of c.boost) {
    // compressore a cinghia (v0.107): niente turbina, la pressione segue i giri. Centrifugo (ESS, Vortech, Rotrex) cresce coi giri,
    // volumetrico (roots, TVS, Eaton) piena già dai bassi
    const sc = u.id === 'sc' || /compressore|blower|kompressor/i.test(u.name) ? (/centrifug|ESS|Vortech|Rotrex/i.test(u.name + ' ' + u.brand) ? 'cen' : 'vol') : null;
    tb.push({ id: u.id, price: $(u.price), km: kk(u.km), brand: u.brand, name: u.name, note: u.note, sim: { turbo: sc ? Object.assign({}, u.sim, { sc }) : u.sim }, dsp: { tb: u.dsp }, look: u.look || {} });
  }
  const bar0 = Math.max(0, ...tb.map((u) => (u.sim.turbo ? u.sim.turbo.max : 0)));   // la pressione più alta che l'auto aveva già: benzina di serie e centralina la reggono
  for (const u of GEN_TURBO_PIU(c, dz)) tb.push(Object.assign({}, u, { price: $(u.price), km: kk(u.km) }));
  { const first = tb.shift(); tb.sort((x, y) => x.price - y.price); tb.unshift(first); }      // livelli in ordine di prezzo (gli id non cambiano: i salvataggi restano buoni)
  const cat = {
    exhaust: { label: 'Scarico', items: [
      { id: 'oem', price: 0, km: 0, brand: c.make, name: 'Originale', note: n.exOem || 'Silenziatori di serie.', sim: { pw: 1 }, dsp: c.exStock },
      { id: 'terminale', price: $(350), km: kk(3), brand: M.ex ? M.ex[0] : (n.exBrand || 'Supersprint'), name: M.ex && M.ex[3] ? M.ex[3] : 'Terminale sportivo in inox', note: 'Solo il silenziatore finale: la voce si fa un po\' più piena e ruvida, ma resta educata. +1,5 %.', sim: { pw: 1.015, pwTurbo: 1.025 }, dsp: c.exTer || c.exStock, look: { tip: 1 } },
      { id: 'catback', price: $(800), km: kk(8), brand: M.ex ? M.ex[0] : (n.exBrand || 'Supersprint'), name: M.ex ? M.ex[1] : 'Catback in inox', note: (M.ex_nota ? M.ex_nota + ' ' : '') + 'Terminali più grandi: voce piena e ruvida. +3 % sull\'aspirato, +5 % col turbo.', sim: { pw: 1.03, pwTurbo: 1.05 }, dsp: c.exCat || (c.cyl >= 5 ? 'sport6' : 'sport4'), look: { tip: 1 } },
      { id: 'centrale', price: $(1100), km: kk(14), brand: M.ex ? M.ex[0] : (n.exBrand || 'Supersprint'), name: M.ex && M.ex[4] ? M.ex[4] : 'Scarico sportivo senza silenziatore centrale', note: 'Solo un silenziatore piccolo in fondo: voce alta, ruvida e aggressiva, molto più forte del catback. +4 % (col turbo +6,5 %).', sim: { pw: 1.04, pwTurbo: 1.065 }, dsp: c.exCen || c.exCat || (c.cyl >= 5 ? 'sport6' : 'sport4'), look: { tip: 2 } },
      { id: 'race', price: $(1500), km: kk(25), brand: 'Su misura', name: M.ex ? M.ex[2] : 'Scarico diretto da gara', note: 'Collettore tubolare e niente silenziatori: +5 % (col turbo +8 % e spool più pronto). Fortissimo.', sim: { pw: 1.05, pwTurbo: 1.08, spool: 0.9 }, dsp: c.exRace || 'race', look: { tip: 2 } } ] },
    intake: { label: 'Aspirazione', items: genIntake(c, M, n, $, kk, dz) },
    ecu: { label: 'Centralina', items: [
      { id: 'oem', price: 0, km: 0, brand: c.ecuBrand || 'Bosch', name: M.ecu ? M.ecu[0] : 'Originale', note: `Limitatore a ${c.P.limiter}, taglio d'iniezione morbido.`, sim: { lim: c.P.limiter, pw: 1, spark: false, maxBoost: c.ecuMax || 1.0 } },
      { id: 'remap', price: $(500), km: kk(6), brand: 'Su misura', name: M.ecu ? M.ecu[1] : 'Rimappatura', note: dz ? `Gasolio e pressione rivisti, limitatore a ${c.P.limiter + 300}: +10 %.` : `Anticipo e benzina rivisti, limitatore a ${c.P.limiter + 300}: +4 %.`, sim: { lim: c.P.limiter + 300, pw: dz ? 1.1 : 1.04, spark: false, maxBoost: (c.ecuMax || 1.0) + 0.3 } },
      { id: 'standalone', price: $(2000), km: kk(30), brand: dz ? 'Su misura' : 'MoTeC', name: M.ecu ? M.ecu[2] : (dz ? 'Gestione completa' : 'M84 stand-alone'), note: dz ? `Mappe complete di pressione e gasolio, limitatore a ${c.P.limiter + 500}: +12 %. Niente scoppi: è un diesel.` : `Taglio d'accensione a ${c.P.limiter + 500}, launch control. Gli scoppi in rilascio vogliono la mappa pop & bang (livello dopo).`, sim: { lim: c.P.limiter + 500, pw: dz ? 1.12 : 1.05, spark: !dz, maxBoost: Math.max((c.ecuMax || 1.0) + 0.8, 2.2) } },
      // pop & bang (v0.105): non più una spunta nel menu di pausa, ma una mappa in più sulla centralina più potente. Sui diesel no
      ...(dz ? [] : [{ id: 'popbang', price: $(2450), km: kk(30), brand: 'MoTeC', name: (M.ecu && M.ecu[3]) || ((M.ecu ? M.ecu[2] : 'M84 stand-alone') + ' + mappa pop & bang'), note: `La stand-alone più la mappa in più: in rilascio anticipo ritardato e benzina che brucia nello scarico, scoppi e fiammate (col turbo ancora di più). Niente potenza in più.`, sim: { lim: c.P.limiter + 500, pw: 1.05, spark: true, maxBoost: Math.max((c.ecuMax || 1.0) + 0.8, 2.2), pops: true } }]) ] },
    fuel: genFuel(c, $, kk, dz, bar0),
    limiter: LIMITER_CAT,
    turbo: { label: T ? 'Turbo' : 'Sovralimentazione', items: tb },
    intercooler: { label: 'Intercooler', items: [
      { id: 'oem', price: 0, km: 0, brand: c.make, name: T ? 'Originale' : 'Del kit', note: 'Piccolo: tirando le marce l\'aria scalda e si perde fino al 10 %.', sim: { ic: { heat: T ? (T.icHeat || 1.2) : 1.4 } } },
      { id: 'fmic', price: $(1000), km: kk(30), brand: 'Wagner', name: 'Frontale maggiorato', note: 'Aria fresca anche ad alta pressione: la potenza non cala più. Aria più fresca vuol dire combustione più fresca: collettori e turbina scaldano meno (la turbina rovente e la protezione arrivano più tardi) e l\'acqua del motore un filo meno. Per l\'acqua che bolle serve il radiatore (Raffreddamento).', sim: { ic: { heat: 0.4, lag: 1.05 } } },
      { id: 'race', price: $(2600), km: kk(45), brand: 'Wagner', name: 'Intercooler da competizione aria-acqua', note: 'Scambiatore aria-acqua col suo radiatore e la sua pompa: tubi cortissimi e aria quasi a temperatura esterna anche a 2 bar, allungo dopo allungo. La potenza non cala più e il turbo risponde come col piccolo di serie. L\'aria quasi fredda abbassa molto la temperatura di collettori e turbina e toglie un po\' di calore anche all\'acqua del motore: con tanta pressione la turbina rovente (fumata, potenza che cala) arriva molto più tardi. Il suo radiatore raffredda l\'aria, non il motore: per l\'acqua che bolle c\'è il radiatore maggiorato (Raffreddamento).', sim: { ic: { heat: 0.12, lag: 1.0 } }, look: { fmic: 1 } } ] },
    tires: { label: c.fwd ? 'Gomme anteriori' : 'Gomme posteriori', w0: gommaW0(n.tyreOem, c.P.mass), items: [
      { id: 'oem', price: 0, km: 0, brand: M.ty ? M.ty[0] : (n.tyreBrand || 'Michelin'), name: n.tyreOem || 'Originali', note: 'Stradali: presa onesta, lavorano bene da fredde.', sim: { mu: c.mu || 1.05, tyre: { B: 19, C: 1.42, E: 0.1, opt: 80, win: 70, crr: 0.012 } } },
      { id: 'sport', price: $(800), km: kk(3), brand: M.ty ? 'Gomme' : 'Toyo', name: M.ty ? M.ty[1] : 'Proxes R1R', note: 'Sportive: grip ×1,15, sterzo più pronto, ideali a 85 °C.', sim: { mu: (c.mu || 1.05) * 1.15, tyre: { B: 20, C: 1.45, E: 0.2, opt: 85, win: 60, crr: 0.012, fall: 0.42 } } },
      { id: 'semislick', price: $(1200), km: kk(25), brand: M.ty ? 'Gomme' : 'Toyo', name: M.ty ? M.ty[2] : 'Proxes R888R', note: 'Semi-slick: grip ×1,35 calde, scivolose da fredde.', sim: { mu: (c.mu || 1.05) * 1.35, tyre: { B: 22, C: 1.5, E: 0.4, opt: 95, win: 45, crr: 0.013, fall: 0.38, wet: 0.3 } } },
      genDrag(c.mu || 1.05, $(1800), kk(35), 'Mickey Thompson'),
      genSlick(c.mu || 1.05, $(2400), kk(45), M.ty ? 'Gomme' : 'Mickey Thompson') ] },
    suspension: suspCat({ make: c.make, ids: ['oem', 'springs', 'dampers', 'coilover', 'race', 'pro'], pitch: c.pitch || 1, fwd: c.fwd, price: $, km: kk,
      note0: (c.suspNote || 'Comodo: la cassa si muove parecchio.') + ' Nessuna regolazione.' }),
    final: { label: 'Differenziale e finale', items: [
      { id: 'oem', price: 0, km: 0, brand: c.make, name: c.diff0.name, note: c.diff0.note, sim: { fd: c.P.fd, diff: c.diff0.diff } },
      { id: 'lsd', price: $(1600), km: kk(30), brand: 'Drexler', name: `Autobloccante al 40 %, finale ${(c.P.fd * 1.12).toFixed(2).replace('.', ',')}`, note: 'Blocca la ruota che slitta e accorcia le marce: partenze piantate, meno velocità massima.', sim: { fd: Math.round(c.P.fd * 1.12 * 100) / 100, diff: 'lsd' } } ] },
    clutch: { label: 'Frizione', items: [
      { id: 'oem', price: 0, km: 0, brand: 'Sachs', name: 'Originale', note: 'Morbida; con molta coppia slitta.', sim: { Ie: c.P.Ie, clutch: c.P.clutchMax }, dsp: { rattle: 0 } },
      { id: 'sport', price: $(1000), km: kk(15), brand: 'Sachs', name: 'Rinforzata', note: 'Spingidisco più duro: regge una volta e mezza la coppia di serie. Il volano è un reparto a parte.', sim: { Ie: c.P.Ie, clutch: Math.round(c.P.clutchMax * 1.5) }, dsp: { rattle: 0 } },
      { id: 'race', price: $(2600), km: kk(40), brand: 'Sachs', name: 'Bidisco da corsa', note: 'Regge tutta la coppia che il motore può dare: niente slittamenti. Pedale duro, attacco secco.', sim: { Ie: c.P.Ie, clutch: Math.round(c.P.clutchMax * 3) }, dsp: { rattle: 0.4 } } ] },
    flywheel: volanoCat(c.P.Ie, $, kk, c.make),
    brakes: freniCat($, kk, c.make),
    weight: { label: 'Alleggerimento', items: [
      { id: 'oem', price: 0, km: 0, brand: '—', name: 'Di serie', note: `${c.mass} kg.`, sim: { dm: 0, cabin: 1 } },
      { id: 's1', price: $(600), km: kk(10), brand: '—', name: 'Sedili racing, via insonorizzanti', note: `−${Math.round(c.mass * 0.045)} kg.`, sim: { dm: -Math.round(c.mass * 0.045), cabin: 1.15 } },
      { id: 's2', price: $(2600), km: kk(35), brand: 'Su misura', name: 'Cofano e portellone in fibra, vetri in policarbonato', note: `−${Math.round(c.mass * 0.09)} kg: rimbomba tutto.`, sim: { dm: -Math.round(c.mass * 0.09), cabin: 1.35 } } ] },
  };
  // reparti che dipendono dal motore: downpipe/cat e camme solo sui benzina (sui diesel lo scarico ha già il FAP), più il reparto SUO dell'auto
  if (!dz && M.ct) cat.cat = { label: 'Collettore, downpipe e catalizzatore', items: [
    { id: 'oem', price: 0, km: 0, pw: 1, pwTurbo: 1, brand: c.make, name: 'Catalizzatore originale a 400 celle', note: 'Ceramico di serie: pulito ma strozza un po\'. Il tono resta cupo e chiuso.', dsp: { lp: 0, g: 1, pop: 1 } },
    { id: 'sport', price: $(650), km: kk(10), pw: 1.02, pwTurbo: 1.06, brand: M.ct[0], name: M.ct[1], note: 'Cat metallico a 200 celle: meno strozzatura (+2 %, col turbo +6 %). Il tono sale un po\', il suono si fa più duro e ruvido.', dsp: { lp: 5200, g: 1.0, pop: 1.25, len: 0.92, tone: 1.15, bark: 3, edge: 0.5, rasp: 0.12, jet: 0.1 } },
    { id: 'tubolare', price: $(950), km: kk(18), pw: 1.025, pwTurbo: 1.075, brand: M.ct[0], name: 'Collettore tubolare con cat a 100 celle', note: 'Tubi di lunghezza uguale e filtro quasi aperto: tono ancora più alto, cattivo e ruggente (+2,5 %, col turbo +7,5 %).', dsp: { lp: 6500, g: 1.12, pop: 1.4, len: 0.82, tone: 1.35, bark: 6, edge: 0.95, rasp: 0.26, jet: 0.22 } },
    { id: 'decat', price: $(250), km: kk(15), pw: 1.03, pwTurbo: 1.09, brand: 'Su misura', name: M.ct[2], note: 'Nessun filtro: tono altissimo, suono crudo e ruggente, scoppi forti, col turbo +9 %. Non è omologato.', dsp: { lp: 0, g: 1.3, pop: 1.7, len: 0.72, tone: 1.6, bark: 9, edge: 1.5, rasp: 0.45, jet: 0.38 } } ] };
  if (!dz && M.cm) cat.cams = { label: 'Alberi a camme', items: [
    { id: 'oem', price: 0, km: 0, brand: c.make, name: 'Originali', note: 'Minimo regolare e coppia piena ai bassi.', sim: { idle: c.P.idle, low: 1, high: 1, lope: 0 }, dsp: { lope: 0 } },
    { id: 'sport', price: $(900), km: kk(14), brand: M.cm[0], name: M.cm[1], note: `Un filo di irregolarità al minimo, un po' meno coppia in basso e più potenza in alto (+${Math.round((M.cm[3] - 1) * 100)} %).`, sim: { idle: c.P.idle + 50, low: 0.97, high: M.cm[3], lope: 0.3 }, dsp: { lope: 0.3 } },
    { id: 'race', price: $(1900), km: kk(32), brand: M.cm[0], name: M.cm[2], note: `Minimo zoppo e ballerino, sotto i 3000 giri è pigra: in alto +${Math.round((M.cm[3] * 2 - 1.05 - 1) * 100)} %.`, sim: { idle: c.P.idle + 200, low: 0.9, high: Math.round((M.cm[3] * 2 - 1.05) * 100) / 100, lope: 0.9 }, dsp: { lope: 0.9 } } ] };
  if (M.sp) cat.special = { label: M.sp.label, items: [{ id: 'oem', price: 0, km: 0, brand: c.make, name: 'Di serie', note: 'Come esce dalla fabbrica.', pw: 1 }].concat(M.sp.items.map((s, i) => ({ id: 'sp' + (i + 1), brand: s[0], name: s[1], note: s[2], pw: s[3], price: $(s[4]), km: kk(s[5]) }))) };
  // cilindrata: l'ultimo passo è sempre la maggiorazione di 300 cc (dove il reparto speciale è già la cilindrata, va in fondo a quello)
  const cc = (c.scheda && c.scheda.cc) || 0;
  if (cc) {
    const p300 = genCc300(c, cc, $, kk, dz);
    if (cat.special && /cilindrata/i.test(cat.special.label)) cat.special.items.push(p300);
    else cat.displacement = genCilindrata(c, cc, $, kk, dz);
  }
  c.gbClasse = c.gbClasse || gbClasse(c.id, typeof SCHEDE !== 'undefined' && SCHEDE[c.id] ? SCHEDE[c.id].hp : 0);
  cat.gearbox = genGearbox(c, $, kk);
  return cat;
}
function genPresets(c) {
  const base = { exhaust: 'oem', intake: 'oem', ecu: 'oem', turbo: c.turbo ? 'stock' : 'none', intercooler: 'oem', tires: 'oem', suspension: 'oem', final: 'oem', clutch: 'oem', weight: 'oem' };
  base.gearbox = 'oem'; base.fuel = 'oem'; if (c.tuning.displacement) base.displacement = 'oem';
  const b1 = c.boost[0], b2 = c.boost[c.boost.length - 1], T = c.tuning, ext = (o) => Object.assign({}, T.cat ? { cat: o.cat } : {}, T.cams ? { cams: o.cams } : {}, T.special && o.sp ? { special: o.sp } : {});
  if (T.cat) base.cat = 'oem'; if (T.cams) base.cams = 'oem'; if (T.special) base.special = 'oem';
  return [
    { id: 'stock', name: 'Di serie', sel: base },
    { id: 'street', name: 'Street', sel: Object.assign({}, base, { exhaust: 'catback', intake: 'pf', ecu: 'remap', tires: 'sport', suspension: 'springs' }, ext({ cat: 'sport', cams: 'sport' })) },
    { id: 'boost', name: c.turbo ? 'Più pressione' : 'Sovralimentata', sel: Object.assign({}, base, { exhaust: 'catback', ecu: 'remap', turbo: b1.id, intercooler: 'fmic', tires: 'sport', suspension: 'springs', final: 'lsd' }, ext({ cat: 'sport', cams: 'sport', sp: 'sp1' })) },
    { id: 'full', name: 'Da gara', sel: Object.assign({}, base, { exhaust: 'race', intake: 'pf', ecu: 'standalone', turbo: b2.id, intercooler: 'fmic', tires: 'semislick', suspension: 'coilover', final: 'lsd', clutch: 'race', weight: 's2' }, ext({ cat: 'decat', cams: 'race', sp: 'sp2' }), c.gearbox ? { gearbox: c.gearbox.items[0].id } : {}) },
  ];
}
function genParams(c) {
  const base = genParamsBase(c);
  return (sel, adj) => applyLimiter(base(sel, adj), tuningItemOf(c.tuning, 'limiter', (sel || {}).limiter), tuningItemOf(c.tuning, 'ecu', (sel || {}).ecu).sim);
}
function genParamsBase(c) {
  return (sel, adj) => {
    const g = (k) => tuningItemOf(c.tuning, k, (sel || {})[k]);
    const ex = g('exhaust'), ecu = g('ecu'), tb = g('turbo'), ic = g('intercooler'), ty = g('tires'), su = suspResolve(g('suspension'), adj), fin = g('final'), cl = g('clutch'), wt = g('weight');
    const ct = c.tuning.cat ? g('cat') : null, cm = c.tuning.cams ? g('cams') : null, sp = c.tuning.special ? g('special') : null;   // reparti dell'auto (schede.js)
    const inn = g('intake'), dp = c.tuning.displacement ? g('displacement') : null, fu = c.tuning.fuel ? g('fuel') : null, gb = c.tuning.gearbox ? g('gearbox') : null;
    const hasT = !!tb.sim.turbo, cap = dragCap(tb.sim, ecu.sim, fu && fu.sim, Math.min(ecu.sim.maxBoost, fu ? fu.sim.cap : 99));      // la pressione la limitano la centralina e la benzina (il Drag Competition va oltre, dragCap)
    const turbo = hasT ? Object.assign({}, tb.sim.turbo, { max: Math.min(tb.sim.turbo.max, cap), cap }) : { max: 0, a: 9000, b: 9900, up: 1, down: 1, twin: false };
    if (hasT && ex.sim.spool) { turbo.up *= ex.sim.spool; turbo.a *= 0.97; }
    const pw = (hasT ? (ex.sim.pwTurbo || ex.sim.pw) : ex.sim.pw) * (ct ? (hasT ? (ct.pwTurbo || ct.pw || 1) : (ct.pw || 1)) : 1) * (sp ? sp.pw || 1 : 1) * inn.sim.pw * ecu.sim.pw * (dp ? dp.sim.pw : 1) * (fu ? fu.sim.pw : 1);
    const pops = !!ecu.sim.pops;                                           // solo con la mappa pop & bang montata (v0.105)
    const exd = typeof ex.dsp === 'string' ? GEN_EX[ex.dsp] : ex.dsp;
    const vo0 = c.voice || {}, vo = inn.dsp && inn.dsp.howl > (vo0.howl || 0) ? Object.assign({}, vo0, { howl: inn.dsp.howl, howlF: inn.dsp.howlF || vo0.howlF }) : vo0;   // i cornetti ululano
    return {
      sim: {
        turbo, pw, limiter: ecu.sim.lim, sparkCut: ecu.sim.spark, ecuLaunch: ecu.sim.spark, ecuPops: pops,
        idle: cm ? cm.sim.idle : c.P.idle, camLow: (cm ? cm.sim.low : 1) * (inn.sim.low || 1), camHigh: (cm ? cm.sim.high : 1) * (inn.sim.high || 1), lope: (vo.lope || 0) * 0.6 + (cm ? cm.sim.lope : 0), Ie: volanoIe(g('flywheel'), cl), flyIdle: g('flywheel').sim.idle || 0, flyHunt: g('flywheel').sim.hunt || 0, clutchMax: cl.sim.clutch,
        mu: gommaResolve(ty, adj, c.tuning.tires.w0).mu * su.susp.grip, tyre: gommaResolve(ty, adj, c.tuning.tires.w0).tyre, susp: su.susp, brakes: g('brakes').sim, ic: hasT ? ic.sim.ic : null,
        diff: fin.sim.diff, fd: fin.sim.fd, gears: gb ? gbGears(gb, adj) : null, shiftMul: gb ? gb.sim.shift || 1 : 1, gbTipo: (gb && gb.sim.tipo) || 'serie', dm: wt.sim.dm, rearOff: 0.6,
        valve: hasT ? 'bov' : 'recirc', boostK: c.boostK || (c.turbo ? 0.9 : 0.72),   // kit su aspirate: rapporto di compressione alto, si spinge meno
      },
      dsp: {
        cyl: c.cyl, ex: exd, cat: { lp: (ct && ct.dsp.lp) || (ex.id === 'oem' ? 2600 : 4200), g: ct && ct.dsp.g > 1 ? 0.95 * ct.dsp.g : 0.95, pop: (pops ? 1.4 : hasT ? 0.7 : 0.3) * (ct ? ct.dsp.pop || 1 : 1), len: ct ? ct.dsp.len : undefined, tone: ct ? ct.dsp.tone : undefined, bark: ct ? ct.dsp.bark : undefined, edge: ct ? ct.dsp.edge : undefined, rasp: ct ? ct.dsp.rasp : undefined, jet: ct ? ct.dsp.jet : undefined },
        tb: hasT ? tb.dsp.tb : { f0: 2500, f1: 8000, w: 0, wh: 0, damp: 1700, twin: 0, mani: 1 },
        bov: hasT ? Object.assign({ v: 1, f0: 2200, sw: 900, q: 0.8, g: 0.75, chirp: 0.25 }, vo.bov) : { v: 0, f0: 1800, sw: 600, q: 0.7, g: 0.05, chirp: 0 },
        intake: inn.dsp, scream: 0, lope: (vo.lope || 0) + (cm ? cm.dsp.lope : 0), rattle: volanoRattle(g('flywheel'), cl), spark: ecu.sim.spark ? 1 : 0, cabin: wt.sim.cabin,
        voice: vo,
      },
      // come la V40: intercooler frontale dietro il paraurti (non quello di serie) e scritta TURBO coi due turbo più grossi (estetica2d.js)
      look: { low: su.low, susp: su.susp.pitch, exhaust: (ex.look || {}).tip || 0, scarico: ex.id, badge: (tb.look || {}).badge || '',
        fmic: hasT && ic.id !== c.tuning.intercooler.items[0].id, turbo2: hasT && c.tuning.turbo.items.indexOf(tb) >= Math.max(2, c.tuning.turbo.items.length - 2) },
    };
  };
}
// Raggi grafici verificati sul passo e sulle gomme di serie, in pixel dello sprite.
const RAGGI_GRAFICI = {
  a112: 12.1, doblo: 14, punto: 13.5, corsa: 13.7, p206: 13.3,
  clio: 13.9, williams: 13.3, v850: 13.8, polo: 13.4,
  ambulanza: 16.3, ax: 12.2, twingo: 12.2, sandero: 13.8,
};
function genCar(c) {
  const d = GEN_DATA[c.id];
  c.P.shiftK = c.shiftK || 1; c.P.hesK = c.hesK ?? 0.3;       // tempo di cambiata ed esitazione in apertura di gas
  c.P.tq = d.tq; c.sprite = Object.assign({ img: `img/${c.id}.png`, wheel: `img/${c.id}_wheel.png`, paint: `img/${c.id}_paint.png` }, d.sprite);
  // disegni ad alta definizione (strumenti/disegni_hd.py): accanto alla misura di sempre c'è quella a densità doppia (_hd)
  if (d.sprite.hd) Object.assign(c.sprite, { imgHd: `img/${c.id}_hd.png`, wheelHd: `img/${c.id}_wheel_hd.png`, paintHd: `img/${c.id}_paint_hd.png` });
  // versione tuning (disegno a parte, allineata alla normale con il margine off): la si vede col kit carrozzeria di Russian Kùstòm
  if (d.spriteT) {
    const t = `img/${c.id}_tuning`;
    c.spriteT = Object.assign({ img: t + '.png', wheel: t + '_wheel.png', paint: t + '_paint.png', imgHd: t + '_hd.png', wheelHd: t + '_wheel_hd.png', paintHd: t + '_paint_hd.png' }, d.spriteT);
    c.body = Object.assign({}, c.body || {}, { kit: { label: 'Kit carrozzeria', items: [
      { id: 'none', name: 'Di serie', price: 0 },
      { id: 'tuning', name: 'Kit completo: labbro, diffusore, minigonne, scarico laterale, prese d\'aria e spoiler', price: 1600 } ] } });
  }
  if (!d.sprite.fixed) c.sprite.wy = Math.round((d.sprite.wy + d.sprite.wr) * 10) / 10;   // dati vecchi: "wy" era il bordo alto della gomma (strumenti/ripara_ruote.py li porta al centro)
  const raggio = RAGGI_GRAFICI[c.id];
  if (raggio) {
    c.sprite.wrView = Math.min(c.sprite.wr, raggio);
    if (c.spriteT) c.spriteT.wrView = Math.min(c.spriteT.wr, raggio);
  }
  // auto fatte a mano: restano il loro scarico di serie, il catback e quello da gara, e in mezzo ci sono il terminale e lo scarico senza centrale
  if (!c.exTer && typeof suonoMix === 'function' && c.exStock) {
    const cb = GEN_EX[c.cyl >= 5 ? 'sport6' : 'sport4'];
    c.exTer = suonoMix(c.exStock, cb, 0.5); c.exCen = suonoMix(cb, GEN_EX.race, 0.5);
  }
  const S = (typeof SCHEDE !== 'undefined' && SCHEDE[c.id]) || null;      // scheda tecnica e personalità dei pezzi (schede.js)
  if (S) {
    c.scheda = S; c.mods = Object.assign({}, S.mods || {}, S.turboSerie ? { turboSerie: S.turboSerie } : {});
    if (c.mods.boost) c.boost = c.mods.boost.map((u) => u.kind === 'sc' ? KIT_SC(u.id, u.brand, u.name, u.bar, u.price, u.km, u.note) : KIT_T(u.id, u.brand, u.name, u.bar, u.a, u.b, u.price, u.km, u.note, u.badge));
  }
  c.tuning = genCatalog(c); c.presets = genPresets(c); c.params = genParams(c); c.body = c.body || {}; c.paint0 = 'orig';
  // frizione da corsa: regge sempre almeno 1,3 volte la coppia del motore preparato al massimo (coi turbo da 2 bar e la
  // maggiorazione non basta più tre volte quella di serie)
  if (typeof SupraSim !== 'undefined') try {
    const sel = {}; for (const k in c.tuning) sel[k] = c.tuning[k].items[c.tuning[k].items.length - 1].id;
    const s = new SupraSim(); s.setCar(Object.assign({}, c.P)); s.setTune(c.params(sel).sim);
    const it = c.tuning.clutch.items[c.tuning.clutch.items.length - 1];
    it.sim.clutch = Math.max(it.sim.clutch, Math.ceil(s.estimatePeak().nm * 1.3 / 10) * 10);
  } catch (err) { /* senza fisica (strumenti) resta tre volte quella di serie */ }
  return c;
}
// turbo e compressori aggiuntivi, condivisi
const KIT_SC = (id, brand, name, bar, price, km, note) => ({ id, brand, name, price, km, note, sim: { max: bar, a: 1800, b: 5500, up: 0.2, down: 0.5, twin: false }, dsp: { f0: 3200, f1: 9800, w: 0.06, wh: 0.06, damp: 2600, twin: 0, mani: 1 } });
const KIT_T = (id, brand, name, bar, a, b, price, km, note, badge) => ({ id, brand, name, price, km, note, sim: { max: bar, a, b, up: 0.42, down: 0.85, twin: false }, dsp: { f0: 2000, f1: 7400, w: 0.055, wh: 0.08, damp: 2300, twin: 0, mani: 1 }, look: badge ? { badge } : {} });
const GEN_CARS = [
  { id: 'r5', name: 'Renault 5 Turbo 2', short: 'R5 Turbo', make: 'Renault', tag: 'Renault 5 Turbo 2 · 1.4 turbo a motore centrale · trazione posteriore · 5 marce',
    voice: { pop: { f: 1.25, crack: 1.45, len: 0.8 }, mani: [0.5, 0.45, 0.45, 0.5], rf: -0.46, pulse: 0.82, rough: 0.3, bias: [1.04, 0.95, 1.02, 0.97], metal: 0.3, metalF: 2400, boomRpm: 3900, hiRpm: 6600, bov: { f0: 2600, sw: 1300, q: 0.9, g: 0.95, chirp: 0.45 } },
    shiftK: 1.2, hesK: 0.6, engine: 'C1J 1.4 turbo Garrett T3', mass: 970, driveW: 0.6, fwd: false, cyl: 4, exStock: GEN_EX.rally4, pitch: 0.9, mu: 1.08, ecuBrand: 'Renix', ecuMax: 1.0,
    P: { idle: 900, limiter: 6800, launchRpm: 4200, Ie: 0.12, mass: 970, r: 0.30, cd: 0.37, A: 1.85, mu: 1.08, cgH: 0.46, wb: 2.43, tank: 50, gears: [0, 3.364, 2.059, 1.381, 1.037, 0.861], rev: -3.18, fd: 3.889, clutchMax: 380 },
    turbo: { brand: 'Garrett', name: 'T3 originale (0,9 bar)', note: 'Il turbo da rally: sotto i 3000 giri dorme, poi arriva tutto insieme.', sim: { max: 0.9, a: 2400, b: 3400, up: 0.38, down: 0.8, twin: false }, dsp: { f0: 2300, f1: 8600, w: 0.07, wh: 0.11, damp: 2100, twin: 0, mani: 1 }, icHeat: 1.3 },
    boost: [KIT_T('t3_12', 'Garrett', 'T3 con wastegate a 1,2 bar', 1.2, 2500, 3500, 1400, 18, 'Più pressione sullo stesso turbo: +20 % con la centralina.'),
      KIT_T('t3t4', 'Garrett', 'T3/T4 ibrido (1,6 bar)', 1.6, 3000, 4200, 4200, 40, 'Il kit Gruppo B stradale: ritardo enorme, poi una catapulta. Servono centralina e intercooler.')],
    diff0: { name: 'Aperto, finale 3,889', note: 'Con il motore dietro la trazione è già buona.', diff: 'open' }, suspNote: 'Motore centrale: in partenza il peso è già sulle ruote motrici.' },
  { id: 'b2002', name: 'BMW 2002 Turbo', short: '2002 Turbo', make: 'BMW', tag: 'BMW 2002 Turbo · 2.0 turbo KKK · trazione posteriore · 4 marce',
    voice: { pop: { f: 1.0, crack: 0.9, len: 1.2, thump: 1.2 }, mani: [0.74, 0.64, 0.64, 0.74], rf: -0.3, pulse: 1.18, rough: 0.45, lope: 0.3, bias: [1.06, 0.93, 1.03, 0.96], boomRpm: 2800, hiRpm: 6200, bov: { v: 2, f0: 1500, sw: 500, q: 0.7, g: 0.9, chirp: 0 } },
    shiftK: 1.35, hesK: 0.9, engine: 'M10 2.0 turbo KKK', mass: 1080, driveW: 0.46, fwd: false, cyl: 4, exStock: GEN_EX.old4, pitch: 1.25, mu: 1.0, ecuBrand: 'Kugelfischer', ecuMax: 0.8,
    P: { idle: 900, limiter: 6400, launchRpm: 4000, Ie: 0.16, mass: 1080, r: 0.29, cd: 0.40, A: 1.85, mu: 1.0, cgH: 0.52, wb: 2.5, tank: 70, gears: [0, 3.764, 2.02, 1.32, 1.0], rev: -4.1, fd: 3.36, clutchMax: 380 },
    turbo: { brand: 'KKK', name: 'BLD originale (0,55 bar)', note: 'Il primo turbo europeo di serie: ritardo leggendario, poi 170 CV su un\'auto da 1080 kg.', sim: { max: 0.55, a: 3000, b: 4000, up: 0.55, down: 0.9, twin: false }, dsp: { f0: 1700, f1: 6400, w: 0.045, wh: 0.13, damp: 1800, twin: 0, mani: 1 }, icHeat: 1.6 },
    boost: [KIT_T('kkk09', 'KKK', 'BLD regolato a 0,9 bar', 0.9, 3000, 4000, 1200, 16, 'Wastegate ritarata: +25 %, ma il ritardo resta.'),
      KIT_T('t3', 'Garrett', 'T3 moderno (1,3 bar)', 1.3, 2600, 3700, 3600, 38, 'Turbo a cuscinetti con iniezione elettronica: risposta molto più pronta.')],
    gearbox: { brand0: 'Getrag', name0: '4 marce originale', note0: 'Quarta diretta: a 180 km/h sei già al limitatore.', items: [{ id: 'g245', brand: 'Getrag', name: '245 a 5 marce', note: 'La quinta di riposo e marce più vicine.', price: 1800, km: 12, gears: [0, 3.368, 2.16, 1.58, 1.241, 1.0] }] },
    diff0: { name: 'Autobloccante 40 % (di serie), finale 3,36', note: 'Il Turbo aveva già l\'autobloccante.', diff: 'torsen' }, suspNote: 'Molle morbide anni 70: in partenza il muso si alza tantissimo.' },
  { id: 'e30', name: 'BMW M3 E30', short: 'M3 E30', make: 'BMW', tag: 'BMW M3 E30 · S14 2.3 16V · trazione posteriore · Getrag 265 "dogleg"',
    voice: { pop: { f: 1.2, crack: 1.25, len: 0.9 }, mani: [0.55, 0.5, 0.5, 0.55], rf: -0.42, pulse: 0.78, rough: 0.12, lope: 0.18, howl: 0.75, howlF: 820, metal: 0.5, metalF: 3100, boomRpm: 3600, hiRpm: 7250 },
    shiftK: 1.1, hesK: 0.4, engine: 'S14 2.3 16V aspirato', mass: 1200, driveW: 0.47, fwd: false, cyl: 4, exStock: GEN_EX.bmw4, pitch: 0.95, mu: 1.05, ecuBrand: 'Bosch Motronic', inStock: { in: 1.8, roar: 2.0, wh: 1 },
    naNote: 'Quattro farfalle singole: grida fino a 7250 giri.',
    P: { idle: 880, limiter: 7250, launchRpm: 4500, Ie: 0.13, mass: 1200, r: 0.30, cd: 0.33, A: 1.9, mu: 1.05, cgH: 0.48, wb: 2.565, tank: 70, gears: [0, 3.72, 2.40, 1.77, 1.26, 1.00], rev: -4.23, fd: 3.25, clutchMax: 450 },
    turbo: null,
    boost: [KIT_SC('sc', 'Rotrex', 'Compressore centrifugo (0,5 bar)', 0.5, 4200, 30, 'Spinta che cresce coi giri come un aspirato più grosso: +35 % in alto, fischio da compressore.'),
      KIT_T('turbo', 'Garrett', 'Kit turbo GT28 (1,0 bar)', 1.0, 2900, 4100, 5200, 45, 'Pistoni bassi e turbo: il 2.3 da corsa arriva a 330 CV.', 'TURBO')],
    diff0: { name: 'Autobloccante 25 %, finale 3,25', note: 'Di serie sulla M3.', diff: 'torsen' } },
  { id: 'e36', name: 'BMW M3 E36', short: 'M3 E36', make: 'BMW', tag: 'BMW M3 E36 coupé · S50 3.0 sei in linea · trazione posteriore · 5 marce',
    voice: { pop: { f: 0.95, crack: 1.05, len: 1.05 }, mani: [0.5, 0.47, 0.45, 0.45, 0.47, 0.5], split: 0.12, rf: -0.36, pulse: 0.84, howl: 0.35, howlF: 950, metal: 0.8, metalF: 3400, boomRpm: 3400, hiRpm: 7200 },
    shiftK: 1.0, hesK: 0.25, engine: 'S50 3.0 aspirato', mass: 1460, driveW: 0.49, fwd: false, cyl: 6, exStock: GEN_EX.bmw6, pitch: 0.9, mu: 1.07, ecuBrand: 'Bosch Motronic',
    naNote: 'Sei in linea col VANOS: coppia piena da 3000 giri.',
    P: { idle: 800, limiter: 7200, launchRpm: 4000, Ie: 0.17, mass: 1460, r: 0.31, cd: 0.32, A: 2.0, mu: 1.07, cgH: 0.48, wb: 2.71, tank: 62, gears: [0, 4.20, 2.49, 1.66, 1.24, 1.00], rev: -3.89, fd: 3.15, clutchMax: 560 },
    turbo: null,
    boost: [KIT_SC('sc', 'ESS', 'Compressore ESS VT1 (0,5 bar)', 0.5, 5600, 30, 'Il kit più diffuso sulla E36: +35 %, guidabilità da serie.'),
      KIT_T('turbo', 'Precision', 'Kit turbo 6262 (1,0 bar)', 1.0, 2800, 4000, 6800, 45, 'Single turbo su collettore tubolare: oltre 500 CV.', 'TURBO')],
    diff0: { name: 'Autobloccante 25 %, finale 3,15', note: 'Di serie sulla M3.', diff: 'torsen' } },
  { id: 'e34', name: 'BMW M5 E34', short: 'M5 E34', make: 'BMW', tag: 'BMW M5 E34 · S38 3.6 sei in linea · trazione posteriore · 5 marce',
    voice: { pop: { f: 0.82, crack: 0.9, len: 1.3, thump: 1.3 }, mani: [0.64, 0.6, 0.57, 0.57, 0.6, 0.64], split: 0.16, rf: -0.4, pulse: 0.95, lope: 0.12, howl: 0.85, howlF: 690, metal: 0.55, metalF: 2900, boomRpm: 3000, hiRpm: 7000 },
    shiftK: 1.05, hesK: 0.3, engine: 'S38 3.6 aspirato', mass: 1670, driveW: 0.48, fwd: false, cyl: 6, exStock: GEN_EX.bmw6, pitch: 1.0, mu: 1.07, ecuBrand: 'Bosch Motronic', inStock: { in: 1.8, roar: 2.0, wh: 1 },
    naNote: 'Sei farfalle singole, figlio del motore della M1: 315 CV a 6900 giri.',
    P: { idle: 850, limiter: 7200, launchRpm: 4000, Ie: 0.18, mass: 1670, r: 0.31, cd: 0.32, A: 2.05, mu: 1.07, cgH: 0.5, wb: 2.76, tank: 90, gears: [0, 3.51, 2.08, 1.35, 1.00, 0.81], rev: -3.71, fd: 3.91, clutchMax: 620 },
    turbo: null,
    boost: [KIT_SC('sc', 'Vortech', 'Compressore centrifugo (0,5 bar)', 0.5, 6200, 30, 'La berlina diventa una catapulta: +35 %.'),
      KIT_T('turbo', 'Garrett', 'Biturbo GT30 (0,9 bar)', 0.9, 2800, 3900, 8200, 50, 'Due turbo sul sei in linea: 500 CV da quattro porte.', 'BITURBO')],
    diff0: { name: 'Autobloccante 25 %, finale 3,91', note: 'Di serie sulla M5.', diff: 'torsen' } },
];


// ---------------------------------------------------------------- il pacchetto di auto del giocatore (traffico e concessionaria)
Object.assign(GEN_DATA, {"a80": {"tq": [], "sprite": {"w": 199, "h": 69, "wy": 54.5, "wr": 13.9, "ax": [43.2, 157.9], "head": [188, 39], "tail": [7, 34, 5, 5], "ex": [6, 57], "hx": 114, "hy": -1, "refL": 21.7, "slots": {"st_door": [109, 42, 29, 11], "st_rear": [43, 33, 19, 9], "st_glass": [56, 13, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2}, "spriteT": {"w": 200, "h": 70, "wy": 55.5, "wr": 13.8, "ax": [44.2, 159], "head": [189, 41], "tail": [8, 34, 5, 5], "ex": [61, 62], "hx": 115, "hy": 0, "refL": 23, "slots": {"st_door": [110, 43, 29, 11], "st_rear": [44, 34, 19, 9], "st_glass": [57, 14, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2, "off": [1, 1]}}, "a3": {"tq": [], "sprite": {"w": 189, "h": 67, "wy": 52.4, "wr": 14, "ax": [37, 153.2], "head": [176, 36], "tail": [11, 30, 5, 5], "ex": [4, 56], "hx": 89, "hy": -1, "refL": 44.5, "slots": {"st_door": [103, 39, 28, 11], "st_rear": [37, 30, 19, 9], "st_glass": [47, 13, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2}, "spriteT": {"w": 193, "h": 69, "wy": 54.4, "wr": 14.1, "ax": [39, 155.2], "head": [177, 38], "tail": [13, 29, 5, 5], "ex": [18, 58], "hx": 91, "hy": 1, "refL": 44.7, "slots": {"st_door": [105, 41, 28, 11], "st_rear": [39, 32, 19, 9], "st_glass": [49, 15, 19, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [2, 2]}}, "a112": {"tq": [], "sprite": {"w": 144, "h": 70, "wy": 56, "wr": 13.7, "ax": [25, 114.7], "head": [138, 39], "tail": [9, 31, 5, 5], "ex": [5, 59], "hx": 70, "hy": -1, "refL": 53, "slots": {"st_door": [79, 43, 21, 10], "st_rear": [25, 34, 19, 9], "st_glass": [43, 13, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2}, "spriteT": {"w": 146, "h": 72, "wy": 58, "wr": 13.5, "ax": [27, 116.7], "head": [139, 40], "tail": [10, 34, 5, 5], "ex": [44, 63], "hx": 72, "hy": 1, "refL": 60.3, "slots": {"st_door": [81, 45, 21, 10], "st_rear": [27, 36, 19, 9], "st_glass": [45, 15, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2, "off": [2, 2]}}, "bus": {"tq": [], "sprite": {"w": 529, "h": 156, "wy": 132, "wr": 23.5, "ax": [132.6, 392.2], "head": [502, 103], "tail": [32, 84, 5, 5], "ex": [9, 137], "hx": 324, "hy": 26, "refL": 72.3, "slots": {"st_door": [290, 110, 79, 18], "st_rear": [132, 95, 32, 16], "st_glass": [152, 40, 32, 10]}, "ws": 25, "fixed": 1, "hd": 2}, "spriteT": {"w": 529, "h": 157, "wy": 132.9, "wr": 23.2, "ax": [133.7, 393.3], "head": [501, 104], "tail": [31, 85, 5, 5], "ex": [10, 143], "hx": 325, "hy": 27, "refL": 90.2, "slots": {"st_door": [291, 111, 79, 18], "st_rear": [133, 96, 32, 16], "st_glass": [153, 41, 32, 10]}, "ws": 25, "fixed": 1, "hd": 2, "off": [1, 1]}}, "doblo": {"tq": [], "sprite": {"w": 196, "h": 97, "wy": 80.7, "wr": 16, "ax": [32.7, 153.7], "head": [178, 64], "tail": [5, 39, 5, 5], "ex": [6, 83], "hx": 111, "hy": 2, "refL": 151.8, "slots": {"st_door": [107, 66, 29, 12], "st_rear": [32, 55, 22, 11], "st_glass": [55, 16, 22, 7]}, "ws": 18, "fixed": 1, "hd": 2}, "spriteT": {"w": 199, "h": 99, "wy": 82.7, "wr": 16.1, "ax": [34.7, 155.7], "head": [181, 67], "tail": [7, 41, 5, 5], "ex": [55, 90], "hx": 113, "hy": 4, "refL": 132.3, "slots": {"st_door": [109, 68, 29, 12], "st_rear": [34, 57, 22, 11], "st_glass": [57, 18, 22, 7]}, "ws": 18, "fixed": 1, "hd": 2, "off": [2, 2]}}, "panda": {"tq": [], "sprite": {"w": 155, "h": 79, "wy": 66.1, "wr": 13, "ax": [24.3, 125.5], "head": [145, 46], "tail": [7, 33, 5, 5], "ex": [5, 67], "hx": 77, "hy": 8, "refL": 152.7, "slots": {"st_door": [85, 54, 23, 10], "st_rear": [24, 46, 18, 9], "st_glass": [42, 22, 18, 5]}, "ws": 14, "fixed": 1, "hd": 2}, "spriteT": {"w": 157, "h": 81, "wy": 68.1, "wr": 13, "ax": [26.3, 127.5], "head": [147, 48], "tail": [9, 30, 5, 5], "ex": [9, 72], "hx": 79, "hy": 10, "refL": 145.8, "slots": {"st_door": [87, 56, 23, 10], "st_rear": [26, 48, 18, 9], "st_glass": [44, 24, 18, 5]}, "ws": 14, "fixed": 1, "hd": 2, "off": [2, 2]}}, "punto": {"tq": [], "sprite": {"w": 170, "h": 80, "wy": 65.2, "wr": 15, "ax": [25.2, 135.7], "head": [157, 45], "tail": [10, 23, 5, 5], "ex": [6, 66], "hx": 108, "hy": 5, "refL": 81, "slots": {"st_door": [93, 51, 25, 12], "st_rear": [25, 41, 21, 10], "st_glass": [62, 19, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2}, "spriteT": {"w": 172, "h": 82, "wy": 67.2, "wr": 14.7, "ax": [27.2, 137.6], "head": [158, 47], "tail": [11, 25, 5, 5], "ex": [49, 72.5], "hx": 110, "hy": 7, "refL": 95.3, "slots": {"st_door": [95, 53, 25, 12], "st_rear": [27, 43, 21, 10], "st_glass": [64, 21, 21, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [2, 2]}}, "golf": {"tq": [], "sprite": {"w": 176, "h": 63, "wy": 48.8, "wr": 13.6, "ax": [29.4, 135], "head": [171, 33], "tail": [4, 25, 5, 5], "ex": [8, 50], "hx": 102, "hy": -7, "refL": 47.2, "slots": {"st_door": [96, 36, 26, 10], "st_rear": [29, 27, 19, 9], "st_glass": [50, 7, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2}, "spriteT": {"w": 178, "h": 68, "wy": 51.8, "wr": 14.2, "wk": 0.91, "ax": [32.4, 138], "head": [174, 38], "tail": [6, 30, 5, 5], "ex": [48, 59], "hx": 105, "hy": -4, "refL": 56.3, "slots": {"st_door": [99, 39, 26, 10], "st_rear": [32, 30, 19, 9], "st_glass": [53, 10, 19, 6]}, "ws": 17, "fixed": 1, "hd": 2, "off": [3, 3]}}, "corsa": {"tq": [], "sprite": {"w": 179, "h": 83, "wy": 67.7, "wr": 15.5, "ax": [29.6, 140], "head": [165, 54], "tail": [11, 34, 5, 5], "ex": [7, 70], "hx": 103, "hy": 7, "refL": 204.7, "slots": {"st_door": [98, 53, 26, 12], "st_rear": [29, 43, 21, 10], "st_glass": [48, 21, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2}, "spriteT": {"w": 181, "h": 86, "wy": 69.7, "wr": 15.8, "ax": [31.6, 142], "head": [167, 57], "tail": [12, 38, 5, 5], "ex": [13, 76.5], "hx": 105, "hy": 9, "refL": 218, "slots": {"st_door": [100, 55, 26, 12], "st_rear": [31, 45, 21, 10], "st_glass": [50, 23, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2, "off": [2, 2]}}, "p205": {"tq": [], "sprite": {"w": 166, "h": 66, "wy": 52.2, "wr": 13.4, "ax": [27.4, 133.9], "head": [157, 39], "tail": [3, 34, 5, 5], "ex": [4, 53], "hx": 95, "hy": -3, "refL": 33.7, "slots": {"st_door": [91, 40, 24, 10], "st_rear": [27, 31, 18, 9], "st_glass": [47, 11, 18, 6]}, "ws": 15, "fixed": 1, "hd": 2}, "spriteT": {"w": 167, "h": 66, "wy": 53.2, "wr": 12.9, "ax": [28.4, 134.9], "head": [158, 40], "tail": [5, 31, 5, 5], "ex": [9, 57], "hx": 96, "hy": -2, "refL": 36, "slots": {"st_door": [92, 41, 24, 10], "st_rear": [28, 32, 18, 9], "st_glass": [48, 12, 18, 6]}, "ws": 14, "fixed": 1, "hd": 2, "off": [1, 1]}}, "p206": {"tq": [], "sprite": {"w": 174, "h": 72, "wy": 57.5, "wr": 14.6, "ax": [28.6, 136], "head": [161, 43], "tail": [9, 29, 5, 5], "ex": [5, 60], "hx": 99, "hy": 0, "refL": 46.3, "slots": {"st_door": [95, 44, 26, 11], "st_rear": [28, 34, 20, 10], "st_glass": [51, 14, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2}, "spriteT": {"w": 176, "h": 74, "wy": 59.5, "wr": 14.4, "ax": [30.6, 138], "head": [163, 45], "tail": [11, 31, 5, 5], "ex": [12, 64.5], "hx": 101, "hy": 2, "refL": 50.8, "slots": {"st_door": [97, 46, 26, 11], "st_rear": [30, 36, 20, 10], "st_glass": [53, 16, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [2, 2]}}, "p308": {"tq": [], "sprite": {"w": 186, "h": 80, "wy": 64.8, "wr": 15, "ax": [30.3, 145.6], "head": [171, 47], "tail": [9, 33, 5, 5], "ex": [6, 67], "hx": 103, "hy": 3, "refL": 46.7, "slots": {"st_door": [102, 51, 27, 12], "st_rear": [30, 41, 21, 10], "st_glass": [50, 17, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2}, "spriteT": {"w": 188, "h": 82, "wy": 66.8, "wr": 15.5, "ax": [32.3, 147.6], "head": [172, 49], "tail": [11, 35, 5, 5], "ex": [13, 72.5], "hx": 105, "hy": 5, "refL": 46.3, "slots": {"st_door": [104, 53, 27, 12], "st_rear": [32, 43, 21, 10], "st_glass": [52, 19, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2, "off": [2, 2]}}, "clio": {"tq": [], "sprite": {"w": 177, "h": 81, "wy": 65.4, "wr": 15.1, "ax": [28.3, 142.3], "head": [162, 44], "tail": [8, 33, 5, 5], "ex": [5, 68], "hx": 99, "hy": 3, "refL": 58.5, "slots": {"st_door": [97, 51, 26, 12], "st_rear": [28, 42, 21, 10], "st_glass": [47, 17, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2}, "spriteT": {"w": 179, "h": 83, "wy": 67.4, "wr": 15, "ax": [30.3, 144.3], "head": [163, 46], "tail": [11, 34, 5, 5], "ex": [11, 73], "hx": 101, "hy": 5, "refL": 72, "slots": {"st_door": [99, 53, 26, 12], "st_rear": [30, 44, 21, 10], "st_glass": [49, 19, 21, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [2, 2]}}, "williams": {"tq": [], "sprite": {"w": 170, "h": 76, "wy": 61.4, "wr": 14.7, "ax": [26.7, 135.4], "head": [160, 45], "tail": [4, 40, 5, 5], "ex": [5, 65], "hx": 96, "hy": 2, "refL": 33.2, "slots": {"st_door": [93, 48, 25, 11], "st_rear": [26, 38, 20, 10], "st_glass": [48, 16, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2}, "spriteT": {"w": 173, "h": 78, "wy": 63.4, "wr": 14.7, "ax": [28.7, 137.3], "head": [162, 47], "tail": [6, 41, 5, 5], "ex": [47.5, 69.5], "hx": 98, "hy": 4, "refL": 29, "slots": {"st_door": [95, 50, 25, 11], "st_rear": [28, 40, 20, 10], "st_glass": [50, 18, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [2, 2]}}, "taxi": {"tq": [], "sprite": {"w": 200, "h": 71, "wy": 56.8, "wr": 14, "ax": [43.9, 162.7], "head": [185, 41], "tail": [9, 42, 5, 5], "ex": [6, 60], "hx": 101, "hy": 4, "refL": 133.5, "slots": {"st_door": [110, 44, 30, 11], "st_rear": [43, 35, 19, 9], "st_glass": [71, 18, 19, 6]}, "ws": 16, "fixed": 1, "hd": 2}, "spriteT": {"w": 201, "h": 72, "wy": 57.8, "wr": 13.8, "ax": [44.9, 163.7], "head": [185, 42], "tail": [10, 40, 5, 5], "ex": [21, 63.5], "hx": 102, "hy": 5, "refL": 125.2, "slots": {"st_door": [111, 45, 30, 11], "st_rear": [44, 36, 19, 9], "st_glass": [72, 19, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2, "off": [1, 1]}}, "v850": {"tq": [], "sprite": {"w": 215, "h": 70, "wy": 53.7, "wr": 16.4, "ax": [51.4, 168.4], "head": [199, 38], "tail": [7, 21, 5, 5], "ex": [4, 59], "hx": 121, "hy": -4, "refL": 28.7, "slots": {"st_door": [118, 38, 32, 13], "st_rear": [51, 28, 22, 11], "st_glass": [61, 10, 22, 7]}, "ws": 18, "fixed": 1, "hd": 2}, "spriteT": {"w": 215, "h": 70, "wy": 55.7, "wr": 13.9, "ax": [53.4, 170.5], "head": [199, 40], "tail": [10, 22, 5, 5], "ex": [72, 63.5], "hx": 123, "hy": -2, "refL": 29.7, "slots": {"st_door": [120, 40, 32, 13], "st_rear": [53, 30, 22, 11], "st_glass": [63, 12, 22, 7]}, "ws": 15, "fixed": 1, "hd": 2, "off": [2, 2]}}, "polo": {"tq": [], "sprite": {"w": 175, "h": 81, "wy": 65.6, "wr": 14.9, "ax": [30.5, 139.1], "head": [163, 49], "tail": [8, 35, 5, 5], "ex": [4, 67], "hx": 99, "hy": 2, "refL": 99.3, "slots": {"st_door": [96, 52, 26, 11], "st_rear": [30, 42, 20, 10], "st_glass": [49, 16, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2}, "spriteT": {"w": 178, "h": 82, "wy": 66.6, "wr": 14.7, "ax": [31.5, 140.2], "head": [164, 51], "tail": [10, 36, 5, 5], "ex": [49.5, 72.5], "hx": 100, "hy": 3, "refL": 110.7, "slots": {"st_door": [97, 53, 26, 11], "st_rear": [31, 43, 20, 10], "st_glass": [50, 17, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [1, 1]}}, "van": {"tq": [], "sprite": {"w": 192, "h": 94, "wy": 78.1, "wr": 15.3, "ax": [33.6, 152.4], "head": [177, 56], "tail": [6, 41, 5, 5], "ex": [5, 80], "hx": 108, "hy": 0, "refL": 178.5, "slots": {"st_door": [105, 64, 28, 12], "st_rear": [33, 54, 21, 10], "st_glass": [52, 14, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2}, "spriteT": {"w": 192, "h": 95, "wy": 79.1, "wr": 15.2, "ax": [34.6, 153.4], "head": [177, 57], "tail": [7, 41, 5, 5], "ex": [53, 84.5], "hx": 109, "hy": 1, "refL": 208.8, "slots": {"st_door": [106, 65, 28, 12], "st_rear": [34, 55, 21, 10], "st_glass": [53, 15, 21, 6]}, "ws": 17, "fixed": 1, "hd": 2, "off": [1, 1]}}, "ambulanza": {"tq": [], "sprite": {"w": 267, "h": 131, "wy": 111.5, "wr": 19.4, "ax": [55, 216.5], "head": [245, 84], "tail": [14, 75, 5, 5], "ex": [5, 113], "hx": 142, "hy": -2, "refL": 173.3, "slots": {"st_door": [146, 94, 40, 15], "st_rear": [54, 81, 27, 13], "st_glass": [66, 12, 27, 8]}, "ws": 21, "fixed": 1, "hd": 2}, "spriteT": {"w": 268, "h": 132, "wy": 112.6, "wr": 19.1, "ax": [56, 217.5], "head": [246, 85], "tail": [14, 77, 5, 5], "ex": [6, 120], "hx": 143, "hy": -1, "refL": 172.2, "slots": {"st_door": [147, 95, 40, 15], "st_rear": [55, 82, 27, 13], "st_glass": [67, 13, 27, 8]}, "ws": 21, "fixed": 1, "hd": 2, "off": [1, 1]}}, "polizia": {"tq": [], "sprite": {"w": 192, "h": 77, "wy": 62.1, "wr": 15, "ax": [36.3, 151.6], "head": [178, 50], "tail": [8, 34, 5, 5], "ex": [6, 65], "hx": 106, "hy": -6, "refL": 103.2, "slots": {"st_door": [105, 48, 28, 11], "st_rear": [36, 38, 20, 10], "st_glass": [53, 8, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2}, "spriteT": {"w": 194, "h": 78, "wy": 63.1, "wr": 14.9, "ax": [37.3, 152.6], "head": [179, 51], "tail": [9, 35, 5, 5], "ex": [18, 69.5], "hx": 107, "hy": -5, "refL": 113.7, "slots": {"st_door": [106, 49, 28, 11], "st_rear": [37, 39, 20, 10], "st_glass": [54, 9, 20, 6]}, "ws": 16, "fixed": 1, "hd": 2, "off": [1, 1]}}, "panda141": {"tq": [], "sprite": {"w": 156, "h": 69, "wy": 56.6, "wr": 12.4, "ax": [30.4, 125.4], "head": [147, 38], "tail": [6, 32, 5, 5], "ex": [8, 56], "hx": 73, "hy": -1, "refL": 168.5, "slots": {"st_door": [85, 45, 23, 9], "st_rear": [30, 37, 17, 8], "st_glass": [45, 13, 17, 5]}, "ws": 14, "fixed": 1, "hd": 2}}, "ax": {"tq": [], "sprite": {"w": 165, "h": 67, "wy": 53.3, "wr": 13.9, "ax": [29.7, 130.3], "head": [152, 34], "tail": [7, 26, 5, 5], "ex": [11, 53], "hx": 76, "hy": -3, "refL": 154.7, "slots": {"st_door": [90, 40, 24, 11], "st_rear": [29, 31, 19, 9], "st_glass": [45, 11, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2}}, "twingo": {"tq": [], "sprite": {"w": 156, "h": 74, "wy": 60.0, "wr": 13.4, "ax": [25.6, 128.8], "head": [146, 40], "tail": [6, 32, 5, 5], "ex": [9, 62], "hx": 87, "hy": -6, "refL": 145.0, "slots": {"st_door": [85, 47, 23, 10], "st_rear": [25, 39, 18, 9], "st_glass": [43, 8, 18, 6]}, "ws": 15, "fixed": 1, "hd": 2}}, "sandero": {"tq": [], "sprite": {"w": 177, "h": 81, "wy": 65.3, "wr": 15.6, "ax": [29.6, 143.5], "head": [168, 44], "tail": [8, 34, 5, 5], "ex": [6, 67], "hx": 101, "hy": 3, "refL": 65.2, "slots": {"st_door": [97, 51, 26, 12], "st_rear": [29, 41, 21, 10], "st_glass": [50, 17, 21, 7]}, "ws": 17, "fixed": 1, "hd": 2}}, "aygo": {"tq": [], "sprite": {"w": 159, "h": 65, "wy": 51.5, "wr": 13.2, "ax": [24.5, 127.5], "head": [147, 35], "tail": [10, 29, 5, 5], "ex": [9, 53], "hx": 83, "hy": -3, "refL": 56.7, "slots": {"st_door": [87, 39, 23, 10], "st_rear": [24, 30, 18, 9], "st_glass": [54, 11, 18, 5]}, "ws": 15, "fixed": 1, "hd": 2}}});

// (25/11, v0.164) Fiat Uno Turbo i.e. e Punto prima serie dai disegni del proprietario (strumenti/disegni_hd.py)
Object.assign(GEN_DATA, {"uno": {"tq": [], "sprite": {"w": 162, "h": 72, "wy": 59.1, "wr": 12.4, "ax": [28.4, 132.3], "head": [155, 42], "tail": [5, 41, 5, 5], "ex": [3, 62], "hx": 73, "hy": 4, "refL": 50.8, "slots": {"st_door": [89, 47, 24, 9], "st_rear": [28, 39, 17, 8], "st_glass": [45, 18, 17, 5]}, "ws": 14, "fixed": 1, "hd": 2}}, "punto1": {"tq": [], "sprite": {"w": 160, "h": 78, "wy": 63.9, "wr": 13.6, "ax": [22.4, 130.2], "head": [151, 44], "tail": [9, 24, 5, 5], "ex": [5, 63], "hx": 93, "hy": 4, "refL": 71.8, "slots": {"st_door": [88, 51, 24, 10], "st_rear": [22, 42, 19, 9], "st_glass": [47, 18, 19, 6]}, "ws": 15, "fixed": 1, "hd": 2}}});
// (29/11, v0.205) l'auto di Babbo Natale (id «slitta», nato con la v0.204): Datsun 510 station natalizia, disegno del proprietario, solo nelle valigette (leggendario, molto rara)
Object.assign(GEN_DATA, {"puntobr": {"tq": [], "sprite": {"w": 167, "h": 74, "wy": 60.2, "wr": 13.5, "ax": [27.8, 135.6], "head": [157, 46], "tail": [11, 23, 5, 5], "ex": [4, 65], "hx": 95, "hy": 3, "refL": 63.3, "slots": {"st_door": [91, 48, 25, 10], "st_rear": [27, 39, 18, 9], "st_glass": [49, 17, 18, 6]}, "ws": 15, "fixed": 1, "hd": 2}}});   // (30/11, v0.222) la Punto 75 in versione brasiliana
Object.assign(GEN_DATA, {"slitta": {"tq": [], "sprite": {"w": 175, "h": 79, "wy": 65.9, "wr": 13.2, "ax": [41.3, 147.8], "head": [169, 53], "tail": [10, 37, 5, 5], "ex": [7, 67], "hx": 79, "hy": 14, "refL": 42.0, "slots": {"st_door": [96, 54, 26, 10], "st_rear": [41, 45, 18, 9], "st_glass": [45, 28, 18, 5]}, "ws": 15, "fixed": 1, "hd": 2}}});

// Peugeot 106 Rallye prima serie: sprite a 44 px/m, ruote 175/60 R14 disegnate a parte.
GEN_DATA.p106 = { tq: [], sprite: {
  w: 159, h: 64, wy: 50, wr: 12.44, ax: [26, 130.94], ws: 14, fixed: 1, hd: 2,
  head: [151, 36], tail: [5, 28, 7, 7], ex: [5.1, 53.35], hx: 84, hy: 0, refL: 219,
  slots: { st_door: [83, 40, 22, 8], st_rear: [28, 29, 13, 6], st_glass: [40, 14, 14, 4] },
  brakes: { front: 247, rearDrum: 180 },
} };

// Sporting: sprite HD originale, passo di 2,20 m e ruote separate.
GEN_DATA.cinquecento = { tq: [], sprite: {"w": 144, "h": 74, "wy": 61.2, "wr": 12.8, "ax": [21.8, 118.6], "head": [137.6, 42.6], "tail": [1.5, 42.5, 4, 3], "ex": [5.0, 62.0], "hx": 69, "hy": 5, "refL": 68.8, "slots": {"st_door": [72, 42, 18, 8], "st_rear": [18, 39, 12, 7], "st_glass": [30, 15, 12, 4]}, "ws": 14, "fixed": 1, "hd": 2, "brakes": {"front": 240, "rearDrum": 185}} };

// (09/12, v0.321) sei auto dagli sprite fatti da Codex per il proprietario (ramo sprite-6-auto): carrozzeria coi passaruota vuoti,
// ruota a parte e maschera della vernice, normale e a densità doppia. Ruote misurate sui passaruota del disegno HD: centro del
// cerchio dell'arco (le ruote ci stanno concentriche, gioco uguale tutto intorno) e raggio della gomma disegnata; passo a 43,5-44 px/m
// come le altre auto del gioco.
Object.assign(GEN_DATA, {
  delta: { tq: [], sprite: {"w": 176, "h": 75, "wy": 56.0, "wr": 15.75, "ax": [33.25, 141.25], "head": [167, 38], "tail": [4, 28, 5, 12], "ex": [6, 58], "hx": 92, "hy": 2, "refL": 45, "slots": {"st_door": [88, 40, 24, 8], "st_rear": [28, 34, 16, 7], "st_glass": [60, 13, 14, 4]}, "ws": 17, "fixed": 1, "hd": 2, "noPinza": 1} },
  escort: { tq: [], sprite: {"w": 180, "h": 76, "wy": 57.1, "wr": 15.25, "ax": [35.2, 145.55], "head": [169, 38], "tail": [6, 26, 5, 9], "ex": [8, 58], "hx": 89, "hy": 1, "refL": 125, "slots": {"st_door": [86, 40, 24, 8], "st_rear": [30, 34, 14, 6], "st_glass": [48, 15, 14, 4]}, "ws": 17, "fixed": 1, "hd": 2, "noPinza": 1} },
  escortrs: { tq: [], sprite: {"w": 185, "h": 76, "wy": 57.25, "wr": 15.5, "ax": [38.95, 151.3], "head": [174, 40], "tail": [6, 26, 5, 10], "ex": [6, 60], "hx": 91, "hy": 2, "refL": 58, "slots": {"st_door": [90, 42, 24, 8], "st_rear": [30, 36, 14, 6], "st_glass": [56, 15, 12, 4]}, "ws": 17, "fixed": 1, "hd": 2, "noPinza": 1} },
  fabiars: { tq: [], sprite: {"w": 174, "h": 87, "wy": 67.9, "wr": 15.75, "ax": [31.05, 138.65], "head": [163, 48], "tail": [7, 38, 5, 13], "ex": [8, 72], "hx": 96, "hy": 12, "refL": 60, "slots": {"st_door": [90, 54, 24, 8], "st_rear": [26, 46, 14, 6], "st_glass": [48, 26, 12, 4]}, "ws": 17, "fixed": 1, "hd": 2, "noPinza": 1} },
  impreza: { tq: [], sprite: {"w": 193, "h": 76, "wy": 55.65, "wr": 16.25, "ax": [43.3, 153.3], "head": [180, 38], "tail": [6, 28, 9, 9], "ex": [6, 60], "hx": 96, "hy": 0, "refL": 55, "slots": {"st_door": [92, 42, 24, 8], "st_rear": [32, 36, 14, 6], "st_glass": [60, 14, 14, 4]}, "ws": 18, "fixed": 1, "hd": 2, "noPinza": 1} },
  octaviars: { tq: [], sprite: {"w": 196, "h": 80, "wy": 60.6, "wr": 15.0, "ax": [47.45, 158.7], "head": [186, 45], "tail": [6, 32, 5, 12], "ex": [8, 64], "hx": 113, "hy": 8, "refL": 52, "slots": {"st_door": [110, 48, 24, 8], "st_rear": [34, 40, 14, 6], "st_glass": [74, 20, 14, 4]}, "ws": 17, "fixed": 1, "hd": 2, "noPinza": 1} },
});

// coppia indicata da potenza e coppia vere (le perdite interne del modello si aggiungono, così i numeri netti tornano)
function genTq(hp, rpmHp, nm, rpmNm, lim) {
  const fr = (r) => 16 + 0.0035 * r + 0.9e-6 * r * r, nHp = hp * 7023 / rpmHp, out = [];
  for (let r = 0; r <= 7500; r += 500) {
    let t;
    if (r <= rpmNm) t = nm * (0.55 + 0.45 * Math.min(1, r / Math.max(1, rpmNm)));
    else if (r <= rpmHp) t = nm + (nHp - nm) * (r - rpmNm) / Math.max(1, rpmHp - rpmNm);
    else t = nHp * Math.max(0.35, 1 - (r - rpmHp) / Math.max(800, (lim + 900 - rpmHp)) * 0.55);
    out.push([r, Math.round(t + fr(r))]);
  }
  return out;
}
const G5 = [0, 3.55, 1.95, 1.32, 1.03, 0.82], G6 = [0, 3.77, 2.12, 1.36, 1.03, 0.81, 0.65];
// [id, nome, nome corto, marca, motore, kg, trazione anteriore, cilindri, CV, giri CV, Nm, giri Nm, limitatore, minimo, marce, finale, raggio ruota, cd, area, prezzo, km, diesel]
const GEN_NEW = [
  ['a80', 'Audi 80 Avant 2.0', 'Audi 80', 'Audi', '2.0 aspirato', 1250, true, 4, 115, 5400, 168, 3200, 6300, 800, G5, 4.1, 0.30, 0.33, 2.0, 4500, 0],
  ['a3', 'Audi A3 Sportback 1.5 TFSI', 'A3', 'Audi', '1.5 TFSI turbo', 1300, true, 4, 150, 5000, 250, 2000, 6200, 750, G6, 3.6, 0.315, 0.30, 2.15, 30000, 60],
  ['a112', 'Autobianchi A112 Abarth', 'A112', 'Autobianchi', '1050 Abarth', 700, true, 4, 70, 6600, 86, 4200, 7000, 900, [0, 3.58, 2.24, 1.48, 1.04, 0.86], 4.07, 0.27, 0.40, 1.6, 14000, 40],
  ['bus', 'Autobus urbano', 'Autobus', 'Autobus', '9 litri turbodiesel', 11500, false, 6, 300, 2000, 1250, 1100, 2300, 600, [0, 3.4, 1.9, 1.4, 1.0, 0.75, 0.65], 5.4, 0.5, 0.65, 8.5, 60000, 300, 1],
  ['doblo', 'Fiat Doblò 1.6 Multijet', 'Doblò', 'Fiat', '1.6 Multijet', 1500, true, 4, 105, 4000, 290, 1500, 4800, 780, G6, 3.8, 0.31, 0.35, 2.9, 22000, 50, 1],
  ['panda', 'Fiat Panda 1.2', 'Panda', 'Fiat', '1.2 8V', 940, true, 4, 69, 5500, 102, 3000, 6300, 800, G5, 4.07, 0.28, 0.32, 2.1, 13500, 0],
  ['punto', 'Fiat Grande Punto 1.4', 'Punto', 'Fiat', '1.4 8V', 1100, true, 4, 77, 6000, 115, 3000, 6500, 800, G5, 3.9, 0.29, 0.33, 2.1, 14000, 0],
  ['golf', 'Volkswagen Golf GTI', 'Golf GTI', 'Volkswagen', '1.8 GTI', 860, true, 4, 112, 5800, 157, 3500, 6800, 850, G5, 3.9, 0.28, 0.42, 1.8, 15000, 80],
  ['corsa', 'Opel Corsa 1.2', 'Corsa', 'Opel', '1.2 16V', 1100, true, 4, 70, 5600, 115, 4000, 6400, 800, G5, 3.9, 0.29, 0.33, 2.1, 15500, 0],
  ['cinquecento', 'Fiat Cinquecento Sporting', 'Cinquecento Sporting', 'Fiat', 'FIRE 1.1 8V aspirato', 735, true, 4, 54, 5500, 86, 3250, 6500, 850, G5, 3.867, 0.275, 0.33, 1.82, 3600, 10],
  ['p106', 'Peugeot 106 Rallye 1.3', '106 Rallye', 'Peugeot', 'TU2J2 1.3 8V aspirato', 810, true, 4, 98, 7200, 106, 5400, 7400, 900, G5, 59 / 13, 0.274, 0.34, 1.77, 8500, 25],
  ['p205', 'Peugeot 205 GTI 1.9', '205 GTI', 'Peugeot', '1.9 GTI', 880, true, 4, 130, 6000, 164, 4750, 6900, 850, G5, 4.06, 0.28, 0.35, 1.75, 19000, 120],
  ['p206', 'Peugeot 206 GTI 2.0', '206 GTI', 'Peugeot', '2.0 16V', 1100, true, 4, 136, 6000, 190, 4100, 6800, 800, G5, 4.0, 0.30, 0.33, 2.0, 6500, 40],
  ['p308', 'Peugeot 308 1.2 PureTech', '308', 'Peugeot', '1.2 PureTech turbo (3 cilindri)', 1200, true, 3, 130, 5500, 230, 1750, 6000, 750, G6, 3.6, 0.31, 0.29, 2.2, 25000, 60],
  ['clio', 'Renault Clio 0.9 TCe', 'Clio', 'Renault', '0.9 TCe turbo (3 cilindri)', 1050, true, 3, 90, 5250, 140, 2500, 6200, 780, G5, 4.0, 0.30, 0.32, 2.1, 17000, 20],
  ['williams', 'Renault Clio Williams', 'Williams', 'Renault', '2.0 16V F7R', 990, true, 4, 150, 6100, 175, 4500, 6800, 850, G5, 4.07, 0.29, 0.34, 1.9, 25000, 150],
  ['taxi', 'Taxi 2.0 diesel', 'Taxi', 'Taxi', '2.0 turbodiesel', 1450, true, 4, 150, 4000, 340, 1750, 4800, 780, G6, 3.4, 0.31, 0.29, 2.2, 9000, 30, 1],
  ['v850', 'Volvo 850 R', '850 R', 'Volvo', '2.3 cinque cilindri turbo', 1520, true, 5, 250, 5400, 350, 2500, 6500, 800, G5, 3.6, 0.31, 0.33, 2.1, 16000, 120],
  ['polo', 'Volkswagen Polo 1.0', 'Polo', 'Volkswagen', '1.0 MPI (3 cilindri)', 1080, true, 3, 75, 6200, 95, 3000, 6500, 800, G5, 3.9, 0.29, 0.32, 2.1, 17500, 0],
  ['van', 'Furgone 1.5 dCi', 'Furgone', 'Furgone', '1.5 dCi', 1400, true, 4, 90, 4000, 200, 1750, 4600, 780, G5, 4.0, 0.31, 0.36, 3.0, 24000, 60, 1],
  ['ambulanza', 'Ambulanza 2.1 CDI', 'Ambulanza', 'Ambulanza', '2.1 CDI', 2900, false, 4, 163, 3800, 360, 1400, 4500, 750, G6, 3.9, 0.35, 0.40, 4.5, 25000, 200, 1],
  // le auto «iniziali» (22/11, disegni del proprietario): vecchie e piccole, costano poco e si trovano da subito
  ['panda141', 'Fiat Panda 1000 Fire', 'Panda 141', 'Fiat', '1000 Fire 8V', 740, true, 4, 45, 5000, 80, 2750, 5800, 850, G5, 3.9, 0.27, 0.41, 1.8, 3000, 0],
  ['ax', 'Citroën AX 1.1', 'AX', 'Citroën', '1.1 TU1 8V', 695, true, 4, 60, 6200, 89, 3800, 6600, 850, G5, 4.06, 0.265, 0.31, 1.75, 3500, 0],
  ['twingo', 'Renault Twingo 1.2', 'Twingo', 'Renault', '1.2 8V', 790, true, 4, 58, 5250, 93, 2500, 6000, 800, G5, 4.07, 0.27, 0.35, 1.95, 4500, 0],
  ['sandero', 'Dacia Sandero 1.2 16V', 'Sandero', 'Dacia', '1.2 16V', 1020, true, 4, 75, 5500, 107, 4250, 6200, 800, G5, 4.21, 0.30, 0.36, 2.15, 10500, 10],
  ['aygo', 'Toyota Aygo 1.0 VVT-i', 'Aygo', 'Toyota', '1.0 VVT-i (3 cilindri)', 840, true, 3, 69, 6000, 95, 4300, 6600, 800, G5, 4.24, 0.28, 0.30, 2.05, 9500, 10],
  // (25/11, v0.164) Uno Turbo i.e. prima serie: CV e Nm qui sono quelli SENZA pressione (71,5 e 100); il turbo IHI vero (0,6 bar,
  // sotto) li porta ai 105 CV a 5750 e 147 Nm a 3200 della scheda. Punto 75 prima serie 3 porte: il 1.2 8V da 73 CV
  ['uno', 'Fiat Uno Turbo i.e.', 'Uno Turbo', 'Fiat', '1.3 turbo i.e. IHI', 845, true, 4, 71.5, 5750, 100, 3200, 6300, 850, G5, 3.353, 0.262, 0.34, 1.83, 16000, 90],
  // (30/11, v0.222) Punto 75 in versione speciale brasiliana (disegno di Nico): parafanghi allargati coi rivetti, assetto basso, cerchi da 15
  // con le pinze gialle, roll-bar e impianto audio dietro (due posti). Il 1.2 Fire 8V preparato e mappato a etanolo, come in Brasile:
  // 84 CV a 6300 e 112 Nm a 4300 (la 75 di serie: 73 CV e 106 Nm), limitatore a 6900, 880 kg con roll-bar e casse. Preparazione inventata.
  ['puntobr', 'Fiat Punto 75 Brasil', 'Punto Brasil', 'Fiat', '1.2 8V a etanolo', 880, true, 4, 84, 6300, 112, 4300, 6900, 850, G5, 3.733, 0.288, 0.32, 1.92, 9500, 35],
  ['punto1', 'Fiat Punto 75 (prima serie)', 'Punto 75', 'Fiat', '1.2 8V', 860, true, 4, 73, 6000, 106, 4000, 6500, 800, G5, 3.733, 0.276, 0.30, 1.92, 4500, 5],
  // (29/11, v0.205) l'auto di Babbo Natale: Datsun 510 station (Bluebird 1600 Estate) col L16 a due carburatori, 96 CV SAE a 5600 e
  // 136 Nm a 3600, 4 marce, trazione dietro, ~1000 kg. Non si vende da nessuna parte: esce solo dalle valigette (CASE_SLITTA in valigette.js)
  ['slitta', 'Datsun 510 Station di Babbo Natale', 'Datsun 510', 'Datsun', '1.6 L16 monoalbero', 1000, false, 4, 96, 5600, 136, 3600, 6200, 800, [0, 3.382, 2.013, 1.312, 1.0], 3.889, 0.288, 0.43, 1.85, 40000, 0],
  // (09/12, v0.321) dagli sprite di Codex. Le turbo hanno la spinta dentro la curva (turboSerie in schede.js), come la 850 R.
  // Integrali (Delta, Escort Cosworth, Impreza 22B): qui «false» = non anteriore; la trazione integrale la mette c.awd più sotto
  ['delta', 'Lancia Delta HF Integrale Evoluzione', 'Delta Integrale', 'Lancia', '2.0 16V turbo', 1340, false, 4, 210, 5750, 300, 3500, 6500, 900, G5, 3.111, 0.29, 0.37, 1.95, 32000, 160],
  ['escort', 'Ford Escort 1.6i', 'Escort', 'Ford', '1.6 CVH EFi', 1000, true, 4, 105, 6000, 138, 4000, 6500, 850, G5, 4.06, 0.28, 0.35, 1.9, 5500, 5],
  ['escortrs', 'Ford Escort RS Cosworth', 'Escort Cosworth', 'Ford', '2.0 YBT 16V turbo', 1275, false, 4, 227, 6250, 304, 3500, 6800, 900, G5, 3.62, 0.3, 0.38, 1.95, 38000, 180],
  ['fabiars', 'Škoda Fabia RS 1.9 TDI', 'Fabia RS', 'Škoda', '1.9 TDI PD', 1240, true, 4, 130, 4000, 310, 1900, 4800, 800, G6, 3.39, 0.287, 0.31, 2.0, 9000, 40, 1],
  ['impreza', 'Subaru Impreza 22B STi', 'Impreza 22B', 'Subaru', '2.2 boxer turbo', 1270, false, 4, 280, 6000, 363, 3200, 8000, 850, G5, 4.444, 0.3, 0.36, 1.95, 60000, 250],
  ['octaviars', 'Škoda Octavia RS 1.8T', 'Octavia RS', 'Škoda', '1.8 20V turbo', 1290, true, 4, 180, 5500, 235, 1950, 6800, 800, G5, 3.94, 0.3, 0.30, 2.0, 14000, 70],
  ['polizia', 'Auto della polizia (dismessa)', 'Ex polizia', 'Polizia', '2.0 TDI', 1450, true, 4, 150, 4000, 340, 1750, 4800, 780, G6, 3.4, 0.31, 0.31, 2.2, 11000, 150, 1],
];
// (22/11) telaio vero di ogni auto: passo (wb, m), baricentro (cgH, m), quota del peso sull'asse motore a vuoto (dw: davanti per
// le trazioni anteriori, dietro per le posteriori), aderenza delle gomme di serie (mu: 1 = gomma moderna da 15-16 pollici;
// le strette degli anni 80 e quelle da furgone tengono meno, le sportive larghe di più) e massa di ruota e gomma (mw, kg).
// Prima tutte avevano passo 2,50 m, baricentro a 50 cm, 62 % davanti, aderenza 1 e le ruote pesanti della Supra.
// Dati da schede di omologazione e prove su strada; il baricentro è stimato dall'altezza della scocca.
const GEN_TELAIO = {
  a80: { wb: 2.61, cgH: 0.53, dw: 0.60, mu: 0.97, mw: 15 }, a3: { wb: 2.636, cgH: 0.54, dw: 0.61, mu: 1.02, mw: 19 },
  a112: { wb: 2.04, cgH: 0.50, dw: 0.63, mu: 0.92, mw: 11 }, bus: { wb: 5.9, cgH: 1.2, dw: 0.62, mu: 0.9 },
  doblo: { wb: 2.755, cgH: 0.66, dw: 0.59, mu: 0.94, mw: 16 }, panda: { wb: 2.30, cgH: 0.58, dw: 0.61, mu: 0.96, mw: 13 },
  punto: { wb: 2.51, cgH: 0.54, dw: 0.62, mu: 0.97, mw: 14 }, golf: { wb: 2.40, cgH: 0.50, dw: 0.62, mu: 0.95, mw: 12.5 },
  corsa: { wb: 2.51, cgH: 0.54, dw: 0.62, mu: 0.96, mw: 14 }, p205: { wb: 2.42, cgH: 0.49, dw: 0.61, mu: 0.98, mw: 13 },
  cinquecento: { wb: 2.2, cgH: 0.52, dw: 0.63, mu: 0.91, mw: 10 },
  p106: { wb: 2.385, cgH: 0.49, dw: 0.62, mu: 0.96, mw: 11 },
  p206: { wb: 2.44, cgH: 0.51, dw: 0.63, mu: 1.0, mw: 15 }, p308: { wb: 2.62, cgH: 0.53, dw: 0.62, mu: 1.0, mw: 17 },
  clio: { wb: 2.59, cgH: 0.53, dw: 0.62, mu: 0.97, mw: 14 }, williams: { wb: 2.47, cgH: 0.49, dw: 0.62, mu: 1.0, mw: 14 },
  taxi: { wb: 2.68, cgH: 0.55, dw: 0.61, mu: 0.98, mw: 17 }, v850: { wb: 2.665, cgH: 0.54, dw: 0.63, mu: 1.03, mw: 20 },
  polo: { wb: 2.56, cgH: 0.54, dw: 0.62, mu: 0.96, mw: 14 }, van: { wb: 2.70, cgH: 0.68, dw: 0.60, mu: 0.92, mw: 17 },
  ambulanza: { wb: 3.665, cgH: 0.85, dw: 0.52, mu: 0.9, mw: 24 }, panda141: { wb: 2.16, cgH: 0.55, dw: 0.60, mu: 0.9, mw: 11 },
  ax: { wb: 2.285, cgH: 0.52, dw: 0.62, mu: 0.92, mw: 11 }, twingo: { wb: 2.345, cgH: 0.58, dw: 0.60, mu: 0.92, mw: 11 },
  sandero: { wb: 2.59, cgH: 0.56, dw: 0.61, mu: 0.97, mw: 14 }, aygo: { wb: 2.34, cgH: 0.55, dw: 0.61, mu: 0.94, mw: 12 },
  polizia: { wb: 2.68, cgH: 0.56, dw: 0.61, mu: 0.98, mw: 17 },
  slitta: { wb: 2.42, cgH: 0.52, dw: 0.47, mu: 0.9, mw: 11 },
  uno: { wb: 2.362, cgH: 0.52, dw: 0.63, mu: 0.98, mw: 11.5 }, punto1: { wb: 2.45, cgH: 0.54, dw: 0.62, mu: 0.93, mw: 12 },
  puntobr: { wb: 2.45, cgH: 0.50, dw: 0.62, mu: 1.0, mw: 14 },  // (09/12) dw: delle integrali la quota DIETRO (fwd falso); Delta 60/40, Cosworth 59/41, Impreza 56/44
  delta: { wb: 2.48, cgH: 0.53, dw: 0.40, mu: 1.02, mw: 17 }, escort: { wb: 2.525, cgH: 0.53, dw: 0.62, mu: 0.95, mw: 13 },
  escortrs: { wb: 2.551, cgH: 0.50, dw: 0.41, mu: 1.05, mw: 19 }, fabiars: { wb: 2.462, cgH: 0.54, dw: 0.63, mu: 1.02, mw: 16 },
  impreza: { wb: 2.52, cgH: 0.50, dw: 0.44, mu: 1.05, mw: 19 }, octaviars: { wb: 2.512, cgH: 0.54, dw: 0.62, mu: 1.03, mw: 17 },
};
// (22/11) rapporti veri del cambio, del finale e misura delle gomme di serie (da cui il raggio di rotolamento: 97 % di
// quello geometrico). Fonti in docs/fisica/RAPPORTO_CODEX_CAMBI.md (ricerca di Codex) e, per golf, p205, williams, aygo,
// le prove e i manuali citati nel diario della v0.87. Sicurezza: alta salvo dove scritto «media».
const GEN_CAMBI = {
  golf: { g: [3.48, 2.12, 1.44, 1.13, 0.912], fd: 3.65 }, p205: { g: [2.92, 1.85, 1.36, 1.07, 0.86], fd: 3.69 },
  williams: { g: [3.091, 1.864, 1.321, 1.029, 0.794], fd: 4.067 }, aygo: { g: [3.545, 1.913, 1.31, 1.027, 0.85], fd: 3.55 },
  v850: { g: [3.07, 1.77, 1.19, 0.87, 0.70], fd: 4.0, gomma: '205/45 R17' },                    // M56H della T-5R
  panda: { g: [4.1, 2.158, 1.48, 1.121, 0.897], fd: 3.438, gomma: '175/65 R14' },               // C514
  panda141: { g: [3.909, 2.056, 1.344, 0.978, 0.837], fd: 3.867, gomma: '135/80 R13' },         // finale 15×58
  polo: { g: [3.769, 1.955, 1.212, 0.881, 0.74], fd: 4.929, gomma: '185/65 R15' },              // 0DF SND (MQ200), finale 14×69
  twingo: { g: [3.364, 1.864, 1.321, 0.967, 0.756], fd: 3.733, gomma: '155/70 R13' },           // JB1-132, finale 15×56
  cinquecento: { g: [3.909, 2.158, 1.480, 1.121, 0.829], fd: 3.867, gomma: '165/55 R13' },
  // FIA 5505, trasmissione di serie: denti del condotto / conduttore.
  p106: { g: [41 / 12, 39 / 20, 38 / 28, 39 / 37, 35 / 41], fd: 59 / 13, gomma: '175/60 R14' },
  p206: { g: [3.455, 1.87, 1.36, 1.051, 0.86], fd: 3.789, gomma: '195/55 R15' },                // BE4/5S, finale 19×72 (media)
  p308: { g: [2.875, 1.92, 1.219, 0.861, 0.702, 0.596], fd: 4.177, gomma: '205/55 R16' },       // MCM/6H (media)
  a3: { g: [3.778, 2.118, 1.36, 1.029, 0.857, 0.733], fd: 3.647, gomma: '205/55 R16' },         // 02S RMH (MQ250), finale 17×62
  a80: { g: [3.545, 2.105, 1.429, 1.029, 0.838], fd: 4.111, gomma: '195/65 R15' },              // 012 CCF, finale 9×37
  a112: { g: [3.909, 2.055, 1.342, 0.963, 0.828], fd: 4.462, gomma: '135/80 R13' },             // finale 13×58
  doblo: { g: [4.154, 2.118, 1.361, 0.978, 0.756, 0.622], fd: 3.833, gomma: '185/65 R15' },     // Cargo 2013
  ax: { g: [3.417, 1.95, 1.357, 1.054, 0.854], fd: 3.765, gomma: '155/70 R13' },                // MA5 export, finale 17×64
  clio: { g: [3.725, 1.956, 1.233, 0.903, 0.66], fd: 4.214, gomma: '185/65 R15' },              // JH3 335 (media)
  corsa: { g: [3.727, 2.136, 1.414, 1.121, 0.892], fd: 4.294, gomma: '185/70 R14' },            // F13+ CR, finale 17×73 (media)
  sandero: { g: [3.727, 2.048, 1.393, 1.029, 0.795], fd: 4.5, gomma: '185/65 R15' },            // JH3 090
  punto: { g: [3.909, 2.158, 1.48, 1.121, 0.921], fd: 4.071, gomma: '175/65 R15' },             // C514.5
  uno: { g: [3.909, 2.267, 1.44, 1.029, 0.875], fd: 3.353, gomma: '175/60 R13' },              // C510 della Uno Turbo i.e. (media: le fonti danno terza 1,44-1,47)
  punto1: { g: [3.909, 2.158, 1.48, 1.121, 0.897], fd: 3.733, gomma: '165/65 R14' },
  puntobr: { g: [3.909, 2.158, 1.48, 1.121, 0.897], fd: 3.733, gomma: '195/50 R15' },
  // (09/12, v0.321) Delta Evoluzione (gomme 205/50 R15), Escort Mk5 1.6i (IB5, 185/60 R14), Escort RS Cosworth (MT75, 225/45 R16),
  // Impreza 22B (235/40 R17), Octavia RS (02J come la Golf GTI 1.8T, 205/55 R16). Fabia RS: rapporti non sicuri, restano in GEN_NEW (205/45 R16)
  delta: { g: [3.5, 2.176, 1.523, 1.156, 0.916], fd: 3.111, gomma: '205/50 R15' },
  escort: { g: [3.15, 1.91, 1.28, 0.95, 0.76], fd: 4.06, gomma: '185/60 R14' },
  escortrs: { g: [3.61, 2.08, 1.36, 1.0, 0.83], fd: 3.62, gomma: '225/45 R16' },
  impreza: { g: [3.083, 2.062, 1.545, 1.151, 0.825], fd: 4.444, gomma: '235/40 R17' },
  octaviars: { g: [3.3, 1.944, 1.308, 1.034, 0.838], fd: 3.938, gomma: '205/55 R16' },
  slitta: { g: [3.382, 2.013, 1.312, 1.0], fd: 3.889, gomma: '165/80 R13' },                    // Datsun 510 station, cambio F4W63 a 4 marce (media)           // Punto 75 prima serie, finale 3,733 (media)
};
// raggio di rotolamento (m) da una misura come «185/65 R15»
function genRaggio(m) { const [, w, h, d] = m.match(/(\d+)\/(\d+) R(\d+)/).map(Number); return Math.round((d * 25.4 / 2 + w * h / 100) * 0.97) / 1000; }
// inerzia delle ruote (kg·m²) da massa e raggio: ruota e gomma come un anello pieno a 0,6, più il disco. Sull'asse motore
// in più semiassi, differenziale e uscita del cambio
function genInerzia(T, r) {
  const Iwf = Math.round((2 * 0.6 * T.mw * r * r + 0.1) * 100) / 100;
  return { Iwf, Iw: Math.round((Iwf * 1.35 + 0.2) * 100) / 100 };
}
for (const q of GEN_NEW) {
  let [id, name, short, make, engine, mass, fwd, cyl, hp, rH, nm, rN, lim, idle, gears, fd, r, cd, A, price, km, diesel] = q;
  if (GEN_CAMBI[id]) { gears = [0, ...GEN_CAMBI[id].g]; fd = GEN_CAMBI[id].fd; if (GEN_CAMBI[id].gomma) r = genRaggio(GEN_CAMBI[id].gomma); }
  GEN_DATA[id].tq = genTq(hp, rH, nm, rN, lim);
  const heavy = mass > 5000, T = GEN_TELAIO[id] || {};
  let voice = diesel ? { mani: cyl === 6 ? [0.88, 0.84, 0.82, 0.82, 0.84, 0.88] : [0.7, 0.66, 0.66, 0.7], rf: -0.3, pulse: heavy ? 1.8 : 1.5, rough: 0.45, diesel: heavy ? 1.2 : 1, boomRpm: lim * 0.4, hiRpm: lim }
    : { pulse: hp > 120 ? 0.85 : 1.05, rough: hp < 80 ? 0.2 : 0.1, metal: hp > 120 ? 0.35 : 0, boomRpm: lim * 0.5, hiRpm: lim };
  // scoppi dello scarico: le piccole acute e secche, le grosse più cupe e lunghe, i diesel quasi niente schiocco
  voice.pop = diesel ? { f: 0.7, crack: 0.5, len: 0.8 } : cyl === 6 ? { f: 0.9, crack: 1.0, len: 1.15, thump: 1.15 }
    : hp < 80 ? { f: 1.4, crack: 1.3, len: 0.75 } : hp < 120 ? { f: 1.2, crack: 1.15, len: 0.9 } : { f: 1.08, crack: 1.1, len: 1.0 };
  if (cyl === 3) { voice.rough = Math.max(voice.rough || 0, 0.38); voice.lope = 0.12; voice.pulse = (voice.pulse || 1) * 1.25; voice.rf = -0.3; voice.pop = Object.assign({}, voice.pop, { f: 1.05, crack: 1.2, len: 0.9, vary: 1.5 }); }   // un colpo ogni 240°: «brrr» ruvido e irregolare
  // il suono vero del motore dalla sua scheda (suoni.js): famiglia, voce, scarico, aspirazione, inerzia
  const SU = (typeof suonoDi === 'function' && typeof SCHEDE !== 'undefined') ? suonoDi(id, SCHEDE[id], { cyl, lim, hp }) : null;
  if (SU) voice = Object.assign(voice, SU.voice);
  if (make === 'Volvo') voice.pop = Object.assign({}, VOLVO_POP, { f: 0.72, bf: 0.92, len: 1.5, boom: 0.65 });   // 850 R: ancora più cupa
  GEN_CARS.push({
    id, name, short, make, tag: `${name} · ${engine} · ${fwd ? 'trazione anteriore' : 'trazione posteriore'} · ${gears.length - 1} marce`,
    shiftK: SU ? SU.shiftK : heavy ? 1.6 : diesel ? 1.2 : 1.05, hesK: SU ? SU.hesK : diesel ? 0.15 : 0.3, voice, sound: SU ? SU.fam : null, exTer: SU && SU.exTer, exCat: SU && SU.exCat, exCen: SU && SU.exCen, exRace: SU && SU.exRace, inStock: SU && SU.inStock, buy: { price, km },
    engine, mass, driveW: T.dw || (fwd ? 0.62 : 0.55), fwd, cyl, exStock: SU ? SU.ex : diesel ? GEN_EX.diesel : cyl >= 5 ? GEN_EX.bmw6 : GEN_EX.old4, pitch: heavy ? 0.6 : 1.0, mu: T.mu || (heavy ? 0.9 : 1.0), ecuBrand: diesel ? 'Bosch EDC' : 'Originale',
    P: Object.assign({ idle, limiter: lim, launchRpm: diesel ? 2000 : 3800, Ie: heavy ? 2.6 : Math.round((0.14 + mass / 12000) * (SU ? SU.ieK : 1) * 1000) / 1000, mass, r, cd, A, mu: T.mu || (heavy ? 0.9 : 1.0), cgH: T.cgH || (heavy ? 1.2 : 0.5), wb: T.wb || (heavy ? 5.9 : 2.5), tank: heavy ? 300 : 50, gears, rev: -3.5, fd, clutchMax: Math.round(nm * 1.6) },
      T.mw ? genInerzia(T, r) : {}, heavy ? {} : { lossK: Math.round(Math.min(1.3, Math.max(0.55, mass / 1290)) * 100) / 100 }, heavy ? { Iw: 36, Iwf: 24, Ks: 240000, vmax: 90 } : {}),
    turbo: null,
    boost: [KIT_SC('sc', 'Eaton', 'TVS R900 Street Blower (0,5 bar)', 0.5, Math.round(2500 + price * 0.1), 30, 'Compressore volumetrico: spinta piena da subito e più spinta coi giri, +35 %.'),
      KIT_T('turbo', 'Garrett', 'GT2871R Street Spool (0,9 bar)', 0.9, 2600, 3800, Math.round(4000 + price * 0.15), 45, 'Il kit turbo completo: collettore, turbo e tubi. Servono centralina e intercooler.', 'TURBO')],
    diff0: { name: 'Aperto', note: 'Di serie.', diff: 'open' }, priceK: heavy ? 3 : 1,
  });
}

{
  const sporting = GEN_CARS.find((c) => c.id === 'cinquecento');
  sporting.suspNote = 'McPherson davanti e bracci oscillanti dietro. Assetto ribassato di serie.';
  sporting.ecuBrand = 'Magneti Marelli';
  Object.assign(sporting.P, { tank: 35, rev: -3.818 });
}

// La 106 Rallye ha un assetto sportivo stradale. Il beccheggio è tarato per il modello a due assi.
{
  const rallye = GEN_CARS.find((c) => c.id === 'p106');
  rallye.pitch = 0.86;
  rallye.suspNote = 'McPherson davanti, bracci tirati e barre di torsione da 22 mm dietro. Barre antirollio da 19 mm su entrambi gli assi.';
  rallye.ecuBrand = 'Magneti Marelli';
  // Coppia indicata, prima degli attriti interni: picco netto a 5400 e 98 CV a 7200.
  GEN_DATA.p106.tq = [[0, 74], [1000, 88], [2000, 103], [3000, 122], [3500, 132], [4000, 141],
    [4500, 150], [5000, 161], [5400, 167.1], [6000, 173], [6500, 177], [7000, 181],
    [7200, 183.5], [7400, 180], [7600, 175]];

  Object.assign(rallye.P, { tank: 45, rev: -43 / 12 });
}

// (25/11, v0.164) l'Uno Turbo i.e. ha il turbo vero, come R5 e 2002 Turbo: la curva di GEN_DATA è quella senza pressione,
// il turbo IHI VL2 raffreddato ad acqua (con intercooler) aggiunge la spinta col suo ritardo, la wastegate e la valvola
{
  const u = GEN_CARS.find((c) => c.id === 'uno');
  if (u) Object.assign(u, {
    turbo: { brand: 'IHI', name: 'VL2 originale (0,6 bar)', note: 'Turbo piccolo raffreddato ad acqua con intercooler: sotto i 2500 giri dorme, poi la Uno parte.', sim: { max: 0.6, a: 2000, b: 2900, up: 0.3, down: 0.75, twin: false }, dsp: { f0: 2600, f1: 9400, w: 0.06, wh: 0.1, damp: 2200, twin: 0, mani: 1 }, icHeat: 1.2 },
    boost: [KIT_T('vl2_09', 'IHI', 'VL2 con wastegate a 0,9 bar', 0.9, 2400, 3300, 1100, 15, 'La regolazione classica della Uno Turbo: +20 % con la centralina.'),
      KIT_T('t25', 'Garrett', 'T25 maggiorato (1,3 bar)', 1.3, 2800, 3800, 3600, 40, 'Il turbo da rally: ritardo in più, poi una spinta che la scocca fa fatica a tenere. Servono centralina e intercooler.')],
    naNote: 'Turbo di serie.',
    diff0: { name: 'Aperto, finale 3,353', note: 'Tutta la coppia sulle ruote davanti: in prima e seconda pattina.', diff: 'open' },
  });
}

// (2/12, v0.232) la Punto 75 Brasil è un'edizione limitata: esce solo dalle valigette (leggendario, CASE_BRASIL in valigette.js). Al salone resta
// la Punto 75 di serie (`punto1`, ora rossa, senza livrea). Nel traffico di Rio la si vede ancora.
{
  const br = GEN_CARS.find((c) => c.id === 'puntobr');
  if (br) Object.assign(br, { buy: null, soloValigette: true, valore: 16000, tag: 'Punto 75 Brasil · 1.2 Fire a etanolo · 84 CV · due posti · edizione limitata, solo nelle valigette' });
}

// (29/11, v0.204-v0.205) l'auto di Babbo Natale non si compra: niente salone, usato né sfascio (VG_SHOP si fa da buy); il valore per rivenderla è a parte
{
  const sl = GEN_CARS.find((c) => c.id === 'slitta');
  if (sl) Object.assign(sl, { buy: null, soloValigette: true, valore: 40000, tag: 'Datsun 510 Station di Babbo Natale · 1.6 L16 · trazione posteriore · 4 marce · solo nelle valigette' });
}

// (09/12, v0.321) le tre integrali: spingono tutte e quattro le ruote (P.awd in sim.js: tutto il peso è motore)
for (const id of ['delta', 'escortrs', 'impreza']) {
  const c = GEN_CARS.find((x) => x.id === id);
  if (!c) continue;
  c.awd = true; c.P.awd = true;
  c.tag = c.tag.replace('trazione posteriore', 'trazione integrale');
  c.diff0 = { name: 'Integrale permanente, tre differenziali', note: 'Coppia su tutte e quattro le ruote: parte senza pattinare.', diff: 'torsen' };
}

const CARS = {
  supra: {
    id: 'supra', name: 'Toyota Supra RZ', short: 'Supra', tag: 'Toyota Supra RZ · JZA80 · sei in linea biturbo · Getrag V160',
    engine: '2JZ-GTE 3.0 biturbo', mass: 1570, driveW: 0.47, fwd: false,
    tuning: null, presets: null, params: null,                  // assegnati sotto (tuning.js è caricato prima)
    body: {},
  },
  v40: {
    id: 'v40', name: 'Volvo V40 SW 2.0', short: 'V40', tag: 'Volvo V40 SW · 2.0 16V B4204S · quattro in linea · cambio M56 a 5 marce',
    engine: 'B4204S 2.0 16V aspirato', mass: 1290, driveW: 0.61, fwd: true,
    // disegno per il traffico: carrozzeria del giocatore, ruota e maschera ricavate da strumenti/v40_traffico.py
    // (la V40 guidata dal giocatore si disegna a parte in street2d.js: v40Base, v40Wheel)
    sprite: { img: 'img/v40.png', wheel: 'img/v40_wheel.png', paint: 'img/v40_paint.png', w: 200, h: 71, wy: 56, wr: 14.4, ax: [41, 156], head: [190, 40], tail: [2, 26, 6, 7],
      ex: [3, 54], hx: 112, hy: 3, refL: 62.2, wk: 0.96, slots: { st_door: [124, 42, 30, 12], st_rear: [30, 38, 22, 11], st_glass: [72, 21, 22, 7] }, ws: 31, fixed: 1 },
    // fisica: 2.0 aspirato da 140 CV a 6000 giri e ~185 Nm a 4500, trazione anteriore, 5 marce
    P: {
      idle: 800, limiter: 6500, launchRpm: 3800, Ie: 0.16, mass: 1290, r: 0.308, cd: 0.33, A: 2.08, mu: 1.0, cgH: 0.52, wb: 2.56,
      tank: 60, gears: [0, 3.385, 1.905, 1.233, 0.906, 0.730], rev: -3.15, fd: 4.0, clutchMax: 420, shiftK: 1.15, hesK: 0.35,
      // coppia indicata (le perdite interne del modello si sottraggono): netti 140 CV a 6000 e ~185 Nm a 4500
      tq: [[0, 130], [500, 150], [1000, 185], [1500, 205], [2000, 216], [2500, 224], [3000, 229], [3500, 233],
        [4000, 236], [4500, 238], [5000, 238], [5500, 236], [6000, 233], [6500, 220], [7000, 200], [7500, 180]],
    },
    tuning: TUNING_V40, presets: V40_PRESETS, params: v40Params,
    // estetica propria (al Russian Kùstòm, oltre a vernice, neon, pinze, vetri e sticker comuni)
    body: {
      wheels: { label: 'Cerchi', items: [
        { id: 'none', name: 'Copricerchi di serie', price: 0 },
        { id: 'a5', name: 'Lega 5 razze 16"', price: 550 },
        { id: 'mesh', name: 'Lega a raggi 17"', price: 900 } ] },
      kit: { label: 'Kit carrozzeria', items: [
        { id: 'none', name: 'Di serie', price: 0 },
        { id: 'kit', name: 'Labbro, minigonne e diffusore', price: 1200 } ] },
      spoiler: { label: 'Spoiler', items: [
        { id: 'none', name: 'Nessuno', price: 0 },
        { id: 'roof', name: 'Sopra il portellone', price: 350 } ] },
    },
    // vecchia scala di potenziamenti (salvataggi precedenti): livello → pezzi ed estetica
    legacyUps: ['lavaggio', 'cerchi', 'assetto', 'scarico', 'aspira', 'kit', 'spoiler', 'turbo', 'turbo2', 'lsd'],
  },
};
CARS.supra.tuning = TUNING_SUPRA; CARS.supra.presets = SUPRA_PRESETS; CARS.supra.params = supraParams;
for (const c of GEN_CARS) CARS[c.id] = genCar(c);
// estetica come la V40 per tutte le auto da disegno (v0.176): cerchi in lega, kit leggero (labbro, minigonne, diffusore) e spoiler,
// disegnati sulla sagoma di ogni auto da estetica2d.js. Il kit completo del disegno tuning resta dov'era.
const GEN_ESTETICA_NO_SPOILER = ['bus', 'ambulanza'];
for (const c of GEN_CARS) {
  const C = CARS[c.id], tuning = C.body.kit && C.body.kit.items.find((it) => it.id === 'tuning');
  C.body = Object.assign({}, C.body, {
    wheels: { label: 'Cerchi', items: [
      { id: 'none', name: c.id === 'p106' ? 'Lamiera bianca 5,5 × 14″' : 'Cerchi di serie', price: 0 },
      { id: 'a5', name: 'Lega 5 razze', price: 550 },
      { id: 'mesh', name: 'Lega a raggi', price: 900 } ] },
    kit: { label: 'Kit carrozzeria', items: [
      { id: 'none', name: 'Di serie', price: 0 },
      { id: 'kit', name: 'Labbro, minigonne e diffusore', price: 1200 } ].concat(tuning ? [tuning] : []) },
  });
  if (!GEN_ESTETICA_NO_SPOILER.includes(c.id)) C.body.spoiler = { label: 'Spoiler', items: [
    { id: 'none', name: 'Nessuno', price: 0 },
    { id: 'roof', name: 'Spoiler posteriore', price: 350 } ] };
}
const CAR_IDS = Object.keys(CARS);
// i mezzi pesanti del traffico (camion e carro attrezzi), dai disegni del proprietario: strumenti/camion_hd.py li compone
// (motrice + rimorchio) e fa le due misure come le auto (_hd). Non si guidano: servono a street2d.js (trafficSprite) e a GAME_TRAFFIC.
const CAMION = {
  tir: { short: 'Autoarticolato', mass: 32000, sprite: {"w": 695, "h": 204, "wy": 179.7, "wr": 23.3, "ax": [93.2, 145.9, 198.0, 446.7, 502.6, 631.5], "head": [692, 158], "tail": [1, 147, 5, 5], "ex": [3, 185], "hx": 590, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  carro: { short: 'Carro attrezzi', mass: 11000, sprite: {"w": 473, "h": 155, "wy": 130.8, "wr": 23.3, "ax": [157.1, 400.6], "head": [470, 109], "tail": [1, 98, 5, 5], "ex": [3, 137], "hx": 402, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  // il carro attrezzi senza pianale (strumenti/carro_pianale.py): solo per il traino di soccorso.js, che disegna il pianale a parte (img/carro_pianale*.png)
  carro_telaio: { short: 'Carro attrezzi', mass: 11000, sprite: {"w": 473, "h": 155, "wy": 130.8, "wr": 23.3, "ax": [157.1, 400.6], "head": [470, 109], "tail": [1, 98, 5, 5], "ex": [3, 137], "hx": 402, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_furgone: { short: 'Autoarticolato', mass: 32000, sprite: {"w": 700, "h": 176, "wy": 151.9, "wr": 23.3, "ax": [87.7, 135.6, 183.6, 435.2, 492.7, 624.8], "head": [697, 130], "tail": [1, 119, 5, 5], "ex": [3, 158], "hx": 595, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_cisterna: { short: 'Autocisterna', mass: 32000, sprite: {"w": 625, "h": 162, "wy": 138.6, "wr": 23.3, "ax": [52.5, 104.1, 155.5, 360.1, 417.6, 549.6], "head": [622, 117], "tail": [1, 105, 5, 5], "ex": [3, 144], "hx": 531, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_bisarca: { short: 'Bisarca', mass: 32000, sprite: {"w": 820, "h": 203, "wy": 179.3, "wr": 23.3, "ax": [95.8, 146.9, 198.0, 555.0, 612.4, 744.5], "head": [817, 158], "tail": [1, 146, 5, 5], "ex": [3, 185], "hx": 697, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_container: { short: 'Portacontainer', mass: 32000, sprite: {"w": 666, "h": 175, "wy": 151.1, "wr": 23.3, "ax": [60.4, 114.3, 167.6, 401.5, 459.0, 591.1], "head": [663, 130], "tail": [1, 118, 5, 5], "ex": [3, 157], "hx": 566, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_ruggine: { short: 'Portacontainer', mass: 32000, sprite: {"w": 665, "h": 176, "wy": 151.9, "wr": 23.3, "ax": [56.7, 110.6, 163.9, 399.9, 457.3, 589.4], "head": [662, 130], "tail": [1, 119, 5, 5], "ex": [3, 158], "hx": 565, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_nightrun: { short: 'Portacontainer', mass: 32000, sprite: {"w": 665, "h": 175, "wy": 151.1, "wr": 23.3, "ax": [56.7, 110.6, 163.9, 399.7, 457.2, 589.2], "head": [662, 130], "tail": [1, 118, 5, 5], "ex": [3, 157], "hx": 565, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_graffiti: { short: 'Portacontainer', mass: 32000, sprite: {"w": 664, "h": 171, "wy": 147.8, "wr": 23.3, "ax": [56.2, 110.0, 163.3, 399.0, 456.4, 588.5], "head": [661, 126], "tail": [1, 115, 5, 5], "ex": [3, 154], "hx": 564, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_hazard: { short: 'Portacontainer', mass: 32000, sprite: {"w": 664, "h": 171, "wy": 147.5, "wr": 23.3, "ax": [56.2, 110.0, 163.3, 399.1, 456.6, 588.7], "head": [661, 126], "tail": [1, 114, 5, 5], "ex": [3, 153], "hx": 564, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_mimetica: { short: 'Portacontainer', mass: 32000, sprite: {"w": 664, "h": 171, "wy": 147.3, "wr": 23.3, "ax": [55.6, 109.5, 162.8, 399.3, 456.8, 588.9], "head": [661, 126], "tail": [1, 114, 5, 5], "ex": [3, 153], "hx": 564, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
  tir_marittimoblu: { short: 'Portacontainer', mass: 32000, sprite: {"w": 663, "h": 171, "wy": 147.5, "wr": 23.3, "ax": [55.5, 109.3, 162.6, 398.4, 455.9, 587.9], "head": [660, 126], "tail": [1, 114, 5, 5], "ex": [3, 153], "hx": 563, "hy": 0, "refL": 128, "slots": {}, "ws": 25, "fixed": 1, "hd": 2} },
};
for (const id in CAMION) { const c = CAMION[id], s = c.sprite; Object.assign(s, { img: `img/${id}.png`, wheel: `img/${id}_wheel.png`, paint: `img/${id}_paint.png`, imgHd: `img/${id}_hd.png`, wheelHd: `img/${id}_wheel_hd.png`, paintHd: `img/${id}_paint_hd.png` }); }

// freni di ogni auto (la Supra ha i suoi in sim.js): abs = c'era di serie · bk = decelerazione massima a pedale pieno (g),
// con pastiglie fredde e senza limiti di gomma · bf = quota sull'asse anteriore · Iwf = inerzia delle ruote non motrici
// (kg·m²) · cl = portanza. Le auto degli anni 70-80 senza ABS bloccano le ruote; tamburi e servofreni deboli frenano meno.
const CAR_BRAKES = {
  slitta: { abs: false, bk: 0.88, bf: 0.66, cl: 0.18 },
  uno: { abs: false, bk: 0.95, bf: 0.7, cl: 0.18 }, punto1: { abs: false, bk: 0.92, bf: 0.7, cl: 0.16 }, puntobr: { abs: false, bk: 1.0, bf: 0.68, cl: 0.16 },
  panda141: { abs: false, bk: 0.85, bf: 0.72, cl: 0.2 }, ax: { abs: false, bk: 0.88, bf: 0.72, cl: 0.2 }, twingo: { abs: false, bk: 0.9, bf: 0.7, cl: 0.15 }, sandero: { abs: true, bk: 1.0, bf: 0.7 }, aygo: { abs: true, bk: 1.0, bf: 0.7 },
  v40: { abs: true, bk: 1.08, bf: 0.68, Iwf: 1.6 }, r5: { abs: false, bk: 1.05, bf: 0.6, Iwf: 1.4 }, b2002: { abs: false, bk: 0.92, bf: 0.68, Iwf: 1.6, cl: 0.2 },
  e30: { abs: true, bk: 1.1, bf: 0.66, cl: 0.12 }, e36: { abs: true, bk: 1.18, bf: 0.66 }, e34: { abs: true, bk: 1.15, bf: 0.65 },
  a80: { abs: true, bk: 1.0, bf: 0.68 }, a3: { abs: true, bk: 1.15, bf: 0.7 }, a112: { abs: false, bk: 0.9, bf: 0.7, cl: 0.2 },
  bus: { abs: true, bk: 0.62, bf: 0.55, cl: 0 }, doblo: { abs: true, bk: 1.0, bf: 0.7 }, panda: { abs: true, bk: 1.0, bf: 0.72 },
  punto: { abs: true, bk: 1.05, bf: 0.7 }, golf: { abs: false, bk: 0.98, bf: 0.72, cl: 0.18 }, corsa: { abs: true, bk: 1.0, bf: 0.7 },
  cinquecento: { abs: false, bk: 0.88, bf: 0.72, cl: 0.18 },
  p106: { abs: false, bk: 0.96, bf: 0.72, cl: 0.16 },
  p205: { abs: false, bk: 1.0, bf: 0.7, cl: 0.15 }, p206: { abs: true, bk: 1.08, bf: 0.7 }, p308: { abs: true, bk: 1.12, bf: 0.7 },
  clio: { abs: true, bk: 1.08, bf: 0.7 }, williams: { abs: false, bk: 1.04, bf: 0.7 }, taxi: { abs: true, bk: 1.05, bf: 0.68 },
  v850: { abs: true, bk: 1.1, bf: 0.68 }, polo: { abs: true, bk: 1.02, bf: 0.7 }, van: { abs: true, bk: 0.95, bf: 0.66 },
  ambulanza: { abs: true, bk: 0.85, bf: 0.6 }, polizia: { abs: true, bk: 1.05, bf: 0.68 },  delta: { abs: true, bk: 1.1, bf: 0.68 }, escort: { abs: false, bk: 0.98, bf: 0.7, cl: 0.16 }, escortrs: { abs: true, bk: 1.15, bf: 0.66 },
  fabiars: { abs: true, bk: 1.1, bf: 0.7 }, impreza: { abs: true, bk: 1.18, bf: 0.65 }, octaviars: { abs: true, bk: 1.1, bf: 0.68 },
};
for (const id of CAR_IDS) if (id !== 'supra' && CARS[id].P) Object.assign(CARS[id].P, { abs: true, bk: 1.05, bf: 0.68 }, CAR_BRAKES[id] || {});
// quadro strumenti originale di ogni auto (banner in alto e strumenti in gioco)
// speed: fondo scala km/h · tach: fondo scala ×1000 · red: inizio zona rossa · face/num/needle: quadrante, numeri, lancette
// glow: luce notturna dei numeri · lcd: colore dei display · tachMid: contagiri al centro (Toyota) · m: strisce M · varRed: zona rossa che segue l'olio (E36)
const CLUSTERS = {
  supra: { hud: 'supra', brand: 'TOYOTA', model: '2JZ-GTE · 24V DOHC TWIN TURBO', speed: 180, tach: 9, red: 7, tachMid: true, face: ['#101114', '#050506'], num: '#f2f2ee', needle: '#ff5a1e', glow: 'rgba(255,255,255,.18)', lcd: '#ff7a3a', bez: ['#3a3b40', '#121316', '#26272c'], aux: 'BOOST', font: '"Russo One", "Arial Black", sans-serif' },
  delta: { brand: 'LANCIA', model: 'DELTA HF INTEGRALE · 16V TURBO', speed: 240, tach: 8, red: 6.5, face: ['#141416', '#060607'], num: '#f2efe6', needle: '#ff6a1a', glow: 'rgba(255,200,120,.18)', lcd: '#ffc070', bez: ['#2e2e31', '#0b0b0c', '#1c1c1e'], aux: 'TURBO' },
  escort: { brand: 'FORD', model: 'ESCORT · 1.6 CVH EFI', speed: 200, tach: 7, red: 6.5, face: ['#1a1b1e', '#0a0b0d'], num: '#e9eef4', needle: '#ff5a2a', glow: 'rgba(140,200,255,.16)', lcd: '#9fd0ff', bez: ['#303135', '#0c0c0e', '#1e1f22'] },
  escortrs: { brand: 'FORD', model: 'ESCORT RS COSWORTH · YBT', speed: 260, tach: 8, red: 6.8, face: ['#111215', '#050506'], num: '#f0f2f5', needle: '#ff4a1a', glow: 'rgba(140,200,255,.2)', lcd: '#9fd0ff', bez: ['#2c2d31', '#0a0a0c', '#1c1d20'], aux: 'BOOST' },
  fabiars: { brand: 'ŠKODA', model: 'FABIA RS · 1.9 TDI PD', speed: 240, tach: 6, red: 4.8, face: ['#121416', '#060708'], num: '#e8f4ea', needle: '#ff3a2a', glow: 'rgba(120,255,150,.16)', lcd: '#8fe8a0', bez: ['#2c2e30', '#0a0b0c', '#1c1d1f'], aux: 'TURBO' },
  impreza: { brand: 'SUBARU', model: '22B STI · EJ22 BOXER TURBO', speed: 260, tach: 9, red: 8, face: ['#0e1016', '#040508'], num: '#f2f4f8', needle: '#ff3020', glow: 'rgba(255,90,60,.2)', lcd: '#ff7a5a', bez: ['#2a2c34', '#0a0b0e', '#1a1c22'], aux: 'BOOST' },
  octaviars: { brand: 'ŠKODA', model: 'OCTAVIA RS · 1.8 20V T', speed: 260, tach: 8, red: 6.8, face: ['#121416', '#060708'], num: '#e8f4ea', needle: '#ff3a2a', glow: 'rgba(120,255,150,.16)', lcd: '#8fe8a0', bez: ['#2c2e30', '#0a0b0c', '#1c1d1f'], aux: 'TURBO' },
  cinquecento: { brand: 'FIAT', model: 'CINQUECENTO SPORTING · FIRE 1.1', speed: 180, tach: 8, red: 6.2, face: ['#202122', '#101113'], num: '#e5ecd9', needle: '#f36942', glow: 'rgba(170,220,146,.18)', lcd: '#c4e7a3', bez: ['#303032', '#0a0a0c', '#1d1d1f'] },
  p106: { brand: 'PEUGEOT', model: '106 RALLYE · TU2J2', speed: 220, tach: 8, red: 7.2, face: ['#161719', '#08090b'], num: '#f0eee7', needle: '#e65e35', glow: 'rgba(255,154,90,.18)', lcd: '#ffb476', bez: ['#303032', '#0a0a0c', '#1d1d1f'] },
  v40: { hud: 'v40', brand: 'VOLVO', model: 'B4204S · 16V', speed: 240, tach: 7, red: 6.5, face: ['#121417', '#07080a'], num: '#eef3f0', needle: '#ff3b1f', glow: 'rgba(160,255,200,.12)', lcd: '#9fffc8', bez: ['#4a4c52', '#16171a', '#2c2e33'], aux: 'TEMP', font: '"Barlow Semi Condensed", "Arial Narrow", sans-serif' },
  r5: { brand: 'JAEGER', model: 'RENAULT 5 TURBO', speed: 240, tach: 8, red: 6.5, face: ['#0c0d0f', '#040405'], num: '#f4f1e4', needle: '#ff8a1a', glow: 'rgba(120,255,150,.22)', lcd: '#7dff9a', bez: ['#26272a', '#0c0c0d', '#1a1a1c'], aux: 'TURBO', font: '"Saira Stencil One", "Arial Black", sans-serif' },
  b2002: { brand: 'BMW', model: '2002 TURBO · KUGELFISCHER', speed: 240, tach: 8, red: 6.4, face: ['#0e0e0f', '#050505'], num: '#f4efe0', needle: '#f4efe0', glow: 'rgba(255,170,90,.2)', lcd: '#ffb060', bez: ['#9aa0a8', '#2a2c30', '#5a5e66'], aux: 'LADEDRUCK', font: '"Barlow Semi Condensed", "Arial Narrow", sans-serif', chrome: true },
  e30: { hud: 'e30', brand: 'BMW M TECHNIC', model: 'S14 · 2.3 16V', speed: 260, tach: 8, red: 7.3, m: true, face: ['#0d0d0e', '#040404'], num: '#ff8a2a', needle: '#ff5a14', glow: 'rgba(255,120,30,.3)', lcd: '#ff8a2a', bez: ['#2c2c2e', '#0b0b0c', '#1c1c1e'], aux: 'ÖL', font: '"Barlow Semi Condensed", "Arial Narrow", sans-serif' },
  e36: { brand: 'BMW M', model: 'S50B30 · VANOS', speed: 280, tach: 8, red: 7.0, m: true, varRed: true, face: ['#17181b', '#08090a'], num: '#ff8f3a', needle: '#ff3a1a', glow: 'rgba(255,130,40,.3)', lcd: '#ff8f3a', bez: ['#34353a', '#0e0f11', '#222327'], aux: 'ÖL', font: '"Barlow Semi Condensed", "Arial Narrow", sans-serif' },
  e34: { brand: 'BMW M', model: 'S38B36 · M POWER', speed: 280, tach: 8, red: 7.0, m: true, face: ['#121214', '#060607'], num: '#ff8a2a', needle: '#ff4a1a', glow: 'rgba(255,120,30,.3)', lcd: '#ff8a2a', bez: ['#303034', '#0c0c0e', '#202024'], aux: 'ÖL', font: '"Barlow Semi Condensed", "Arial Narrow", sans-serif' },
};
for (const id in CLUSTERS) if (CARS[id]) CARS[id].cluster = CLUSTERS[id];
// quadro di serie per le auto del pacchetto: scala secondo motore, colori sobri
for (const id of CAR_IDS) if (!CARS[id].cluster) {
  const c = CARS[id], lim = c.P.limiter, diesel = lim < 5200;
  CARS[id].cluster = { brand: c.make.toUpperCase(), model: c.engine.toUpperCase(), speed: c.mass > 5000 ? 125 : (c.P.tq ? 200 : 220), tach: lim < 3000 ? 3 : diesel ? 5 : lim > 6600 ? 8 : 7, red: Math.round((lim - 300) / 100) / 10,
    face: ['#121316', '#060708'], num: '#eef0f2', needle: diesel ? '#ffb000' : '#ff5a1e', glow: 'rgba(200,220,255,.14)', lcd: '#ffcf7a', bez: ['#3a3c40', '#121315', '#26282c'], aux: 'TURBO', font: '"Barlow Semi Condensed", "Arial Narrow", sans-serif' };
}


// rende attivo il catalogo dell'auto: TUNING e TUNING_PRESETS (usati dall'officina) puntano a quelli dell'auto
function setActiveCar(id) {
  ACTIVE_CAR = CARS[id] ? id : 'supra';
  TUNING = CARS[ACTIVE_CAR].tuning; TUNING_PRESETS = CARS[ACTIVE_CAR].presets;   // eslint-disable-line no-global-assign
}
// selezione e estetica ricavate dalla vecchia scala della V40
function v40FromLegacy(level) {
  const has = (id) => CARS.v40.legacyUps.indexOf(id) > -1 && CARS.v40.legacyUps.indexOf(id) < level;
  const sel = Object.assign({}, V40_PRESETS[0].sel);
  if (has('cerchi')) sel.tires = 'sport';
  if (has('assetto')) sel.suspension = 'springs';
  if (has('scarico')) sel.exhaust = 'catback';
  if (has('aspira')) { sel.intake = 'pf'; sel.ecu = 'remap'; }
  if (has('turbo')) sel.turbo = 'td04';
  if (has('turbo2')) { sel.turbo = 'td04_19t'; sel.ecu = 'standalone'; }
  if (has('lsd')) sel.final = 'quaife';
  const cos = { wheels: has('cerchi') ? 'a5' : 'none', kit: has('kit') ? 'kit' : 'none', spoiler: has('spoiler') ? 'roof' : 'none' };
  return { sel, cos, clean: has('lavaggio') };
}
if (typeof window !== 'undefined') Object.assign(window, { CARS, CAR_IDS, v40Params, setActiveCar, v40FromLegacy });
