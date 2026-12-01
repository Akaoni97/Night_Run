#!/usr/bin/env python3
"""Audio del reel «garage» (v0.229): la musica del gioco montata a battute, il motore vero di ogni auto sotto la sua scheda, un «whoosh»
a ogni passaggio e i colpi dell'apertura e della chiusura; poi unisce tutto al video muto di `garage.py`.

Musica: `audio/house/midnight_redline.mp3` (del proprietario, fatta con Gemini: vedi LICENZE.md), 125 BPM, la prima battuta cade a 0,267 s.
Si taglia sulle battute: 2 battute di salita, la parte forte A (15), la parte forte B (17) e 2 battute di chiusura; i giunti hanno una
dissolvenza incrociata di un'ottava di battuta. Motori: `node strumenti/teaser_audio.mjs CART/riprese` (un WAV per ripresa).

Uso: python3 strumenti/reel/garage_audio.py CART       → CART/audio.wav e CART/night_run_garage.mp4
"""
import json, os, subprocess, sys, wave
import numpy as np

CART = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else '.'
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SR, BPM, PH = 48000, 125.0, 0.267
BEAT = 60 / BPM; SLOT = 4 * BEAT; INTRO = 8 * BEAT
DATI = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'garage_dati.json'), encoding='utf-8'))['auto']
N = len(DATI); TOTAL = INTRO + N * SLOT + 8 * BEAT

def leggi(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()

def battute(x, a, n):
    """n battute di musica (4 tempi l'una) a partire dalla battuta a (la prima cade a PH)"""
    s = int((PH + a * 4 * BEAT) * SR); return x[s:s + int(n * 4 * BEAT * SR)]

def unisci(parti, xf=int(BEAT / 8 * SR)):
    out = parti[0]
    for p in parti[1:]:
        ramp = np.linspace(0, 1, xf)[:, None]
        out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + p[:xf] * ramp, p[xf:]])
    return out

def colpo(durata=0.9, f0=70, f1=28, rumore=0.6):
    n = int(durata * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 7); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 4.2)
    r = np.random.default_rng(4).normal(0, 1, n) * np.exp(-t * 18) * rumore
    return (np.sin(ph) * env + r * 0.5)[:, None] * np.array([[1, 1]])

def whoosh(durata=0.5, seme=1):
    """rumore filtrato con la frequenza che sale e poi cade: il passaggio a rotazione"""
    n = int(durata * SR); t = np.arange(n) / SR; r = np.random.default_rng(seme).normal(0, 1, n)
    spettro = np.fft.rfft(r); fr = np.fft.rfftfreq(n, 1 / SR)
    centro = 1900.0                                                                                 # centro della banda
    banda = np.exp(-((np.log(fr + 1) - np.log(centro)) / 1.1) ** 2); y = np.fft.irfft(spettro * banda, n)
    env = np.sin(np.pi * np.clip(t / durata, 0, 1)) ** 2.2
    y = y / (np.abs(y).max() + 1e-9) * env
    st = np.stack([y, np.roll(y, int(0.0009 * SR))], axis=1)
    return st

def piazza(buf, x, t0, gain=1.0):
    s = int(t0 * SR); e = min(len(buf), s + len(x))
    if s < 0: x = x[-s:]; s = 0
    if e > s: buf[s:e] += x[:e - s] * gain

if __name__ == '__main__':
    musica = leggi(os.path.join(ROOT, 'audio', 'house', 'midnight_redline.mp3'))
    # montaggio a battute (numeri: battute dall'inizio, 4 tempi): salita 32-33, forte A 34-48, forte B 60-76, chiusura 77-78
    parti = [battute(musica, 32, 2), battute(musica, 34, 15), battute(musica, 60, 17), battute(musica, 77, 2)]
    m = unisci(parti)
    L = int(TOTAL * SR); mus = np.zeros((L, 2), np.float32); mus[:min(L, len(m))] = m[:L]
    # l'ultima battuta si spegne, l'inizio entra in dissolvenza
    ent = int(0.35 * SR); mus[:ent] *= np.linspace(0, 1, ent)[:, None]; usc = int(1.3 * SR); mus[-usc:] *= np.linspace(1, 0, usc)[:, None] ** 1.5
    mix = mus * 0.62
    # motori veri: da 0,35 s a 2,2 s di ogni ripresa, sotto la musica
    for k, d in enumerate(DATI):
        f = os.path.join(CART, 'riprese', f'{k + 1:02d}_{d["id"]}.wav')
        if not os.path.exists(f): continue
        e = leggi(f); a, b = int(0.35 * SR), int(2.3 * SR); seg = e[a:b].copy()
        fi = int(0.12 * SR); seg[:fi] *= np.linspace(0, 1, fi)[:, None]; seg[-fi:] *= np.linspace(1, 0, fi)[:, None]
        piazza(mix, seg, INTRO + k * SLOT + 0.05, 0.55)
    # whoosh ai passaggi (ogni confine tra scene) e colpi
    confini = [INTRO + k * SLOT for k in range(N + 1)]
    for i, c in enumerate(confini): piazza(mix, whoosh(0.5, i + 1), c - 0.27, 0.42)
    piazza(mix, colpo(1.0, 80, 30), 0.25, 0.9)                           # il logo
    piazza(mix, colpo(1.1, 90, 32), INTRO + N * SLOT + 1.9, 0.9)         # «32 CARS.»
    piazza(mix, whoosh(0.8, 99), INTRO - 0.5, 0.35)
    # tetto morbido e normalizzazione a circa -14 LUFS
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)
    pic = np.abs(mix).max(); print('picco', round(float(pic), 3))
    mix = mix / max(pic, 1.0)
    wav = os.path.join(CART, 'audio.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    video = os.path.join(CART, 'video_muto.mp4')
    if os.path.exists(video):
        out = os.path.join(CART, 'night_run_garage.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-vf', 'hqdn3d=2:2:5:5', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], check=True)
        print('scritto', out)
