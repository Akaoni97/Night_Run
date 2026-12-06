#!/usr/bin/env python3
"""Misura i botti in un WAV come è stato misurato il video di riferimento di Luca (docs/bang/RIFERIMENTO.md, v0.267).

Uso:  python3 strumenti/bang/misura.py file.wav [da_secondi a_secondi]
Stampa: quanti botti (attacchi sopra i 2 kHz), distanza tra i botti, forma (dB sotto i primi 12 ms a 0-5 ... 100-150 ms),
bande nel colpo (dB rispetto al totale dei primi 12 ms) e lo «stacco» nella banda 300 Hz-8 kHz (finestre da 10 ms: il 98 %
contro il 20 %, cioè quanto i botti escono dal resto). Va bene per i WAV di strumenti/ascolta.mjs e ascolta_campioni.js.
Servono numpy e scipy.
"""
import sys, wave
import numpy as np
from scipy.signal import butter, sosfilt


def carica(f):
    w = wave.open(f)
    n, sw, sr = w.getnchannels(), w.getsampwidth(), w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), '<i2' if sw == 2 else '<i4').reshape(-1, n).astype(float)
    return x.mean(1) / (32768 if sw == 2 else 2 ** 31), sr


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    x, sr = carica(sys.argv[1])
    a0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0
    b0 = float(sys.argv[3]) if len(sys.argv) > 3 else len(x) / sr
    lev = lambda y, a, b: 10 * np.log10(np.mean(y[a:b] ** 2) + 1e-12)
    hp = sosfilt(butter(4, 2000, 'hp', fs=sr, output='sos'), x)
    h = int(sr * 0.002)
    el = 10 * np.log10(np.array([np.mean(hp[i:i + h] ** 2) for i in range(0, len(hp) - h, h)]) + 1e-12)
    on, last = [], -99
    for i in range(20, len(el)):
        t = i * h / sr
        if a0 <= t <= b0 and el[i] - np.median(el[i - 20:i - 2]) > 12 and el[i] > -50 and (i - last) * h / sr > 0.05:
            on.append(t)
            last = i
    bande = [(20, 150), (150, 400), (400, 1000), (1000, 2500), (2500, 6000), (6000, min(16000, sr * 0.45))]
    Y = [sosfilt(butter(4, b, 'bp', fs=sr, output='sos'), x) for b in bande]
    offs = [(0, 0.005), (0.005, 0.015), (0.015, 0.03), (0.03, 0.06), (0.06, 0.1), (0.1, 0.15)]
    F, P = [], []
    for t in on:
        i = int(t * sr)
        w = x[max(0, i - 300):i + 300]
        i = max(0, i - 300) + int(np.argmax(np.abs(w) > 0.5 * np.abs(w).max()))
        tot = lev(x, i, i + int(0.012 * sr))
        F.append([lev(x, i + int(o[0] * sr), i + int(o[1] * sr)) - tot for o in offs])
        P.append([lev(y, i, i + int(0.012 * sr)) - tot for y in Y])
    d = np.diff(on) * 1000
    print(f'{len(on)} botti tra {a0:.1f} e {b0:.1f} s' + (f' · distanza mediana {np.median(d):.0f} ms (10 %-90 %: {np.percentile(d, 10):.0f}-{np.percentile(d, 90):.0f})' if len(d) else ''))
    if on:
        print('  forma:', ' '.join(f'{o[0] * 1000:.0f}-{o[1] * 1000:.0f}:{v:+.0f}' for o, v in zip(offs, np.nanmedian(F, 0))))
        print('  bande:', ' '.join(f'{lo}-{int(hi)}:{v:.0f}' for (lo, hi), v in zip(bande, np.median(P, 0))))
    m = sosfilt(butter(4, [300, 8000], 'bp', fs=sr, output='sos'), x)[int(a0 * sr):int(b0 * sr)]
    h = int(0.01 * sr)
    e = np.array([20 * np.log10(np.sqrt(np.mean(m[i:i + h] ** 2)) + 1e-9) for i in range(0, len(m) - h, h)])
    p20, p98 = np.percentile(e, [20, 98])
    print(f'  300 Hz-8 kHz: fondo {p20:.1f} dB, botti {p98:.1f} dB, stacco {p98 - p20:.1f} dB')


if __name__ == '__main__':
    main()
