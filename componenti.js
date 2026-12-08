// ============================================================================
//  Night Run · Le illustrazioni dei componenti (22/11, dallo zip del proprietario «Night-Run-Sprite-Componenti»)
//  Una libreria di componenti COMUNE A TUTTE LE AUTO (la Supra è un'auto come le altre): un foglio con un disegno per
//  tipo e livello di pezzo (img/componenti/atlas.png 128×96 per disegno, atlas_hd.png 256×192) e sei cornici per le
//  rarità delle valigette (img/componenti/rarita/*.png). Provenienza in img/componenti/catalogo.json.
//  - compPos(cat, id, items): il disegno per un pezzo, con le stesse regole per ogni auto. Prima il nome (gomme da drag
//    → disegno delle slick, biturbo → disegno coi due turbo, nessun turbo → niente; un id uguale al nome di un disegno
//    lo prende), poi il livello nel catalogo di quell'auto: il primo pezzo (di serie) → il disegno di serie, gli altri
//    distribuiti dal più semplice al più spinto sui disegni rimasti del reparto. Reparti senza disegno: null.
//  - compHTML(cat, id): la scheda del pezzo in officina usa anche modifiche.svg: disegni scelti dal nome
//    reale sul catalogo dell'auto, prima della traduzione. Riuso del foglio originale dove il pezzo coincide.
//  - compImg(cb) carica il foglio HD e la funzione compDraw(g, pos, x, y, w, h) lo disegna su una tela (valigette.js).
//  Funzioni pure provate in test/componenti.test.js.
// ============================================================================
const COMP = {
  atlas: 'img/componenti/atlas.png', atlasHd: 'img/componenti/atlas_hd.png', cell: [128, 96], cellHd: [256, 192], cols: 6, rows: 14,
  rarita: ['comune', 'noncomune', 'raro', 'epico', 'mitico', 'leggendario'].map((r) => 'img/componenti/rarita/' + r + '.png'),
};
// i disegni del foglio per reparto, dal livello di serie al più spinto: [nome del disegno, colonna, riga]
const COMP_POS = {
  turbo: [['ct12b', 0, 0], ['gtx3582', 1, 0], ['pte6466', 2, 0], ['efr9180', 3, 0], ['t51r', 4, 0]],
  exhaust: [['oem', 0, 1], ['hks', 1, 1], ['apexi', 2, 1], ['tomei', 3, 1], ['blitz', 4, 1], ['straight', 5, 1]],
  cat: [['oem', 0, 4], ['sport', 1, 4], ['tubolare', 2, 4], ['decat', 3, 4]],
  intake: [['oem', 0, 5], ['pf', 1, 5]],
  bov: [['oem', 0, 6], ['ssqv', 1, 6], ['raceport', 2, 6], ['greddy', 3, 6]],
  wastegate: [['int', 0, 7], ['tial', 1, 7]],
  suspension: [['oem', 0, 2], ['springs', 1, 2], ['dampers', 2, 2], ['tein', 3, 2], ['race', 4, 2], ['pro', 5, 2]],
  ecu: [['oem', 0, 3], ['haltech', 1, 3], ['link', 2, 3]],
  cams: [['oem', 0, 8], ['hks264', 1, 8], ['hks272', 2, 8]],
  intercooler: [['oem', 0, 9], ['hks', 1, 9]],
  clutch: [['oem', 0, 10], ['osgiken', 1, 10]],
  gearbox: [['oem', 0, 11], ['close', 1, 11]],
  tires: [['oem', 0, 12], ['r888r', 1, 12], ['etstreet', 2, 12]],
  final: [['oem', 0, 13], ['f3769', 1, 13], ['osg4083', 2, 13]],
};
// regole per nome, uguali per tutte le auto: il tipo di pezzo dice il disegno (null = niente disegno)
const COMP_NOMI = {
  turbo: (id) => (/^(none|sc|compressore)/.test(id) ? null : /twin|biturbo|ct12/.test(id) ? 'ct12b' : undefined),
  bov: (id) => (id === 'none' ? null : undefined),
  tires: (id) => (/drag|slick(?!s)|etstreet/.test(id) && !/semi/.test(id) ? 'etstreet' : /sport|semi|r888/.test(id) ? 'r888r' : undefined),
  suspension: (id) => (/coil/.test(id) ? 'tein' : undefined),
  gearbox: (id) => (id !== 'oem' && id !== 'stock' ? 'close' : undefined),
  clutch: (id) => (id !== 'oem' && id !== 'stock' ? 'osgiken' : undefined),
  final: (id) => (/lsd|quaife|auto/.test(id) ? 'osg4083' : undefined),
  intercooler: (id) => (/fmic|front|grande/.test(id) ? 'hks' : undefined),
  cat: (id) => (/decat|pista/.test(id) ? 'decat' : undefined),
  exhaust: (id) => (/race|gara|straight|dritto/.test(id) ? 'straight' : undefined),
};
// i disegni di un reparto che fanno da «scala» per i pezzi senza regola di nome (il disegno coi due turbo resta ai
// biturbo, lo scarico dritto a quelli da gara)
const COMP_SCALA = { turbo: (t) => t.filter((r) => r[0] !== 'ct12b'), exhaust: (t) => t.slice(1).filter((r) => r[0] !== 'straight') };

// il disegno { x, y } (in celle) per il pezzo id del reparto cat; items = i pezzi di quel reparto sull'auto
function compPos(cat, id, items) {
  const tab = COMP_POS[cat]; if (!tab) return null;
  const regola = COMP_NOMI[cat] || (() => undefined);
  const nome = (x) => { const r = regola(x); if (r !== undefined) return r; return tab.some((t) => t[0] === x) ? x : undefined; };
  const cella = (n) => { const e = tab.find((t) => t[0] === n); return e ? { x: e[1], y: e[2] } : null; };
  const n = nome(id);
  if (n === null) return null;
  if (n !== undefined) return cella(n);
  const lista = (items || []).map((it) => (typeof it === 'string' ? it : it.id));
  if (!lista.includes(id)) return null;
  if (lista[0] === id && cat !== 'turbo') return { x: tab[0][1], y: tab[0][2] };     // il primo del catalogo è quello di serie
  const resto = lista.filter((x, i) => nome(x) === undefined && !(i === 0 && cat !== 'turbo'));
  const scala = COMP_SCALA[cat] ? COMP_SCALA[cat](tab) : tab.slice(1);
  if (!scala.length) return null;
  const i = resto.indexOf(id), lv = resto.length <= 1 ? 0 : Math.round(i / (resto.length - 1) * (scala.length - 1));
  const e = scala[Math.max(0, Math.min(scala.length - 1, lv))];
  return { x: e[1], y: e[2] };
}
// i pezzi del reparto sull'auto in uso (TUNING di tuning.js/cars.js)
function compItems(cat) { return typeof TUNING !== 'undefined' && TUNING[cat] ? TUNING[cat].items : null; }
// Le schede dell'officina leggono il nome originale del pezzo: gli id generici
// (pf, catback, sp1...) si ripetono su auto con componenti fisicamente diversi.
const COMP_OFF = [
  'pannello', 'cono', 'fungo', 'trombette', 'airbox', 'carburatori',
  'terminale', 'doppio', 'centrale', 'libero', 'catback', 'turboback',
  'collettore', 'collettore-cat', 'cat-sport', 'decat', 'twin', 'aspirato',
  'compressore', 'centrifugo', 'turbina', 'vgt', 'recircolo', 'attuatore',
  'pompa', 'rail', 'pompa-rail', 'iniezione', 'volano', 'volano-ghisa',
  'volano-leggero', 'volano-alluminio', 'freno', 'pastiglie', 'freno-4', 'freno-6',
  'carboceramico', 'motore', 'pistoni', 'testata', 'camme', 'collettore-aria',
  'farfalla', 'sedile', 'carbonio', 'interni', 'barra', 'regalo',
  'mappa', 'limite-soft', 'limite-hard', 'limit-2', 'limit-3', 'limit-ritmo',
  'cambio', 'cambio-corsa', 'frizione', 'bidisco', 'scambiatore', 'scambiatore-acqua',
  'stradale-sport', 'semislick', 'slick', 'molle', 'coilover',
  'differenziale', 'autobloccante', 'spinterogeno', 'gestione', 'turbo-kit', 'mappatura-pop',
  'pannello-airbox', 'pannello-largo', 'cono-corto', 'presa-carbonio', 'terminale-ovale', 'terminale-pesante',
  'cat-flangiato', 'collettore-sportivo', 'downpipe', 'turbo-piccolo', 'turbo-medio', 'turbo-grande',
  'turbo-drag', 'turbo-ibrido', 'turbo-attuatore', 'turbo-vnt', 'twin-gt', 'cambio-sport',
  'cambio-drag', 'interni-nudi', 'cilindri', 'doppia-pompa', 'iniezione-rivista', 'testata-condotti',
  'doppio-carburatore', 'kit-motore',
  'scarico-sei', 'cat-sei', 'cat-421', 'collettore-421', 'collettore-41', 'terminale-rotondo', 'scarico-campanelli',
  'cambio-lungo', 'cambio-dct', 'turbo-dragc',
];
const COMP_OFF_COLS = 6;

function compOffNome(cat, it, stock) {
  const { id } = it;
  const n = (it.name || '').toLowerCase();
  switch (cat) {
    case 'intake':
      if (stock) return null;
      if (/carburatore/.test(n)) return 'carburatori';
      if (/cornetti|trombett/.test(n)) return 'trombette';
      if (/fungo|power flow/.test(n) || id === 'fungo') return 'fungo';
      if (/a cono|conico/.test(n) || id === 'cono') return /conico esportivo/.test(n) ? 'cono-corto' : 'cono';
      if (/^presa d.aria/.test(n)) return 'presa-carbonio';
      if (/airbox|presa d.aria|presa fredda/.test(n) && !/pannello/.test(n)) return 'airbox';
      if (id === 'pannello') return 'pannello-airbox';
      if (/maggiorato/.test(n)) return 'pannello-largo';
      return 'pannello';
    case 'exhaust':
      if (/due terminali|doppio terminale/.test(n)) return 'doppio';
      if (/6 in 1/.test(n)) return 'scarico-sei';
      if (/campanelli/.test(n)) return 'scarico-campanelli';
      if (id === 'centrale' || /senza silenziatore centrale/.test(n)) return id === 'turboback' ? 'turboback' : 'centrale';
      if (id === 'race' || /libero|straight pipe|escape direto/.test(n)) return 'libero';
      if (id === 'terminale') return 'terminale';
      if (/autotreno|furgone|sprinter/.test(n)) return 'terminale-pesante';
      if (/ponteira/.test(n)) return 'terminale-rotondo';
      if (/terminale|ponteira/.test(n)) return 'terminale-ovale';
      if (id === 'turboback') return 'turboback';
      return id === 'catback' ? 'catback' : null;
    case 'cat':
      if (stock) return null;
      if (/collettore/.test(n)) {
        if (id === 'decat') return 'collettore';
        const conCat = /\bcat\b|catalizzatore/.test(n);
        if (/6 in 1/.test(n)) return 'cat-sei';
        if (/4-2-1/.test(n)) return conCat ? 'cat-421' : 'collettore-421';
        if (/4-1/.test(n) && !conCat) return 'collettore-41';
        if (!conCat) return 'collettore-sportivo';
        return id === 'tubolare' ? 'collettore-cat' : 'cat-flangiato';
      }
      return id === 'decat' || /senza cat/.test(n) ? 'decat' : /\bcat\b|celle|catalizzatore/.test(n) ? 'cat-sport' : 'downpipe';
    case 'turbo':
      if (/biturbo|sequential|twin/.test(n) || id === 'tb_twin') return id === 'ct12b' ? null : id === 'tb_twin' ? 'twin' : 'twin-gt';
      if (/compressore|blower/.test(n) || id === 'sc') return /centrifugo/.test(n) ? 'centrifugo' : 'compressore';
      if (/aspirato/.test(n)) return 'aspirato';
      if (/geometria variabile|\bvnt\b/.test(n) || id === 'tb_vgt') return stock ? 'vgt' : 'turbo-vnt';
      if (['ct12b', 'gtx3582', 'pte6466', 'efr9180', 't51r'].includes(id)) return null;
      if (id === 'tb_dragc') return 'turbo-dragc';
      if (id === 'tb_drag') return 'turbo-drag';
      if (id === 'tb_alto' || id === 'big15') return 'turbo-grande';
      if (id === 'tb_basso' || id === 'mini05') return 'turbo-piccolo';
      if (id === 't3_12' || id === 'kkk09' || id === 'vl2_09') return 'turbo-attuatore';
      if (id === 'td04_19t' || id === 't3t4' || id === 'hybrid') return 'turbo-ibrido';
      if (id === 'big' || id === 'bar10' || id === 't3' || id === 't25' || id === 'turbo') return 'turbo-medio';
      return /kit/.test(n) ? 'turbo-kit' : 'turbina';
    case 'bov': return id === 'none' ? 'recircolo' : null;
    case 'wastegate': return id === 'int' ? 'attuatore' : null;
    case 'fuel': return id === 'oem' ? 'pompa-rail' : id === 'pompa' ? 'pompa' : /doppia pompa/.test(n) ? 'doppia-pompa' : 'rail';
    case 'displacement': return stock ? 'motore' : id === 'alesata' ? 'cilindri' : 'pistoni';
    case 'flywheel': return ({ oem: 'volano', pesante: 'volano-ghisa', leggero: 'volano-leggero', super: 'volano-alluminio' })[id];
    case 'brakes': return ({ oem: 'freno', pastiglie: 'pastiglie', sport: 'freno-4', race: 'freno-6', carbo: 'carboceramico' })[id];
    case 'weight': return stock ? 'interni' : id === 's1' ? 'sedile' : id === 's2' ? 'carbonio' : 'interni-nudi';
    case 'limiter': return ({ oem: 'mappa', soft: 'limite-soft', msd: 'limite-hard', '2step': 'limit-2', '3step': 'limit-3', stutter: 'limit-ritmo' })[id];
    case 'ecu':
      if (/kugelfischer|k-jetronic/.test(n)) return stock ? 'iniezione' : 'iniezione-rivista';
      if (/spinterogeno/.test(n)) return 'spinterogeno';
      return id === 'remap' ? 'mappa' : id === 'popbang' ? 'mappatura-pop' : id === 'standalone' && !/g4x/.test(n) ? 'gestione' : null;
    case 'gearbox': return stock ? 'cambio' : id === 'lungo' ? 'cambio-lungo' : id === 'dct' ? 'cambio-dct' : id === 'drag' ? 'cambio-drag' : id === 'sport' ? 'cambio-sport' : /innesti|corsa/.test(n) ? 'cambio-corsa' : null;
    case 'clutch': return id === 'race' ? 'bidisco' : id === 'sport' ? 'frizione' : null;
    case 'intercooler': return /aria.acqua/.test(n) ? 'scambiatore-acqua' : id === 'fmic' ? 'scambiatore' : null;
    case 'tires': return id === 'sport' ? 'stradale-sport' : id === 'semislick' ? 'semislick' : id === 'slick' ? 'slick' : null;
    case 'suspension': return id === 'springs' ? 'molle' : id === 'coilover' ? 'coilover' : null;
    case 'final': return id === 'quaife' ? 'autobloccante' : id === 'lsd' ? 'differenziale' : null;
    case 'special':
      if (/intercooler/.test(n)) return 'scambiatore';
      if (/compressore/.test(n)) return 'compressore';
      if (/turbin|geometria variabile|td04/.test(n)) return 'turbo-kit';
      if (/condotti e sedi/.test(n)) return 'testata-condotti';
      if (/testata|valvole/.test(n)) return 'testata';
      if (/albero a camme/.test(n)) return 'camme';
      if (id === 'cc300') return 'cilindri';
      if (/pistoni|compressione|maggiorazione|corsa lunga/.test(n) && !/collettore/.test(n)) return 'pistoni';
      if (/dhla/.test(n)) return 'doppio-carburatore';
      if (/weber|dhla|doppio corpo/.test(n)) return 'carburatori';
      if (/collettore/.test(n)) return 'collettore-aria';
      if (/farfallat/.test(n)) return 'farfalla';
      if (/pompa/.test(n)) return /iniettori/.test(n) ? 'pompa-rail' : 'pompa';
      if (/iniettori/.test(n)) return 'rail';
      if (/iniezione/.test(n)) return 'iniezione';
      if (/volano/.test(n)) return 'volano-leggero';
      if (/sedili/.test(n)) return 'sedile';
      if (/barra/.test(n)) return 'barra';
      if (/regalo/.test(n)) return 'regalo';
      return stock ? 'motore' : 'kit-motore';
    default: return null;
  }
}

function compOffVisual(cat, id, items) {
  const it = items && items.find((x) => x.id === id);
  const nome = it && compOffNome(cat, it, items[0] === it);
  const i = COMP_OFF.indexOf(nome);
  if (i >= 0) return { src: 'img/componenti/modifiche.svg', nome, x: i % COMP_OFF_COLS, y: Math.floor(i / COMP_OFF_COLS),
    cols: COMP_OFF_COLS, rows: Math.ceil(COMP_OFF.length / COMP_OFF_COLS) };
  const p = compPos(cat, id, items);
  return p && { src: COMP.atlasHd, ...p, cols: COMP.cols, rows: COMP.rows };
}

// Riquadro HTML con l'illustrazione, scalata con le percentuali della tavola.
function compHTML(cat, id, cls) {
  const p = compOffVisual(cat, id, compItems(cat)); if (!p) return '';
  const bx = p.x / (p.cols - 1) * 100, by = p.y / (p.rows - 1) * 100;
  return `<div class="${cls || 'comp-img'}" aria-hidden="true" style="background-image:url(${p.src});background-size:${p.cols * 100}% ${p.rows * 100}%;background-position:${bx}% ${by}%"></div>`;
}

(function compUI() {
  if (typeof document === 'undefined') return;
  const css = document.createElement('style');
  css.textContent = `.comp-img{width:100%;max-width:240px;aspect-ratio:4/3;margin:0 auto 6px;background-repeat:no-repeat;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}
.comp-mini{flex:0 0 auto;width:52px;height:39px;margin-right:8px;background-repeat:no-repeat;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}.of-head:has(.comp-mini){justify-content:flex-start}.of-head:has(.comp-mini) .of-i{margin-left:auto}`;
  document.head.appendChild(css);
  let im = null, fr = null;
  window.compImg = function (cb) {
    if (im && im.complete && im.naturalWidth) return cb && cb(im), im;
    if (!im) { im = new Image(); im.src = COMP.atlasHd; }
    if (cb) im.addEventListener('load', () => cb(im), { once: true });
    return null;
  };
  window.compFrame = function (r, cb) {
    fr = fr || [];
    if (fr[r] && fr[r].complete && fr[r].naturalWidth) return cb && cb(fr[r]), fr[r];
    if (!fr[r]) { fr[r] = new Image(); fr[r].src = COMP.rarita[r]; }
    if (cb) fr[r].addEventListener('load', () => cb(fr[r]), { once: true });
    return null;
  };
  // disegna la casella p del foglio HD in (x, y, w, h) su una tela, a pixel morbidi (sono illustrazioni)
  window.compDraw = function (g, p, x, y, w, h) {
    const a = window.compImg(); if (!a || !p) return false;
    const [cw, ch] = COMP.cellHd, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;
    g.drawImage(a, p.x * cw, p.y * ch, cw, ch, x, y, w, h); g.imageSmoothingEnabled = sm; return true;
  };
  window.compImg();                                   // il foglio arriva in sottofondo, così è pronto per officina e valigette
})();

if (typeof window !== 'undefined') Object.assign(window, { COMP, COMP_POS, COMP_NOMI, compPos, compItems, compHTML });
