# 02 · AUDIT DELLA REPOSITORY ESATTA v0.207

**Fonte diretta:** `Akaoni97/Night_Run`, commit `5027920cf9e52f8e824e4ca921cabc70835ccbc7`, archivio GitHub Pages, 29/11/2026. Righe riferite a questo commit: non applicare i numeri alla cieca se `main` cambia.

## A. Dati osservati nel codice, non ipotesi

| Dove | Righe v0.207 | Cosa fa ora | Conseguenza |
|---|---:|---|---|
| `sim.js` | 397–401 | Quando `this.thr < 0.02` e RPM > 1700 → `this.dfco = true`; `this.cut = 1`; `this.ovr` cresce durante cut | **`cut === 1` è DFCO**, non «carburante non bruciato disponibile» |
| `index.html` | 3665–3669 | Salva RPM al primo `cut === 1`; `lift` richiede ancora `cut === 1`, `ovr < 1.6–2.8`, RPM > 2200 e `armed` | La fiammata è **armata sul taglio carburante**, non su un vero evento `pedale alto → pedale basso` |
| `index.html` | 3667, `fiamme.js` 24 | La categoria grande/piccola dipende da `FLAME_BIG_RPM = 5000` catturato sul primo DFCO | Soglia estetica netta; manca dipendenza da carico/temperatura/mappa reali |
| `index.html` | 3657–3663 | Rispetta diesel/turbo/kit, `Quando escono` e `fiammaMom` | Questa parte esiste e VA CONSERVATA |
| `index.html` | 3670–3676 | Trigger cambiata con `shiftSeq` e pedale/giri; trigger limitatore `cut === 2||3` e `sparkCut||kit` | La presenza del kit **può bastare** anche se taglio alimentazione: rivedere la causalità |
| `index.html` | 3677–3679 | Calcola `flameT`, intensità per l'intera finestra di overrun | Può mantenere il «permesso» di fiammata quando l'ECU ha già eseguito DFCO |
| `index.html` | 1412–1419 | `popBus` conserva **conteggio globale** `n`, `big`, `ask`, `askT`; richiesta audio `askPop` | Eventi senza ID/rpm/momento per singolo botto; rischio di accoppiamento ambiguo |
| `index.html` | 1461 e 1473–1486 | Il DSP e il worklet mandano messaggi pop (conteggio/dimensione) verso la pagina | L'arrivo dipende dal blocco audio e dalla messaggistica asincrona |
| `index.html` | 3685 | Passa `fpop: popBus.vivo ? popBus.n : undefined` alla strada | Con audio acceso la grafica segue il contatore pop, senza informazioni sull'origine |
| `effetti2d.js` | 603–617 | Genera «prima fiamma» con `fkick`, cambiata con `fsh`, pop dal contatore o fallback probabilistico | **Tre vie** possibili per una scena, non tutte condividono timing/evento unico |
| `effetti2d.js` | 613–616 | In modalità sync, se `n > 0` genera fiamma solo se `s.flame > 0.02 && s.fkind`; fallback autonomo solo se `(kit || shift)` | Se la finestra `fkind` non coincide col messaggio pop può andare perso l'effetto visivo |
| `fiamme.js` | 74–153, 263–275 | Stili, 21 tipi di kit, momento consentito per auto, colori/lunghezza | Preservare acquisti, scelte, migrazioni e scene |
| `fiamme2d.js` | 1–110 | Scene vive multi-fotogramma con energia/detachment/particelle | Il disegno è già buono; **non riscriverlo prima di correggere l'innesco** |
| `fiamme.js` | 54–72 | Calore terminale `MARMITTA`, da giri alti/gas in secondo di tiro | È un modello estetico di accumulo calore, da coordinare con EGT/overrun |
| `test/fiamme.test.js` | vari | 30 prove di dati, forma, kit, colori, momenti e migrazioni | Non sostituiscono un test completo `pedale → sim → DSP → Street2D` |

## B. Difetti di modello CERTI, osservabili dal sorgente

**B1. Contraddizione DFCO / after-fire.** La logica prende `sim.cut===1` come trigger mentre `sim.js` lo definisce come `dfco`. La domanda «quando compare la fiamma?» non può essere risolta fedelmente usando soltanto `cut==1`.

**B2. Mancano i prerequisiti dell'energia.** `flameTier` misura potenza, turbo, centralina e scarico, ma non una quantità normalizzata di carburante residuo, anticipo di overrun, ossigeno residuo, temperatura scarico e attenuazione del catalizzatore. Una fiammata può essere grande perché l'auto ha tanti CV, non perché è avvenuto un after-fire plausibile.

**B3. Il «rilascio a 4.000 giri» non è un evento indipendente.** Si riconosce solo *quando il motore entra nel cut*, che dipende dallo smoothing del pedale e da diversi stati del motore. Deve essere rilevato al passaggio del pedale da carico a basso gas.

**B4. Timing: più clock con fasi differenti.** `sim` avanza a sottopassi, `popBus` arriva asincrono dal worklet, `effetti2d` legge ai fotogrammi; i tre non condividono un identificatore/event timestamp. Lo stesso botto può essere riprodotto fuori finestra.

**B5. Test mancanti per i casi che l'utente segnala.** I test 30/30 superano, ma una V40 a 4.000 RPM con mappa pop che rilascia non è coperta da test di integrazione.

## C. Ipotesi da CONFERMARE riproducendo in browser (non spacciare per bug provati)

**C1. Pop senza fiamma per timing:** il DSP può inviare il pop quando `s.flame` è già 0 o `fkind` è stato azzerato, e il codice lo ignora (`effetti2d.js:615`). **Riprodurre con log dei tempi.**

**C2. ACK di `askPop` che assorbe pop generati dal DSP:** `popBus.on()` consuma fino a 500 ms di conferme per le richieste della grafica; potrebbe essere scambiato con uno scoppio indipendente. **Verificare con identificatori e audio attivo.**

**C3. Scelte di kit/configurazioni:** `fiammeQuando`, `fiammaMom`, `fiammeAdatta`, valvola chiusa e requisito turbo/diesel possono escludere il momento. Alcuni «non esce» sono **impostazione corretta**, non bug.

**C4. Prestazioni e frame-time:** se la grafica non riesce a disegnare durante un effetto brevissimo, potrebbe saltare un'intera fiamma; testare 20/30/60 FPS e frame simulato da 150–250 ms.

**C5. Posizione terminale:** se è coperto dalla carrozzeria, dalla telecamera o da pannelli HUD, il giocatore non lo vede pur essendo disegnato. Verificare render, zoom, orientamento e car tuning.

**C6. Simulazione audio:** distinguere worklet in funzione, fallback ScriptProcessor, audio sospeso dal browser, volume zero, `popN` che non cambia, kit suoni campioni, e modalità di visuale.

## D. Casi specifici di codice che NON vanno semplificati

- `fiamme.js` ha **nove stili** e **21 tipi**, con `mom`, `pref`, `stile`, `rate`, `scala`, `turbo`, `cilMin`, lunghezza separata; **NON cancellare né rinominare gli ID**.
- `fiammeMigra` gestisce salvataggi precedenti; mantenere i pezzi comprati e montati per auto, anche dopo la modifica.
- `fiammeQuando(s,car)` e `qd` sono per veicolo; rispettare lo switch.
- La valvola `exhClosed()` disattiva visibilità e cambia suono: preservare quanto previsto dal gameplay.
- Il disegno `fiamme2d.js` gestisce scie, scintille, grumi, colori e riposo; mantenere la riconoscibilità delle categorie (JDM, drift, rally...).
- `sim.cfg.pops`, `sim.ecuPops` e `TP.dsp.cat.pop` non sono la stessa cosa: una è modalità di overrun/ECU, una riflette una mappa montata, una è **carattere/volume** del sistema di scarico.
- `sim.cut`: `0` combustione normale, `1` DFCO, `2` limitatore, `3` launch/flatCut. La vera distinzione **fuel vs ignition cut** richiede anche `tn.limType`/`sparkCut` e gli altri segnali.
- `fiammeInfo` riconosce diesel, turbo e cilindri; il turbo deve essere montato/attivo, non derivato dall'aspetto della vettura.

## E. Misure da inserire nei log di debug

Una riga CSV per evento, non una riga per frame normale:

```
timestamp_ms,car,rpm,gear,pedal_prev,pedal,throttle_smoothed,boost,exhaust_heat,
map_overrun,cut,dfco,limiter_method,cat,exhaust_valve,flame_kit,when_enabled,
reason,event_id,audio_scheduled,audio_played,visual_scheduled,visual_started,delay_ms
```

Esempio di lettura:

- **taglio = 1 e no map** → il suono continuo con fuoco grosso sarebbe sospetto;
- **`reason=overrun_fuel`, audio_played = sì, visual_started = no** → difetto di accoppiamento visivo;
- **`reason=disabled_by_user`** → non correggere il motore, correggere l'indicazione in UI se necessario;
- **`audio_played` 210 ms dopo l'evento** → misurare buffering e scegliere se accodare l'animazione col medesimo clock.

## F. Priorità di correzione

1. **P0:** creare evento di rilascio vero, indipendente dal DFCO; controllare persistenza di carburante/overrun.
2. **P0:** unire l'ID dell'evento in audio e grafica; coda che non perde effetti per frame lenti.
3. **P0:** limitatore spark vs fuel e cambiate normali vs flat-shift.
4. **P1:** usare temperatura e scarico/catalizzatore per numero/dimensione delle fiamme.
5. **P1:** conservare tutti i 21 kit esistenti e il loro carattere artistico.
6. **P2:** interfaccia debug / grafici live per calibrare ritardi, burst e temperatura.
7. **P3:** eventuali conseguenze su danni/usura/EGT reale solo dopo che P0–P2 funzionano.

## G. Stato dei test effettuati PER QUESTO DOCUMENTO

- `node --test test/fiamme.test.js` eseguito sulla copia v0.207: **30/30 passati**.
- `node --test test/test_fiamme_eventi.test.js` eseguito sul prototipo esterno: **16/16 passati**.
- **Non** ho integrato il prototipo in `main` e **non** ho eseguito una prova end-to-end nel browser dopo integrazione (non esiste ancora l'integrazione).
- GitHub Actions della v0.207 mostrava Test e Pages riusciti alla verifica. Non equivale a test mirato dell'after-fire.
