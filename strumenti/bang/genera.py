#!/usr/bin/env python3
# ============================================================================
# Progetto bang · la libreria dei botti dello scarico (v0.253, chiesto da Luca)
# ----------------------------------------------------------------------------
# Fa i file di audio/bang/<botto>/1.wav ... 4.wav, sempre uguali (caso con seme fisso), tutti a codice: nessuna
# registrazione di altri. Si suonano con bang.js, uno per ogni botto del motore audio.
#
# Com'è fatto un botto (niente eco, niente riverbero, niente saturazione pesante: nitido):
#   · crack   schiocco d'attacco: rumore filtrato 1,2-5,5 kHz, sale in 0,3 ms e muore in pochi ms
#   · punch   la botta nei medi: rumore a banda 250-700 Hz che muore in ~20 ms (è quello che si «sente nello stomaco»)
#   · corpo   onda d'urto nel tubo: una nota che cade (es. 150 → 55 Hz) in ~40 ms e si spegne in ~0,1 s
#   · sub     colpo sotto i 50 Hz, solo nei botti grossi
#   · coda    brontolio cupo (< 900 Hz) corto: non è un'eco, è il gas che esce
# Poi una saturazione leggerissima (solo per dare ciccia), taglio sotto i 30 Hz, sfumatura e livello a -1 dBFS sul più
# forte del kit (il volume nel gioco lo decide bang.js).
#
# Uso:  python3 strumenti/bang/genera.py              rifà tutto
#       python3 strumenti/bang/genera.py pieno secco   solo quelli
#       python3 strumenti/bang/genera.py --catalogo /tmp/bang.wav   un WAV con tutti i botti in fila, per ascoltarli
# ============================================================================
import argparse
import os
import sys
import wave

import numpy as np
import scipy.signal as sg

SR = 48000
QUI = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.normpath(os.path.join(QUI, '..', '..', 'audio', 'bang'))
N_VAR = 4

# le ricette: ogni numero è il valore medio, `var` quanto cambia tra una variante e l'altra (frazione)
BOTTI = {
    # Botto pieno: il botto da scarico sportivo, corposo e rotondo, con lo schiocco netto davanti
    'pieno':    dict(f0=150, f1=58, sweep=0.045, body=1.0, bodyT=0.11, punch=0.75, punchF=420, punchT=0.022,
                     crack=0.7, crackT=0.0045, sub=0.0, subT=0.06, coda=0.22, codaT=0.12, drive=1.4, dur=0.55, var=0.08),
    # Colpo secco: tubo dritto e scarichi da gara, una fucilata: tanto schiocco, corpo corto e più alto
    'secco':    dict(f0=210, f1=85, sweep=0.03, body=0.8, bodyT=0.065, punch=0.9, punchF=620, punchT=0.016,
                     crack=1.0, crackT=0.006, sub=0.0, subT=0.05, coda=0.12, codaT=0.07, drive=1.6, dur=0.4, var=0.08),
    # Cannonata: sei cilindri e motori grossi, BOOM basso e lungo che ti sposta l'aria
    'cannone':  dict(f0=125, f1=42, sweep=0.06, body=1.0, bodyT=0.17, punch=0.6, punchF=330, punchT=0.03,
                     crack=0.6, crackT=0.005, sub=0.7, subT=0.11, coda=0.3, codaT=0.2, drive=1.5, dur=0.8, var=0.07),
    # Schiocco: le piccole e i tricilindrici, «pak!» alto e veloce
    'schiocco': dict(f0=260, f1=120, sweep=0.022, body=0.7, bodyT=0.05, punch=0.8, punchF=850, punchT=0.012,
                     crack=0.8, crackT=0.004, sub=0.0, subT=0.04, coda=0.08, codaT=0.05, drive=1.3, dur=0.3, var=0.1),
    # Pa-BAM: due colpi, il primo piccolo e il secondo pieno (limitatore a taglio, 2-step, anti-lag)
    'doppio':   dict(f0=160, f1=60, sweep=0.04, body=1.0, bodyT=0.1, punch=0.8, punchF=480, punchT=0.02,
                     crack=0.7, crackT=0.005, sub=0.25, subT=0.07, coda=0.18, codaT=0.1, drive=1.5, dur=0.6, var=0.08,
                     doppio=dict(gap=0.055, primo=0.42)),
}
NOMI = {'pieno': 'Botto pieno', 'secco': 'Colpo secco', 'cannone': 'Cannonata', 'schiocco': 'Schiocco', 'doppio': 'Pa-BAM'}


def banda(x, lo, hi, ordine=2):
    b = sg.butter(ordine, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band', output='sos')
    return sg.sosfilt(b, x)


def passa(x, f, tipo, ordine=2):
    return sg.sosfilt(sg.butter(ordine, f / (SR / 2), tipo, output='sos'), x)


def inviluppo(n, t_att, t_dec):
    t = np.arange(n) / SR
    att = np.clip(t / max(t_att, 1e-5), 0, 1)
    return att * np.exp(-np.maximum(0, t - t_att) / t_dec)


def colpo(R, rng, k=1.0):
    """un colpo solo, lungo R['dur'] secondi. k = quanto è forte (1 = pieno)."""
    v = lambda x: x * (1 + R['var'] * rng.uniform(-1, 1))
    n = int(R['dur'] * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    # crack: lo schiocco d'attacco
    nz = rng.standard_normal(n)
    out += R['crack'] * banda(nz, 1200, 5500) * inviluppo(n, 0.0003, v(R['crackT'])) * 1.3
    # punch: la botta nei medi
    nz2 = rng.standard_normal(n)
    pf = v(R['punchF'])
    out += R['punch'] * banda(nz2, pf * 0.6, pf * 1.7) * inviluppo(n, 0.0006, v(R['punchT'])) * 2.0
    # corpo: nota che cade
    f0, f1, sw = v(R['f0']), v(R['f1']), v(R['sweep'])
    f = f1 + (f0 - f1) * np.exp(-t / sw)
    ph = 2 * np.pi * np.cumsum(f) / SR
    out += R['body'] * 1.25 * np.sin(ph) * inviluppo(n, 0.0012, v(R['bodyT']))
    # sub
    if R['sub'] > 0:
        fs = 38 + 10 * rng.uniform(-1, 1) * R['var']
        out += R['sub'] * np.sin(2 * np.pi * np.cumsum(fs * (1 + 0.6 * np.exp(-t / 0.02))) / SR) * inviluppo(n, 0.002, v(R['subT']))
    # coda: brontolio cupo e corto
    nz3 = rng.standard_normal(n)
    out += R['coda'] * passa(passa(nz3, 900, 'low', 4), 70, 'high') * inviluppo(n, 0.004, v(R['codaT'])) * 2.0
    # ciccia: saturazione leggera, poi taglio dei bassissimi
    d = R['drive']
    out = np.tanh(out * d) / np.tanh(d)
    out = passa(out, 30, 'high')
    return out * k


def botto(nome, i):
    R = BOTTI[nome]
    rng = np.random.default_rng(1000 * (list(BOTTI).index(nome) + 1) + i)
    x = colpo(R, rng)
    if 'doppio' in R:
        D = R['doppio']
        gap = int(D['gap'] * (1 + 0.25 * rng.uniform(-1, 1)) * SR)
        primo = colpo(dict(R, f0=R['f0'] * 1.25, f1=R['f1'] * 1.3, bodyT=R['bodyT'] * 0.45, coda=0.05, sub=0, dur=R['dur']), rng, D['primo'])
        y = np.zeros(len(x) + gap)
        y[:len(primo)] += primo
        y[gap:] += x
        x = y
    # sfuma gli ultimi 30 ms: niente click alla fine
    m = int(0.03 * SR)
    x[-m:] *= np.linspace(1, 0, m) ** 2
    return x


def scrivi(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((pcm * 32767).astype('<i2').tobytes())


def kit(nome):
    xs = [botto(nome, i) for i in range(N_VAR)]
    g = 10 ** (-1 / 20) / max(np.max(np.abs(x)) for x in xs)     # -1 dBFS sul più forte del kit
    for i, x in enumerate(xs):
        scrivi(os.path.join(DIR, nome, f'{i + 1}.wav'), x * g)
    return [x * g for x in xs]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('botti', nargs='*')
    ap.add_argument('--catalogo', help='WAV con tutti i botti in fila, da ascoltare')
    a = ap.parse_args()
    nomi = a.botti or list(BOTTI)
    for nm in nomi:
        if nm not in BOTTI:
            sys.exit(f'botto sconosciuto: {nm} (ci sono: {", ".join(BOTTI)})')
    tutti = {nm: kit(nm) for nm in nomi}
    for nm, xs in tutti.items():
        print(f'{nm:9s} {NOMI[nm]:12s} ' + '  '.join(f'{len(x) / SR:.2f}s' for x in xs))
    if a.catalogo:
        pausa = np.zeros(int(0.55 * SR))
        seq = []
        for nm, xs in tutti.items():
            for x in xs:
                seq += [x * 0.7, pausa]
            seq.append(np.zeros(int(0.9 * SR)))
        scrivi(a.catalogo, np.concatenate(seq))
        print('catalogo:', a.catalogo)


if __name__ == '__main__':
    main()
