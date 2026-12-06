#!/usr/bin/env python3
# Reel della centralina (v0.270): monta il video verticale 1080×1920 a 30 fps con il suono.
# Pezzi (da fare prima, guida in strumenti/reel/LEGGIMI.md):
#   OUT/ui/          strumenti/reel/centralina_ui.js     (la scheda Centralina passo per passo, passi.json)
#   OUT/strada_X/    strumenti/reel/trailer03.js --ritmo X + centralina_audio.mjs (cuore, galoppo e serie)
#   OUT/testi/       strumenti/reel/centralina_testi.js  (scritte e cartellini)
#   OUT/ui_en/       centralina_ui.js --lingua en         (la stessa scheda in inglese, per la versione inglese)
# Uso: LINGUA=en|it python3 strumenti/reel/centralina.py OUT   → OUT/night_run_centralina_<lingua>.mp4 (di serie it)
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W, H, FPS = 1080, 1920, 30
LINGUA = os.environ.get('LINGUA', 'it')
UI = os.path.join(OUT, 'ui_en' if LINGUA == 'en' else 'ui')
P = json.load(open(os.path.join(UI, 'passi.json')))
TOCCA = {p['nome']: p['tocca'] for p in P['passi']}
PAN_Y, PAN_K = 500, W / 1120          # la scheda sta sotto le scritte, larga quanto il video
CROP = (455, 0, 1265, 1440)           # riprese su strada (2560×1440): la Supra e lo scarico in verticale

_cache = {}
def img(path, size=None):
    k = (path, size)
    if k not in _cache:
        im = Image.open(path).convert('RGBA')
        if size: im = im.resize(size, Image.LANCZOS)
        _cache[k] = im
    return _cache[k]

def testo(nome): return img(os.path.join(OUT, 'testi', nome + '_' + LINGUA + '.png'))

def strada(cart, t):
    """fotogramma della ripresa su strada al secondo t, ritagliato in verticale"""
    fr = sorted(os.listdir(os.path.join(OUT, cart, 'frames')))
    i = max(0, min(len(fr) - 1, int(round(t * 60))))
    im = Image.open(os.path.join(OUT, cart, 'frames', fr[i])).crop(CROP).resize((W, H), Image.LANCZOS)
    return im.convert('RGBA')

def sfondo():
    if 'bg' not in _cache:
        g = Image.open(os.path.join(UI, 'garage.png')).convert('RGB').resize((W * 2, int(W * 2 * 9 / 16)))
        g = g.crop((W // 2, 0, W // 2 + W, g.height)).resize((W, H)).filter(ImageFilter.GaussianBlur(26))
        g = Image.blend(g, Image.new('RGB', (W, H), (7, 6, 12)), 0.72)
        _cache['bg'] = g.convert('RGBA')
    return _cache['bg'].copy()

def pannello(nome, u=0.0):
    """la scheda nel riquadro sotto le scritte, con uno zoom lentissimo (u da 0 a 1 nel tempo del pezzo)"""
    fr = sfondo()
    p = img(os.path.join(UI, nome + '.png'))
    z = 1 + 0.025 * u
    w = int(W * z); hh = int(p.height * PAN_K * z)
    ps = p.resize((w, hh), Image.LANCZOS)
    fr.alpha_composite(ps.crop((0, 0, min(w, W + (w - W) // 2), min(hh, H - PAN_Y))), (-(w - W) // 2, PAN_Y))
    d = ImageDraw.Draw(fr); d.line([(0, PAN_Y - 3), (W, PAN_Y - 3)], fill=(255, 179, 71, 255), width=4)
    return fr

def dito(fr, nome, k):
    """il tocco: un anello che si stringe e un punto pieno (k da 0 a 1)"""
    t = TOCCA.get(nome)
    if not t or k <= 0: return fr
    x, y = t['x'] * PAN_K, PAN_Y + t['y'] * PAN_K
    o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); d = ImageDraw.Draw(o)
    r = 70 - 40 * min(1, k); a = int(255 * min(1, k * 2))
    d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 255, 255, a), width=6)
    if k > 0.55: d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(255, 255, 255, 200))
    fr.alpha_composite(o); return fr

def lampo(fr, k):
    if k <= 0: return fr
    fr.alpha_composite(Image.new('RGBA', fr.size, (255, 255, 255, int(110 * k)))); return fr

def bollo(fr, nome, u):
    if u <= 0: return fr
    b = testo('b_' + nome); s = 1.25 - 0.25 * min(1, u * 4)
    bb = b.resize((int(W * s), int(H * s)), Image.LANCZOS)
    o = Image.new('RGBA', fr.size, (0, 0, 0, 0)); o.alpha_composite(bb, ((W - bb.width) // 2, (H - bb.height) // 2 + 380))
    fr.alpha_composite(o); return fr

def t0_tagli(cart):
    m = json.load(open(os.path.join(OUT, cart, 'meta.json')))['frames']
    i = next(j for j, f in enumerate(m) if f['cut'])
    return (i - 0.5) / 60

RIT_MS = {'cuore': 60, 'galoppo': 55, 'mitraglia': 45}
def ritmo(nome, tf):
    """la sequenza che si accende al tempo dei tagli della ripresa (tf = secondo della ripresa)"""
    t0 = t0_tagli('strada_' + nome)
    if tf < t0: return pannello(f'r_{nome}_prima', 1)
    i = int((tf - t0) * 1000 / RIT_MS[nome]) % 16
    return pannello(f'r_{nome}_{i:02d}', 1)

# ---------------------------------------------------------------- la scaletta: (inizio, fine, funzione del fotogramma)
def S_hook(t):
    fr = strada('strada_cuore', t); fr.alpha_composite(testo('t_hook')); return lampo(fr, 1 - t / 0.25)
def S_luca(t):
    fr = sfondo(); g = img(os.path.join(UI, 'garage.png'))
    z = 1.0 + 0.04 * (t / 2.2); cw, ch = int(2280 / z), int(2040 / z); cx, cy = 400 + 1140, 120 + 1020
    c = g.crop((cx - cw // 2, cy - ch // 2, cx + cw // 2, cy + ch // 2)).resize((W, int(W * ch / cw)), Image.LANCZOS)
    fr.alpha_composite(c, (0, 560)); fr.alpha_composite(testo('t_luca')); return lampo(fr, 1 - t / 0.2)
def scheda(passi, testo_id, bolli=()):
    """passi: [(da, nome, tocco_a o None)]: ogni foto della scheda dal suo secondo; il dito arriva 0,45 s prima del cambio"""
    def f(t):
        cur = passi[0]
        for p in passi:
            if t >= p[0]: cur = p
        da, nome, tocco = cur
        fr = pannello(nome, min(1, (t - da) / 2.5))
        if tocco is not None and t >= tocco - 0.45: fr = dito(fr, nome, (t - (tocco - 0.45)) / 0.45)
        if t - da < 0.12 and da > 0: fr = lampo(fr, 0.5 * (1 - (t - da) / 0.12))
        for (b, a, z) in bolli:
            if a <= t < z: fr = bollo(fr, b, t - a)
        fr.alpha_composite(testo(testo_id)); return fr
    return f
def S_ritmo(t):
    # 0-0,8 scelta «Battito», poi la sequenza a tempo; 3,7-4,2 scelta «Galoppo», poi la sua sequenza
    if t < 0.8: fr = dito(pannello('r_cuore_prima', 1), 'r_cuore_prima', (t - 0.35) / 0.45)
    elif t < 3.7: fr = ritmo('cuore', RIT_A['cuore'] + t - 0.8)
    elif t < 4.2: fr = dito(pannello('r_galoppo_prima', 1), 'r_galoppo_prima', (t - 3.75) / 0.45)
    else: fr = ritmo('galoppo', RIT_A['galoppo'] + t - 4.2)
    if t >= 5.6: fr = bollo(fr, 'otto', t - 5.6)
    fr.alpha_composite(testo('t_ritmo')); return fr
def S_prima(t): fr = strada('strada_serie', 0.2 + t); fr.alpha_composite(testo('t_prima')); return lampo(fr, 1 - t / 0.2)
def S_dopo(t): fr = strada('strada_galoppo', t); fr.alpha_composite(testo('t_dopo')); return lampo(fr, 1 - t / 0.2)
def S_fine(t):
    fr = strada('strada_cuore', 0.5 + t * 0.9).filter(ImageFilter.GaussianBlur(min(10, t * 12)))
    fr = Image.blend(fr, Image.new('RGBA', fr.size, (7, 6, 12, 255)), min(0.55, t * 0.8)); fr.alpha_composite(testo('t_fine')); return fr

RIT_A = {'cuore': 0.0, 'galoppo': 0.0}      # da che secondo della ripresa parte il suono della sequenza
SCALETTA = [
    (0.0, 3.0, S_hook),
    (3.0, 5.2, S_luca),
    (5.2, 8.0, scheda([(0, 'c01', 1.2), (1.2, 'c02', None)], 't_buy')),
    (8.0, 14.4, scheda([(0, 'm00', 1.1), (1.1, 'm_strada', 2.7), (2.7, 'm_pista', 4.9), (4.9, 'm_show', None)], 't_map', [('piu32', 2.9, 4.6)])),
    (14.4, 17.8, scheda([(0, 'k00', 1.0), (1.0, 'k01', None)], 't_knock', [('meno18', 1.25, 3.4)])),
    (17.8, 24.6, S_ritmo),
    (24.6, 27.2, S_prima),
    (27.2, 30.6, S_dopo),
    (30.6, 34.0, S_fine),
]
DUR = SCALETTA[-1][1]

# ---------------------------------------------------------------- suono
SR = 48000
def leggi(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return x.reshape(-1, 2), w.getframerate()
def metti(mix, x, t, g=1.0, da=0.0, dur=None, fi=0.01, fo=0.05):
    a = int(da * SR); x = x[a:] if dur is None else x[a:a + int(dur * SR)]
    x = x.copy() * g; n = len(x)
    if n == 0: return
    ki, ko = max(1, int(fi * SR)), max(1, int(fo * SR))
    x[:ki] *= np.linspace(0, 1, ki)[:, None]; x[-ko:] *= np.linspace(1, 0, ko)[:, None]
    i = int(t * SR); e = min(len(mix), i + n); mix[i:e] += x[:e - i]
def click():
    n = int(0.05 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * math.pi * 2400 * t) * np.exp(-t * 140) + 0.4 * np.random.default_rng(3).standard_normal(n) * np.exp(-t * 300)) * 0.35
    return np.stack([s, s], 1).astype(np.float32)

def suono():
    mix = np.zeros((int(DUR * SR) + SR, 2), dtype=np.float32)
    # musica sotto la scheda (house del gioco), più bassa sotto i motori
    mp3 = os.path.join(OUT, 'musica.wav')
    if not os.path.exists(mp3):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ROOT, 'audio/house/midnight_redline.mp3'), '-ar', str(SR), '-ac', '2', mp3], check=True)
    mu, _ = leggi(mp3)
    metti(mix, mu, 2.7, 0.55, da=8.0, dur=15.3, fi=0.4, fo=0.6)       # dall'officina alla sequenza
    metti(mix, mu, 17.6, 0.16, da=23.1, dur=13.0, fi=0.3, fo=0.1)      # sotto il ritmo e i prima/dopo
    metti(mix, mu, 30.4, 0.6, da=36.2, dur=3.6, fi=0.3, fo=1.2)        # chiusura
    cu, _ = leggi(os.path.join(OUT, 'strada_cuore', 'suono.wav'))
    ga, _ = leggi(os.path.join(OUT, 'strada_galoppo', 'suono.wav'))
    se, _ = leggi(os.path.join(OUT, 'strada_serie', 'suono.wav'))
    metti(mix, cu, 0.0, 1.0, dur=3.1, fo=0.35)                          # gancio
    metti(mix, cu, 18.6, 0.95, da=RIT_A['cuore'], dur=2.9, fi=0.03, fo=0.12)
    metti(mix, ga, 22.0, 0.95, da=RIT_A['galoppo'], dur=2.6, fi=0.03, fo=0.15)
    metti(mix, se, 24.6, 1.0, da=0.2, dur=2.6, fi=0.02, fo=0.08)        # prima: limitatore di serie
    metti(mix, ga, 27.2, 1.0, dur=3.5, fi=0.02, fo=0.4)                 # dopo: ritmo
    c = click()                                                         # i tocchi sulla scheda
    for tt in [5.2 + 1.2, 8.0 + 1.1, 8.0 + 2.7, 8.0 + 4.9, 14.4 + 1.0, 17.8 + 0.8, 17.8 + 4.2]: metti(mix, c, tt - 0.04, 0.9)
    pk = np.max(np.abs(mix)) or 1
    mix = np.tanh(mix / pk * 1.15) * 0.93                               # tetto morbido
    out = os.path.join(OUT, f'suono_reel_{LINGUA}.wav')
    w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix[:int(DUR * SR)] * 32767).astype(np.int16).tobytes()); w.close()
    return out

def main():
    aud = suono()
    out = os.path.join(OUT, f'night_run_centralina_{LINGUA}.mp4')
    n = int(DUR * FPS)
    sol = os.environ.get('SOLO')                # SOLO=12.5: un fotogramma solo in PNG, per controllare
    if sol:
        t = float(sol)
        for (a, b, f) in SCALETTA:
            if a <= t < b: f(t - a).convert('RGB').save(os.path.join(OUT, f'prova_{LINGUA}_{t:05.2f}.png')); print('prova', t)
        return
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-i', aud, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                           '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        for (a, b, f) in SCALETTA:
            if a <= t < b: fr = f(t - a); break
        ff.stdin.write(fr.convert('RGB').tobytes())
        if i % 60 == 0: print(f'{t:5.1f} s', flush=True)
    ff.stdin.close(); ff.wait()
    print('→', out)

if __name__ == '__main__':
    main()
