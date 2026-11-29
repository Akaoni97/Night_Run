# NIGHT RUN · REVISIONE SCIENTIFICA FIAMME / AFTER-FIRE
## Pacchetto di consegna per Claude, 29 novembre 2026

**Base CERTA:** repository `Akaoni97/Night_Run`, ramo `main`, versione **v0.207**, commit `5027920cf9e52f8e824e4ca921cabc70835ccbc7`, scaricato dall'artifact GitHub Pages del medesimo commit.

**Obiettivo:** correggere il **momento** della comparsa di scoppi e fiammate allo scarico soprattutto quando si lascia l'acceleratore **a medi giri (circa 3.000–5.000 RPM)**, senza rompere le 21 scelte estetiche già presenti da Luca Tuning. Non chiediamo più fiamme dappertutto; chiediamo causalità meccanica, audio e animazione coerenti.

**Stato:** ricognizione e prototipo **eseguiti localmente**, repository GitHub **NON modificata**. Il modello JS è un riferimento testato, **NON un patch pronto da sostituire direttamente ai file del gioco**.

## Da quale file partire

1. `docs/00_MESSAGGIO_CLAUDE.md`: richiesta completa per Claude e regole di consegna.
2. `docs/01_RICERCA_FISICA.md`: ricerca su rilascio, DFCO, benzina, catalizzatore, pop & bang, anti-lag, temperature, forme delle fiamme e fonti.
3. `docs/02_AUDIT_REPO_V0207.md`: percorsi, righe e problemi puntuali del codice attuale, con distinzione tra bug provati e piste da verificare.
4. `docs/03_ARCHITETTURA_E_INTEGRAZIONE.md`: pipeline alternativa, dati da esporre da `sim.js`, gestione eventi e audio/visuali, parametri di gioco, compatibilità e pseudocodice.
5. `docs/04_TEST_E_SCENARI.md`: matrice di prove per Volvo V40, Peugeot 205 GTI, BMW E36, Supra, diesel e tutti gli stili dei kit.
6. `modello/fiamme_eventi.js`: **prototipo indipendente**, passo fisso e coda deterministica di eventi, utilizzabile da Node e browser.
7. `test/test_fiamme_eventi.test.js`: **16 test automatici** nuovi, tutti superati sul prototipo.
8. `prove/risultati_test_reali.log`: **30/30 test già esistenti** su `test/fiamme.test.js` della v0.207 superati, prima di alterare alcunché.
9. `docs/05_FONTI_URL.md`: fonti tecniche in ordine di attendibilità, con link diretti.

## La scoperta chiave

Il gioco collega `lift` a **`sim.cut === 1`**; `sim.js` imposta `cut === 1` proprio quando **`dfco === true`**, cioè quando la centralina ha tagliato l'iniezione in decelerazione. Questo è insufficiente come modello fisico dell'after-fire. Il codice tiene acceso il periodo «fiammata» fino a 1,6–2,8 secondi, ma con audio attivo le fiammate dipendono spesso dal contatore di scoppi; il risultato può essere silenzio visivo o botte in momenti sbagliati.

**Soluzione:** rilevare prima *l'evento rilascio* (alto carico → chiusura pedale), poi decidere se esiste combustibile residuo, mappa di overrun, anti-lag o kit show. Il rendering e l'audio devono leggere lo **stesso evento con ID e timestamp**, senza duplicarsi né perderlo se la grafica scende a 20 FPS.

## Comandi per verificare l'esempio

```bash
node --test test/test_fiamme_eventi.test.js
```

Nel repository vero, dopo aver integrato:

```bash
node --test test/fiamme.test.js
node --test test/*.test.js
```

Il secondo comando può essere lungo; **non dichiarare l'intera suite superata senza eseguirla**. Fare inoltre la prova visiva/audio nel browser, con accelerazione e rilascio reali e senza forzare artificialmente `sim.cut`.

## Principi da non negoziare

- Su un'auto di serie con DFCO non deve partire una «lingua di fuoco» continua a ogni rilascio.
- Medi giri **non significano** niente fiamme per definizione. Una ECU con overrun mappato e scarico libero può fare piccoli crackle e qualche fiammata; un'auto con catalizzatore di serie di norma no.
- Il **tipo di kit grafico** e le **modifiche fisiche** vanno distinti. Acquistare un colore o una lunghezza non deve creare carburante.
- Il limitatore **fuel cut** e quello **ignition cut** producono effetti differenti.
- Suono, fiamma, lampo e particelle sono **un unico evento**. Niente fiammata senza una causa, né rumore con fiamma ritardata di mezzo secondo.
- Non modificare alla cieca fisica di trazione, cambio, altre auto, economia e storia.
- Non modificare i file della repository senza test e permesso di scrittura; nessuna scrittura è stata effettuata per questo pacchetto.

*La ricerca riguarda simulazione di un videogioco. Non costituisce istruzione per elaborazioni reali o emissioni su strada.*
