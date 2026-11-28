'use strict';
// Il fanale resta acceso durante il caricamento. Quando il gioco e il logo sono pronti,
// la luce scopre l'immagine originale, poi la schermata del titolo entra in dissolvenza.
// Va caricato subito dopo leggero.js, prima degli altri ascoltatori dei tasti.
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const riduciMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SIG = {
    img: 'img/dms/duo-maniacs-studio.png',
    attesa: 8, fine: riduciMovimento ? 1.8 : 4.3, sfuma: 0.9, entra: 0.6
  };
  let off = false, prova = false;
  try {
    prova = !!navigator.webdriver && !/[?&]sigla=1\b/.test(location.search);
    off = !!navigator.webdriver || /[?&]sigla=0\b/.test(location.search) || localStorage.getItem('nr_sigla_off') === '1' || sessionStorage.getItem('nr_sigla') === '1';
    if (/[?&]sigla=1\b/.test(location.search)) off = false;   // per riguardarla a mano
  } catch (e) { /* storage bloccato: la sigla parte lo stesso */ }
  // Avvio pulito (v0.183): finché la pagina si carica non si vede niente (prima comparivano il titolo e il menu che si
  // sistemavano da soli, poi la sigla): sfondo nero e pagina nascosta, poi la schermata principale entra in dissolvenza,
  // sotto la sigla che sfuma o, senza sigla, appena il gioco è caricato. Non nelle prove automatiche.
  const velo = document.createElement('style');
  velo.id = 'sigla-velo';
  velo.textContent = `html{background:#0a0a0b}body{visibility:hidden;opacity:0}#sigla{visibility:visible}
html.sigla-entra body{visibility:visible;opacity:1;transition:opacity ${SIG.entra}s ease}`;
  const scena = document.createElement('style');
  scena.textContent = `#sigla{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;
  background:#141415;cursor:pointer;touch-action:none}
.sigla-quadro{position:relative;width:min(100vw, 177.778vh);aspect-ratio:16/9;overflow:hidden}
.sigla-logo{display:block;width:100%;height:100%;image-rendering:auto;opacity:0}
.sigla-fanale,.sigla-luce{position:absolute;inset:0;pointer-events:none}
.sigla-fanale{background:radial-gradient(circle at 50% 37%, #ffd9d9 0 1px, #d1414c 2px, #b92a3b44 6px, transparent 23px);
  animation:sigla-fanale 1.4s ease-in-out infinite alternate}
.sigla-luce{opacity:0;background:linear-gradient(108deg, transparent 38%, #f7e6e622 47%, #f8eaeb66 50%, #f4495433 54%, transparent 65%);
  mix-blend-mode:screen}
#sigla.sigla-via .sigla-logo{animation:sigla-rivela 1.65s cubic-bezier(.2,.65,.3,1) both}
#sigla.sigla-via .sigla-luce{animation:sigla-luce 1.45s .35s ease-in-out both}
#sigla.sigla-via .sigla-fanale{animation:sigla-spegni .45s ease both}
@keyframes sigla-fanale{from{opacity:.35}to{opacity:1}}
@keyframes sigla-spegni{to{opacity:0}}
@keyframes sigla-rivela{
  from{opacity:0;clip-path:inset(28% 49% 46% 49%)}
  39%{opacity:1}
  to{opacity:1;clip-path:inset(0)}
}
@keyframes sigla-luce{
  0%{transform:translateX(-78%);opacity:0}
  25%{opacity:.85}
  70%{opacity:.55}
  100%{transform:translateX(78%);opacity:0}
}
@media (prefers-reduced-motion:reduce){
  .sigla-fanale{animation:none}
  #sigla.sigla-via .sigla-logo{animation:none;opacity:1}
  #sigla.sigla-via .sigla-fanale,#sigla.sigla-via .sigla-luce{animation:none;opacity:0}
}`;
  const scopri = () => {
    if (!velo.isConnected) return;
    document.documentElement.classList.add('sigla-entra');
    setTimeout(() => { velo.remove(); document.documentElement.classList.remove('sigla-entra'); }, SIG.entra * 1000 + 50);
  };
  if (!prova) {
    (document.head || document.documentElement).appendChild(velo);
    setTimeout(scopri, 15000);   // per sicurezza: la pagina non resta mai nascosta
  }
  if (off) {
    // senza sigla: la schermata principale entra appena il gioco è caricato
    // (aspetta che la scena del titolo sia pronta, `nt-on` di titolo.js, al massimo 3 s; senza titolo subito)
    const pronta = () => { const gt = document.getElementById('gate'); return !gt || gt.hidden || !gt.classList.contains('nt') || gt.classList.contains('nt-on'); };
    const aspetta = () => { const t1 = performance.now(); const giro = () => { if (pronta() || performance.now() - t1 > 3000) scopri(); else requestAnimationFrame(giro); }; giro(); };
    if (document.readyState === 'complete') aspetta(); else window.addEventListener('load', aspetta, { once: true });
    return;
  }
  try { sessionStorage.setItem('nr_sigla', '1'); } catch (e) { /* niente */ }

  let aperta = true, chiusa = false, t0 = 0, raf = 0, inizio = 0, t = 0;
  let logoPronto = false;
  let pronto = document.readyState === 'complete';
  window.addEventListener('load', () => { pronto = true; }, { once: true });
  const salta = (e) => { if (!aperta) return; if (e) { e.preventDefault(); e.stopImmediatePropagation(); } chiudi(true); };
  // i tasti si fermano qui finché la sigla è aperta (primo ascoltatore registrato, in cattura)
  window.addEventListener('keydown', (e) => { if (aperta) salta(e); }, true);
  window.addEventListener('keyup', (e) => { if (aperta) { e.stopImmediatePropagation(); } }, true);

  const ov = document.createElement('div');
  ov.id = 'sigla';
  ov.setAttribute('role', 'img'); ov.setAttribute('aria-label', 'Duo Maniacs Studio presenta');
  const quadro = document.createElement('div');
  quadro.className = 'sigla-quadro';
  const img = new Image(2048, 1152);
  img.className = 'sigla-logo';
  img.alt = '';
  const fanale = document.createElement('div');
  fanale.className = 'sigla-fanale';
  const luce = document.createElement('div');
  luce.className = 'sigla-luce';
  quadro.append(img, fanale, luce);
  ov.appendChild(quadro);
  ov.addEventListener('pointerdown', salta);
  // Fuori dal body, perché la schermata del titolo è ancora nascosta.
  document.head.appendChild(scena);
  document.documentElement.appendChild(ov);

  function frame(now) {
    if (chiusa) return;
    if (!inizio) inizio = now;
    const trascorso = (now - inizio) / 1000;
    if (!t0 && logoPronto && (pronto || trascorso >= SIG.attesa)) {
      t0 = now;
      ov.classList.add('sigla-via');
    }
    if (!logoPronto && trascorso >= SIG.attesa) { chiudi(true); return; }
    t = t0 ? (now - t0) / 1000 : 0;
    if (t >= SIG.fine) { chiudi(false); return; }
    raf = requestAnimationFrame(frame);
  }
  function chiudi(subito) {
    if (chiusa) return; aperta = false;
    const via = () => { chiusa = true; cancelAnimationFrame(raf); ov.remove(); scena.remove(); };
    if (subito) { scopri(); via(); return; }
    // la schermata principale compare sotto mentre la sigla sfuma: una dissolvenza incrociata
    scopri(); ov.style.transition = `opacity ${SIG.sfuma}s ease`; ov.style.opacity = '0'; setTimeout(via, SIG.sfuma * 1000);
  }
  img.onload = () => { logoPronto = true; };
  img.onerror = () => chiudi(true);
  img.src = SIG.img;
  raf = requestAnimationFrame(frame);
  window.NightSigla = { salta: () => chiudi(true), get aperta() { return aperta; }, get t() { return t; }, SIG };
})();
