# Mappa del progetto bang

```
sim.js (rilascio, taglio, limitatore)  ─┐
afterfire.js / kit fiamme (askPop)     ─┼─> dsp.js addPop(big)  ── popN, popBig, popA, popC, popK ──┐
                                        │     (con fx.bang il botto NON si sente: popMute = 0)        │
                                        │                                                            v
                                        │                     index.html: worklet → port.onmessage ─┬─> bang.js NightBang.pop(m)  → file audio/bang/<id>/n.wav
                                        │                                                           └─> popBus.on(m)            → la fiamma (fpop)
```

| Cosa | Dove |
| --- | --- |
| Quando c'è un botto, quanto è forte (`popA`), se è grosso (`popBig`), in che momento (`popC`: 1 rilascio, 2 limitatore, 3 launch), se è borbottio (`popK = 'bur'`, non lo suona la libreria) | `dsp.js` `addPop`, `addBurble` |
| Zittire i botti sintetizzati | `dsp.js` `this.popMute` (flag `fx.bang` da `dspCfg`), moltiplica `pop`, `crack`, `thump`, `popB`. Di serie 1: tutto come prima |
| Catalogo, scelta, volume, lettore | `bang.js`: `BANG_LIB`, `BANG` (livello, distanza minima tra botti, voci, punto d'ascolto), `bangScegli(info, momento, big)`, `bangGain(a, big)`, `NightBang` |
| Cosa c'è montato | `cmpInfo` di `campioni.js` (cilindri, scarico, decat, limitatore), passato da `dspCfg` in `index.html` |
| I file | `audio/bang/<id>/1-4.wav`, fatti da `strumenti/bang/genera.py` |
| Campioni dei pezzi che facevano botti (centralina `mappa/*` tranne l'anti-lag, `limitatore/*`) | con la libreria accesa `campioni.js` `shotPick` non li suona (doppioni col riverbero) |
| Interruttore | `localStorage` `nr_bang = '0'` (o `NightBang.acceso(false)`) torna ai botti di prima |

## La libreria (v0.251)
| id | Nome | Quando lo sceglie `bangScegli` |
| --- | --- | --- |
| `pieno` | Botto pieno | 4-5 cilindri con scarico sportivo; il botto grosso delle piccole |
| `secco` | Colpo secco | scarichi aperti (`race`, `straight`, `centrale`, `turboback`) o decat; limitatore normale |
| `cannone` | Cannonata | 6 cilindri e più |
| `schiocco` | Schiocco | tricilindrici e scarico di serie |
| `doppio` | Pa-BAM | limitatore 2-step, 3-step, stutter |
