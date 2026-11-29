# 04 · TEST AUTOMATICI, PROVE IN GAME E VERIFICHE AUDIO/VISIVE

Questa matrice è pronta per Claude. La funzione non è completa finché non sono passati gli scenari in un browser **con audio attivo**: i test sul puro `fiamme.js` non controllano il momento del disegno.

## 1. Test P0, obbligatori

| ID | Configurazione | Ingresso | Atteso | Cosa NON deve accadere |
|---|---|---|---|---|
| P0-01 | V40 di serie, cat stock, ECU originale, caldo | 4.000 RPM / gas 70 % → 0 % rapido | Freno motore; fiammata visibile assente; eventuale minimo residuo | Lingua di fuoco lunga o raffica per 2,8 s |
| P0-02 | Peugeot 205 GTI, scarico sportivo, ECU stock | 3.500 RPM → rilascio | Eventuale pop discreto, quasi sempre nessuna fiammata visibile | Shotgun regolare senza mappa |
| P0-03 | E36 benzina, mappa crackle realmente attiva, scarico libero | 4.100 RPM / 65 % → 0 % | 1–4 colpi brevi DOPO il piede sollevato; qualche fiammella, non sempre | Nessun evento perché `cut` è in fase sbagliata |
| P0-04 | Come P0-03 | gas al 25 % costante per 5 s | Nessun nuovo burst da rilascio | Raffiche periodiche senza variazione pedale |
| P0-05 | Come P0-03 | due distinti rilasci da carico | Due ID/gruppi differenti | Secondo evento perso per cooldown o ack |
| P0-06 | E36 cat stock, mappa su centralina | rilascio a 4.000 | Pop udibile possibile; fuoco visibile fortemente attenuato | Stesse fiamme del decat |
| P0-07 | Supra turbo, senza anti-lag | rilascio a 4.500 RPM | Soffio BOV e decelerazione, niente evento rally obbligatorio | ALS «gratis» dal solo turbo |
| P0-08 | Supra turbo, ALS veramente attivo, caldo | 5.000 RPM, boost plausibile, gas chiuso | Raffiche corte e caratteristiche ALS, con audio, compatibili con EGT | Colonna di fuoco continua senza fine |
| P0-09 | Qualsiasi benzina, limitatore **fuel cut** | 6.900 RPM 1 s | Niente fiamme garantite dal solo taglio carburante | Fiamme ad ogni frame perché `cut === 2` |
| P0-10 | Benzina preparata, **ignition cut** | raggiunge limitatore | Eventi puntuali sul taglio; suono coerente | Fiammata 500 ms prima o dopo il botto |
| P0-11 | Cambio manuale normale | 2ª→3ª con gas chiuso/frizione | Eventuale transitorio minimo, nessun «flat shift» gratuito | Lingua JDM a ogni cambio |
| P0-12 | Flat-shift realmente installato/attivo | 3ª→4ª a gas aperto | Evento della cambiata distinto dal rilascio | Contatore `fkick` duplicato con `fsh` |
| P0-13 | Trazione qualsiasi, valvola scarico chiusa | qualsiasi evento potenzialmente valido | Rispetto della regola di Night Run: niente fiamma visibile | Scia residua dopo chiusura della valvola |
| P0-14 | Diesel stock | rilascio/limitatori | No fiamme tipo benzina | «Bang» da scintilla assente |
| P0-15 | Diesel + kit lanciafiamme show installato | trigger ammesso dal kit | Soltanto effetto scenico dedicato | Il gioco lo attribuisce a combustione normale diesel |
| P0-16 | Qualunque con audio mutato | rilascio in situazione valida | Fiamma autorizzata ancora disegnata | Visibilità impedita da `popBus.vivo=false` |
| P0-17 | Audio normale, worklet attivo | 2–4 eventi consecutivi | ID e timestamp audio/visuali corrispondono | Perdita o duplicazione da ACK |
| P0-18 | Audio fallback ScriptProcessor | stessa prova | Eventi conservati | Silenzio/fiamme perse nel solo fallback |
| P0-19 | FPS limitati a 20 | 4.000 RPM, 3 pop | Stesso numero di eventi causali del 60 FPS | Evento invisibile per frame saltato |
| P0-20 | Frame bloccato per 180 ms | rilascio nel mezzo | Evento accodato e consumato; niente teletrasporto della scena | Coda svuotata senza render |
| P0-21 | Durante partita, cambio auto e caricamento salvataggio | 205 → V40 | Controller azzerato; kit e colori della macchina corretta | Pop fantasma della 205 sulla V40 |
| P0-22 | Officina Luca, rulli attivi, gas di prova | apri/rilascia medio regime | Stesso principio fisico e stessi tipi di fiammata della strada | Due engine audio diversi non sincronizzati |

## 2. Prove visive, P1

- Inquadratura 2D strada: fiammata ancorata al terminale reale, non alle ruote né un pixel troppo in alto.
- Kit «super» a doppio scarico: due fonti solo se il modello ha fisicamente due bocche o la scena le prevede come scelta artistica evidente.
- Con vento/velocità alta: fuoco stirato all'indietro, luce sull'asfalto sotto; fade in 2–6 frame se durata piccola.
- Pioggia: non impedisce automaticamente il fuoco nel tubo, ma cambia bagliore/riflessi; non simulare «fiamma esterna che diventa più grande sotto la pioggia» senza motivo.
- Di giorno: luce ambiente attenua contrasto visivo, ma **gli eventi e l'audio restano gli stessi**.
- Con HUD grande, telefono, fumetti: non coprire scarico durante le prove; verificare opzioni di visibilità per il giocatore.
- Le scie che escono dalla 205 restano della 205; nessuna risorsa di Supra/V40 per default.
- Limite particelle/effetti: non introdurre un degrado FPS che renda peggiore la lettura delle fiammate.

## 3. Compatibilità dei 21 kit presenti, P1

La tabella non chiede di eliminare i kit esistenti. Chiede che i momenti `mom` siano rispettati e che le cause meccaniche siano plausibili. Gli ID sotto sono quelli reali di `fiamme.js` v0.207.

| Famiglia | Kit | Accensione tipica desiderata |
|---|---|---|
| Strada | `borbottio` | piccolo rilascio; basso volume e lampo quasi invisibile |
| Strada | `crackle` | raffica breve dopo rilascio con mappa adatta |
| Strada | `botto` | singolo evento deciso, nessuna raffica continua stock |
| Tuner | `media` | rilascio mappato, raramente un lampo più grande |
| Tuner | `grossa` | rilascio con preparazione/temperatura coerente |
| Tuner | `spinta` | carattere grande soltanto con carburante/scarico/ECU adeguati |
| JDM | `jdm` | flat-shift solo quando è una vera flat-shift; rilascio più corto |
| JDM | `jdmboost` | come sopra + turbo realmente presente |
| Drift | `drift` | ritmo al taglio del limitatore, non a ogni frame |
| Drift | `driftpro` | come sopra, più spettacolare e distinto |
| Drag | `drag` | cambio a gas aperto e limitatore; **NO `lift`** già previsto nel kit |
| Drag | `ossidrica` | scelta artistica specifica compatibile col suo momento |
| Drag | `nitro` | cambiata e limitatore soltanto, non rilascio |
| Rally | `rally` | ALS con turbo, in rilascio e in cambiata come da config |
| Rally | `gruppob` | come sopra con dimensione/cadenza diverse |
| Supercar | `super` | prevalenza allo scalare e breve crepitio, non tratto a gas costante |
| Supercar | `hyper` | sequenza fitta ma temporanea e sincronizzata |
| Muscle | `muscle` | sei cilindri o più da requisito attuale; forma grossa solo con evento |
| Muscle | `blower` | stesso vincolo, stile dedicato al compressore |
| Show | `lancia` | kit con accensione dedicata anche sul diesel, narrativa show |
| Show | `mitraglia` | scintille/botti veloci per trigger valido, mai illimitati |

`serie` («Come viene») è la **ventiduesima voce/valore neutro**, non un kit acquistabile: lascia che sia il setup reale a decidere. **21 tipi acquistabili + voce Come viene**.

## 4. Metriche da presentare a Luca e Nico

- `trigger_error_ms`: tempo tra il passaggio fisico del pedale e la schedulazione del primo evento. Target progettuale 40–150 ms in caso crackle map; può essere zero eventi se stock.
- `av_delta_ms`: differenza percepibile tra colpo audio e inizio del lampo. Target desiderato 0–35 ms, da verificare con buffering reale.
- `lost_events`: contatore di eventi prodotti e mai consumati da grafica: **0**.
- `duplicate_events`: due scene/audio con stesso event ID: **0**.
- `rpm_at_lift`: valore fotografato al vero rilascio, non quando DFCO entra.
- `fuelcut_sustain_flames`: raffiche alimentate mentre il cut pieno è in atto senza mappa/residuo: **0**.
- `frame_regression`: nessun peggioramento notevole nel benchmark della repo `strumenti/carico.js`/`SFRUTTAMENTO.md`.
- `compat_saves`: tutti i kit comprati/montati/colore/lunghezza/quando di salvataggi precedenti integri.

## 5. Registrazione di prova suggerita in browser

Usare l'app pubblicata o server locale, senza alterare l'economia e i salvataggi reali. Una singola sessione di confronto con debug:

1. 205 GTI di serie, a ~4.000 RPM in terza, pedale 65 % per 2 s, chiusura rapida; 3 ripetizioni.
2. Stessa auto con solo terminale sportivo, stessa manovra: dovrebbe cambiare soprattutto il suono, **non** iniziare a sputare a caso.
3. Montare mappa ECU pop & bang e configurazione scarico adeguata, stessa manovra: piccoli pop visibili se condizioni soddisfatte.
4. Ripetere con catalizzatore stock e quindi senza: confrontare comparsa visiva, non semplicemente volume.
5. Riprova a 3.200 e 5.200 RPM: varia energia, non azzerare per capriccio sotto 5.000.
6. Riprova con gas al 25 % costante: nessuna nuova raffica «da rilascio».
7. Controllare quadro e log di RPM al momento del rilascio, trigger, pop audio, attacco della luce.
8. Rifare solo infine con un kit Rally/ALS turbo e un cambio flat-shift.

**È fondamentale un video a 60 FPS o slow motion per l'audit dei timestamp, ma la logica deve funzionare anche a 20 FPS.**

## 6. Test automatici presenti nel pacchetto

```bash
node --test test/test_fiamme_eventi.test.js
```

Le prove in `test/test_fiamme_eventi.test.js` sono del **modello proposto**, non sono ancora integrate al motore originale; 16/16 passano sulla copia fornita. Non vanno spostate nella suite di Night Run senza adattare il modulo. Il primo lavoro di Claude è **integrare e aggiungere veri test di sistema**.
