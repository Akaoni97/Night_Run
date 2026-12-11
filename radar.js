'use strict';
// Il radar delle corsie (v0.192), al posto di quello disegnato dentro la scena (`drawLaneRadar` di street2d.js, che resta come
// riserva: `Street2D.radarVecchio = true`). È una tela sua nell'interfaccia (il contenitore `.hud` della radio), sotto la radio: nitida alla risoluzione
// dello schermo e fuori dallo zoom della telecamera.
// - Vista da 60 m dietro a 200 m davanti, con le tacche a 50 m (v0.193: la portata segue la velocità, `radPortata`: da 120 a 320 m
//   davanti e da 60 a 115 m dietro, tacche in `radTacche`; la tua auto è un'auto nel colore della vernice, non più una freccia rossa); le tre corsie (la 3, di sorpasso, in alto, come sulla strada)
//   e la corsia d'emergenza sottile in basso.
// - I veicoli per forma (auto, camion e pullman lunghi, volante coi lampeggianti) e per colore secondo la velocità rispetto a
//   te: azzurro chi è più lento e lo raggiungi, grigio chi va come te, arancio chi arriva da dietro più forte; la scia dice
//   quanto in fretta si avvicina. Stop accesi quando frenano forte, freccia quando cambiano corsia.
// - Accanto alla tua auto le frecce del cambio corsia: verde libera, rossa occupata (angolo cieco o chi arriva forte da dietro);
//   se sterzi verso una corsia occupata, la freccia lampeggia e in fondo compare ANGOLO CIECO.
// - Avviso di frenata: l'auto davanti a meno di RAD.ttcGiallo s dall'urto accende il radar d'arancio, sotto RAD.ttcRosso di
//   rosso con «FRENA» e i metri.
// - Ostacoli fermi in corsia (incidenti, controlli) col triangolo e i metri, prima di vederli.
// - In fondo una riga: corsia, metri dall'auto davanti e la sua velocità rispetto alla tua; CODA; VOLANTI n negli inseguimenti.
// - Strada libera: si fa più trasparente. Pure e provate in test/radar.test.js: radCorsiaLibera, radTtc, radColore.
// - STRADA AVANTI (v0.264, al posto della mappa a barra in basso al centro, che non c'è più): sotto le corsie una striscia da
//   RAD.strada.dietro m dietro a RAD.strada.avanti m davanti con le tappe (lettera e colore del locale), le consegne, la meta
//   del lavoro (bandierina; oltre la striscia resta sul bordo coi km), la polizia (pattuglie, controlli, blocchi, volanti che
//   ti inseguono, autovelox, Tutor col tratto controllato in blu) e, in ambra, il pezzo di strada che si vede nelle corsie.
//   Sotto, una riga con le prossime cose e i metri (`radProssimi`). Autovelox, Tutor e locali vicini compaiono anche nella
//   corsia d'emergenza della vista delle corsie, prima di vederli sulla strada.
const RAD = { da: -60, a: 200, tacche: [-50, 50, 100, 150], ttcGiallo: 3.5, ttcRosso: 1.8, scia: 1.6, libero: { dietro: 7, davanti: 7, kDietro: 2.6, kDavanti: 1.4 },
  // v0.193: la portata segue la velocità (secondi di strada, non metri): davanti `avanti` s (tra min e max m), dietro `dietro` s più `dietro0` m
  portata: { avanti: 5.5, aMin: 120, aMax: 320, dietro: 1.3, dietro0: 45, dMin: 60, dMax: 115 },
  // v0.264: la striscia della strada avanti (metri) e oltre quanti metri un segno si fa più tenue
  strada: { dietro: 300, avanti: 3000, lontano: 1500 } };
// lettere dei locali sulla striscia (come la vecchia mappa in basso; bar, autogrill e motel ora hanno la loro)
const RAD_POSTI = { fuel: 'B', shop: 'L', niko: 'O', style: 'E', dealer: 'A', junk: 'S', casino: 'C', meet: 'R', bar: 'BAR', grill: 'G', motel: 'M', motori: 'N' };
const RAD_POL = { velox: 'AUTOVELOX', tutor0: 'TUTOR', check: 'CONTROLLO', block: 'BLOCCO', patrol: 'POLIZIA', tail: 'POLIZIA', alcol: 'ETILOMETRO', chase: 'VOLANTE' };
// le prossime cose da scrivere sotto la striscia: la meta, la polizia più vicina (entro `lontano`), poi i locali, ognuno una volta
// voci: { x, t: 'meta'|'pol'|'posto', id, nome }; d = dove sei. Ritorna al massimo `n` voci in ordine d'importanza.
function radProssimi(voci, d, n = 3) {
  const avanti = voci.filter((v) => v.x - d > -5).sort((a, b) => a.x - b.x), out = [], visti = new Set();
  const meta = avanti.find((v) => v.t === 'meta'); if (meta) out.push(meta);
  const pol = avanti.find((v) => v.t === 'pol' && v.x - d < RAD.strada.lontano); if (pol) out.push(pol);
  for (const v of avanti) { if (out.length >= n) break; if (v.t !== 'posto' || visti.has(v.id)) continue; visti.add(v.id); out.push(v); }
  return out.slice(0, n);
}

// Entro 300 m dai precedenza alla tappa della missione, poi alla prima uscita.
function radUscita(voci, d) {
  const mete = new Set(voci.filter((v) => v.t === 'meta').map((v) => v.x));
  let prossima = null;
  for (const v of voci) {
    if (v.t !== 'posto' || v.x < d || v.x - d > 300) continue;
    if (mete.has(v.x)) return v;
    if (!prossima || v.x < prossima.x) prossima = v;
  }
  return prossima;
}

// quanto vede il radar alla velocità v (m/s): { da, a } in metri (da è negativo, dietro di noi)
function radPortata(v) {
  const P = RAD.portata, s = Math.abs(v || 0);
  return { da: -Math.round(Math.max(P.dMin, Math.min(P.dMax, P.dietro0 + s * P.dietro))), a: Math.round(Math.max(P.aMin, Math.min(P.aMax, s * P.avanti))) };
}
// le tacche delle distanze per quella portata: ogni 50 m fino a 220 m, poi ogni 100; dietro a −50 (e −100 se ci sta)
function radTacche(da, a) {
  const passo = a > 220 ? 100 : 50, t = [];
  for (let m = -50; m > da + 8; m -= 50) t.unshift(m);
  for (let m = passo; m < a - 12; m += passo) t.push(m);
  return t;
}

// la corsia `lane` è libera per noi? nessuno accanto (angolo cieco) e nessuno che arriva da dietro più forte di noi in tempo
function radCorsiaLibera(ents, dist, myV, lane, zOf) {
  const L = RAD.libero;
  for (const e of ents) {
    if (!(e.kind === 'traffic' || e.kind === 'police') || e.lane === 0) continue;
    const z = e._z ?? zOf(e.lane); if (Math.abs(z - zOf(lane)) > 1.7 && e.to !== lane) continue;
    const rel = e.x - dist, half = (e.len || 4.6) / 2, ev = e.v || 0;
    if (rel > -(L.dietro + half + Math.max(0, ev - myV) * L.kDietro) && rel < L.davanti + half + Math.max(0, myV - ev) * L.kDavanti) return false;
  }
  return true;
}
// secondi all'urto con chi sta davanti nella nostra corsia (Infinity se non ci si avvicina), metri e differenza di velocità
function radTtc(ents, dist, myV, laneZ, zOf) {
  let best = null;
  for (const e of ents) {
    if (!(e.kind === 'traffic' || e.kind === 'police') || e.lane === 0) continue;
    const z = e._z ?? zOf(e.lane); if (Math.abs(z - laneZ) > 1.7) continue;
    const rel = e.x - dist; if (rel <= 0 || rel > RAD.portata.aMax) continue;
    if (!best || rel < best.rel) best = { rel, e };
  }
  if (!best) return null;
  const gap = Math.max(0, best.rel - ((best.e.len || 4.6) + 4.5) / 2), dv = myV - (best.e.v || 0);
  return { gap, dv, ttc: dv > 0.3 ? gap / dv : Infinity, e: best.e };
}
// colore del veicolo: più lento davanti (azzurro), uguale (grigio), più veloce da dietro (arancio)
function radColore(rel, ev, myV) {
  const dv = ev - myV;
  if (rel < 0 && dv > 2.5) return 'veloce';
  if (rel > 0 && dv < -2.5) return 'lento';
  return 'pari';
}

(function () {
  if (typeof document === 'undefined' || typeof Street2D === 'undefined') return;
  const P = Street2D.prototype, vecchio = P.drawLaneRadar;
  const COL = { lento: '#5cc8ff', pari: '#a3abc2', veloce: '#ff9a3c', camion: '#d8cfb6', taxi: '#f2c23c', fondo: 'rgba(9,9,15,.78)', bordo: 'rgba(255,176,60,.34)',
    corsia: '#1a1e2c', corsia2: '#20253a', riga: 'rgba(240,236,220,.8)', tratt: 'rgba(240,236,220,.5)', emerg: '#12141c', testo: '#e9dccb', fioco: '#9a8f86', verde: '#7dff9a', rosso: '#ff4d4d', giallo: '#ffb43c' };
  let cv = null, cx = null, W = 0, H = 0, dpr = 1, fitT = 0, ultimo = 0, lampoNo = 0, lampoLato = 0, laneOld = 0, scuro = 0, vDa = RAD.da, vA = RAD.a;
  let fontUtente = '';
  const zOf = (l) => (typeof GAME_LANE_Z !== 'undefined' ? GAME_LANE_Z[l] ?? 0 : 0);

  function monta() {
    const r = document.getElementById('radioBtn'), hud = r && r.parentElement; if (!hud) return false;   // il contenitore della radio (classe hud)
    cv = document.createElement('canvas'); cv.id = 'radarCv'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;pointer-events:none;display:none;z-index:2';
    hud.appendChild(cv); cx = cv.getContext('2d'); return true;
  }
  // sotto la radio (e sotto il pulsante dello schermo intero), largo quanto la radio
  function misura() {
    const radio = document.getElementById('radioBtn'), hud = radio && radio.parentElement, fs = document.getElementById('fsBtn');   // la radio dice dove (il suo bordo destro) e quanto largo
    if (!hud || !radio) return;
    fontUtente = getComputedStyle(document.documentElement).getPropertyValue('--nr-font-quadrante').trim();
    const h = hud.getBoundingClientRect(), r = radio.getBoundingClientRect(), f = fs && fs.offsetParent ? fs.getBoundingClientRect() : null;
    const tocco = matchMedia && matchMedia('(pointer: coarse)').matches;
    // v0.193: largo come la radio intera (non come la radio rimpicciolita: leggibilita.js), per la grandezza scelta
    const k = (window.NightRadar && NightRadar.scala) || 1;
    const w = Math.round(tocco ? Math.max(180, Math.min(240, r.width || 300)) : Math.min(Math.max(240, Math.min(330, h.width * 0.48 - 12)) * k, Math.max(240, h.width * 0.27)));   // mai fino alla striscia gialla al centro
    const fSopra = f && f.height && f.right > r.right - w - 4;     // il pulsante dello schermo intero conta solo se sta sopra il radar
    const top = Math.round(Math.max(r.bottom, fSopra ? f.bottom : 0) - h.top + 8), left = Math.round(Math.min(r.right, innerWidth - 4) - w - h.left - (hud.clientLeft || 0));
    const fs0 = Math.max(10, Math.round(w / 28)), hh = Math.round(w * 0.42) + striscia(fs0);   // v0.264: più la striscia della strada avanti
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (W !== w || H !== hh) { W = w; H = hh; cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); cv.style.width = w + 'px'; cv.style.height = hh + 'px'; }
    cv.style.top = top + 'px'; cv.style.left = left + 'px';
  }
  // stile Racing pixel (v0.211, html.pixel di premium.js): angoli vivi e il carattere VT323 dei display, un po' più grande
  const pix = () => document.documentElement.classList.contains('pixel') && !document.documentElement.classList.contains('classico');
  const fnt = (w, px) => {
    if (fontUtente) return `${w} ${px}px ${fontUtente}`;
    return pix() ? `400 ${Math.round(px * 1.35)}px "VT323", "Share Tech Mono", monospace` : `${w} ${px}px "Share Tech Mono", monospace`;
  };
  const striscia = (fs) => Math.round(fs * 1.9) + fs + 14;   // altezza della striscia della strada avanti e della sua riga
  const rr = (x, y, w, h, r) => { if (pix()) r = 0; cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };

  // ---- la strada avanti (v0.264) ----
  const fmtD = (m) => (m < 1000 ? Math.max(0, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km');
  // tutto quello che c'era sulla mappa in basso: locali, consegne, carichi, meta del lavoro, polizia
  function raccogli(game, d) {
    const S = RAD.strada, a = d - S.dietro, b = d + S.avanti, out = [];
    if (game.placesOn && game.placesBetween) for (const p of game.placesBetween(a, b)) out.push({ x: p.x, t: 'posto', id: p.id, nome: p.what || p.name, nomeUscita: p.name, col: p.col, txt: RAD_POSTI[p.id] || '•' });
    for (const e of game.ents || []) if (e.kind === 'drop' && e.x > a) out.push({ x: e.x, t: 'consegna', id: 'drop', nome: 'consegna', col: '#b8ff3a', txt: 'C' });
    if (game.polMap) for (const q of game.polMap(a, b)) out.push(q.t === 'span' ? { x: q.x, x2: q.x2, t: 'span', id: 'span' } : { x: q.x, t: 'pol', id: q.t, nome: RAD_POL[q.t] || 'POLIZIA' });
    const GR = game.garaRadar && game.garaRadar();                  // gare.js: il traguardo dello sprint è la meta
    if (GR && GR.fine) out.push({ x: GR.fine, t: 'meta', id: 'meta', nome: 'TRAGUARDO' });
    if (game.s && game.s.vg && typeof VG !== 'undefined') {
      const seen = new Set();
      for (const it of game.s.trunk || []) if ((it.kind === 'scatola' || it.kind === 'bancale') && !it.first && !seen.has(it.to)) {
        seen.add(it.to); const x = VG.stop(it.to).x; if (x > a && x < b) out.push({ x, t: 'carico', id: 'carico', nome: 'scarico', col: '#2ee6ff', txt: 'P' });
      }
      const G = game.vgGoal && game.vgGoal();
      if (G && Number.isFinite(G.x) && G.x - d > -S.dietro + 10) out.push({ x: G.x, t: 'meta', id: 'meta', nome: (G.title || 'meta').toUpperCase() });
    }
    return out;
  }
  // i segni della polizia, piccoli e netti (come quelli della vecchia mappa): volante coi lampeggianti, controllo, blocco, autovelox, Tutor
  function polIco(id, x, y, s, t) {
    const u = s / 16, X = Math.round(x - s / 2), Y = Math.round(y - s / 2), R = (a, b, c, d, col) => { cx.fillStyle = col; cx.fillRect(X + a * u, Y + b * u, c * u, d * u); };
    const lb = Math.floor(t * 4) % 2, blu = lb ? '#2a6bff' : '#123', ros = lb ? '#311' : '#ff2a3a';
    const car = (o, w) => { R(o, 8, w, 4, '#f2f4f8'); R(o + 1, 6, w - 2, 2, '#f2f4f8'); R(o, 10, w, 1, '#1c3cff'); R(o + 1, 12, 2, 2, '#111'); R(o + w - 3, 12, 2, 2, '#111'); };
    if (id === 'velox') { R(7, 9, 2, 7, '#7d8590'); R(2, 0, 12, 10, '#101216'); R(3, 1, 10, 8, '#bfc5ce'); R(3, 1, 10, 2, '#ff8a1a'); R(4, 4, 4, 4, '#0d1224'); R(10, 4, 2, 4, '#ffd75a'); return; }
    if (id === 'tutor0' || id === 'tutor1') { R(7, 8, 2, 8, '#7d8590'); R(1, 1, 12, 7, '#101216'); R(2, 2, 10, 5, '#2a4fb8'); R(3, 3, 3, 3, '#9fe7ff'); R(9, 3, 2, 2, id === 'tutor0' ? '#39ff7a' : '#ff4030'); return; }
    if (id === 'check') { R(1, 6, 14, 4, '#f2f2f2'); for (const k of [2, 6, 10]) R(k, 6, 2, 4, '#d9222a'); R(2, 10, 2, 5, '#555'); R(12, 10, 2, 5, '#555'); R(6, 2, 2, 3, blu); R(8, 2, 2, 3, ros); return; }
    if (id === 'block') { car(0, 7); car(9, 7); R(2, 3, 1, 3, blu); R(4, 3, 1, 3, ros); R(11, 3, 1, 3, blu); R(13, 3, 1, 3, ros); return; }
    car(1, 14); R(4, 6, 3, 2, '#243a5e'); R(9, 6, 3, 2, '#243a5e'); R(5, 3, 2, 3, blu); R(9, 3, 2, 3, ros);
  }
  function strada(voci, game, d, t, DA, A, y0, fs, pad, w) {
    const ga = cx.globalAlpha, S = RAD.strada, th = Math.round(fs * 1.9), x0 = pad, x1 = w - pad, y1 = y0 + th, yc = (y0 + y1) / 2;
    const sx = (m) => x0 + (m + S.dietro) / (S.avanti + S.dietro) * (x1 - x0);
    // fondo, riga che scorre, tacche dei km
    rr(x0, y0, x1 - x0, th, 3); cx.fillStyle = '#0c0e17'; cx.fill(); cx.strokeStyle = 'rgba(255,176,60,.22)'; cx.lineWidth = 1; cx.stroke();
    cx.save(); rr(x0, y0, x1 - x0, th, 3); cx.clip();
    cx.fillStyle = 'rgba(240,236,220,.22)'; const pp = (x1 - x0) / ((S.avanti + S.dietro) / 60), off = ((d / 60) % 1) * pp;
    for (let x = x0 - off; x < x1; x += pp) cx.fillRect(Math.round(x), Math.round(yc), Math.round(pp * 0.55), 1);
    cx.fillStyle = 'rgba(255,255,255,.12)';
    for (let m = 500; m < S.avanti; m += 500) cx.fillRect(Math.round(sx(m)), m % 1000 ? y1 - 3 : y0 + 2, 1, m % 1000 ? 2 : th - 4);
    // il pezzo di strada che si vede nelle corsie
    cx.fillStyle = 'rgba(255,176,60,.12)'; cx.fillRect(sx(DA), y0, sx(A) - sx(DA), th);
    cx.fillStyle = 'rgba(255,176,60,.45)'; cx.fillRect(Math.round(sx(A)), y0, 1, th);
    // Tutor: il tratto controllato
    for (const q of voci) if (q.t === 'span') {
      const a = Math.max(x0, sx(q.x - d)), b = Math.min(x1, sx(q.x2 - d)), dentro = d > q.x && d < q.x2;
      cx.fillStyle = dentro ? 'rgba(70,120,255,.5)' : 'rgba(47,98,255,.26)'; cx.fillRect(a, y0 + 3, b - a, th - 6);
      cx.fillStyle = 'rgba(120,160,255,.85)'; cx.fillRect(a, y0 + 3, b - a, 1); cx.fillRect(a, y1 - 4, b - a, 1);
    }
    // segni: locali e consegne a etichetta, polizia a icona; i lontani più tenui
    cx.font = fnt(700, Math.max(8, fs - 2)); cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const uscita = radUscita(voci, d);
    const ord = voci.filter((q) => q.t !== 'span' && q.t !== 'meta').sort((a, b) => (a.t === 'pol') - (b.t === 'pol'));
    for (const q of ord) {
      const rel = q.x - d; if (rel < -S.dietro || rel > S.avanti) continue;
      const x = sx(rel); cx.globalAlpha = ga * (rel > S.lontano ? 0.55 : 1);
      if (q.t === 'pol') {
        if (q.id === 'chase' && Math.floor(t * 4) % 2) { cx.save(); cx.shadowColor = '#ff2a3a'; cx.shadowBlur = 8; polIco(q.id, x, yc, th - 2, t); cx.restore(); }
        else polIco(q.id, x, yc, th - 2, t);
        continue;
      }
      const small = q.t === 'carico', hh = small ? th * 0.5 : th - 5, ww = Math.max(hh, cx.measureText(q.txt).width + 6);
      const yy = small ? y0 + 1 : yc - hh / 2;
      cx.fillStyle = '#000'; cx.fillRect(Math.round(x - ww / 2) - 1, Math.round(yy) - 1, Math.round(ww) + 2, Math.round(hh) + 2);
      cx.fillStyle = q.col || '#ffb347'; cx.fillRect(Math.round(x - ww / 2), Math.round(yy), Math.round(ww), Math.round(hh));
      cx.fillStyle = '#0a0d18'; cx.fillText(q.txt, x, yy + hh / 2 + 0.5);
    }
    if (uscita) {
      const x = Math.round(sx(uscita.x - d)), yy = y0 + 1;
      const r = Math.max(6, Math.ceil((cx.measureText(uscita.txt).width + 6) / 2));
      const k = 0.65 + 0.35 * Math.sin(t * 5);
      cx.save();
      cx.globalAlpha = ga * k;
      cx.strokeStyle = '#ffe4a3'; cx.lineWidth = 2;
      cx.strokeRect(x - r - 3, yy + 1, (r + 3) * 2, th - 4);
      cx.restore();
    }
    cx.globalAlpha = ga;
    // tu
    const ux = Math.round(sx(0));
    cx.save(); cx.shadowColor = '#ffb347'; cx.shadowBlur = 6; cx.fillStyle = '#fff6e4'; cx.fillRect(ux - 2, y0 + 1, 4, th - 2); cx.restore();
    // la meta del lavoro: bandierina che pulsa, o sul bordo coi km se è più in là
    const meta = voci.find((q) => q.t === 'meta');
    if (meta) {
      const rel = meta.x - d, k = 0.6 + 0.4 * Math.sin(t * 5);
      cx.save(); cx.shadowColor = '#b8ff3a'; cx.shadowBlur = 10 * k;
      if (rel > S.avanti - 120) {
        const s = '⚑ ' + fmtD(rel) + ' ▸', ww = cx.measureText(s).width + 10;
        cx.fillStyle = '#b8ff3a'; cx.fillRect(x1 - ww - 1, y0 + 1, ww, th - 2); cx.fillStyle = '#141a04'; cx.fillText(s, x1 - ww / 2 - 1, yc + 0.5);
      } else {
        const x = Math.round(sx(rel)); cx.fillStyle = '#b8ff3a'; cx.fillRect(x - 1, y0 + 1, 2, th - 2);
        cx.beginPath(); cx.moveTo(x + 1, y0 + 1); cx.lineTo(x + 9, y0 + 4); cx.lineTo(x + 1, y0 + 7); cx.closePath(); cx.fill();
      }
      cx.restore();
    }
    cx.restore();
    // la riga delle prossime cose
    const yt = y1 + fs / 2 + 4, lista = radProssimi(voci, d, 4);
    cx.font = fnt(600, fs - 1); cx.textAlign = 'left'; cx.textBaseline = 'middle';
    let x = x0;
    const low = game.sim && game.sim.P && game.sim.fuel * game.sim.P.tank < 15;
    const pezzi = [];
    if (uscita) {
      const dist = fmtD(uscita.x - d);
      const nome = String(uscita.nomeUscita || uscita.nome).toUpperCase();
      const dettagli = cx.measureText('USCITA ' + nome + ' ' + dist).width < x1 - x0 ? [[nome, '#fff3d4']] : [];
      pezzi.push([['USCITA', '#ffcf76'], ...dettagli, [dist, '#fff3d4']]);
    }
    if (low) pezzi.push([['RISERVA', Math.floor(t * 3) % 2 ? '#ffb43c' : '#ff4d4d']]);
    for (const v of lista) {
      if (v === uscita) continue;
      const dist = fmtD(v.x - d);
      if (v.t === 'meta') pezzi.push([['⚑', '#b8ff3a'], [dist, '#e9dccb']]);
      else if (v.t === 'pol') pezzi.push([[v.nome, v.id === 'velox' ? '#ff9a2e' : /tutor/.test(v.id) ? '#6c9bff' : '#ff6a7a'], [dist, '#e9dccb']]);
      else pezzi.push([[v.txt || '', v.col || '#ffb347'], [String(v.nome || '').toUpperCase(), '#9a8f86'], [dist, '#e9dccb']]);
    }
    for (let i = 0; i < pezzi.length; i++) {
      const sp = cx.measureText(' ').width, tot = pezzi[i].reduce((s, [txt]) => s + cx.measureText(txt).width + sp, -sp) + (i ? cx.measureText(' · ').width : 0);
      if (x + tot > x1) break;
      if (i) { cx.fillStyle = '#5d5560'; cx.fillText(' · ', x, yt); x += cx.measureText(' · ').width; }
      pezzi[i].forEach(([txt, col], j) => { cx.fillStyle = col; cx.fillText(txt, x, yt); x += cx.measureText(txt).width + (j < pezzi[i].length - 1 ? sp : 0); });
    }
  }

  function disegna(game, dist, t, paint) {
    const now = performance.now();
    if (now - fitT > 500) { fitT = now; misura(); }
    const S = dpr, w = W, h = H, sim = game.sim, myV = sim ? sim.v : 0, ents = game.ents || [];
    cx.setTransform(S, 0, 0, S, 0, 0); cx.clearRect(0, 0, w, h);
    const fs = Math.max(10, Math.round(w / 28)), pad = 8, info = fs + 8;
    // portata che segue la velocità, ammorbidita (niente salti della scala)
    const por = radPortata(myV); vDa += (por.da - vDa) * 0.04; vA += (por.a - vA) * 0.04;
    const DA = Math.round(vDa), A = Math.round(vA), tacche = radTacche(DA, A);
    const sH = striscia(fs), rx0 = pad + 18, rx1 = w - pad - 4, ry0 = fs + 8, ry1 = h - info - 4 - sH;
    const emH = Math.max(4, Math.round((ry1 - ry0) * 0.1)), laneH = (ry1 - ry0 - emH) / 3;
    const mx = (m) => rx0 + (m - DA) / (A - DA) * (rx1 - rx0);
    const ly = (z) => { if (z > 4.5) return ry1 - emH / 2; const k = (Math.max(-3.5, Math.min(3.5, z)) + 3.5) / 7; return ry0 + laneH / 2 + k * laneH * 2; };
    // pericoli: tempo all'urto, ostacoli, angolo cieco
    const T = radTtc(ents, dist, myV, game.laneZ, zOf), ttc = T ? T.ttc : Infinity;
    const liv = ttc < RAD.ttcRosso && myV > 3 ? 2 : ttc < RAD.ttcGiallo && myV > 3 ? 1 : 0;
    // sterzando verso una corsia occupata (lo sterzo è continuo: +1 a sinistra = corsia più alta), avviso subito, finché sterzi
    const sIn = game.steerIn || 0;
    if (Math.abs(sIn) > 0.05 && myV > 2) {
      const verso = game.lane + (sIn > 0 ? 1 : -1);
      if (verso >= 1 && verso <= 3 && !radCorsiaLibera(ents, dist, myV, verso, zOf)) { lampoNo = now; lampoLato = sIn > 0 ? -1 : 1; }
    } else if (game.lane !== laneOld && laneOld && !radCorsiaLibera(ents, dist, myV, game.lane, zOf)) { lampoNo = now; lampoLato = game.lane > laneOld ? -1 : 1; }   // cambio deciso dal gioco o dal joystick
    laneOld = game.lane;
    const traffico = ents.some((e) => (e.kind === 'traffic' || e.kind === 'police') && e.x - dist > DA && e.x - dist < A);
    scuro += ((traffico || liv || game.blocked ? 1 : 0.55) - scuro) * 0.08;
    // pannello
    cx.globalAlpha = 0.55 + 0.45 * scuro;
    rr(0.5, 0.5, w - 1, h - 1, 6); cx.fillStyle = COL.fondo; cx.fill();
    const pulse = 0.5 + 0.5 * Math.sin(t * (liv === 2 ? 16 : 8));
    cx.lineWidth = liv ? 2 : 1; cx.strokeStyle = liv === 2 ? `rgba(255,77,77,${0.55 + 0.45 * pulse})` : liv === 1 ? `rgba(255,180,60,${0.45 + 0.3 * pulse})` : COL.bordo; cx.stroke();
    if (liv === 2) { cx.save(); cx.shadowColor = '#ff3a3a'; cx.shadowBlur = 14 * pulse; rr(0.5, 0.5, w - 1, h - 1, 6); cx.stroke(); cx.restore(); }
    // intestazione: tacche delle distanze
    cx.font = fnt(600, fs - 1); cx.textBaseline = 'top'; cx.textAlign = 'center';
    cx.fillStyle = COL.fioco;
    tacche.forEach((m, i) => cx.fillText((m > 0 ? m : '−' + -m) + (i === tacche.length - 1 ? ' m' : ''), mx(m), 4));
    // strada: corsia d'emergenza, tre corsie, righe tratteggiate che scorrono, tacche
    cx.fillStyle = COL.corsia; cx.fillRect(rx0, ry0, rx1 - rx0, laneH * 3);
    cx.fillStyle = COL.corsia2; cx.fillRect(rx0, ry0 + laneH, rx1 - rx0, laneH);
    cx.fillStyle = COL.emerg; cx.fillRect(rx0, ry1 - emH, rx1 - rx0, emH);
    cx.fillStyle = COL.riga; cx.fillRect(rx0, ry0, rx1 - rx0, 1); cx.fillRect(rx0, ry1 - emH, rx1 - rx0, 1);
    const passo = (rx1 - rx0) / ((A - DA) / 12), off = ((dist / 12) % 1) * passo;
    cx.fillStyle = COL.tratt;
    for (let k = 1; k <= 2; k++) { const y = Math.round(ry0 + laneH * k); for (let x = rx0 - off; x < rx1; x += passo) if (x >= rx0) cx.fillRect(x, y, Math.min(passo * 0.5, rx1 - x), 1); }
    cx.fillStyle = 'rgba(255,255,255,.07)'; for (const m of tacche) cx.fillRect(Math.round(mx(m)), ry0, 1, ry1 - ry0);
    cx.fillStyle = 'rgba(255,255,255,.035)'; cx.fillRect(rx0, ry0, mx(0) - rx0, ry1 - ry0);   // la parte dietro, appena più chiara: l'angolo cieco
    cx.fillStyle = 'rgba(255,176,60,.18)'; cx.fillRect(Math.round(mx(0)), ry0, 1, ry1 - ry0);
    // la corsia dove stai andando, appena illuminata
    cx.fillStyle = 'rgba(184,255,58,.07)'; cx.fillRect(rx0, ly(zOf(game.lane)) - laneH / 2, rx1 - rx0, laneH);
    // inseguimento (polizia.js, v0.236): la corsia che la volante sta puntando, rossa e lampeggiante da dove è lei fino a te
    const mossa = game.pol && game.pol.mossa;
    if (mossa && mossa.lane >= 1 && mossa.lane <= 3) {
      const xe = mx(mossa.e.x - dist), x0 = Math.round(mx(0)), blink = Math.floor(t * (mossa.fase === 'preavviso' ? 6 : 10)) % 2;
      cx.fillStyle = `rgba(255,46,77,${(mossa.fase === 'preavviso' ? 0.12 : 0.26) + (blink ? 0.12 : 0)})`;
      cx.fillRect(Math.min(x0, xe), ly(zOf(mossa.lane)) - laneH / 2, Math.abs(xe - x0) + 6, laneH);
    }
    // cose sul ciglio (v0.264): locali, autovelox e Tutor nella corsia d'emergenza
    const voci = raccogli(game, dist);
    for (const q of voci) {
      const rel = q.x - dist; if (rel < DA || rel > A || q.t === 'span' || q.t === 'carico') continue;
      if (q.t === 'pol' && !/velox|tutor/.test(q.id)) continue;
      const x = mx(rel), y = ry1 - emH / 2, s = Math.max(6, emH + 2);
      if (q.t === 'pol') polIco(q.id, x, y - 1, s + 3, t);
      else if (q.t === 'posto') { cx.fillStyle = q.col || '#ffb347'; cx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); cx.strokeStyle = '#000'; cx.lineWidth = 1; cx.strokeRect(Math.round(x - s / 2) + 0.5, Math.round(y - s / 2) + 0.5, s - 1, s - 1); }
      else if (q.t === 'meta') { cx.fillStyle = '#b8ff3a'; cx.fillRect(Math.round(x), ry0, 1, ry1 - ry0); }
    }
    // veicoli
    const pxm = (rx1 - rx0) / (A - DA), vh = Math.max(5, Math.round(laneH * 0.5));
    for (const e of ents) {
      const mov = e.kind === 'traffic' || e.kind === 'police' || e.kind === 'ghost' || e.kind === 'soccorso'; if (!mov) continue;
      const rel = e.x - dist; if (rel < DA - 5 || rel > A + 5) continue;
      const z = e.lane === 0 ? 6.1 : e._z ?? zOf(e.lane), y = ly(z), lungo = (e.len || 4.6) > 8;
      const len = Math.max(lungo ? 16 : 9, (e.len || 4.6) * pxm * 2.6), x = mx(rel), ev = e.v || 0;
      const fermo = e.still || e.hazard, pol = e.kind === 'police', tipo = radColore(rel, ev, myV);
      let col = pol ? (Math.floor(t * 6) % 2 ? '#ff2e4d' : '#4f7bff') : fermo ? '#6a6f80' : tipo === 'pari' ? (lungo ? COL.camion : e.vt === 'taxi' ? COL.taxi : COL.pari) : COL[tipo];
      if (T && e === T.e && liv) col = liv === 2 && Math.floor(t * 10) % 2 ? COL.rosso : liv === 2 ? '#ff8a6a' : COL.giallo;
      if (e.gara) col = Math.floor(t * 4) % 2 ? '#ff2e3a' : '#ff7a7a';   // lo sfidante (gare.js)
      // scia: dalla parte da cui viene, lunga quanto si avvicina in fretta
      const dv = ev - myV;
      if (!fermo && Math.abs(dv) > 1.5) {
        const sl = Math.min(42, Math.abs(dv) * RAD.scia * 2.2), dir = dv > 0 ? -1 : 1, x0 = dir < 0 ? x - len / 2 : x + len / 2;
        const gr = cx.createLinearGradient(x0, 0, x0 + dir * sl, 0); gr.addColorStop(0, col + '88'); gr.addColorStop(1, col + '00');
        cx.fillStyle = gr; cx.fillRect(Math.min(x0, x0 + dir * sl), y - vh / 2 + 1, sl, vh - 2);
      }
      cx.fillStyle = '#05060a'; rr(x - len / 2 - 1, y - vh / 2 - 1, len + 2, vh + 2, 2.5); cx.fill();
      cx.fillStyle = col; rr(x - len / 2, y - vh / 2, len, vh, 2); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.22)'; cx.fillRect(x - len / 2 + 2, y - vh / 2 + 1, len - 4, 1);   // riflesso sul tetto
      if (pol) { cx.save(); cx.shadowColor = col; cx.shadowBlur = 8; cx.fillStyle = col; cx.fillRect(x - 2, y - vh / 2 - 2, 4, 2); cx.restore(); }
      if (lungo && !pol) { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(x + len / 2 - 5, y - vh / 2, 1, vh); }   // cabina del camion
      if ((e.acc || 0) < -2.5 || (fermo && Math.floor(t * 2.4) % 2)) { cx.fillStyle = fermo ? COL.giallo : '#ff3030'; cx.fillRect(x - len / 2 - 1, y - vh / 2, 2, 2); cx.fillRect(x - len / 2 - 1, y + vh / 2 - 2, 2, 2); }   // stop o quattro frecce
      if (e.sig > 0 && e.to && Math.floor(t * 3) % 2 === 0) {
        const su = zOf(e.to) < z; cx.fillStyle = COL.giallo; cx.beginPath();
        const ax = x + len / 2 - 2, ay = su ? y - vh / 2 - 1 : y + vh / 2 + 1, d = su ? -4 : 4;
        cx.moveTo(ax - 3, ay); cx.lineTo(ax + 3, ay); cx.lineTo(ax, ay + d); cx.closePath(); cx.fill();
      }
      // ostacolo fermo davanti: triangolo e metri
      if (fermo && e.hazard && rel > 0 && !pol) {
        const tx = Math.min(rx1 - 8, x), ty = y - vh / 2 - 3;
        cx.fillStyle = COL.giallo; cx.beginPath(); cx.moveTo(tx, ty - 9); cx.lineTo(tx + 5.5, ty); cx.lineTo(tx - 5.5, ty); cx.closePath(); cx.fill();
        cx.fillStyle = '#1a1206'; cx.fillRect(tx - 0.5, ty - 6.5, 1.2, 3.5); cx.fillRect(tx - 0.5, ty - 2, 1.2, 1.2);
      }
    }
    // la nostra auto (v0.193): un'auto come le altre, nel colore della sua vernice, col contorno bianco e il muso più chiaro
    // (prima una freccia rossa: il rosso è il colore del pericolo)
    const px = mx(0), py = ly(game.laneZ), ml = Math.max(14, 4.6 * pxm * 2.8), mh = vh + 2;
    cx.save(); cx.shadowColor = 'rgba(255,255,255,.55)'; cx.shadowBlur = 7;
    rr(px - ml / 2, py - mh / 2, ml, mh, 2.5); cx.fillStyle = paint; cx.fill(); cx.restore();
    rr(px - ml / 2, py - mh / 2, ml, mh, 2.5); cx.strokeStyle = '#fff'; cx.lineWidth = 1.4; cx.stroke();
    cx.fillStyle = 'rgba(255,255,255,.85)'; cx.fillRect(px + ml / 2 - 3, py - mh / 2 + 2, 2, mh - 4);   // fari: da che parte va
    // frecce del cambio corsia: su = corsia più a sinistra (più alta), giù = più a destra
    for (const [dir, lane] of [[-1, game.lane + 1], [1, game.lane - 1]]) {
      if (lane < 1 || lane > 3) continue;
      const libera = radCorsiaLibera(ents, dist, myV, lane, zOf), lampo = now - lampoNo < 900 && lampoLato === dir;
      const c = lampo ? (Math.floor(now / 90) % 2 ? COL.rosso : '#fff') : libera ? COL.verde : COL.rosso;
      const ax = px - ml / 2 - 10, ay = py + dir * (mh / 2 - 1);
      cx.globalAlpha = (0.55 + 0.45 * scuro) * (libera && !lampo ? 0.8 : 1);
      cx.fillStyle = c; cx.beginPath(); cx.moveTo(ax - 5.5, ay); cx.lineTo(ax + 5.5, ay); cx.lineTo(ax, ay + dir * 8); cx.closePath(); cx.fill();
      cx.globalAlpha = 0.55 + 0.45 * scuro;
    }
    strada(voci, game, dist, t, DA, A, ry1 + 6, fs, pad, w);
    // riga in fondo
    cx.textBaseline = 'middle'; const yi = h - info / 2 - 2;
    cx.font = fnt(600, fs); cx.textAlign = 'left';
    cx.fillStyle = '#b8ff3a'; cx.fillText('CORSIA ' + (game.lane || 1), pad, yi);
    const cs = game.pol && game.pol.cs, ph = Math.floor(t * 6) % 2;
    cx.textAlign = 'right';
    if (now - lampoNo < 1400) { cx.fillStyle = COL.rosso; cx.fillText('ANGOLO CIECO!', w - pad, yi); }
    else if (liv === 2) { cx.fillStyle = Math.floor(t * 8) % 2 ? COL.rosso : '#fff'; cx.fillText(`FRENA · ${Math.round(T.gap)} m`, w - pad, yi); }
    else if (game.gara && game.garaRadar) {                                 // gare.js: distacco e traguardo
      const GR = game.garaRadar(), dv = Math.round(GR.distacco), dt2 = (dv >= 0 ? '+' : '−') + Math.abs(dv) + ' m';
      cx.fillStyle = GR.fase !== 'corsa' ? COL.giallo : dv >= 0 ? COL.verde : COL.rosso;
      cx.fillText(GR.fase === 'corsa' ? (GR.manca != null ? `GARA ${dt2} · ${fmtD(GR.manca)}` : `STACCO ${dt2} / ${GARA.stacco}`) : GR.fase === 'conto' ? 'GARA · PRONTI' : 'SFIDA!', w - pad, yi);
    }
    else if (mossa && mossa.lane) { cx.fillStyle = Math.floor(t * 8) % 2 ? COL.rosso : '#fff'; cx.fillText(game.pol.presaK > 0.05 ? `PRESA ${Math.round(game.pol.presaK * 100)}% · ESCI!` : `BLOCCO · CORSIA ${mossa.lane}`, w - pad, yi); }
    else if (cs && cs.length) { cx.fillStyle = ph ? '#ff2e4d' : '#ffd23f'; cx.fillText((cs.every((C) => C.fase === 'perso') ? 'RICERCA · ' : '') + 'VOLANTI ' + cs.length, w - pad, yi); }
    else if (game.polState && game.polState().fuga) { cx.fillStyle = ph ? '#ff2e4d' : '#ffd23f'; cx.fillText('RICERCATO', w - pad, yi); }
    else if (game.blocked) { cx.fillStyle = COL.giallo; cx.fillText('CODA', w - pad, yi); }
    else if (T) {
      const dk = Math.round(-T.dv * 3.6), segno = dk > 0 ? '+' : dk < 0 ? '−' : '±';
      cx.fillStyle = liv === 1 ? COL.giallo : COL.testo;
      cx.fillText(`DAVANTI ${Math.round(T.gap)} m  ${segno}${Math.abs(dk)} km/h`, w - pad, yi);
    } else { cx.fillStyle = COL.fioco; cx.fillText('STRADA LIBERA', w - pad, yi); }
    // volanti dell'inseguimento oltre il bordo
    if (cs && cs.length) for (const C of cs) {
      const rel = -C.gap; if (rel >= DA && rel <= A) continue;
      cx.fillStyle = ph ? '#ff2e4d' : '#4f7bff'; cx.fillRect(rel < DA ? rx0 - 3 : rx1 + 1, ly(zOf(C.e.lane)) - 3, 2, 6);
    }
    cx.globalAlpha = 1;
  }

  P.drawLaneRadar = function (g, game, dist, t) {
    if (Street2D.radarVecchio || !(window.nightRun && this === window.nightRun.view2d)) return vecchio.call(this, g, game, dist, t);
    if (!cv && !monta()) return vecchio.call(this, g, game, dist, t);
    ultimo = performance.now(); this._radarOn = true;
    if (cv.style.display === 'none') { cv.style.display = ''; fitT = 0; }
    try { disegna(game, dist, t, game.paintHex || this.v40Paint || this.paintHex || '#ff5a3a'); } catch (err) { console.warn('Radar: torno a quello di prima', err); Street2D.radarVecchio = true; cv.style.display = 'none'; }
  };
  // quando il gioco non lo disegna (dentro un locale, sul titolo, fuori città) la tela si nasconde
  const up = P.update;
  P.update = function (...a) {
    const r = up.apply(this, a);
    if (cv && window.nightRun && this === window.nightRun.view2d && performance.now() - ultimo > 150 && cv.style.display !== 'none') cv.style.display = 'none';
    return r;
  };
  window.NightRadar = { RAD, scala: 1, get tela() { return cv; }, get portata() { return { da: Math.round(vDa), a: Math.round(vA) }; } };
})();
