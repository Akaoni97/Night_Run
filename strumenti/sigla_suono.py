#!/usr/bin/env python3
# Il suono della sigla di Duo Maniacs Studio, fatto a codice (niente registrazioni di altri).
# Idea (scelta dal proprietario il 28/11/2026): «due note che si incontrano», come i due anelli del marchio.
#   0,0-1,6 s  nel buio due note: una chiara e pulita (l'anello bianco, a sinistra) e una calda (l'anello rosso,
#              a destra); all'inizio un po' stonate tra loro, vibrano come due cose che si cercano
#   1,6 s      gli anelli si agganciano: le note si fermano su una quinta giusta (La e Mi, la tonalità della musica del
#              titolo), un «tin» metallico al centro, le due voci vanno verso il centro
#   1,6-3,2 s  sotto sale un respiro basso che si apre su «STUDIO»
#   3,2-5,0 s  sfuma sul nero, con la coda dell'eco
# Tre versioni: base, calda (più morbida, archi), elettronica (onde sintetiche, filtro che si apre).
# Uso: python3 strumenti/sigla_suono.py cartella   (scrive sigla_base.wav, sigla_calda.wav, sigla_elettronica.wav)
# Deterministico: stesso risultato a ogni giro. Serve solo numpy.
import sys, os, wave
import numpy as np

SR = 48000
DUR = 5.2
AGGANCIO = 1.6          # secondi: quando gli anelli si incrociano
LA, MI = 220.0, 329.63  # La3 e Mi4: quinta giusta
t = np.arange(int(SR * DUR)) / SR


def inviluppo(punti):
    """inviluppo a tratti lineari: [(tempo, valore), ...]"""
    tt, vv = zip(*punti)
    return np.interp(t, tt, vv)




def lp(x, fc):
    """passa-basso nel dominio della frequenza (fc costante), morbido"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))


def nota(f_iniz, f_fine, armoniche, vib=0.0, fase=0.0):
    """una nota che scivola da f_iniz a f_fine entro l'aggancio; armoniche = [(numero, ampiezza), ...]"""
    k = np.clip(t / AGGANCIO, 0, 1); k = k * k * (3 - 2 * k)            # scivolata morbida
    f = f_iniz + (f_fine - f_iniz) * k
    f = f * (1 + vib * np.sin(2 * np.pi * 5.2 * t + fase) * np.clip(1 - t / AGGANCIO, 0, 1))   # vibra solo prima dell'aggancio
    ph = 2 * np.pi * np.cumsum(f) / SR + fase
    return sum(a * np.sin(n * ph) for n, a in armoniche)


def campana(f0, dec, parziali=((1, 1.0), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12), (13.3, 0.05))):
    """il «tin»: parziali non armoniche come un anello di metallo colpito"""
    y = np.zeros_like(t); dt = np.clip(t - AGGANCIO, 0, None); on = t >= AGGANCIO
    for r, a in parziali:
        y += a * np.sin(2 * np.pi * f0 * r * dt) * np.exp(-dt * (2.2 + r * 0.9) / dec)
    return y * on * (1 - np.exp(-dt * 900))


def eco(L, R, durata=2.6, mix=0.32, seme=7):
    """riverbero: risposta all'impulso di rumore che decade, diversa a destra e a sinistra"""
    rng = np.random.default_rng(seme); n = int(SR * durata); tt = np.arange(n) / SR
    def ir():
        r = rng.standard_normal(n) * np.exp(-tt * 6.9 / durata); r[:int(SR * 0.012)] = 0
        return lp(r, 5200) * 0.06
    out = []
    for x, h in ((L, ir()), (R, ir())):
        m = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[:len(x)]
        out.append(x * (1 - mix) + y * mix * 3.2)
    return out


def pan(x, p):
    """p da -1 (sinistra) a +1 (destra), anche variabile nel tempo"""
    a = (p + 1) * np.pi / 4
    return x * np.cos(a), x * np.sin(a)


def respiro(seme=3, apri=2.4):
    """il respiro basso: rumore filtrato che sale e si apre su «STUDIO», più un La basso"""
    rng = np.random.default_rng(seme)
    n = lp(lp(lp(rng.standard_normal(len(t)), 260), 260), 260) * 2.2   # tre volte: cupo, niente soffio negli acuti
    sub = np.sin(2 * np.pi * (LA / 2) * t) * 0.55 + np.sin(2 * np.pi * (LA / 4) * t) * 0.35
    env = inviluppo([(0, 0), (AGGANCIO - 0.2, 0), (apri, 1), (3.3, 0.8), (DUR, 0)]) ** 1.5
    return (n + sub) * env


def versione(nome):
    if nome == 'base':
        bianca = nota(MI * 1.045, MI, [(1, 1), (2, 0.12), (3, 0.04)], vib=0.006)
        rossa = nota(LA * 0.955, LA, [(1, 1), (2, 0.45), (3, 0.28), (4, 0.15), (5, 0.08)], vib=0.008, fase=1.3)
        rossa = lp(rossa, 1400); tin = campana(MI * 4, 1.3) * 0.32; bres = 0.5
    elif nome == 'calda':
        bianca = nota(MI * 1.03, MI, [(1, 1), (2, 0.25), (3, 0.1), (4, 0.05)], vib=0.009)
        rossa = nota(LA * 0.97, LA, [(1, 1), (2, 0.6), (3, 0.42), (4, 0.3), (5, 0.2), (6, 0.12), (7, 0.08)], vib=0.011, fase=0.4)
        bianca = lp(bianca, 2400); rossa = lp(rossa, 900)
        rossa += lp(nota(LA * 0.5 * 0.97, LA * 0.5, [(1, 0.5), (2, 0.3), (3, 0.2)]), 600)    # un violoncello sotto
        tin = campana(MI * 2, 2.0, ((1, 1.0), (2.0, 0.4), (3.0, 0.2), (4.16, 0.1))) * 0.26; bres = 0.65
    else:  # elettronica
        def sega(f0, f1, fase=0.0):
            return nota(f0, f1, [(n, 1 / n) for n in range(1, 18)], vib=0.004, fase=fase)
        bianca = nota(MI * 1.05, MI, [(1, 1), (3, 0.33), (5, 0.2), (7, 0.14)], vib=0.003)   # quasi quadra
        rossa = sega(LA * 0.95, LA, 0.7) + sega(LA * 0.95 * 1.004, LA * 1.003, 2.1)            # due seghe un po' scordate
        # filtro che si apre all'aggancio
        fc_env = inviluppo([(0, 500), (AGGANCIO, 900), (AGGANCIO + 0.5, 3200), (3.4, 1800), (DUR, 700)])
        parti = []; passo = int(SR * 0.05)
        for i in range(0, len(t), passo):
            seg = rossa[max(0, i - passo):i + 2 * passo]; f = lp(seg, fc_env[i]); o = i - max(0, i - passo)
            parti.append(f[o:o + passo])
        rossa = np.concatenate(parti)[:len(t)] * 0.6
        bianca = lp(bianca, 3000) * 0.8
        tin = campana(MI * 4, 0.9, ((1, 1.0), (2.0, 0.6), (4.0, 0.3), (6.0, 0.12))) * 0.3; bres = 0.45
    # inviluppi delle due note: entrano piano dal buio, si gonfiano all'aggancio, sfumano
    e_b = inviluppo([(0, 0), (0.25, 0.35), (AGGANCIO, 0.7), (AGGANCIO + 0.1, 1), (3.0, 0.75), (4.5, 0.12), (DUR, 0)])
    e_r = inviluppo([(0, 0), (0.45, 0.3), (AGGANCIO, 0.65), (AGGANCIO + 0.1, 1), (3.0, 0.8), (4.6, 0.12), (DUR, 0)])
    # posizione: bianca da sinistra, rossa da destra, verso il centro dopo l'aggancio
    p_b = inviluppo([(0, -0.85), (AGGANCIO, -0.6), (AGGANCIO + 0.8, -0.2), (DUR, -0.15)])
    p_r = inviluppo([(0, 0.85), (AGGANCIO, 0.6), (AGGANCIO + 0.8, 0.2), (DUR, 0.15)])
    bL, bR = pan(bianca * e_b * 0.42, p_b); rL, rR = pan(rossa * e_r * 0.42, p_r)
    tL, tR = pan(tin, 0.0); res = respiro() * bres * 0.4
    L = bL + rL + tL + res; R = bR + rR + tR + res
    L, R = eco(L, R)
    # coda: niente scatti alla fine, e picco a -1 dB
    coda = inviluppo([(0, 1), (DUR - 0.35, 1), (DUR, 0)]); L *= coda; R *= coda
    pk = max(np.abs(L).max(), np.abs(R).max()); g = 0.89 / pk
    return L * g, R * g


def scrivi(nomefile, L, R):
    d = np.empty(len(L) * 2, dtype=np.int16)
    d[0::2] = np.clip(L * 32767, -32767, 32767); d[1::2] = np.clip(R * 32767, -32767, 32767)
    with wave.open(nomefile, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(out, exist_ok=True)
    for v in ('base', 'calda', 'elettronica'):
        L, R = versione(v); f = os.path.join(out, f'sigla_{v}.wav'); scrivi(f, L, R)
        rms = lambda a, b: 20 * np.log10(np.sqrt(np.mean(a[int(b[0] * SR):int(b[1] * SR)] ** 2)) + 1e-9)
        print(f, ' '.join(f'{x:.0f}' for x in [rms(L, (i / 2, i / 2 + 0.5)) for i in range(int(DUR * 2))]), 'dB ogni 0,5 s')
