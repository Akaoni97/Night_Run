# 03 · ARCHITETTURA PROPOSTA E GUIDA DI INTEGRAZIONE

**Questo è un progetto tecnico, non codice già installato nel gioco.** Le formule e i numeri sotto sono **valori iniziali di gameplay**; le fonti meccaniche supportano le relazioni qualitative, non questi coefficienti precisi.

## 1. Architettura finale in una riga

`Input pilota + SupraSim + tuning/salvataggio` → **AfterfireController** (eventi meccanici datati) → **coda EVENTI con ID unico** → **EngineDSP/campioni + Street2D** → stessa fiammata e stesso scoppio nello stesso istante.

Non lasciare tre timer concorrenti in `sim`, DSP e render. La grafica non «ordina un botto», l'audio non «indovina che c'era una fiammata»: entrambi consumano **la stessa decisione causale**.

## 2. Eventi minimi necessari

- `THROTTLE_LIFT`: viene rilevato **durante il passaggio** da un pedale precedentemente aperto >45 % a <15 %, in un intervallo breve; memorizza RPM e carico **nell'istante del rilascio**, non quando il DFCO è scattato.
- `DECEL_FUEL_TRANSITION`: fase temporanea in cui può ancora esistere carburante residuo o controllato dalla mappa di overrun.
- `DFCO_FULL`: carburante veramente spento; niente after-fire sostenuto, massimo coda residua già schedulata.
- `IGNITION_CUT`: scintilla tagliata con alimentazione ancora presente; evento specifico per limitatore/flat-shift.
- `FUEL_CUT`: solo taglio alimentazione, niente fiamma obbligatoria al limitatore.
- `ALS_ACTIVE`: turbo, mappa ALS montata/attiva, gas ridotto, velocità e giri plausibili. **Turbo montato ≠ ALS montato**.
- `SHOW_FLAMETHROWER`: kit show separato con sistema di innesco dedicato, anche per diesel secondo il contratto attuale del gioco.

Ogni evento di after-fire generato è una struttura immutabile:

```js
{
  id: 1257,                 // univoco e crescente, non basato sul frame
  at: 103.240,              // tempo simulazione in SECONDI
  car: 'p205',             // ID della vettura corrente
  kind: 'lift',            // lift | limiter | shift | shiftDown
  cause: 'overrun_map',   // residual | overrun_map | anti_lag | ignition_cut | show
  rpm: 4180, gear: 3, throttleAtLift: 0.05,
  strength: 0.4,            // energia normalizzata, non CV
  audible: true,
  visible: true,
  style: 'tuner',           // stile grafico esistente di fiamme2d.js
  color: 'natural',
  scale: 0.66,
  exhaustAnchor: 'rear',
}
```

**Controllo qualità:** chi ascolta deve poter filtrare per `id=1257` e verificare che `audioStarted - visualStarted` sia entro 1–2 frame (a 60 FPS: 16–33 ms) o una tolleranza esplicita documentata. Il buffer audio potrebbe imporre latenza: è necessario misurarla, non inventarla.

## 3. Dove toccare i file di Night Run

1. **`sim.js`**: mantenere `cut` com'è per la fisica principale, ma aggiungere se utile un indicatore `overrunPhase` e un segnale `pedalLift` indipendenti. Non sostituire DFCO con una fiammata e non cambiare la coppia senza test.
2. **`fiamme.js`**: preservare `FIAMME_KIT`, `FIAMME_STILI`, `fiammaTipo`, `fiammaCopione`, `fiammeQuando`, `fiammeMigra`. Introdurre l'eventuale pure helper del controller con interfaccia stabile.
3. **`index.html` (attorno a 3649–3685)**: sostituire **gradualmente** la decisione `spark/lift/shift` e `flameT` con eventi del controller. L'impostazione utente `Quando escono` va rispettata PRIMA di emettere un evento.
4. **`index.html` (attorno a 1412–1486)**: migrare `popBus` a eventi con `id`, non solo `n + big`. Con un feature flag temporaneo escludere doppie sorgenti di pop e doppio `askPop`.
5. **`dsp.js`/`suoni.js`/`campioni.js`**: distinguere attacco del pop, coda e timbro per `burble`, `crackle`, `ALS`, `ignition cut`; ogni comando porta `eventId`.
6. **`effetti2d.js`**: disegnare da una coda `flameEvents`; disattivare vecchi `fkick`, `fsh` e probabilità autonome **solo quando** `afterfireController` è abilitato.
7. **`fiamme2d.js`**: conservare shader/pixel art e `scenaNuova`; fornire stile, intensità e tempo. L'ancoraggio reale del terminale viene dal modello già usato dal 2D.
8. **`tuning.js` + `officina.js`**: estrarre `catType`, scarico, mappa ECU e kit; non equiparare il kit visuale alla mappa fisica. Se necessario mostrare «richiede centralina pop & bang o anti-lag».
9. **`test/`**: test unitari di soglia e sequenza e test di integrazione per `sim.step()` + `dsp.update()` + `Street2D.update()`.
10. **`VERSIONI.md` / `DIARIO.md`**: registrare una nuova versione solo quando il cambio è integrato e verificato; niente dichiarazioni prima delle prove.

## 4. Due modalità, una priorità

**A. REALISTICA (predefinita)**: le cause meccaniche dettano quando ci sono suono e fiamme. Kit = selettore estetico/sonoro, non sorgente di benzina. I kit troppo spettacolari senza ECU compatibile dovranno apparire come acquisto cosmetico «effetto potenziale», oppure l'officina dovrà richiedere i pezzi corretti.

**B. SHOW/CINEMATOGRAFICA (opzionale, se Luca/Nico approvano)**: kit lanciafiamme e spettacolo possono produrre fuoco anche quando un motore stock non lo farebbe; il gioco li dichiara esplicitamente artifici dedicati. È coerente col kit `lancia` che esiste già.

**Importante:** per non cambiare gli acquisti degli utenti, NON spegnere improvvisamente tutte le fiamme dei kit pagati. Proporre a Nico/Luca il livello di realismo prima della pubblicazione se l'effetto delle modifiche è grande. La prima release può correggere soltanto i tempi e mantenere inalterata la disponibilità dei kit; il resto in una seconda fase.

## 5. Formule proposte (GAMEPLAY, non ingegneria ECU)

```
rpmFrac = clamp01(rpm / limiter)
heat = LPF(heat, load/rpm/boost, tauHeat, tauCool)
residualFuel = F(previousLoad, liftVelocity, timeSinceLift)
controlledFuel = ECU.hasPopMap ? overrunFuelWindow : 0
alsFuel = ECU.hasALS && turbo && ALS.engaged ? ALS.window : 0
energy = (residualFuel + controlledFuel + alsFuel) * oxygen * thermalOpportunity
visibility = energy * catTransmission * exhaustTransmission
```

Proposta di **parametri iniziali del videogioco** (tutti tarabili, NON reali):

| Regime | ECU stock | Mappa pops | ALS reale | Kit show |
|---|---|---|---|---|
| 2.000–3.000 | 0–1 borbottio piccolo dopo carico | 1–2 piccoli pop | Rari/piccoli se turbo non in carico | Solo effetto dedicato |
| 3.000–4.500 | quasi niente visibile | 2–4 pop dopo rilascio, 0–2 piccole fiamme se caldo/aperto | 2–5 colpi con condizioni giuste | personalizzato |
| 4.500–6.000 | niente lingua grossa di serie | 2–5 eventi con uno più evidente | 3–6 colpi, uno più grande | personalizzato |
| 6.000+ | no fiammata automatica | meno spesso ma più energica | forte e frammentata | personalizzato |

**Durate indicativamente da calibrare:** inizio evento dopo 40–150 ms dal rilascio, 1–4 pop distanziati 90–250 ms in un overrun mappato, piccoli lampi 40–160 ms con coda visiva in alcuni frame; ALS più rapido/insistente ma con *cooldown* e limiti. Soglie in **secondi di simulazione**.

**Temperatura in gioco:** normalizzata 0–1; con catalizzatore stock la probabilità di *visibilità* è bassa anche con pop udibile, non si equipari il rumore al fuoco.

**Non generare una grossa fiamma gratuita sopra 5.000 giri.** `FLAME_BIG_RPM` può cambiare preferenze stilistiche senza decidere se esista carburante.

## 6. Traccia delle decisioni da prendere prima di disegnare

Pseudocodice orientativo:

```js
function onFixedPhysicsStep(dt, sim, tune, save) {
  const io = {
    throttle: sim.in.thr,           // comando effettivo del pilota: PRIMA dello smoothing
    throttleEngine: sim.thr,       // per analisi transitorio
    rpm: sim.rpm, limiter: sim.P.limiter, running: sim.running,
    boost: sim.pipeP, load: sim.charge, gear: sim.gear,
    diesel: isDiesel(game.car), turbo: isTurboActive(sim),
    catalyst: identifyCatalystFromParts(game.car, tune), // non da «pop» sonoro!
    map: identifyInstalledECUMap(sim, tune),            // stock|sport|pops|antilag
    kit: fiammeKit(save, game.car)?.id || 'serie',
    valveClosed: exhClosed(),
    when: fiammeQuando(save, game.car),
    limiterActive: sim.cut === 2 || sim.cut === 3,
    limiterMethod: getLimiterMethod(sim.tune),
    shiftId: uniqueShiftCounter, shiftMethod: getShiftMethod(sim),
  };
  const batch = FlameEvents.tick(flameState, dt, io);
  for (const event of batch.events) emitOnce(event); // stessa firma per audio e 2D
}
```

`emitOnce()` inserisce evento **una sola volta** in un bus, che manda la descrizione temporizzata al DSP e alla strada. Se l'audio è spento, **non impedire** alla fiammata autorizzata di essere disegnata. Se la scena supera il cooldown, accodare/deduplicare invece di perdere silenziosamente un evento meccanico.

## 7. Audio: come rendere il motore credibile

- Prevalenza del tono motore in accelerazione: il pop si distingue sopra ma dura poco.
- Ogni after-fire usa **un solo attacco sonoro** e una coda: evitare duplicazione tra `EngineDSP`, campioni di scarico e `nightRun.askPop`.
- Mappa stock e sport: rumore da scarico differenziato dal suono della BOV/turbo; non tutte le vetture suonano uguali.
- I kit `crackle`, `rally`, `jdm`, `drift`, `super`, `muscle` restano ritmicamente distinti e coerenti con le forme già disegnate.
- Testare audio attivo, mutato, muto perché bloccato dal browser, worklet e fallback; **il rilascio fisico resta lo stesso**.
- «Due scoppi consecutivi» a 3.800 RPM devono corrispondere a due eventi, non a una sola fiamma lunga disegnata due volte.
- Registrare per debug `audioScheduledAt`, `audioStartedAt`, `visualStartedAt` e scarti; usate un tempo condiviso o compensato per latenza audio.

## 8. Grafica e prestazioni

- Usare **`fiammaTipo` e `fiammaCopione`** del gioco; sarebbe un errore buttare via gli artisti che hanno costruito 21 kit.
- Lo scatto «secco» può essere un frammento breve; `fiamme2d` già supporta nascita, bulbo, distacco, scintille e coda.
- Scala della fiammata **dopo** il calcolo dell'evento: `lunghezzaSelezionata * intensita * cameraZoom` senza cambiare fisica.
- Ancoraggio del terminale al punto reale della vettura, eventuali due tubi gestiti secondo il modello.
- Non introdurre canvas giganteschi o 100 particelle per pop: rispettare le ottimizzazioni v0.132–v0.138 e la fascia 20–60 FPS.
- Se una fiammata dura 50 ms, a 20 FPS può apparire un solo frame: l'evento va **conservato**, oppure estendere con limite visivo 80–120 ms senza spostare il momento d'innesco.
- Colore: default naturale per lo stile, kit colore come scelta cosmetica; non usare automaticamente il blu come prova di «miscela magra».

## 9. Salvare / migrare / ripristinare

Nessuna migrazione necessaria al livello testato: usare stato controller **transitorio per la macchina corrente**, azzerato su `setCar`, riavvio e cambio partita; **NON salvare** coda effetti e timer per evitare scoppi quando si carica un salvataggio. Conservare `game.s.fiamme.own`, `.mont`, `.col`, `.lung`, `.qd` esattamente come in v0.207. Gli acquisti e le lunghezze non si perdono.

## 10. Strategie di rilascio / pubblicazione

**Fase 1 (minima, corregge il bug):** passaggio pedale indipendente da `dfco`, evento di fase transitoria, coda sincronizzata, test 3.800/4.200 RPM e audio on/off. Lasciare invariati i 21 tipi.

**Fase 2 (coerenza meccanica):** `catTransmission`, calore, ECU map, ALS, distinzione effettiva fuel/ignition cut, suono e visibilità differenziati.

**Fase 3 (polish):** sorgenti audio con un solo bus, confronto audiovisivo ad alta velocità, telemetria semplificata in Sviluppatori e bilanciamento per categoria d'auto.

**Prima di dichiarare completato:** browser con 205, V40, E36, Supra + confronto con v0.207; test suite automatica; relazione sul comportamento nuovo con video o screenshot e log. Non confondere il prototipo indipendente con l'integrazione reale.

## 11. Il codice allegato: cosa FA e NON FA

`modello/fiamme_eventi.js` è eseguibile e dimostra:

- trigger su transizione pedale, senza dipendere da `cut`;
- niente fuoco stock o diesel senza show-kit;
- catalizzatore attenua visibilità; 3.000–5.000 RPM possono produrre eventi piccoli con map;
- coda datata con ID e generatore casuale deterministico;
- differenti limiter/flat shift; spegnimento valvola; test col frame lungo;
- momenti per auto rispettati.

**Non** calcola AFR fisico, temperatura EGT in °C, iniezione, avanzamento ignizione reale o pressione gas allo scarico. **Non** ha alcun collegamento già pronto col suono DSP del gioco. Claude deve adattarlo, non fare copia/incolla cieco.
