#!/usr/bin/env python3
"""Lampo da 0,3 secondi in verticale 9:16 (v0.222): 18 fotogrammi a 60 fps, un solo colpo, niente ripetizioni.

Ripresa del gioco vero (`trailer03.js`) + scritte (`flash03_testo.js`): inglese grande, italiano piccolo sotto.
  node strumenti/reel/trailer03.js CART/lim  --limiter 1 --kit drift --col blu --gear 3 --rpm0 5600 --sec 1.6 --pattern "0:1"
  node strumenti/reel/trailer03.js CART/neon --neon '#b07bff' --neonon 30 --kit nessuno --gear 3 --rpm0 3600 --sec 1.4 --pattern "0:0.4"
  node strumenti/reel/flash03_testo.js CART/testo
  python3 strumenti/reel/flash03.py CART/lim   --modo limiter --testo CART/testo/testo_limiter.png --out CART/flash_limiter.mp4
  python3 strumenti/reel/flash03.py CART/neon  --modo neon    --testo CART/testo/testo_neon.png    --out CART/flash_neon.mp4
  python3 strumenti/reel/flash03.py CART/riprese --modo flame --testo CART/testo/testo_flame.png   --out CART/flash_flame.mp4 --start 56
Opzioni: --start N (primo fotogramma della finestra; di serie quello giusto per il modo), --ripeti K (di serie 1: il video dura 0,3 s;
Instagram Reels non accetta meno di 3 s, con --ripeti 10 si ottengono 3 s), --cs/--cx/--cy quadrato di gioco ingrandito.
Modi: flame = la fiammata del rilascio; limiter = i colpi del limitatore con una barra dei giri che sale e rimbalza (ratatata);
neon = il neon di Russian Kùstòm che si accende. Niente lampi bianchi a schermo intero: colpo di zoom, sbavatura rosso-blu e scossa
che si spengono in 0,3 s, righe di velocità, scanline.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
RIP = os.path.abspath(sys.argv[1])
MODO = arg('--modo', 'flame'); TESTO = arg('--testo'); OUT = os.path.abspath(arg('--out', os.path.join(RIP, '..', f'flash_{MODO}.mp4')))
RIPETI = int(arg('--ripeti', 1))
W, H, N = 1080, 1920, 18
FR = os.path.join(RIP, 'frames')
doc = json.load(open(os.path.join(RIP, 'meta.json'))); meta = doc['frames']
# finestra: flame = dal primo evento; limiter = dopo il primo secondo (già in ritmo); neon = 6 fotogrammi prima dell'accensione
neon_on = doc['shot'].get('neonOn', None)
primo = next((i for i, f in enumerate(meta) if f['id']), 0)
if MODO == 'limiter':
    base = next((i for i, f in enumerate(meta) if f.get('cut', 0) >= 2), 20)
elif MODO == 'neon':
    base = max(0, int(arg('--neonon', 30)) - 6)
else:
    base = primo
start = int(arg('--start', base))
print('finestra:', start, '-', start + N - 1)
fr = [Image.open(os.path.join(FR, f'f{start + k:04d}.png')).convert('RGB') for k in range(N)]
md = [meta[start + k] for k in range(N)]
FW, FH = fr[0].size
CS = int(arg('--cs', 860)); CX = int(arg('--cx', 720)); CY = int(arg('--cy', 1100))
x0 = max(0, min(FW - CS, CX - CS // 2)); y0 = max(0, min(FH - CS, CY - CS // 2))
SQ = 1000; PY = 545
NEON_K = int(arg('--neonon', 30)) - start
rng = np.random.default_rng(5)
ACC = {'flame': (255, 210, 63), 'limiter': (255, 138, 30), 'neon': (176, 123, 255)}[MODO]

def sfondo(img):
    k = H / FH; w = int(FW * k)
    b = img.resize((w, H), Image.BILINEAR)
    cx = int(w * 0.30) - W // 2; cx = max(0, min(w - W, cx))
    b = b.crop((cx, 0, cx + W, H)).filter(ImageFilter.GaussianBlur(22))
    a = np.asarray(b).astype(np.float32); g = a.mean(axis=2, keepdims=True); a = g + (a - g) * 1.25
    return np.clip(a * 0.55, 0, 255)

def linee(k):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = np.random.default_rng(100 + k)
    for _ in range(30):
        y = int(r.uniform(0, H)); x = int(r.uniform(-200, W)); L = int(r.uniform(260, 900) * (1.1 - k / 28))
        a = int(r.uniform(40, 105)); c = ACC + (a,) if r.random() < 0.6 else (160, 200, 255, a)
        d.line([(x, y), (x + L, y)], fill=c, width=int(r.choice([2, 3, 4])))
    return im

def cornice():
    im = Image.new('RGBA', (SQ + 60, SQ + 60), (5, 4, 11, 255)); d = ImageDraw.Draw(im)
    for i in range(0, SQ + 60, 20):
        for j in (0, SQ + 40):
            col = (255, 255, 255, 255) if (i // 20) % 2 == 0 else (5, 4, 11, 255)
            d.rectangle([i, j, i + 19, j + 19], fill=col); d.rectangle([j, i, j + 19, i + 19], fill=col)
    d.rectangle([20, 20, SQ + 39, SQ + 39], outline=ACC + (255,), width=6)
    return im

def tach(k):
    """barra dei giri a tacche in basso nel quadrato: sale, tocca il rosso e rimbalza a ogni taglio del limitatore"""
    m = md[k]; lim = max(1, m.get('lim', 7000)); f = max(0, min(1.05, m['rpm'] / lim))
    im = Image.new('RGBA', (SQ, 90), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, SQ - 1, 89], fill=(5, 4, 11, 215))
    n = 40; bw = (SQ - 60) / n
    for i in range(n):
        on = (i + 1) / n <= f
        red = (i + 1) / n > 0.86
        col = (255, 46, 46) if red else (255, 210, 63) if (i + 1) / n > 0.6 else (168, 255, 62)
        if not on: col = tuple(int(c * 0.18) for c in col)
        x = 30 + int(i * bw); d.rectangle([x, 20, x + int(bw) - 4, 70], fill=col + (255,))
    if m.get('cut', 0) >= 2:                                           # taglio del limitatore: la barra lampeggia di rosso
        d.rectangle([0, 0, SQ - 1, 89], outline=(255, 46, 46, 255), width=6)
    return im

COR = cornice()
yy, xx = np.mgrid[0:H, 0:W]
vign = (1 - 0.55 * np.clip(((xx - W / 2) / (W / 1.05)) ** 2 + ((yy - H / 2) / (H / 1.05)) ** 2, 0, 1))[..., None].astype(np.float32)
scan = np.ones((H, 1, 1), np.float32); scan[::4] = 0.88

def cella(k):
    t = np.exp(-k / 3.6)
    sq = fr[k].crop((x0, y0, x0 + CS, y0 + CS))
    z = 1.0 + 0.11 * t
    s = int(SQ * z); sq = sq.resize((s, s), Image.BICUBIC)
    sq = sq.crop(((s - SQ) // 2, (s - SQ) // 2, (s - SQ) // 2 + SQ, (s - SQ) // 2 + SQ))
    arr = np.asarray(sq).copy(); sh = int(round(9 * t))
    if sh: arr[..., 0] = np.roll(arr[..., 0], -sh, axis=1); arr[..., 2] = np.roll(arr[..., 2], sh, axis=1)
    a = Image.fromarray(arr).convert('RGBA')
    if MODO == 'limiter': a.alpha_composite(tach(k), (0, SQ - 90))
    bg = sfondo(fr[k]) * (1 + 0.35 * t)
    can = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')
    can.alpha_composite(linee(k))
    dx = int(round(rng.uniform(-1, 1) * 10 * t)); dy = int(round(rng.uniform(-1, 1) * 10 * t))
    px, py = (W - SQ) // 2 + dx, PY + dy
    can.alpha_composite(COR, (px - 30, py - 30)); can.alpha_composite(a, (px, py))
    f = np.asarray(can.convert('RGB')).astype(np.float32)
    f = f + np.array([ACC[0] * 0.13, ACC[1] * 0.06, ACC[2] * 0.03], np.float32) * t
    if MODO == 'neon' and k >= NEON_K: f = f + np.array(ACC, np.float32) * 0.11      # il neon si è acceso: tutta la scena vira al viola (soffice, non un lampo)
    f = f * vign * scan
    return Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)).convert('RGBA')

testo = Image.open(TESTO).convert('RGBA')
d = os.path.join(os.path.dirname(OUT), f'frames_flash_{MODO}'); os.makedirs(d, exist_ok=True)
for k in range(N):
    o = cella(k); o.alpha_composite(testo); o.convert('RGB').save(os.path.join(d, f'c{k:02d}.png'))
lista = os.path.join(d, 'lista.txt')
with open(lista, 'w') as fh:
    for _ in range(RIPETI):
        for k in range(N): fh.write(f"file 'c{k:02d}.png'\nduration {1/60:.6f}\n")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-vf', 'fps=60,format=yuv420p', '-frames:v', str(N * RIPETI),
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-movflags', '+faststart', OUT], check=True)
print('scritto', os.path.basename(OUT))
