# Mappa delle fiamme: file, dati e flusso

Descrizione dettagliata di ogni file: `AGENTS.md` (righe `fiamme.js`, `fiamme2d.js`, `afterfire.js`, `effetti2d.js`,
`dsp.js`, `officina.js`, `sviluppatori.js`). Qui il quadro d'insieme.

## I file
| File | Ruolo |
| --- | --- |
| `sim.js` | Fisica. Espone i contatori che servono agli eventi senza cambiare comportamento: `cutN` (un taglio d'accensione del limitatore o del launch), `shiftN`, `shiftDownLast`, `shiftFlatLast`. `sim.cut`: 0 normale, 1 DFCO, 2 limitatore, 3 launch/flatCut. |
| `afterfire.js` | **Controllore a eventi** (v0.209), puro. `FE` (manopole), `feCrea`, `feTick`, `feConsuma`, `feCsv`. Decide **se, quando e quanto**. |
| `fiamme.js` | Dati e scelte: livello dell'auto (`flameTier`), tipi e stili (`FIAMME_STILI`, `FIAMME_KIT`, 21 tipi), caratteri (`FIAMME_TIPI`, `fiammaTipo`, `fiammaCopione`), colori (`FIAMME_COLORI`), lunghezze (`fiammeLunghezza`), «Quando escono» (`fiammeQuando`), coerenza meccanica (`fiammeAdatta`, `fiammeInfo`), marmitta rovente. |
| `fiamme2d.js` | Disegno delle scene (spari, bulbo, crescita, stacco, strappi, diamanti...): `scenaNuova`, `scenaTick`. |
| `effetti2d.js` | Aggancio alla strada (`fxCar`, `fxFlame`, `fxTorch`, `fxBang`, `fxMarmitta`): in modalità eventi (`s.fev` definito) una scena per evento, misura dalla forza. |
| `interni_hd.js` | La stessa scena dentro da Luca Tuning (`shopFiamme`) e sui rulli. |
| `dsp.js`, `campioni.js` | Suono: scoppi sintetizzati, borbottii, campioni dei pezzi. Il botto dell'evento si chiede con `popBus.askPop`. |
| `officina.js` | Scheda **Fiamme** da Luca Tuning: stili, 21 tipi, colori, lunghezza, «Quando escono», anteprima viva. |
| `sviluppatori.js` | Sezione «Fiamme · eventi di after-fire»: interruttore, telemetria, CSV. |
| `index.html` | Costruisce l'`io` a ogni fotogramma con i dati veri (centralina, catalizzatore, scarico, limitatore, kit...), chiama `feTick`, passa l'anello eventi alla strada. |

## Il flusso di un evento
```
sim.js (pedale, giri, carico, contatori)
   └─► index.html: io  ─► afterfire.js feTick ─► eventi {id, at, kind, cause, strength, visible, sound, big}
                                   │                      │
                                   │                      ├─► popBus.askPop ─► suono (botto nello stesso istante)
                                   │                      └─► vs.fev / vs.fnow ─► effetti2d.js (strada) e interni_hd.js (Luca)
                                   │                                         └─► feConsuma: una scena per evento, una volta sola
                                   └─► registro s.log ─► nightRun.feTel() / CSV
fiamme.js: sceglie tipo e copione della scena (fiammaTipo, fiammaCopione) con kind e pref dell'evento
```
Eventi (`kind`): `lift`, `liftHigh`, `limiter`, `shift`, `shiftDown`. Cause: `mappa_pop`, `rimappatura`, `anti_lag`, `kit`,
`kit_show`, `taglio_accensione`, `flat_shift`.

## Stato salvato e interruttori
- `game.s.fiamme = { own, mont, col, lung, qd, mig }`: tipi comprati, montati per auto, colori, lunghezza per auto (`lung`: corta, standard, lunga), «Quando escono» (`qd`).
  Lo stato del controllore **non si salva**: riparte pulito a ogni cambio auto.
- `localStorage nr_fiamme_ev = '0'` (Sviluppatori, ricarica): torna al vecchio innesco. `Street2D.fiammeVecchie = true`
  rimette il vecchio disegno delle scene.

## Dove si tara
- `FE` in `afterfire.js`: forza per centralina (`mappa`), catalizzatore (`cat`), scarico (`scarico`), soglie `udibile` e `visibile`, `refrattario`, `maxEta`, calore.
- `fiammaCopione` e `FIAMME_KIT` in `fiamme.js`: lunghezze, `cool` (pausa tra scene), `scala`, `rate`, miscele per momento (`mom`), `pref`.
