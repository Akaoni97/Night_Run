'use strict';
// ============================================================================
//  Night Run · Il mini acceleratore (v0.292, dopo tachimetro.js)
//  Una barretta verticale molto trasparente a sinistra della strada (lontana dal traffico che arriva da destra): decide
//  quanto gas dà il tasto dell'acceleratore. Al 80 % il tasto W porta il pedale all'80 %, non al 100. Pedali, joystick
//  e comandi al tocco restano analogici e non la sentono. Si regola trascinando o con la rotella sopra (passi di 5 %),
//  doppio clic = 100 %. Al 100 % quasi sparisce; sotto il 100 % resta un filo più visibile per ricordarlo.
//  Valore in window.NR_GAS (0,05-1, letto da updateInputs di index.html), salvato in localStorage `nr_gas` (del computer).
//  Solo computer (niente con html.tdash). Pura e provata in test/salute.test.js: gasPasso.
// ============================================================================
const GASP = { min: 5, passo: 5, alto: 150 };

// nuovo valore in percento da un valore e da un passo (rotella) o da una frazione dell'altezza (0 in basso, 1 in alto)
function gasPasso(v, delta, frazione) {
  let n = frazione !== undefined && frazione !== null ? Math.round(frazione * 100 / GASP.passo) * GASP.passo : v + delta * GASP.passo;
  return Math.max(GASP.min, Math.min(100, n));
}

(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const HTML = document.documentElement, radio = document.getElementById('radioBtn'), hud = radio && radio.parentElement;
  let pc = 100;
  try { const x = parseInt(localStorage.getItem('nr_gas'), 10); if (x >= GASP.min && x <= 100) pc = x; } catch (e) { /* niente localStorage */ }
  window.NR_GAS = pc / 100;
  if (!hud) return;
  const css = document.createElement('style');
  css.textContent = `
  .nr-gas{position:absolute;left:14px;bottom:26%;width:30px;height:${GASP.alto + 30}px;z-index:3;opacity:.26;transition:opacity .25s;touch-action:none;user-select:none;cursor:ns-resize}
  .nr-gas.giu{opacity:.5}.nr-gas:hover,.nr-gas.tira{opacity:.95}
  .nr-gas .tr{position:absolute;left:11px;top:0;width:8px;height:${GASP.alto}px;border-radius:5px;background:rgba(10,12,22,.65);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
  .nr-gas .fi{position:absolute;left:0;bottom:0;width:100%;border-radius:5px;background:linear-gradient(0deg,#2ee6ff,#7dffb0 60%,#ffb347)}
  .nr-gas .ma{position:absolute;left:-4px;width:16px;height:4px;border-radius:2px;background:#fff6e8;box-shadow:0 0 6px rgba(255,240,220,.8)}
  .nr-gas b{position:absolute;left:-6px;right:-6px;top:${GASP.alto + 6}px;text-align:center;font:700 10px "Barlow Semi Condensed","Share Tech Mono",sans-serif;color:#fff6e8;text-shadow:0 1px 2px #000;letter-spacing:.04em}
  html.tdash .nr-gas,body.buio .nr-gas{display:none!important}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.className = 'nr-gas'; el.title = 'Acceleratore: quanto gas dà il tasto (rotella o trascina, doppio clic = 100 %)';
  el.setAttribute('role', 'slider'); el.setAttribute('aria-label', 'Gas massimo del tasto'); el.setAttribute('aria-valuemin', String(GASP.min)); el.setAttribute('aria-valuemax', '100');
  el.innerHTML = '<div class="tr"><div class="fi"></div><div class="ma"></div></div><b></b>';
  hud.appendChild(el);
  const fi = el.querySelector('.fi'), ma = el.querySelector('.ma'), lb = el.querySelector('b');
  function metti(v) {
    pc = v; window.NR_GAS = pc / 100;
    try { localStorage.setItem('nr_gas', String(pc)); } catch (e) { /* niente localStorage */ }
    fi.style.height = pc + '%'; ma.style.bottom = `calc(${pc}% - 2px)`; lb.textContent = 'GAS ' + pc + '%';
    el.classList.toggle('giu', pc < 100); el.setAttribute('aria-valuenow', String(pc));
  }
  metti(pc);
  const daY = (e) => { const r = el.querySelector('.tr').getBoundingClientRect(); return 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); el.classList.add('tira'); metti(gasPasso(pc, 0, daY(e))); });
  el.addEventListener('pointermove', (e) => { if (el.classList.contains('tira')) metti(gasPasso(pc, 0, daY(e))); });
  const fine = () => el.classList.remove('tira');
  el.addEventListener('pointerup', fine); el.addEventListener('pointercancel', fine);
  el.addEventListener('wheel', (e) => { e.preventDefault(); metti(gasPasso(pc, e.deltaY < 0 ? 1 : -1)); }, { passive: false });
  el.addEventListener('dblclick', (e) => { e.preventDefault(); metti(100); });
  // si vede solo quando si vede la strada col cruscotto (come il contachilometri)
  setInterval(() => {
    const R = window.nightRun, g = R && R.game, hp = document.getElementById('hudP'), hg = document.getElementById('hudG');
    const strum = (hp && !hp.hidden) || (hg && !hg.hidden) || (window.NightTachimetro && NightTachimetro.attivo);
    const show = !!(g && !g.inside && strum && !HTML.classList.contains('tdash'));
    if ((el.style.display !== 'none') !== show) el.style.display = show ? '' : 'none';
  }, 300);
  window.NightGas = { get valore() { return pc; }, metti: (v) => metti(gasPasso(v, 0)) };
})();

if (typeof module !== 'undefined') module.exports = { GASP, gasPasso };
