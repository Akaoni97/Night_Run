// ============================================================================
//  Night Run · Menu «Racing pixel» (v0.213): icone a pixel nelle pagine del menu (Tab)
//  Va con menu_pixel.css. Aggiunge un'icona a pixel (<mp-i class="mpi">, un tag suo: altri file cercano il primo <i> di un riquadro per le barre) ai titoli dei riquadri, alle sottoschede delle
//  Impostazioni, a ogni impostazione, alle statistiche della Partita, ai servizi dell'Officina e ai dati del Quadro.
//  Non sposta niente e non cambia testi né controlli: le icone si vedono solo con l'interfaccia Racing pixel
//  (fuori da html.pixel menu_pixel.css le nasconde); con Street Racing e Classico il menu resta com'era.
//  Le icone sono sprite da 10×10 (# pieno, + mezzotono) come quelle di premium.js, trasformate in maschere CSS --mp-<nome>.
// ============================================================================
const MP_PIXEL = {
  monitor: '########## #++++++++# #++++++++# #++++++++# #++++++++# ########## ....##.... ...####... .########. ..........',
  buttons: '.......... ####..#### #++#..#++# ####..#### .......... ####..#### #++#..#++# ####..#### .......... ..........',
  radio:   '........#. .......#.. ########## #++#.....# #++#.###.# #++#.....# #++#.###.# ########## .#......#. ..........',
  topbar:  '########## #+#+#+#+## ########## .......... #........# #........# #........# #........# ########## ..........',
  radar:   '...####... ..#....#.. .#..##..#. #..#..#..# #..#.##..# #....##..# .#....#.#. ..#....#.. ...####... ..........',
  pause:   '.......... .###..###. .###..###. .###..###. .###..###. .###..###. .###..###. .###..###. .###..###. ..........',
  bars:    '.......... .......##. .......##. ....##.##. ....##.##. .##.##.##. .##.##.##. .##.##.##. ########## ..........',
  bubble:  '.########. ##++##++## #+++##+++# #+++##+++# #++++++++# #+++##+++# ##++++++## .#######.. ..##...... ..#.......',
  cloud:   '...###.... .##+++##.. #+++++++#. #+++++++## .#++++++#. ..######.. ......##.. .......#.. ........## ........##',
  dense:   '###.###.## ###.###.## ###.###.## .......... ###.###.## ###.###.## ###.###.## .......... ###.###.## ###.###.##',
  sun:     '#...#...#. .#..#..#.. ..#####... ..#+++#... ###+++#### ..#+++#... ..#####... .#..#..#.. #...#...#. ..........',
  lamp:    '.######... .#++++#... ..####.... ...##..... ...##..... ...##..... ...##..... ...##..... ..####.... .######...',
  leaf:    '.......### .....##++# ...##+++## ..#+++++#. .#+++++#.. .#++++#... .####..... .#........ #......... ..........',
  people:  '.##....##. .##....##. .......... ####..#### ####..#### .##....##. .##....##. .##....##. .#.#..#.#. .#.#..#.#.',
  tyre:    '...####... .##++++##. .#++##++#. #++#..#++# #++#..#++# #++#..#++# .#++##++#. .##++++##. ...####... ..........',
  film:    '########## #.#.#.#.## ########## #++++++++# #++++++++# #++++++++# ########## #.#.#.#.## ########## ..........',
  speaker: '....##.... ...#+#..#. ####+#...# #+++##.#.# #+++##.#.# ####+#...# ...#+#..#. ....##.... .......... ..........',
  camera:  '.......... ...###.... ########## #++####++# #++#++#++# #++#++#++# #++####++# ########## .......... ..........',
  skull:   '..######.. .########. ##..##..## ##..##..## ########## .###..###. ..######.. ..#.#.#.#. .......... ..........',
  ghost:   '...####... ..######.. .##.##.##. .##.##.##. .########. .########. .########. .########. .#.##.#.#. ..........',
  cuffs:   '.......... .###..###. #...##...# #...##...# #...##...# .###..###. .......... .......... .......... ..........',
  crash:   '#...#...#. .#..#..#.. ..#.#.#... ...###.... #########. ...###.... ..#.#.#... .#..#..#.. #...#...#. ..........',
  car:     '.......... .......... ...####... ..#++++#.. .########. ########## ########## .##....##. .......... ..........',
  drop:    '....#..... ....#..... ...###.... ..#####... .###+###.. .##+++##.. .#######.. ..#####... .......... ..........',
  bolt:    '.....###.. ....###... ...###.... ..######.. ....###... ...###.... ..###..... ..##...... .##....... ..........',
  disc:    '...####... .########. .##+..+##. ##+.##.+## ##.####.## ##+.##.+## .##+..+##. .########. ...####... ..........',
  disk:    '#########. #+#####+## #+#####+## #+++++++## ########## #+######+# #+#....#+# #+#....#+# ########## ..........',
  paint:   '..######.. .#++++++#. #+##++++## #+##++#++# #+++++++#. #+#++++#.. #+##++##.. .######... .......... ..........',
  pad:     '.......... .######... ##++##++## #+####+#+# #++##++++# ########## .##....##. .......... .......... ..........',
  launch:  '#.#.#..... .#.#.#.... #.#.#..... .#.#.#.... #.#.#..... #......... #......... #......... #......... ..........',
};
// quale icona per quale cosa: parole all'inizio del testo (minuscole) → nome; i nomi senza voce qui sopra vengono da premium.js (--pi-)
const MP_TITOLI = [
  ['qualità', 'monitor'], ['scritte', 'bubble'], ['prestazioni', 'gauge'], ['interfaccia', 'monitor'], ['volumi', 'speaker'],
  ['tasti', 'keys'], ['scorciatoie', 'keys'], ['joystick', 'pad'], ['aiuti', 'wheel'], ['modalità', 'car'], ['salvataggi', 'disk'], ['colore', 'paint'],
  ['come si gioca', 'info'], ['officina', 'wrench'], ['bagagliaio', 'box'], ['guida', 'wheel'], ['comandi', 'power'],
  ['limitatore', 'launch'], ['sviluppatori', 'code'], ['suoni', 'speaker'], ['campioni', 'speaker'], ['aggiornamenti', 'info'],
  ['statistiche', 'bars'], ['quadro', 'gauge'], ['rapporti', 'gear'], ['soldi', 'coin'], ['polizia', 'siren'], ['meteo', 'weather'],
];
const MP_SOTTO = { grafica: 'monitor', audio: 'speaker', tasti: 'keys', guida: 'wheel' };
const MP_IMPOSTA = {
  q3d: 'sun', hudModeSel: 'monitor', leg_tach: 'gauge', leg_btn: 'buttons', leg_radio: 'radio', leg_barra: 'topbar', leg_scala: 'radar',
  clockSel: 'clock', meteoSel: 'weather', pausaSel: 'pause', fpsSel: 'bars', animeSel: 'bubble', reaSel: 'bubble', pensSel: 'cloud',
  suggSel: 'info',
};
const MP_PREST = [['grafica', 'sun'], ['densità', 'dense'], ['bagliore', 'sun'], ['luci', 'lamp'], ['vita', 'leaf'], ['passanti', 'people'],
  ['dettagli', 'tyre'], ['gomme', 'tyre'], ['fotogrammi', 'film']];
const MP_STAT = [
  ['ore', 'clock'], ['velocità', 'gauge'], ['fughe', 'siren'], ['seminate', 'ghost'], ['prese', 'cuffs'], ['record', 'trophy'],
  ['scuse', 'chat'], ['verbali', 'camera'], ['multe', 'coin'], ['incidenti', 'crash'], ['auto distrutte', 'skull'], ['volte in rosso', 'alert'],
  ['contanti', 'coin'], ['soldi', 'coin'], ['km', 'road'], ['lavori', 'box'], ['guadagnato', 'coin'], ['ricercato', 'siren'],
];
const MP_SERVIZI = [['carrozzeria', 'car'], ['gomme', 'tyre'], ['tagliando', 'drop'], ['olio', 'drop'], ['candele', 'bolt'], ['pastiglie', 'disc'],
  ['freni', 'disc'], ['lavaggio', 'drop'], ['benzina', 'fuel']];
const MP_TELE = [['coppia', 'gear'], ['potenza', 'bolt'], ['farfalla', 'gauge'], ['slittamento', 'tyre'], ['0-100', 'launch'], ['400', 'flag'],
  ['olio', 'drop'], ['acqua', 'drop'], ['press', 'gauge'], ['afr', 'fuel'], ['gomme', 'tyre'], ['volt', 'bolt']];

// la prima voce il cui inizio sta all'inizio del testo (o, in mancanza, dentro): null se nessuna
function mpScegli(testo, voci) {
  const t = String(testo || '').trim().toLowerCase();
  if (!t) return null;
  for (const [k, v] of voci) if (t.startsWith(k)) return v;
  for (const [k, v] of voci) if (t.includes(k)) return v;
  return null;
}
// lo sprite come percorso svg (stesso disegno di premium.js: ogni pixel un quadrato di 2 su una tela 24×24)
function mpPercorso(sprite, ink) {
  return sprite.split(' ').map((riga, y) => {
    let p = '';
    for (let x = 0; x < riga.length; x++) if (riga[x] === ink) p += `M${(x + 1) * 2} ${(y + 1) * 2}h2v2h-2z`;
    return p;
  }).join('');
}
function mpSvg(nome) {
  const s = MP_PIXEL[nome]; if (!s) return '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges">'
    + '<path fill="#000" fill-opacity=".35" d="' + mpPercorso(s, '+') + '"/><path fill="#000" d="' + mpPercorso(s, '#') + '"/></svg>';
}
const mpVar = (nome) => (MP_PIXEL[nome] ? 'var(--mp-' + nome + ')' : 'var(--pi-' + nome + ')');

if (typeof module !== 'undefined') module.exports = { MP_PIXEL, MP_TITOLI, MP_IMPOSTA, MP_STAT, MP_SERVIZI, MP_TELE, mpScegli, mpSvg, mpPercorso };

(() => {
  if (typeof document === 'undefined') return;
  const st = document.createElement('style'); st.id = 'mpIcone';
  st.textContent = ':root{' + Object.keys(MP_PIXEL).map((k) => '--mp-' + k + ':url("data:image/svg+xml,' + encodeURIComponent(mpSvg(k)) + '");').join('') + '}';
  document.head.appendChild(st);

  const icona = (nome, cls = '') => { const i = document.createElement('mp-i'); i.className = 'mpi' + (cls ? ' ' + cls : ''); i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--m', mpVar(nome)); return i; };
  // un'icona sola per elemento: se c'è già (stesso nome) non si tocca, se il testo è cambiato si cambia
  const metti = (el, nome, primo = true, cls) => {
    if (!el || !nome) return;
    const c = el.querySelector(':scope > .mpi');
    if (c) { if (c.dataset.n !== nome) { c.style.setProperty('--m', mpVar(nome)); c.dataset.n = nome; } return; }
    const i = icona(nome, cls); i.dataset.n = nome;
    if (primo) el.insertBefore(i, el.firstChild); else el.appendChild(i);
  };
  // testo proprio di un elemento (senza i figli che sono controlli)
  const testo = (el) => [...el.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !/^(SELECT|INPUT|BUTTON|I|EM|MP-I)$/.test(n.tagName))).map((n) => n.textContent).join(' ');

  function decora() {
    const main = document.querySelector('.gm-main'); if (!main) return;
    for (const h of main.querySelectorAll('.gm-page .panel > h2, .gm-page section.panel > h2')) metti(h, mpScegli(testo(h), MP_TITOLI) || 'info', true, 'mp-h');
    for (const b of main.querySelectorAll('.gm-subs button')) metti(b, MP_SOTTO[(b.querySelector('.st-tn') || b).textContent.trim().toLowerCase()] || 'settings');
    for (const l of main.querySelectorAll('label.qsel')) {
      const s = l.querySelector('select, input'); if (!s) continue;
      metti(l, MP_IMPOSTA[s.id] || mpScegli(testo(l), MP_PREST) || 'settings');
    }
    for (const s of main.querySelectorAll('.gs-stat')) { const sm = s.querySelector('small'); metti(s, mpScegli(sm && sm.textContent, MP_STAT) || 'info'); }
    for (const s of main.querySelectorAll('.svc')) { const b = s.querySelector(':scope > b'); metti(s, mpScegli(b && b.textContent, MP_SERVIZI) || 'wrench'); }
    for (const t of main.querySelectorAll('.tele .t, .pods .pod')) metti(t, mpScegli(t.textContent, MP_TELE) || 'gauge');
    // cursori: la parte riempita segue il valore (la pista a tacche la disegna menu_pixel.css)
    for (const r of main.querySelectorAll('input[type=range]')) riempi(r);
  }
  function riempi(r) {
    const min = +r.min || 0, max = r.max === '' ? 100 : +r.max, v = +r.value;
    const p = max > min ? Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100)) : 0;
    r.style.setProperty('--mpv', p.toFixed(1) + '%');
  }
  let atteso = 0;
  const presto = () => { if (atteso) return; atteso = requestAnimationFrame(() => { atteso = 0; decora(); }); };
  function avvia() {
    const main = document.querySelector('.gm-main'); if (!main) return setTimeout(avvia, 400);
    decora();
    new MutationObserver(presto).observe(main, { childList: true, subtree: true, characterData: true });
    main.addEventListener('input', (e) => { if (e.target && e.target.type === 'range') riempi(e.target); });
    // un valore cambiato da codice (un'auto nuova, «Come di serie»): si riallinea quando il menu si apre e ogni tanto
    setInterval(() => { const gm = document.getElementById('gameMenu'); if (!gm || gm.hidden) return; for (const r of main.querySelectorAll('input[type=range]')) riempi(r); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
