# Nitidezza dei disegni delle auto (v0.206 sulla Datsun di Babbo Natale, v0.207 su tutte): i disegni del proprietario hanno
# dettagli fino al singolo pixel e, rimpiccioliti 4-6 volte da disegni_hd.py (Lanczos), si impastano. Qui si ripassano con una
# maschera di nitidezza leggera: lucine, maniglie, fregi, scritte e righe tornano netti. La sagoma (canale alfa) non cambia, quindi
# ruote, scarichi, vetri, danni e kit si misurano come prima; la maschera della vernice (_paint) non si tocca.
# Prima del filtro i pixel trasparenti prendono il colore del bordo più vicino: così non nasce un alone chiaro o scuro attorno all'auto.
# Ogni file si ripassa UNA volta sola: i fatti sono in img/nitidezza.json (con l'impronta del file dopo il ripasso).
# Uso: python3 -I strumenti/nitidezza.py [--prova cartella] [file.png ...]   (senza file: tutti i disegni delle auto e dei camion in img/)
import sys, os, json, glob, hashlib
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'img', 'nitidezza.json')
# raggio e forza per tipo di file: il disegno a densità doppia regge di più, quello normale e le ruote (che girano) meno
FORZA = {'hd': (1.0, 90, 2), 'norm': (0.8, 60, 2), 'wheel_hd': (1.0, 80, 2), 'wheel': (0.8, 50, 2)}


def tipo(f):
    b = os.path.basename(f)
    if '_wheel' in b: return 'wheel_hd' if b.endswith('_hd.png') else 'wheel'
    return 'hd' if b.endswith('_hd.png') else 'norm'


def candidati():
    # i disegni con la sua ruota accanto (auto da disegno, versioni tuning, camion): niente maschere, icone, interni
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'img', '*.png'))):
        b = os.path.basename(f)
        if '_paint' in b or '_bianco' in b: continue
        base = b[:-4].replace('_wheel', '').replace('_hd', '')
        if os.path.exists(os.path.join(ROOT, 'img', base + '_wheel.png')) or os.path.exists(os.path.join(ROOT, 'img', base + '_wheel_hd.png')):
            out.append(f)
    return out


def allarga_bordo(rgb, alpha, passi=4):
    # i pixel trasparenti prendono la media dei vicini pieni, a cerchi successivi (per il filtro non sono «neri»)
    rgb = rgb.astype(float).copy(); piena = alpha > 0
    for _ in range(passi):
        s = np.zeros_like(rgb); n = np.zeros(piena.shape)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            m = np.roll(np.roll(piena, dy, 0), dx, 1); s += np.roll(np.roll(rgb, dy, 0), dx, 1) * m[..., None]; n += m
        nuovi = ~piena & (n > 0)
        rgb[nuovi] = s[nuovi] / n[nuovi][:, None]; piena = piena | nuovi
    return rgb


def ripassa(f, dest):
    im = Image.open(f).convert('RGBA'); A = np.asarray(im); al = A[..., 3]
    r, pc, th = FORZA[tipo(f)]
    rgb = allarga_bordo(A[..., :3], al)
    o = np.asarray(Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB').filter(ImageFilter.UnsharpMask(radius=r, percent=pc, threshold=th)))
    out = A.copy(); out[..., :3] = np.where(al[..., None] > 0, o, A[..., :3])
    Image.fromarray(out, 'RGBA').save(dest)
    return hashlib.sha1(open(dest, 'rb').read()).hexdigest()[:12]


if __name__ == '__main__':
    args = sys.argv[1:]; prova = None
    if args[:1] == ['--prova']: prova = args[1]; args = args[2:]; os.makedirs(prova, exist_ok=True)
    files = [os.path.abspath(a) for a in args] or candidati()
    reg = json.load(open(REG)) if os.path.exists(REG) else {}
    n = 0
    for f in files:
        k = os.path.relpath(f, ROOT)
        if k in reg and not prova: continue          # già ripassato: una volta sola
        dest = os.path.join(prova, os.path.basename(f)) if prova else f
        h = ripassa(f, dest); n += 1
        if not prova: reg[k] = h
    if not prova: json.dump(dict(sorted(reg.items())), open(REG, 'w'), indent=1)
    print(f'{n} disegni ripassati' + (f' (prova in {prova})' if prova else ''))
