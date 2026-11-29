# 01 · QUANDO ESCONO DAVVERO SCOPPI E FIAMME
### Ricerca meccanica applicata a Night Run, novembre 2026

## 1. Definizioni, perché sono indispensabili

**Combustione nel cilindro**: la normale combustione che produce coppia.

**After-fire allo scarico**: piccole o grandi combustioni che si completano/incontrano ossigeno **nel collettore o nello scarico**. In inglese *afterfire* è più preciso di *backfire*, parola spesso usata anche per la fiamma nell'aspirazione. Nel gioco usiamo «scoppiettio/fiammata allo scarico».

**Overrun / rilascio**: il pilota riduce o chiude il gas mentre il motore continua a girare, per esempio a 4.000 RPM in terza. Non significa automaticamente che la centralina stia alimentando i cilindri.

**DFCO, Deceleration Fuel Cut-Off**: taglio dell'alimentazione durante la decelerazione, tipico delle ECU moderne. In questa fase **non entra nuovo carburante** (salvo logiche particolari); non va confuso con la transizione immediata dopo aver alzato il piede.

**Pop & bang / crackle map**: logica specifica della centralina che lascia temporaneamente carburante disponibile e modifica la fase di combustione/anticipo nei transitori. Può produrre borbottii, crepitii e in certi casi fiammate. Non è anti-lag.

**Anti-lag (ALS)**: sistema per conservare energia nella turbina durante il rilascio o la cambiata. L'aumento dell'energia nello scarico e del carico termico è molto più marcato; non basta un turbo montato per avere anti-lag attivo.

**Limitatore fuel cut**: elimina carburante: normalmente meno scoppi allo scarico. **Ignition cut**: elimina/scalza l'accensione lasciando talvolta miscela incombusta; può dare scoppi più violenti. **Soft cut**: riduzione progressiva della coppia con modalità proprie. Questi tre eventi non sono intercambiabili.

**Fiamma visibile e botto**: normalmente correlati, ma **un pop udibile può non produrre nessun fuoco visibile**. Quando la combustione avviene vicino alla testata, un catalizzatore o silenziatore possono assorbire/sopprimere la parte visibile; il rumore può viaggiare in modo diverso.

## 2. Sequenza reale di un rilascio, secondo ECU

Esempio: benzina calda, terza a **4.200 RPM**, pedale al 70 %, scarico caldo:

1. Il guidatore chiude il pedale. La coppia richiesta crolla; farfalla e pressione collettore cambiano, le ruote continuano a trascinare il motore.
2. **Fase transitoria brevissima:** l'ECU può ridurre quantità d'iniezione e anticipo, e possono persistere miscele/gas residui. Un terminale molto libero e caldo può fare un piccolo «pup» o «brr». La loro visibilità dipende dall'impianto.
3. **ECU di serie:** dopo soglie e possibili ritardi programmati entra DFCO; qui niente raffica alimentata per 2–3 secondi. Il motore fa freno motore, non lanciafiamme.
4. **ECU con mappa pop:** nel transitorio di overrun può mantenere temporaneamente una quota di iniezione con ritardo d'accensione; piccoli scoppi si succedono, più marcati se lo scarico è aperto e caldo. Quando scatta il DFCO effettivo, finisce la serie alimentata.
5. **Turbo con ALS attivo:** la combustione e le onde di pressione possono rimanere forti nello scarico e nei condotti della turbina; i suoni cambiano, così come il rallentamento della girante. EGT e usura crescono: è una diversa configurazione tecnica.
6. Il pilota riapre gas: la transizione verso la trazione termina il fenomeno di overrun. Eventuale sfiato della valvola turbo/BOV è **un evento di aspirazione**, NON la prova che debba apparire una fiammata dallo scarico.

Le voci MoTeC e Haltech documentano in modo esplicito la transizione **ritardo anticipo → fuel cut** (vedi fonti 1 e 2). Hondata descrive «pops and bangs» come **fuel + retard** con durata e ritardo del cut (fonte 3).

## 3. Cosa succede ai medi giri (3.000–5.000 RPM)

**Non esiste una soglia magica a 5.000 RPM.** Un rilascio da 3.800 può produrre una fiammella con un setup da gara e **nessuna fiammata** con un motore completamente di serie, anche a 6.800. «5.000» in Night Run deve servire per *variazioni artistiche di lunghezza e aggressività*, mai come interruttore fisico universale.

| Scenario a 4.000 RPM | Pop udibile | Fiamma visibile | Come dovrebbe apparire in Night Run |
|---|---|---|---|
| Benzina originale, cat originale, ECU stock | Raro/piccolo | Normalmente no | Freno motore, lieve borbottio se giustificato, NO lingua grande |
| Benzina con scarico sportivo e ECU stock | Possibile breve | Molto improbabile | 0–1 puff raro, niente sequenza infinita |
| ECU crackle, cat 200 celle, scarico sportivo | Possibile raffica | Occasionali piccole, dipende dal caso | 1–3 crepitii, sfumatura piccola e non sempre visibile |
| ECU pop map, decat, scarico aperto, caldo | Probabile quando la mappa è attiva | Possibile | 2–4 eventi corti e irregolari, raramente uno maggiore |
| Turbo grosso senza ALS, solo BOV | Soffio turbo, non automaticamente pop | Non per il solo turbo | Niente fiamma obbligatoria; turbo e scarico separati |
| Turbo con ALS acceso, scarico libero | Scoppi energetici | Più plausibile | Raffiche in rilascio, forma spezzata, particelle, scoppio spesso cupo |
| Fuel cut pieno, ECU normale | Nessun nuovo after-fire sostenuto | No | Smorzamento del transitorio; non «fiamma 2,8 secondi» |
| Motore diesel, nessun sistema spettacolare dedicato | Altro tipo di scarico | Niente fuoco stile benzina | Di norma NO; eccezione show-kit cinematografico separato |

**Avvertenza:** questa tabella descrive *qualità e probabilità*, non una previsione sperimentale. Anche due auto identiche con configurazioni apparenti simili possono differire.

## 4. La temperatura conta, ma non da sola

L'energia termica nello scarico aumenta con carico, regime, anticipo, aria e caratteristiche del motore, ma non è proporzionale semplicemente ai giri. Due minuti a basso carico possono scaldare diversamente da pochi secondi di tirata. Il transitorio termico ha **inerzia**. HPA mostra sperimentalmente come l'EGT vari col ritardo di accensione e come il segnale termico risponda lentamente (fonte 5).

Per una simulazione 2D proponiamo una variabile **normalizzata** `exhaustHeat` 0–1 aggiornata nel tempo, ricavata da carico/rpm/turbo/raffreddamento e dalle modifiche allo scarico, senza chiamarla temperatura «°C» se non è effettivamente calibrata. La `MARMITTA` del gioco già simula il rosso del terminale con un contatore di secondi di tiro: si può **riusare/affiancare**, non occorre inventare due temperature contraddittorie.

**Modello esemplificativo di gameplay:**

```
heatTarget = clamp01(0.12 + 0.34*rpmNormalized + 0.49*throttle + 0.18*boostNormalized)
heat += (heatTarget - heat) * (1 - exp(-dt / (heating ? 3.5 : 11)))
```

Il prototipo nel pacchetto lo usa come default illustrativo, ma Claude dovrebbe ricavare l'energia termica dai dati già disponibili, evitare cambi di temperatura instantanei e separare **calore della camera/collettore**, **calore terminale** e **accensione dopo combustione** se necessario.

## 5. Carburante, ossigeno e accensione: la regola fisica

Una fiammata richiede **combustibile ancora reagibile**, **comburente disponibile**, **temperatura/innesco** e un tratto di scarico attraverso cui l'evento possa raggiungere l'esterno. Se manca uno dei fattori principali, si può sentire un rumore, ma non si dovrebbe creare una lunga lingua visibile al terminale.

Per Night Run è sufficiente un **potenziale after-fire** senza modellare cinetica chimica o CFD:

```
energiaPotenziale = fuelAfterfire * oxygenAccess * ignitionOpportunity * thermalFactor
visibilitàAlTerminale = energiaPotenziale * exhaustThroughput * catAttenuation
```

Tutti i fattori sono normalizzati e specifici del gioco. **NON** si propone un AFR reale o gradi di accensione reali per elaborare motori veri.

**Caveat importante**: scarico molto ricco non è sempre più fiamma. Se manca ossigeno o innesco, il carburante può uscire senza bruciare; un after-fire può avvenire in porzioni diverse dello scarico con diversa visibilità.

## 6. Catalizzatore, silenziatore, valvola scarico

- Il catalizzatore **non è un semplice moltiplicatore del volume**: ossida parte degli HC e può diventare molto caldo/danneggiarsi; un sistema da strada integro tende a rendere rare fiamme visibili al terminale.
- Cat sportivo ad alto flusso: **attenuazione intermedia**, non zero né sempre il 50 % esatto.
- Scarico senza cat e molto diretto: maggiore possibilità che evento termico/luce raggiunga l'uscita, ma non crea carburante.
- Silenziatore grande: attenua suono e può mascherare fiamma, ma si modellino separatamente i due effetti.
- Valvola di scarico: in Night Run la valvola chiusa spegne le fiammate; è una **regola di gameplay esistente**, da preservare salvo nuova decisione.

Texas Commission on Environmental Quality e Walker descrivono i rischi da carburante incombusto e misfire nei catalizzatori (fonti 7 e 12). Non premiare meccaniche incompatibili con la simulazione chiamandole «realismo».

## 7. Quattro famiglie di suono da separare

1. **Burble**: rimbombo irregolare, cupo e piccolo, 1–3 colpi durante la transizione del rilascio. Eventuale fiamma cortissima o invisibile.
2. **Crackle / pop & bang**: diversi «pà pà-pà», energia media, piccoli lampi che **non devono apparire a ogni singolo pop**.
3. **Anti-lag**: colpi forti, ruvidi e serrati, durata legata all'attivazione ALS e alla temperatura; plausibile accompagnamento di pressione/ricarica turbo.
4. **Limiter ignition-cut / flat-shift**: colpo puntuale o raffica ritmica secondo il tipo di cut; **non** confondere con il normale cambio marcia che fa solo cadere i giri.

**Regola di montaggio suono/visuale:** lo stesso `eventId` viene consegnato sia a DSP/campioni sia a Street2D. Non si fa una fiamma quando è passato un numero arbitrario di frame, né un effetto sonoro emesso indipendentemente su un timer.

## 8. Forma della fiamma nel video e nel gioco

- **Sotto 3.000 RPM**: quasi sempre niente; se kit pop mappato, solo eventuale piccolissimo «puff» dopo una precedente accelerazione.
- **3.000–4.500 RPM**: borbottio/raffica discontinua dopo un rilascio rapido da carico; lingua corta, giallo-arancio, bordo irregolare, spesso niente visibile.
- **4.500–6.000 RPM**: energia maggiore se mappa, caldo e scarico adatto; 1–3 fiammelle in successione, raramente una più lunga.
- **Oltre 6.000 RPM**: con setup aggressivo e gas appena mollato possono esserci eventi più appariscenti, ma NON sulla vettura stock solo perché è salita in alto.
- **Turbo/anti-lag**: grumi spezzati e luce violenta in configurazioni estreme; il turbo da solo non giustifica l'anti-lag.
- **Fiamme speciali (lancia, colori verdi, viola, forme show)**: trattarle esplicitamente come **effetti estetici/artifici da videogioco**, non come previsione cromatica della chimica.

Questi intervalli sono **linee guida artistiche proposte**, non soglie universali della tecnica motoristica.

## 9. Distinguere il rilascio dai cambi di marcia

- Rilascio normale: pedale alto → pedale basso; senza mappa, breve fase residua e poi DFCO; motore frena.
- Cambio manuale con frizione: il pilota può mollare il gas, ma non significa che ogni marcia debba sputare una fiamma. Distingui `gearChange` da `lift`.
- Cambiata flat-shift: l'ECU può intervenire con tagli particolari **con gas ancora alto**. Tratta il segnale come `shift`, non come `lift`.
- Scalata con punta-tacco/blip: può avere un pop diverso, non riciclare la forma flat-shift delle salite.
- Ritorno al gas: interrompe/coda spegnimento degli eventi di overrun, non deve continuare a «sparare» come se fosse ancora in decelerazione.
- Limitatore: **fuel cut, spark cut, soft cut, 2-step e 3-step** sono segnali diversi già riconosciuti dalla simulazione.

## 10. Impatti sicurezza e realismo

After-fire e anti-lag estremi possono danneggiare turbo, valvole, collettori e catalizzatore; le fonti Haltech/HPA sono esplicite. Per gameplay futuro si può introdurre **calore e usura**, ma **non** cambiare usura o denaro in questa prima correzione senza accordo: prima va risolto il rapporto causa → evento → disegno → audio.

Per completare la fisica richiederà prima o poi dati di scarico, temperatura e gestione carburante. Non è necessario realizzare una ECU da Formula 1: basta che i 4–5 stati corretti siano distinguibili e testati, con numeri deliberatamente approssimati e documentati.
