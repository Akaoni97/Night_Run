#!/usr/bin/env python3
"""Montaggio del reel «garage» (v0.229): una pubblicità verticale 9:16 di 69 s che presenta tutte le auto del gioco in sequenza,
una ogni 4 tempi di musica (1,92 s a 125 BPM) nella sua città, con la scheda animata in stile Need for Speed Underground
(nome, marca, luogo, frase in inglese con la riga italiana piccola, barre CV, Nm, kg), colpo di zoom a tempo di musica,
bagliore, righe di velocità, sbavatura rosso-blu e il passaggio alla prossima con una rotazione a scatto (whip spin).

Prima servono (vedi `LEGGIMI.md`):
  RANGE=0-8 node strumenti/reel/garage.js CART/riprese        (quattro processi insieme, 32 riprese)
  RANGE=0-8 node strumenti/reel/garage_card.js CART           (le schede, CART/scheda/NN/cXX.png)
  node strumenti/reel/garage_titoli.js CART                   (apertura e chiusura, CART/apertura, CART/chiusura)
  python3 strumenti/reel/garage.py CART                       (questo: CART/video_muto.mp4 e le immagini in CART/montaggio)
  python3 strumenti/reel/garage_audio.py CART                 (musica, motori, whoosh → CART/audio.wav e CART/night_run_garage.mp4)
Opzioni: --solo A-B (solo i fotogrammi da A a B, per provare), --lavora N (processi, di serie 4).
"""
import json, os, subprocess, sys, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from multiprocessing import Pool

CART = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '.'
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
W, H, FPS, BPM = 1080, 1920, 30, 125
BEAT = 60 / BPM; SLOT = 4 * BEAT; INTRO = 8 * BEAT; OUTRO = 8 * BEAT
DATI = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'garage_dati.json'), encoding='utf-8'))['auto']
N = len(DATI)
TOTAL = INTRO + N * SLOT + OUTRO; NFR = round(TOTAL * FPS)
V = os.path.join(CART, 'verticali'); MON = os.path.join(CART, 'montaggio')
CROP = (595, 1000)       # x del taglio e centro dell'auto nel fotogramma 2560 × 1440 (810 × 1440 → 1080 × 1920)
EDGE = 6                 # fotogrammi del passaggio

def estrai():
    """i fotogrammi delle riprese, tagliati in verticale intorno all'auto (una volta sola)"""
    for k, d in enumerate(DATI):
        out = os.path.join(V, f'{k + 1:02d}'); src = os.path.join(CART, 'riprese', f'{k + 1:02d}_{d["id"]}.mp4')
        if os.path.isdir(out) and len(os.listdir(out)) >= 80: continue
        os.makedirs(out, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', f'crop=810:1440:{CROP[0]}:0,scale={W}:{H}:flags=lanczos', '-q:v', '3', '-start_number', '0', os.path.join(out, 'f%03d.jpg')], check=True)

_cache = {}
def vframe(k, i):
    key = (k, i)
    if key not in _cache:
        if len(_cache) > 6: _cache.pop(next(iter(_cache)))
        d = os.path.join(V, f'{k + 1:02d}'); n = len(os.listdir(d))
        _cache[key] = Image.open(os.path.join(d, f'f{min(i, n - 1):03d}.jpg')).convert('RGB')
    return _cache[key]

def png(path):
    return Image.open(path).convert('RGBA')

yy, xx = np.mgrid[0:H, 0:W]
VIGN = (1 - 0.5 * np.clip(((xx - W / 2) / (W / 1.0)) ** 2 + ((yy - H / 2) / (H / 1.0)) ** 2, 0, 1))[..., None].astype(np.float32)
SCAN = np.ones((H, 1, 1), np.float32); SCAN[::3] = 0.93
EASE = lambda x: x * x * (3 - 2 * x)

def affine(img, theta, s, cx=W / 2, cy=H / 2, dx=0.0, dy=0.0):
    """ruota di theta gradi e ingrandisce di s intorno a (cx, cy); i bordi fuori restano neri"""
    a = math.radians(theta); c, sn = math.cos(a), math.sin(a)
    # uscita (x, y) → ingresso: R(-a) · ((x, y) - centro - spostamento) / s + centro
    m = (c / s, sn / s, cx - (c * (cx + dx) + sn * (cy + dy)) / s, -sn / s, c / s, cy - (-sn * (cx + dx) + c * (cy + dy)) / s)
    return img.transform((W, H), Image.AFFINE, m, resample=Image.BICUBIC)

def bloom(a):
    """luce che sbava dai punti chiari (fari, fiamme, insegne)"""
    hi = np.clip(a - 175, 0, 255)
    im = Image.fromarray(hi.astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BILINEAR)
    return a + 0.85 * np.asarray(im, dtype=np.float32)

def grade(a):
    a = (a - 128) * 1.08 + 128
    g = a.mean(axis=2, keepdims=True); a = g + (a - g) * 1.18
    a[..., 0] *= 1.03; a[..., 2] *= 1.02
    return a

def righe(f, ph, forza=1.0):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = np.random.default_rng(1000 + f)
    for _ in range(int(16 * forza)):
        y = int(r.uniform(300, 1750)); x = int(r.uniform(-300, W)); L = int(r.uniform(300, 900)); a = int(r.uniform(30, 90) * forza)
        d.line([(x, y), (x + L, y)], fill=(255, 215, 150, a) if r.random() < .6 else (150, 205, 255, a), width=int(r.choice([2, 3, 4])))
    return im

def sweep(a, t):
    """fascio di luce obliquo che attraversa lo schermo (t da 0 a 1)"""
    xs = (xx + yy * 0.45) / (W + H * 0.45)
    band = np.exp(-((xs - (-0.2 + 1.5 * t)) / 0.07) ** 2)[..., None]
    return a + band * np.array([120, 90, 60], np.float32) * (1 - t)

def whip(img_arr, u, direzione):
    """passaggio a rotazione: u 1 = massimo (taglio), direzione +1 uscita, -1 entrata; sfocatura radiale e sbavatura rosso-blu"""
    if u <= 0.001: return img_arr
    im = Image.fromarray(np.clip(img_arr, 0, 255).astype(np.uint8))
    acc = np.zeros_like(img_arr, np.float32); K = 6
    for j in range(K):
        uj = u * (1 - 0.30 * j / (K - 1))
        th = direzione * 24 * EASE(uj); need = math.cos(math.radians(abs(th))) + 1.78 * math.sin(math.radians(abs(th))) + 0.03
        s = max(1 + 0.55 * uj, need)
        acc += np.asarray(affine(im, th, s, dx=direzione * 60 * uj), dtype=np.float32)
    out = acc / K
    sh = int(round(16 * u))
    if sh: out[..., 0] = np.roll(out[..., 0], -sh, axis=1); out[..., 2] = np.roll(out[..., 2], sh, axis=1)
    out += np.array([255, 190, 120], np.float32) * 0.22 * u * u
    return out

def pulse(t):
    """colpo di zoom a ogni tempo di musica"""
    ph = (t / BEAT) % 1.0
    return 0.020 * math.exp(-ph * 5.5)

def scena_auto(k, lt, f):
    d = DATI[k]
    i = int(lt * FPS + 0.5)
    base = vframe(k, i)
    z = 1.0 + 0.09 * (lt / SLOT) + pulse(lt)
    im = affine(base, 0, z, cx=W / 2, cy=1250) if z > 1.0005 else base
    a = np.asarray(im, dtype=np.float32)
    a = grade(a); a = bloom(a)
    if lt < 0.5: a = sweep(a, lt / 0.5)
    # scheda
    ci = min(int(lt * FPS + 0.5), 59)
    card = png(os.path.join(CART, 'scheda', f'{k + 1:02d}', f'c{ci:02d}.png'))
    base_im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    base_im.alpha_composite(righe(f, lt, 0.8)); base_im.alpha_composite(card)
    return np.asarray(base_im.convert('RGB'), dtype=np.float32)

MONTAGGIO = [31, 29, 27, 24, 20, 15, 10, 4]      # le auto che scorrono a scatti nell'apertura

def scena_apertura(t, f):
    i = int(t * FPS + 0.5)
    ap = png(os.path.join(CART, 'apertura', f't{min(i, 116):03d}.png'))
    if t < 0.25:
        base = Image.new('RGB', (W, H), (5, 4, 11)); a = np.asarray(base, dtype=np.float32)
    else:
        n = int((t - 0.25) / (BEAT / 2))
        k = MONTAGGIO[n % len(MONTAGGIO)]
        fr = vframe(k, 25 + (n * 7) % 30)
        a = np.asarray(fr, dtype=np.float32)
        a = grade(a) * (0.42 if t < 1.5 else 0.28)
        if t < 1.5 and (t - 0.25) % (BEAT / 2) < 0.09:                       # glitch al cambio: strisce spostate
            r = np.random.default_rng(f)
            for _ in range(7):
                y0 = int(r.uniform(0, H - 120)); hh = int(r.uniform(20, 110)); a[y0:y0 + hh] = np.roll(a[y0:y0 + hh], int(r.uniform(-90, 90)), axis=1)
        a = bloom(a)
    base_im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    base_im.alpha_composite(righe(f, t, 1.0 if t > 0.25 else 0)); base_im.alpha_composite(ap)
    arr = np.asarray(base_im.convert('RGB'), dtype=np.float32)
    if 0.25 <= t < 0.45: arr = arr + np.array([255, 190, 120], np.float32) * 0.35 * (1 - (t - 0.25) / 0.2)   # colpo del logo
    return arr

_grid = None
def griglia():
    """la griglia di tutte le auto per la chiusura (4 × 8 miniature), fatta una volta per processo"""
    global _grid
    if _grid is None:
        tw, th = W // 4, H // 8
        _grid = []
        for k in range(N):
            fr = vframe(k, 30).crop((W // 2 - 270, 1360 - 240, W // 2 + 270, 1360 + 240)).resize((tw, th), Image.LANCZOS)
            _grid.append(fr)
    return _grid

def scena_chiusura(t, f):
    gr = griglia(); tw, th = W // 4, H // 8
    canvas = Image.new('RGB', (W, H), (5, 4, 11))
    dim = 1.0 - 0.72 * EASE(min(1, max(0, (t - 1.7) / 0.5)))
    for k in range(N):
        t0 = 0.04 + k * 0.045; u = min(1, max(0, (t - t0) / 0.2))
        if u <= 0: continue
        x, y = (k % 4) * tw, (k // 4) * th
        s = 0.55 + 0.45 * (1 - (1 - u) ** 3)
        im = gr[k].resize((max(4, int(tw * s)), max(4, int(th * s))), Image.BILINEAR)
        canvas.paste(im, (x + (tw - im.size[0]) // 2, y + (th - im.size[1]) // 2))
    a = np.asarray(canvas, dtype=np.float32)
    a = grade(a) * dim
    # righe nere tra le miniature
    a[::th] *= 0.2; a[:, ::tw] *= 0.2
    a = bloom(a)
    i = int(t * FPS + 0.5)
    ch = png(os.path.join(CART, 'chiusura', f't{min(i, 116):03d}.png'))
    base_im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    base_im.alpha_composite(righe(f, t, 0.6 if t > 1.7 else 0)); base_im.alpha_composite(ch)
    return np.asarray(base_im.convert('RGB'), dtype=np.float32)

def fotogramma(f):
    t = f / FPS
    ini_auto, fine_auto = INTRO, INTRO + N * SLOT
    if t < ini_auto:
        arr = scena_apertura(t, f); t0, t1 = 0.0, INTRO
    elif t >= fine_auto:
        arr = scena_chiusura(t - fine_auto, f); t0, t1 = fine_auto, TOTAL
    else:
        k = int((t - INTRO) // SLOT); lt = t - INTRO - k * SLOT
        arr = scena_auto(k, lt, f); t0, t1 = INTRO + k * SLOT, INTRO + (k + 1) * SLOT
    u_in = 1 - (t - t0) * FPS / EDGE if t0 > 0 else 0
    u_out = 1 - (t1 - t) * FPS / EDGE if t1 < TOTAL else 0
    if u_in > 0: arr = whip(arr, u_in, -1)
    if u_out > 0: arr = whip(arr, u_out, +1)
    arr = arr * VIGN * SCAN
    r = np.random.default_rng(f); arr = arr + r.normal(0, 5.0, arr.shape[:2])[..., None]          # grana
    if t > TOTAL - 0.6: arr = arr * max(0.0, (TOTAL - t) / 0.6)                                     # dissolvenza finale
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    out.save(os.path.join(MON, f'f{f:05d}.jpg'), quality=93, subsampling=0)
    return f

if __name__ == '__main__':
    os.makedirs(MON, exist_ok=True)
    print(f'{N} auto · {NFR} fotogrammi · {TOTAL:.2f} s')
    estrai()
    a, b = (int(x) for x in (arg('--solo', f'0-{NFR}')).split('-'))
    with Pool(int(arg('--lavora', 4))) as p:
        for i, f in enumerate(p.imap_unordered(fotogramma, range(a, min(b, NFR)), chunksize=4)):
            if i % 100 == 0: print('fotogramma', i, flush=True)
    if '--solo' not in sys.argv:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(MON, 'f%05d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(CART, 'video_muto.mp4')], check=True)
        print('scritto video_muto.mp4')
