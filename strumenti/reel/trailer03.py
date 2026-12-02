#!/usr/bin/env python3
"""Trailer da 0,3 secondi in verticale 9:16 (v0.225), da spammare in loop su Instagram, TikTok e Shorts.

Parte dai fotogrammi di `trailer03.js` (il gioco vero a 60 fps) e dalle scritte di `trailer03_testo.js`:
  node strumenti/reel/trailer03.js CART/riprese
  node strumenti/reel/trailer03_testo.js CART/testo
  python3 strumenti/reel/trailer03.py CART [--start N] [--ripeti 10] [--solo it|en]
Scrive CART/night_run_0-3s_<lingua>.mp4 (la cella da 18 fotogrammi = 0,3 s ripetuta `ripeti` volte: con 10 sono 3 s, il minimo
di Instagram Reels) e CART/cella_<lingua>.mp4 (la sola cella da 0,3 s, che si ripete senza stacchi).

La cella: il gioco in un quadrato al centro (zoom sulla fiammata, bordo a scacchi), dietro lo stesso fotogramma sfocato e
scurito a tutta altezza, un colpo di zoom, una piccola sbavatura rosso-blu e una scossa che si spengono in 0,3 s, righe di
velocità e scanline. Niente lampi bianchi a schermo intero (a 3,3 ripetizioni al secondo darebbero fastidio): al posto del
flash c'è un bagliore morbido e poco intenso.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

CART = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '.'
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
RIPETI = int(arg('--ripeti', 10)); SOLO = arg('--solo')
W, H, N = 1080, 1920, 18                      # 18 fotogrammi a 60 fps = 0,3 s
FR = os.path.join(CART, 'riprese', 'frames')
meta = json.load(open(os.path.join(CART, 'riprese', 'meta.json')))['frames']
primo = next((i for i, f in enumerate(meta) if f['id']), 0)           # primo evento di after-fire: da qui la fiammata cresce
start = int(arg('--start', primo))
print('finestra: fotogrammi', start, '-', start + N - 1, '(0,3 s dal primo evento)')

fr = [Image.open(os.path.join(FR, f'f{start + k:04d}.png')).convert('RGB') for k in range(N)]
FW, FH = fr[0].size
CX, CY, CS = int(arg('--cx', FW * 0.31)), int(arg('--cy', FH * 0.70)), int(arg('--cs', 1000))   # quadrato intorno alla coda dell'auto e alla fiamma
x0 = max(0, min(FW - CS, CX - CS // 2)); y0 = max(0, min(FH - CS, CY - CS // 2))
SQ = 1000                                       # lato del quadrato di gioco nel video
rng = np.random.default_rng(3)

def sfondo(img):
    """stesso fotogramma sfocato, a tutta altezza, scuro e un po' più saturo"""
    k = H / FH; w = int(FW * k)
    b = img.resize((w, H), Image.BILINEAR)
    cx = int(w * 0.30) - W // 2; cx = max(0, min(w - W, cx))
    b = b.crop((cx, 0, cx + W, H)).filter(ImageFilter.GaussianBlur(22))
    a = np.asarray(b).astype(np.float32)
    g = a.mean(axis=2, keepdims=True); a = g + (a - g) * 1.25
    return np.clip(a * 0.55, 0, 255)

def linee(k):
    """righe di velocità a raggiera: cambiano a ogni fotogramma, più lunghe all'inizio del colpo"""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = np.random.default_rng(100 + k)
    for _ in range(26):
        y = int(r.uniform(0, H)); x = int(r.uniform(-200, W)); L = int(r.uniform(260, 900) * (1.1 - k / 28))
        a = int(r.uniform(35, 95)); c = (255, 190, 90, a) if r.random() < 0.6 else (160, 200, 255, a)
        d.line([(x, y), (x + L, y)], fill=c, width=int(r.choice([2, 3, 4])))
    return im

def cornice():
    """bordo a scacchi attorno al quadrato di gioco"""
    im = Image.new('RGBA', (SQ + 60, SQ + 60), (5, 4, 11, 255)); d = ImageDraw.Draw(im)
    for i in range(0, SQ + 60, 20):
        for j in (0, SQ + 40):
            for jj in range(0, 20, 20):
                col = (255, 255, 255, 255) if (i // 20) % 2 == 0 else (5, 4, 11, 255)
                d.rectangle([i, j, i + 19, j + 19], fill=col); d.rectangle([j, i, j + 19, i + 19], fill=col)
    d.rectangle([20, 20, SQ + 39, SQ + 39], outline=(255, 138, 30, 255), width=6)
    return im

COR = cornice()
yy, xx = np.mgrid[0:H, 0:W]
vign = (1 - 0.55 * np.clip(((xx - W / 2) / (W / 1.05)) ** 2 + ((yy - H / 2) / (H / 1.05)) ** 2, 0, 1))[..., None].astype(np.float32)
scan = np.ones((H, 1, 1), np.float32); scan[::4] = 0.88

def cella(k):
    t = np.exp(-k / 3.6)                                              # 1 → 0 nel giro di 0,3 s: spinta del colpo
    sq = fr[k].crop((x0, y0, x0 + CS, y0 + CS))
    z = 1.0 + 0.11 * t                                                 # colpo di zoom
    s = int(SQ * z); sq = sq.resize((s, s), Image.NEAREST if s >= CS else Image.BICUBIC)
    sq = sq.crop(((s - SQ) // 2, (s - SQ) // 2, (s - SQ) // 2 + SQ, (s - SQ) // 2 + SQ))
    a = sq.convert('RGBA')
    # sbavatura rosso-blu: canali spostati in direzioni opposte
    arr = np.asarray(sq).copy(); sh = int(round(9 * t))
    if sh: arr[..., 0] = np.roll(arr[..., 0], -sh, axis=1); arr[..., 2] = np.roll(arr[..., 2], sh, axis=1)
    a = Image.fromarray(arr).convert('RGBA')
    bg = sfondo(fr[k]) * (1 + 0.35 * t)                                # il fondo pulsa con il colpo
    can = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert('RGBA')
    can.alpha_composite(linee(k))
    # scossa e posizione del quadrato (sotto il gancio, sopra il riquadro del testo)
    dx = int(round(rng.uniform(-1, 1) * 10 * t)); dy = int(round(rng.uniform(-1, 1) * 10 * t))
    px, py = (W - SQ) // 2 + dx, 470 + dy
    can.alpha_composite(COR, (px - 30, py - 30)); can.alpha_composite(a, (px, py))
    f = np.asarray(can.convert('RGB')).astype(np.float32)
    # bagliore morbido (non un lampo): schiarisce un poco il fondo e scalda i toni all'inizio del colpo
    f = f + np.array([34, 14, 0], np.float32) * t
    f = f * vign * scan
    return Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)).convert('RGBA')

celle = [cella(k) for k in range(N)]
for lg in ('it', 'en'):
    if SOLO and SOLO != lg: continue
    testo = Image.open(os.path.join(CART, 'testo', f'testo_{lg}.png')).convert('RGBA')
    d = os.path.join(CART, f'frames_{lg}'); os.makedirs(d, exist_ok=True)
    for k, c in enumerate(celle):
        o = c.copy(); o.alpha_composite(testo); o.convert('RGB').save(os.path.join(d, f'c{k:02d}.png'))
    for nome, rip in ((f'cella_{lg}.mp4', 1), (f'night_run_0-3s_{lg}.mp4', RIPETI)):
        lista = os.path.join(d, f'lista_{rip}.txt')
        with open(lista, 'w') as fh:
            for _ in range(rip):
                for k in range(N): fh.write(f"file 'c{k:02d}.png'\nduration {1/60:.6f}\n")
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-vf', 'fps=60,format=yuv420p', '-frames:v', str(N * rip),
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-movflags', '+faststart', os.path.join(CART, nome)], check=True)
        print('scritto', nome)
