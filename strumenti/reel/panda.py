#!/usr/bin/env python3
# Reel «Panda Stage 1» (07/12/2026, chiesto da Luca): verticale 9:16 a 30 fps, ~34 s, presa vera dal gioco.
# Fiat Panda 1000 Fire (la 141; prima prova con la 1.2 nuova) con le modifiche di primo livello (aspirata, niente turbo): 3ª tirata, cambiata tranquilla, 4ª a fondo fino al
# limitatore finché tutto lo scarico (prima il calore sotto l'auto, poi il terminale) diventa rovente; poi molla in 4ª, mette la 5ª
# e lo scarico si raffredda. Montaggio da presentazione: gancio, titolo, scritte, cruscotto, zoom sullo scarico, ralenti/accelerati.
#
# Uso (dalla radice, OUT fuori dal repository):
#   node strumenti/reel/trailer03.js OUT/panda141 --car panda141 --preset stock --paint orig --kit nessuno --col naturale \
#        --fps 30 --jpg 1 --sec 52 --gear 3 --rpm0 3000 --sel '<pezzi: vedi strumenti/reel/LEGGIMI.md>' \
#        --marce "0:3:1,6.4:3:0,6.6:4:0,7.1:4:0.5,7.6:4:1,33:4:0,34.6:5:0,35.4:5:0.2"
#   CATPOP=1 EVENTI=1 node strumenti/reel/centralina_audio.mjs OUT/panda141 52 1 1 0.5
#   python3 strumenti/reel/panda.py OUT [--font CARTELLA_TTF]      → OUT/night_run_panda141.mp4 (RIPRESA=cartella per un'altra ripresa)   (SOLO=12.3 fa un fotogramma PNG)
# I caratteri sono quelli del gioco (vendor/fonts) convertiti in TTF (fontTools: TTFont(woff2).flavor=None).
import json, math, os, subprocess, sys, random, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[1]
FONT = sys.argv[sys.argv.index('--font') + 1] if '--font' in sys.argv else os.path.join(OUT, 'font')
SRC = os.path.join(OUT, os.environ.get('RIPRESA', 'panda141'))
W, H, FPS = 1080, 1920, 30
META = json.load(open(os.path.join(SRC, 'meta.json')))
FR = META['frames']; SFPS = META['fps']; NF = len(FR)
F = lambda n, s: ImageFont.truetype(os.path.join(FONT, n + '.ttf'), s)

# ------------------------------------------------------------------ dove sta l'auto (la telecamera del gioco la porta indietro con la velocità)
def car_left(i):
    k = FR[min(NF - 1, max(0, i))]['kmh']
    return float(np.interp(k, [52, 96, 126, 141], [818, 718, 682, 665]))   # misurato sui fotogrammi (bordo dietro dell'auto)

# inquadrature: (cx, cy, altezza del ritaglio) in pixel del gioco (2560 × 1440)
def wide(i): return (car_left(i) + 240, 720, 1440)
def mid(i): return (car_left(i) + 230, 900, 980)
def close(i): return (car_left(i) + 125, 1060, 540)
def mix(a, b, u):
    u = max(0.0, min(1.0, u)); u = u * u * (3 - 2 * u)
    return lambda i: tuple(x + (y - x) * u for x, y in zip(a(i), b(i)))

# ------------------------------------------------------------------ scaletta: (inizio, fine) in secondi del gioco, velocità, inquadratura(i, u), scritta
SEG = [
    dict(a=29.6, b=31.1, sp=1, cam=lambda i, u: mix(close, close, 0)(i), cap=('QUANTO SCALDA', 'UNA PANDA?', 'HOW HOT CAN A PANDA GET?'), hook=1),
    dict(a=0.0, b=2.4, sp=1, cam=lambda i, u: mix(mid, wide, u * 1.2)(i), title=1),
    dict(a=2.4, b=6.6, sp=1, cam=lambda i, u: wide(i), cap=('TERZA', 'SU DI GIRI', '3RD · REVVING UP'), hud=1),
    dict(a=6.6, b=8.0, sp=1, cam=lambda i, u: mix(wide, mid, u)(i), cap=('CAMBIATA', 'TRANQUILLA', 'SMOOTH SHIFT'), hud=1),
    dict(a=8.0, b=11.5, sp=2, cam=lambda i, u: mix(mid, wide, u)(i), cap=('QUARTA', 'GAS A FONDO', '4TH · FLAT OUT'), hud=1, ff=1),
    dict(a=11.5, b=15.5, sp=1.5, cam=lambda i, u: mix(wide, mid, u)(i), cap=('IL CALORE', 'CORRE SOTTO', 'HEAT RUNS UNDER THE CAR'), hud=1, ff=1),
    dict(a=15.5, b=23.0, sp=1.5, cam=lambda i, u: mix(mid, close, u)(i), cap=('SCARICO', 'AL ROSSO', 'EXHAUST GLOWING RED'), hud=1, ff=1),
    dict(a=24.5, b=29.0, sp=1, cam=lambda i, u: mix(close, mid, u)(i), cap=('LIMITATORE', '6100 GIRI', 'BOUNCING OFF THE LIMITER'), hud=1, shake=1),
    dict(a=31.1, b=33.0, sp=1, cam=lambda i, u: mix(mid, wide, u)(i), hud=1, shake=1),
    dict(a=33.0, b=35.0, sp=1, cam=lambda i, u: mix(wide, mid, u)(i), cap=('MOLLA', 'IN QUARTA', 'LIFT IN 4TH'), hud=1),
    dict(a=35.0, b=50.0, sp=3, cam=lambda i, u: mix(close, wide, u * 1.3)(i), cap=('QUINTA', 'SI RAFFREDDA', '5TH · COOLING DOWN'), hud=1, ff=1),
    dict(a=50.0, b=51.9, sp=1, cam=lambda i, u: wide(i), end=1),
]
PEZZI = ['TERMINALE INOX', 'FILTRO A PANNELLO', 'MAPPA RIVISTA', 'COLLETTORE 4-1', 'CAMME SPORTIVE', 'KIT 1.1']

# ------------------------------------------------------------------ pezzi fissi
def vignette():
    y, x = np.mgrid[0:H, 0:W]
    d = np.sqrt(((x - W / 2) / (W * 0.62)) ** 2 + ((y - H / 2) / (H * 0.6)) ** 2)
    a = np.clip((d - 0.55) * 1.3, 0, 1) ** 1.6 * 200
    im = np.zeros((H, W, 4), np.uint8); im[..., 3] = a.astype(np.uint8)
    return Image.fromarray(im, 'RGBA')
VIG = vignette()
random.seed(7)
GRAIN = []
for k in range(6):
    n = (np.random.default_rng(k).normal(0, 1, (H // 2, W // 2)) * 9).clip(-30, 30)
    GRAIN.append(np.kron(n, np.ones((2, 2)))[..., None])

def text_c(d, xy, s, f, fill, anchor='mm', stroke=0, sf=(0, 0, 0)):
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sf)

def glow_text(base, xy, s, f, col, glow, anchor='mm', r=14):
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.text(xy, s, font=f, fill=glow, anchor=anchor)
    lay = lay.filter(ImageFilter.GaussianBlur(r))
    base.alpha_composite(lay); base.alpha_composite(lay)
    d = ImageDraw.Draw(base); d.text(xy, s, font=f, fill=col, anchor=anchor, stroke_width=3, stroke_fill=(10, 6, 20, 255))

# ------------------------------------------------------------------ scritte e cruscotto
fCapS, fCapB, fEn = F('silkb', 46), F('russo', 128), F('barlow', 40)
fHudN, fHudS, fHudG = F('vt', 44), F('silkb', 18), F('russo', 96)
fTag = F('silkb', 28)

def caption(img, cap, t, dur):
    if not cap: return
    a = min(1, t / 0.25) * min(1, max(0, (dur - t) / 0.2))
    if a <= 0: return
    sl = (1 - min(1, t / 0.3)) ** 3 * 220
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    y0 = 300
    d.rectangle((70 - sl, y0 - 20, 70 - sl + 14, y0 + 250), fill=(255, 64, 64, 255))
    text_c(d, (110 - sl, y0 + 20), cap[0], fCapS, (255, 200, 80, 255), 'lm', 4, (10, 6, 20))
    glow_text(lay, (106 - sl, y0 + 120), cap[1], fCapB, (255, 255, 255, 255), (255, 70, 40, 200), 'lm')
    text_c(d, (112 - sl, y0 + 225), cap[2], fEn, (200, 210, 255, 255), 'lm', 3, (10, 6, 20))
    if a < 1: lay.putalpha(Image.eval(lay.getchannel('A'), lambda v: int(v * a)))
    img.alpha_composite(lay)

def hud(img, m, heat):
    # cruscotto basso e compatto (Luca, 07/12): sotto l'auto si deve vedere lo scarico, quindi tutto in fondo allo schermo
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    x0, y0, w = 90, 1735, 900
    d.rounded_rectangle((x0 - 16, y0 - 14, x0 + w + 16, y0 + 118), 18, fill=(8, 6, 22, 150), outline=(255, 255, 255, 35), width=2)
    g = m['gear']; text_c(d, (x0 + 40, y0 + 52), str(g) if g > 0 else 'N', fHudG, (255, 255, 255, 255), 'mm', 3, (255, 60, 40))
    lim = m['lim'] or 6000; u = max(0, min(1, m['rpm'] / lim)); bx = x0 + 110; bw = w - 120
    n = 40
    for k in range(n):
        on = k / n < u
        c = (90, 230, 120) if k < n * 0.62 else (255, 210, 60) if k < n * 0.85 else (255, 60, 50)
        xx = bx + k * bw / n
        d.rectangle((xx, y0, xx + bw / n - 4, y0 + 28), fill=c + ((255,) if on else (40,)))
    if m['cut'] and (int(m['t'] * 20) % 2 == 0): d.rectangle((bx - 5, y0 - 5, bx + bw + 3, y0 + 33), outline=(255, 60, 50, 255), width=3)
    text_c(d, (bx, y0 + 56), f"{m['rpm']:>4d}", fHudN, (255, 255, 255, 255), 'lm')
    text_c(d, (bx + 92, y0 + 60), 'GIRI', fHudS, (170, 170, 210, 255), 'lm')
    text_c(d, (bx + 250, y0 + 60), 'SCARICO', fHudS, (255, 170, 120, 255), 'lm')
    hx, hw = bx + 370, bw - 560
    d.rounded_rectangle((hx, y0 + 48, hx + hw, y0 + 70), 6, fill=(255, 255, 255, 30))
    if heat > 0.005:
        cc = (255, int(200 - 150 * heat), int(60 - 40 * heat))
        d.rounded_rectangle((hx, y0 + 48, hx + max(12, hw * heat), y0 + 70), 6, fill=cc + (255,))
    text_c(d, (bx + bw, y0 + 56), f"{m['kmh']}", fHudN, (255, 255, 255, 255), 'rm')
    text_c(d, (bx + bw - 76, y0 + 60), 'KM/H', fHudS, (170, 170, 210, 255), 'rm')
    if heat > 0.9 and int(m['t'] * 4) % 2 == 0: text_c(d, (hx + hw / 2, y0 + 94), 'ROVENTE', fHudS, (255, 80, 50, 255), 'mm')
    img.alpha_composite(lay)

def tag(img):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((60, 110, 470, 170), 10, fill=(8, 6, 22, 160))
    text_c(d, (80, 141), 'NIGHT RUN', fTag, (255, 255, 255, 255), 'lm')
    d.ellipse((330, 132, 346, 148), fill=(255, 50, 50, 255))
    text_c(d, (356, 141), 'REC', fTag, (255, 255, 255, 220), 'lm')

def title(img, t, dur):
    a = min(1, t / 0.2) * min(1, max(0, (dur - t) / 0.25))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rectangle((0, 0, W, H), fill=(5, 3, 15, int(110 * a)))
    zz = 1 + (1 - min(1, t / 0.5)) ** 2 * 0.3
    glow_text(lay, (W // 2, 560), 'NIGHT RUN', F('russo', int(170 * zz)), (255, 255, 255, 255), (255, 50, 90, 230), r=22)
    text_c(d, (W // 2, 680), 'THE LAST HIGHWAY', F('silkb', 44), (255, 200, 90, 255), stroke=4, sf=(10, 6, 20))
    if t > 0.5:
        u = min(1, (t - 0.5) / 0.3)
        d.rectangle((W // 2 - 380 * u, 760, W // 2 + 380 * u, 766), fill=(255, 60, 60, 255))
        text_c(d, (W // 2, 840), 'FIAT PANDA 1000 FIRE', F('russo', 70), (255, 255, 255, 255), stroke=4, sf=(10, 6, 20))
        text_c(d, (W // 2, 920), 'STAGE 1 · ASPIRATA · NIENTE TURBO', F('silkb', 32), (120, 255, 170, 255), stroke=3, sf=(10, 6, 20))
    for k, p in enumerate(PEZZI):
        tk = t - 0.9 - k * 0.12
        if tk <= 0: continue
        u = min(1, tk / 0.2); x = 140 + (k % 2) * 430; y = 1010 + (k // 2) * 70
        d.rounded_rectangle((x - 20 * (1 - u), y, x + 380, y + 54), 8, fill=(8, 6, 22, int(200 * u)), outline=(255, 255, 255, int(70 * u)), width=2)
        text_c(d, (x + 22, y + 27), '+ ' + p, F('silkb', 26), (255, 255, 255, int(255 * u)), 'lm')
    lay.putalpha(Image.eval(lay.getchannel('A'), lambda v: int(v * a)))
    img.alpha_composite(lay)

def endcard(img, t, dur):
    a = min(1, t / 0.4)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rectangle((0, 0, W, H), fill=(5, 3, 15, int(150 * a)))
    glow_text(lay, (W // 2, 820), 'NIGHT RUN', F('russo', 170), (255, 255, 255, 255), (255, 50, 90, 230), r=22)
    text_c(d, (W // 2, 940), 'THE LAST HIGHWAY', F('silkb', 44), (255, 200, 90, 255), stroke=4, sf=(10, 6, 20))
    text_c(d, (W // 2, 1060), 'IN SVILUPPO · PC', F('silkb', 38), (255, 255, 255, 255), stroke=3, sf=(10, 6, 20))
    text_c(d, (W // 2, 1120), 'IN DEVELOPMENT', F('barlow', 40), (200, 210, 255, 255), stroke=3, sf=(10, 6, 20))
    lay.putalpha(Image.eval(lay.getchannel('A'), lambda v: int(v * a)))
    img.alpha_composite(lay)
    fade = max(0, (t - (dur - 0.5)) / 0.5)
    if fade > 0: img.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * fade))))

def ffmark(img, sp, t):
    if int(t * 3) % 2: return
    d = ImageDraw.Draw(img)
    text_c(d, (W - 70, 141), f'▶▶ x{sp:g}'.replace('▶▶', '>>'), fTag, (255, 255, 255, 230), 'rm', 3, (10, 6, 20))

# ------------------------------------------------------------------ un fotogramma
_cache = {}
def src(i):
    i = max(0, min(NF - 1, i))
    if i not in _cache:
        if len(_cache) > 40: _cache.clear()
        _cache[i] = Image.open(os.path.join(SRC, 'frames', f'f{i:04d}.jpg')).convert('RGB')
    return _cache[i]

def frame(seg, j, nj):
    t = j / FPS; dur = nj / FPS; u = j / max(1, nj - 1)
    st = seg['a'] + t * seg['sp']; i = int(round(st * SFPS)); m = FR[max(0, min(NF - 1, i))]
    cx, cy, ch = seg['cam'](i, u); cw = ch * 9 / 16
    if seg.get('shake') and m['cut']:
        r = random.Random(i); cx += r.uniform(-1, 1) * ch * 0.006; cy += r.uniform(-1, 1) * ch * 0.006
    x0 = max(0, min(2560 - cw, cx - cw / 2)); y0 = max(0, min(1440 - ch, cy - ch / 2))
    im = src(i).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))
    a = np.asarray(im).astype(np.float32)
    # lampo all'inizio di ogni stacco e grana
    fl = max(0, 1 - t / 0.12) * 0.35 if not seg.get('title') else 0
    if fl: a = a + (255 - a) * fl
    a = np.clip(a + GRAIN[j % 6], 0, 255).astype(np.uint8)
    img = Image.fromarray(a).convert('RGBA'); img.alpha_composite(VIG)
    heat = min(1, 0.35 * m.get('sotto', 0) + 0.65 * m.get('marm', 0) + (0.12 if m.get('sotto', 0) > 0.05 else 0))
    if not seg.get('title') and not seg.get('end'): tag(img)
    if seg.get('hud'): hud(img, m, heat)
    if seg.get('ff'): ffmark(img, seg['sp'], t)
    if seg.get('cap'): caption(img, seg['cap'], t, dur if seg.get('hook') else min(dur, 3.2))
    if seg.get('title'): title(img, t, dur)
    if seg.get('end'): endcard(img, t, dur)
    return img.convert('RGB')

def nframes(seg): return int(round((seg['b'] - seg['a']) / seg['sp'] * FPS))

if os.environ.get('SOLO'):
    tt = float(os.environ['SOLO']); acc = 0
    for seg in SEG:
        n = nframes(seg)
        if tt < acc + n / FPS: frame(seg, int((tt - acc) * FPS), n).save(os.path.join(OUT, f'solo_{tt}.png')); print('ok'); break
        acc += n / FPS
    sys.exit(0)

# ------------------------------------------------------------------ montaggio: un file per scena, poi concat e suono
tmp = os.path.join(OUT, 'seg'); os.makedirs(tmp, exist_ok=True)
lst = []
for k, seg in enumerate(SEG):
    n = nframes(seg); name = os.path.join(tmp, f's{k:02d}.mp4'); lst.append(name)
    if os.path.exists(name) and not os.environ.get('RIFAI'): continue
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', name + '.tmp.mp4'], stdin=subprocess.PIPE)
    for j in range(n): p.stdin.write(frame(seg, j, n).tobytes())
    p.stdin.close(); assert p.wait() == 0; os.replace(name + '.tmp.mp4', name)
    print('scena', k, n, 'fotogrammi', flush=True)
with open(os.path.join(tmp, 'lista.txt'), 'w') as f: f.writelines(f"file '{x}'\n" for x in lst)
muto = os.path.join(OUT, 'muto.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', os.path.join(tmp, 'lista.txt'), '-c', 'copy', muto], check=True)

# suono: il motore vero di ogni pezzo (atempo per gli accelerati, sfumature agli stacchi) e un colpo basso su titolo e chiusura
wav = os.path.join(SRC, 'suono.wav'); parts = []; fc = []
for k, seg in enumerate(SEG):
    d = nframes(seg) / FPS
    tempo = '' if seg['sp'] == 1 else f",atempo={seg['sp']}"
    fc.append(f"[0:a]atrim={seg['a']}:{seg['b']},asetpts=PTS-STARTPTS{tempo},apad,atrim=0:{d:.4f},afade=t=in:d=0.03,afade=t=out:st={d - 0.04:.4f}:d=0.04[a{k}]")
    parts.append(f'[a{k}]')
sr = 48000; tot = sum(nframes(s) for s in SEG) / FPS
boom = np.zeros(int(tot * sr), np.float32)
def colpo(at, g=0.9):
    n = int(0.9 * sr); tt = np.arange(n) / sr; f = 70 * np.exp(-tt * 3) + 32
    s = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt * 4.5) * g
    s += np.random.default_rng(1).normal(0, 1, n) * np.exp(-tt * 30) * 0.25
    a = int(at * sr); boom[a:a + n] += s[:max(0, min(n, len(boom) - a))]
acc = 0
for seg in SEG:
    if seg.get('title') or seg.get('end') or seg.get('hook'): colpo(acc + 0.02, 0.8 if seg.get('hook') else 1)
    acc += nframes(seg) / FPS
bw = os.path.join(OUT, 'colpi.wav')
import wave
with wave.open(bw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(boom, -1, 1) * 32767).astype('<i2').tobytes())
fc.append(''.join(parts) + f'concat=n={len(SEG)}:v=0:a=1[mot]')
fc.append('[1:a]aformat=channel_layouts=stereo,volume=0.7[bm]')
fc.append('[mot][bm]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]')
fin = os.path.join(OUT, 'night_run_panda141.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-i', bw, '-i', muto, '-filter_complex', ';'.join(fc),
                '-map', '2:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', fin + '.tmp.mp4'], check=True)
os.replace(fin + '.tmp.mp4', fin)
print('fatto', fin, f'{tot:.1f} s')
