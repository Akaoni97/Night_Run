## 11/12/2026 · proprietario (Nico) · v0.333 (**Reel della Delta**)
- Nico: serviva un reel della Delta col passo giusto (un'altra chat l'aveva fatto col passo vecchio). Rifatto dal gioco di adesso, come il reel «Panda Stage 1»: Delta HF Integrale rossa a Tokyo di notte, pezzi di primo livello, 3ª e 4ª fino al limitatore, scarico rovente, 5ª che raffredda, ~30 s verticale col motore vero.
- Script in `strumenti/reel/delta.py` (comandi in testa, riga in `strumenti/reel/LEGGIMI.md`). Il video non va nel repository.

## 11/12/2026 · Codex · v0.332 (**Riavvio e tappe del Viaggio**)
- Il sonno raffredda la Panda e le altre auto. Il gas leggero aiuta l’aggancio; diagnosi del minimo irregolare con candele usurate e richiamo al Soccorso dopo due tentativi falliti.
- La manovra dei locali apre la frizione a passo d’uomo. A motore spento, l’automatico esce in P e torna in D dopo il riavvio a gas rilasciato.
- Accosto assistito fino a 60 m oltre la porta, indicazione quando serve la retro e uscita evidenziata entro 300 m sul radar.

## 10/12/2026 · proprietario (Nico) · v0.331 (**Nebbia di notte e telefono**)
- Nico, dal controllo del gioco: sistemare la nebbia, il telefono e il layout dentro le app.
- Nebbia (`meteo2d.js`): di notte, fuori dalla nebbia horror, velo più scuro (`84,92,114` invece del lavanda chiaro) e più leggero sulla strada vicina e sui banchi bassi: auto e corsie si leggono. La nebbia horror resta com'era.
- Telefono (`telefono.js`): col telefono aperto l'avviso arriva come banner in cima allo schermo del telefono (prima copriva l'app a metà); in un locale l'avviso è piccolo in basso a sinistra (prima copriva la bacheca); la valigetta di un traguardo non fa più un secondo avviso (`valigette.js`, `notify(type, why)`). Ogni app ha il tasto ‹ per tornare alla schermata principale; i riquadri in cima (Libretto, Garage, Soccorso, Luca Garage, Annunci, Diario) mostrano le prime righe e sfumano, un tocco li apre. App OBD (`obd.js`) col titolo e lo scorrimento come le altre, e senza presa un riquadro che spiega cosa serve e quanto costa. Frasi nuove in `lingue/`.

## 10/12/2026 · proprietario (Nico) · v0.330 (**Bombole del NOS a posto sulla V40**)
- Nico: sulla V40 le bombole finivano sul montante scuro tra la portiera dietro e il vano di carico, mezze coperte.
- `nos.js`: le bombole cercano il finestrino più indietro dove ci stanno tutte; dove la ricerca non distingue il montante dal vetro c'è il tratto misurato a mano (`NOS_VISTA.posti`, V40: px 26-44 del disegno, vetro del vano di carico). Escort, E30 e Punto come prima.

## 10/12/2026 · proprietario (Nico) · v0.329 (**Bombole del NOS che si vedono**)
- Avviso di Luca (08/12): col NOS montato le bombole devono vedersi dietro, appena, «una cunetta blu», su tutte le auto. Fatto e tolto da `AVVISI.md`.
- `nos.js` (`NOS_VISTA`, `nosBombole`, `nosPosti`): con `sim.tune.nosKg` 5 una bombola, 10 due; misura vera (~0,55 m × 0,18 m), se ne vede un quarto: la cima blu col rubinetto, appoggiata sul fondo del vetro dietro il pilota (cercato colonna per colonna: vetro chiaro, interno, vetro blu notte), coperta da montanti e sedili scuri. Si aggancia a `drawDriver` (solo l'auto del giocatore). Provata su Escort, V40, Punto, E30, Golf, Impreza; senza NOS niente. Test in `test/nos.test.js`.
- Per Luca: se le vuole più grandi, più piccole o più spostate, sono i numeri di `NOS_VISTA` in testa al blocco.

## 10/12/2026 · proprietario (Nico) · v0.328 (**Vetri fumé: solo l'ombra del pilota**)
- Nico: col pilota in chiaro i vetri neri sembravano finestrini aperti, effetto bruttissimo; coi vetri scuri basta un po' d'ombra del personaggio.
- `rectMasks` di `pilota2d.js`: la maschera del finestrino ora ha una trasparenza per pixel: vetro con luminosità ≥ 90 pieno come prima (auto disegnate da Nico, V40 provata), più scuro = figura più leggera (dal 15 % al vetro quasi nero). Sei auto di Codex: si intravede la sagoma col cappellino.

## 10/12/2026 · proprietario (Nico) · v0.327 (**Pilota nei vetri scuri, fanale vero della Escort**)
- Nico: nel vetro della Escort c'era del nero e il personaggio non si vedeva; il fanale dietro non era ancora quello della Escort.
- Causa: `rectMasks` di `pilota2d.js` fa vedere il pilota solo dove il vetro ha luminosità ≥ 30; i vetri dei sei disegni di Codex sono blu notte (metà finestrino sotto 30). Ora conta come vetro anche il pixel scuro ma azzurro (blu ≥ rosso + 8 e ≥ verde, luminosità ≥ 10); montanti e guarnizioni grigio-neri restano fuori. Vale per Escort, Cosworth, Delta, Impreza, Fabia, Octavia; sulle auto disegnate da Nico cambia poco o niente (Golf uguale, E36 pochi pixel di vetro scuro in più).
- Fanale Escort rifatto guardando la foto da vicino: fetta alta e stretta sul bordo della coda, angolo davanti in alto arrotondato, parte alta arancio-rossa, filo chiaro della piega, parte bassa rosso scuro.

## 10/12/2026 · proprietario (Nico) · v0.326 (**Alettone della Escort**)
- Nico: la coda ora va molto meglio; occhio al colore della carrozzeria (non deve prendere lo scuro e i vetri) e migliorare l'alettone.
- Alettone rifatto: lama sottile con la punta arrotondata, più spessa dietro, staccata dal portellone da una fessura vuota (come sulla foto); i dettagli piccoli (foro, terzo stop) tolti perché a grandezza di gioco facevano solo rumore.
- Maschera della vernice: tolti i pixel azzurri dei vetri e quelli quasi neri; controllata a colori sopra il disegno, i vetri restano fuori.

## 10/12/2026 · proprietario (Nico) · v0.325 (**Coda della Escort rifatta a mano sulla foto**)
- Nico: la v0.324 non andava, il retro era sbagliato. Il disegno di Codex aveva la coda di un'altra auto (lunotto lungo che si vedeva di lato, portellone basso): deformarlo non bastava.
- Ridisegnata a mano la parte dietro sopra la fiancata, sulle misure della foto: montante largo dal tetto al vetro laterale, tetto che scende piano fino allo spoiler sottile, retro verticale fino al fanale. Fascia bassa (paraurti e sottoporta) non più grigia: prende il colore dell'auto come sulla vera, resta nera la modanatura.

## 10/12/2026 · proprietario (Nico) · v0.324 (**Escort ridisegnata sulla foto vera**)
- Nico: la Escort non convinceva; rifarla con le proporzioni e i fari di una foto vera di lato (mandata da lui: Escort Mk5 XR3i bianca, usata solo come misura, non entra nel gioco).
- Il disegno di Codex era alto circa il 20 % di troppo e con le ruote grandi: deformato sulle misure della foto (fasce in altezza: tetto, vetri, piega, modanatura, sottoporta; passaruota stretti e abbassati sulle ruote; tetto un po' più corto dietro). Ruota da 34 a 29 px (`wr` 15,25 → 13), `h` 76 → 67, `wy` 51; fari, scarico, adesivi e finestrino del pilota (`WIN`) rimisurati.
- Fanale dietro: quello squadrato della v0.322 era sbagliato; ora è stretto, verticale e rosso sul bordo della coda come sulle Mk5. Sportello della benzina rimesso tondo. La Cosworth non toccata.

## 09/12/2026 · proprietario (Nico) · v0.323 (**Fabia e Octavia più basse**)
- Nico: abbassare un pochino Fabia e Octavia; ridisegnare la Escort da una foto vera di lato.
- Misurato: senza l'antenna l'altezza delle Skoda è giusta; quello che le alzava era la luce tra gomma e passaruota (1,2 e 2 px contro 0,2-0,9 delle altre). `wy` in `GEN_DATA` 68,9 → 67,9 (Fabia) e 62 → 60,6 (Octavia): la carrozzeria scende sulle ruote, la fisica non cambia.
- Aperto: Escort ridisegnata da una foto vera. Da qui le foto di Wikimedia non si scaricano (permesso negato); serve che Nico mandi una foto di lato della Escort Mk5 vera, o che dia il permesso di scaricarla.

## 09/12/2026 · proprietario (Nico) · v0.322 (**Sei auto: niente pinze, fanale della Escort**)
- Nico: togliere le pinze, controllare le proporzioni (la Subaru gli sembrava corta) e il fanale dietro della Escort.
- Pinze: `noPinza: 1` negli sprite delle sei auto, `brake()` in `street2d.js` salta la pinza (resta se Russian Kùstòm la colora); ridipinto di scuro il rosso dentro `img/fabiars_wheel*.png` e `img/octaviars_wheel*.png` (girava con la ruota).
- Proporzioni: lunghezza/passo di tutte e sei entro il 3 % delle vere (Impreza 1,736 contro 1,732: è lunga giusta, 4,37 m); l'altezza è «gonfiata» ×1,16-1,17 come Cinquecento e le altre, Octavia ×1,24 e Fabia ×1,35 (antenna e tetto alto). Nessun disegno allungato.
- Escort 1.6i: il fanale era una pillola alta arancio e rossa; ora parte più in basso, squadrato, ambra sopra e rosso sotto (la parte alta è carrozzeria, anche nella maschera della vernice). La Cosworth non toccata.

## 09/12/2026 · proprietario (Nico) · v0.321 (**Sei auto nuove e la trazione integrale**)
- Nico: aggiungere le sei auto degli sprite fatti da Codex (ramo `sprite-6-auto`), con le ruote e le gomme giuste («importantissimo»).
- Sprite in `img/` come `delta`, `escort`, `escortrs`, `fabiars`, `impreza`, `octaviars` (sei file ciascuna, `hd: 2`). Ruote: centro e raggio dell'arco misurati sul disegno HD, gomma concentrica (gioco uguale tutto intorno), raggio = gomma disegnata; passo a 43,5-44 px/m come le altre. Gomme vere in `GEN_CAMBI` (raggio di rotolamento dalla misura). `GEN_DATA`, `GEN_NEW`, `GEN_TELAIO`, `GEN_CAMBI`, `CAR_BRAKES`, `CLUSTERS` (`cars.js`), `SCHEDE` coi pezzi di Luca (`schede.js`), traffico (`game.js`), categorie (`strada.js`), salone sportive (`concessionario.js`), posti e nomi (`viaggio.js`), finestrino del pilota (`pilota2d.js`), scarichi (`street2d.js`), traduzioni.
- Trazione integrale: `P.awd` in `sim.js` (spento di serie: tutto il peso è motore, niente trasferimento; niente impennata); `c.awd` sulle tre rally, `game.js` lo passa alla fisica, le quattro ruote girano col motore nel disegno. 0-100 e punta vicini ai veri (22B 4,9 s e 246, Cosworth 5,9 e 235, Delta 6,6 e 227). Test in `test/sei_auto.test.js`.
- Aperto: il ramo `sprite-6-auto` resta (lo cancella Nico se vuole). Per Luca: tocco minimo a `sim.js` (`P.awd`, tre righe) e ai test di `impennata.js`/telaio, che ora sanno delle integrali.

## 08/12/2026 · cognato (Luca) · v0.320 (**La frizione si consuma**)
- Luca: fare il punto 1 del piano delle rotture e tenere aggiornata la lista in `AVVISI.md` togliendo i punti fatti (via 1 e 4, rinumerata).
- `frizione.js` (nuovo, dopo `benzina.js`): vita in `maint().friz`; `frizPasso` la consuma con i kW di slittamento (coppia della frizione × differenza di giri motore-cambio, in marcia, gas > 30 %, fuori dalle cambiate, partenze da fermo ×0,25), `FRIZ.energia` 9.000 kJ (V40 da 467 CV con la frizione di serie: ~2 min a gas pieno); `frizCap` → `sim.frizK` (in `sim.js` moltiplica `P.clutchMax`): nuova fino al 60 %, poi giù fino al 30 %. Avvisi, puzza, fumo da sotto (avvolge `fxCar`), diario a frizione bruciata. Servizio «Frizione nuova» (€ 380) in `GAME_SERVICES`; montando un'altra frizione da Luca (cambia `clutchMax`) torna nuova. DIAGNOSI P0810, Sviluppatori «Consuma la frizione (20 %)» e «Frizione nuova». Test in `test/frizione_usura.test.js`; nel browser al 5 % slitta, P0810 e P0811.

## 08/12/2026 · cognato (Luca) · v0.319 (**Barra del rischio di rottura, piano delle rotture**)
- Luca: gli sono piaciuti tutti e dieci i consigli su motore e rotture; avviso per lui in `AVVISI.md` coi 10 punti, e fatto subito il punto 4.
- `diagnosi.js`: `diagRischio(r, prot, minimo)` pura sul conto di `rottura.js` (`NightRottura.stato.rischio` = `{ t, soglia }`): barra RISCHIO ROTTURA (verde, ambra, rossa, OLTRE! che lampeggia, PROTETTO con la protezione attiva), codice P1300 sopra il 60 % o oltre il minimo, in cima ai rossi con il motore fuso. `rottura.js`: `NightRottura.provaRischio(t, soglia)` per provarla. Test in `test/diagnosi.test.js`; nel browser 50 s su 60 → 83 % e P1300.
- Aperto: gli altri 9 punti dell'avviso, uno alla volta (consigliati 1 e 2).

## 08/12/2026 · cognato (Luca) · v0.318 (**Velocità di punta: cambio automatico e frizione che slitta**)
- Luca: la V40 bella potente (turbo su, serbatoio endurance) faticava a passare i 220; rivedere la fisica della velocità con tutto quello che abbiamo aggiunto.
- Controllo: aria, rapporti e potenza sono giusti (di serie V40 200, Golf 186, Panda 141 134, E36 264, Supra 286 a gas pieno; V40 al massimo 349). Serbatoio, NOS, salute e diagnosi non frenano. La causa vera: con molta coppia la frizione di serie slitta (voluto), il motore va al limitatore anche a 100 km/h e `autoBox` di `index.html` decideva sui giri del motore, quindi saliva fino all'ultima e la macchina si trascinava (V40 a 467 CV con la frizione di serie: 134 km/h a 12 s in 5ª a 7.065 giri).
- `autoBox` ora decide sui giri della marcia (`rg = min(giri, giri della marcia + 150)`): stessa auto 160 km/h a 12 s in 4ª, 0-200 da 22,5 a ~17 s, punta 277 come con la frizione da corsa. `diagnosi.js`: P0811 frizione che slitta (si ricorda 40 s) e P0219 limitatore in ultima (il cambio è finito, serve un cambio più lungo). L'avviso «La frizione slitta» ogni 45 s invece di 90. Da guardare: le marce ravvicinate e da drag della V40 finiscono a 209 e 190 km/h, è voluto ma la P0219 adesso lo dice.

## 08/12/2026 · cognato (Luca) · v0.317 (**AUTO 1 segue i limiti, traffico senza zig-zag**)
- Luca: con i limiti nuovi AUTO 1 più dinamica (160 → 155-160, 130 → 125-130, 80 → 75-80, libero al massimo o 200-220 stando attento al traffico, senza picchiare) e un'occhiata al traffico, che a volte fa destra-sinistra-destra.
- `autoguida.js` (nuovo, dopo `limiti.js`): `autoMeta(st, info, dt, rnd)` dà i km/h voluti (limite − 0..5 che cambia ogni 7-15 s e scivola piano, libero 200-220 scelto per tratto), `autoLimite` guarda avanti con una frenata di 2,2 m/s². `index.html` (`autoDrive`): solo nel Viaggio, frena dolce se è sopra, e dopo 3 s bloccato dietro qualcuno lampeggia (`flashLights`, mai con una volante entro 120 m). `game.js`: AUTO non sorpassa più a destra (solo un ostacolo fermo o sotto i 43 km/h). Prova su 5 minuti con la fisica vera (Supra di serie e drag, km 20/45/80): zero urti, mai oltre il limite + 3.
- Traffico: la causa del zig-zag era `e.yield` mai messo (la pausa dopo un cambio c'era solo per chi ti cede il passo) e in città i cambi di corsia a caso anche senza nessuno davanti. Ora `TRAF_PAUSA` in `game.js` (5-9 s dopo un cambio, 2,5 s se rinuncia), sorpasso solo per 9 km/h di differenza (i pesanti come prima), in città solo se qualcuno lo rallenta. Su 4 × 4 minuti: zig-zag entro 8 s da 60 a 1, cambi di corsia da 160 a 93. Test in `test/autoguida.test.js`.

## 08/12/2026 · cognato (Luca) · v0.316 (**Serbatoio maggiorato da Luca, controllo del consumo**)
- Luca: controllare il consumo (poi: «è praticamente perfetto, fai solo un check») e da Luca Tuning poter cambiare la capacità del serbatoio.
- Controllo del consumo (fisica vera, 60 s): a 130 km/h 10-12 l/100 km di serie e preparate (stessa potenza chiesta alla strada), a gas aperto V40 di serie 20 l/100 km a 198, V40 da 818 CV 45 l/100 a 310 (140 l/h), Golf da 1.093 CV 45 l/100 a 296, Panda 141 di serie 11 l/100 a 134. Al minimo 1,3 l/h; la miscela della centralina (`fuelK`) moltiplica. Lasciato com'è, come chiesto.
- `benzina.js` (nuovo, dopo `nos.js`): reparto `serbatoio` su tutte le auto (`BENZ_SERBATOIO`, `tankK` 1 / 1,35 / 1,7 / 2), gruppo Motore di `officina.js`. `sim.js`: `P.tankBase` (in `setCar`), in `setTune` `P.tank = tankBase × tankK` e, cambiandolo sulla stessa auto, `fuel` riscalato perché i litri restino quelli; `massNow` conta la benzina oltre il 90 % del serbatoio di serie. Test in `test/benzina.test.js`; nel browser V40 da 30/60 a 30/81 litri.

## 08/12/2026 · cognato (Luca) · v0.315 (**Le stelle scendono scappando e la tenaglia a 4-5 stelle**)
- Luca: più scappi più le stelle devono scendere, a zero si resta a zero; poliziotti più cattivi soprattutto a 5 stelle, tattiche tipo accoppiarsi e rallentare insieme (1-2 stelle vanno bene così).
- `polizia.js`, `POL.stelle`: si parte da `fuga` 3; niente più stella col tempo. `polStelleGiu`: −1 per tentativo sventato (`tentFine`), −1 quando ti perdono di vista (`polRicerca`), −1 ogni `calaRicerca` 15 s mentre ti cercano; +1 resta per volanti e posti di blocco bruciati. A zero `polLibero`: le volanti si tolgono dall'inseguimento (niente sirena, restano indietro), fine della fuga, niente multa.
- Tenaglia (`tenaglia`, fase `socio`): dalle `tenaglia` 4 stelle, quando una volante comincia un tentativo, un'altra vicina parte con lei, si affianca nella corsia accanto a quella puntata (se diventa quella puntata cambia lato o molla) e frena insieme alla prima; se ci finisci dietro conta come blocco anche lei (presa). Libera resta una corsia. A 5 stelle fino a `maxVolanti5` 4 volanti e chi segue sta più attaccato (`holdK`).
- Prove: `test/stelle.test.js` rifatto (stelle che scendono, libero a zero, tenaglia a 4 stelle e non a 1); `inseguimento` prova il ritmo con le stelle ferme, `volanti_traffico` a 1 stella. Tutti i test passano. Nel browser a 5 stelle: tenaglia con una volante in azione in corsia 2 e la compagna affiancata in corsia 1, radar «BLOCCO · CORSIA 2».
## 08/12/2026 · cognato (Luca) · v0.314 (**Gare in strada bilanciate**)
- Luca: i rivali in autostrada sono troppo veloci, con 1000 CV non riusciva a stargli dietro; vuole una cosa dinamica e bilanciata, non facile ma fattibile.
- Causa (misurata): la fisica del rivale (`garaAcc`) sui primi 1.500 m da 80 km/h era giusta anche con 1000 CV (±5 %), ma non aveva una velocità di punta: aria fissa e nessun limite dei rapporti, così con 1000 CV saliva fino a 380-440 km/h mentre la tua auto si ferma al limitatore in ultima (235-320). Negli sprint lunghi e negli stacchi scappava. In più l'aderenza era fissa a 7,5 m/s² e la potenza arrivava al 112 % della tua.
- `gare.js`: `garaLimiti(sim)` dà al rivale punta (`limiter × r / (ultima × finale)`, × `GARA.punta` 0,95-1,03), aderenza (μ, `tr`, peso sull'asse motore) e aria (`cd × A`) della tua auto; `GARA.forza` 0,86-1,06; `garaElastico` (davanti di 250 m molla fino al 16 %, dietro spinge fino al 6 %, solo in accelerazione e in corsa). Test in `test/gare.test.js`: 4 auto da 750 a 2.200 CV su 4 km, tempi entro il 5 % e punta mai oltre il 4 %.

## 08/12/2026 · cognato (Luca) · v0.313 (**Tasto DIAGNOSI e presa OBD**)
- Luca: al posto di MAPPA un tasto DIAGNOSI che apre sotto i pulsanti i problemi dell'auto (niente sovrapposizioni), con missione, ora e il resto che spariscono per fare spazio; codici tecnici ma divertenti. Da Luca una presa OBD da comprare che sblocca un'app per cambiare guidando la melodia del limitatore e solo la lunghezza della fiammata, più qualcosa di comodo.
- `diagnosi.js` (nuovo): `diagCodici`/`diagSalute` pure, badge sul tasto (numero e colore del più grave, pulsa quando arriva un rosso), storico di urti, surriscaldamenti e gomme; `html.diag-on` toglie `.hud-l`. `obd.js` (nuovo): carta 06 in `centralina.js` (`[data-ecu-obd]` in `officina.js`), app OBD (limitatore come in Centralina, fiammata `game.s.obd.fiamma[auto]` → `vs.fLen` → `scala` di `effetti2d.js`, mappa turbo di `comandi.js`, colpo del NOS: `NightNos.stato` esposto). `telefono.apri(id)` nuovo.
- Prove: `test/diagnosi.test.js`; nel browser diagnosi aperta col botto e l'olio basso (B1001 dice che il fumo e la spia vengono dalla carrozzeria), app OBD con e senza taglio d'accensione. Da guardare: a inizio partita le gomme della V40 ereditata sono già basse (1,4-1,7 bar) e la diagnosi le segnala.

## 08/12/2026 · cognato (Luca) · v0.312 (**L'auto di cortesia di Nico**)
- Luca: da Nico un'auto di cortesia fissa, una Panda 141 bianca con modifiche leggere (filtro dell'aria livello 2, i due scarichi livello 1, turbo livello 1, cilindrata livello 2, il resto leggero, fiamme basic). Si sblocca pagando 2-3 mila euro e resta lì: te la presta solo se arrivi col motore fuso e non hai i soldi per il motore nuovo. Riquadro dedicato sotto i servizi con una «i» che spiega e consiglia di pensare all'affidabilità della prima auto.
- `cortesia.js` (nuovo, dopo `usato.js`): `CORT` (prezzo 2.500, pezzi, bianco), su `StreetGame` `cortStato`, `cortSblocca`, `cortPrendi`, `cortRidai` (stato in `game.s.vg.cort`; cambio auto con `dlSwap`; la Panda prestata non si vende, documenti in regola, pieno), `NightCortesia.panel` nel pannello di Nico (`openPlace` di `index.html`), pezzi e vernice in `S.tunes.panda141`/`S.paints.panda141`. Tolti dalla centralina e benzina che avevo pensato all'inizio: col solo turbo e la cilindrata fa già ~150 CV (di serie 45). La Panda di cortesia non conta per i traguardi In regola e Collezionista, per la collezione del garage e per il diario. Se nel garage hai già una Panda 141 tua, Nico presta quella.
- Prove: `test/cortesia.test.js`; nel browser sblocco, motore fuso, «Prendi la Panda», si esce in strada con la Panda bianca, poi da un'altra Officina Nico «Riprendi la tua Volvo» col motore ancora da cambiare. Tutti i test passano.
- Correzione: la prova di fumo su GitHub si fermava all'Autosalone (`kmSalone is not defined`): nella v0.310 l'avevo messa solo nella parte di logica di `concessionario.js`, il pannello del salone (l'altra parte) non la vedeva e il locale non si apriva più. Ora c'è anche lì.

## 08/12/2026 · cognato (Luca) · v0.311 (**Motore fuso e polizia insieme, carro attrezzi, temperature da Nico**)
- Luca: motore esploso e insieme fermato da una pattuglia: schermo bloccato con l'audio fisso. Vuole la scena del motore fuso come c'è, la volante che si accoda dietro, l'agente che scende e la multa, con «Scappa» che c'è ma non funziona. Trovato nel browser: la fermata (`stopAt` di `polStop`) rubava l'accostata a `rottura.js` (il pilota spariva, l'auto tornava in prima corsia, le due domande si pestavano), e in un giro `game.lane` è finita a −1 (con `GAME_LANE_Z[-1]` → `laneZ` NaN: molto probabilmente il blocco). Col motore fuso Scappa ti faceva anche scappare.
- `polizia.js`: col motore fuso (`sim.rotto`) `polStop` non chiama `stopAt` (`S.rotto`): la volante segue la tua corsia 9 m dietro, l'agente parte da fermo a scena del motore finita (`update`); Scappa → `polNoFuga` (messaggio, pensiero, la domanda torna dopo 1,2 s con «Dove vorrebbe andare, scusi?»). `rottura.js`: se la pattuglia ti stava appena facendo accostare (agente ancora in macchina) la scena del motore prende il posto e la polizia aspetta; la domanda del carro attrezzi aspetta che la polizia abbia finito. `game.js`: una corsia fuori da 0-3 torna dentro e `laneZ` NaN si rimette.
- Luca: col carro attrezzi da Nico non si riusciva a entrare (motore piantato). Causa: ti lasciava 22 m prima, oltre i 20 m entro cui la manovra la fa l'animazione, quindi provava a guidare. `soccorso.js`: ti lascia davanti all'entrata (posto di Nico − 4 m) sulla corsia del negozio (in quella d'emergenza finivi dietro la facciata) e, quando il carro riparte, domanda «Entra in officina / Più tardi».
- Luca: uscendo da Nico dopo le riparazioni l'acqua era ancora al massimo. `sim.raffredda()` (acqua, olio, scarico, freni, gomme all'aria di `SIM_TH`, ventola e stress a zero) chiamata da `exitPlace` per l'Officina Nico, più `NightSalute.raffredda()` (niente vapore né collettori rossi).
- Prove: `test/rottura_polizia.test.js` (4), `soccorso` aggiornato; tutti i test passano. Nel browser: botto poi pattuglia e pattuglia poi botto (scena, agente, Scappa che non parte, multa, poi carro), traino fino a Nico con ingresso dal portone, uscita a 20 °C. Non ho riprodotto il −1 a comando: c'è la protezione. Durante la scena del pilota l'inquadratura è stretta e la volante si vede solo dai lampeggianti.
## 08/12/2026 · cognato (Luca) · v0.310 (**Sviluppatori: sblocchi completi**)
- Luca: negli Sviluppatori uno sblocco per le auto del concessionario (bloccate ai km 80, 120...) e i due pulsanti delle modifiche chiamati «per questa auto» e «per tutte le auto», che sblocchino davvero. `sviluppatori.js`: `unlock(id)` segna anche i reparti di `TUNING` (con lo swap i pezzi «donatore:pezzo»), tutti i motori dello swap (`swapOwn`), la protezione motore comprata (`protComprata`, resta accesa), e una volta per tutte (`unlockComuni`) i kit dei suoni (`cmpStato().own`) e tipi e colori delle fiamme (`s.fiamme.own`); `unlockAll` passa tutte le auto del gioco con un catalogo; nuovo `autoSalone()` → `game.s.vg.dlTutte`, letto da `kmSalone` in `concessionario.js` (acquisto, giro di prova, salone). Controllato nel browser: V40 da 32 pezzi bloccati su 100 a 0, la 2002 del km 60 si compra al km 3. Frasi nuove in `lingue/`. Test in `test/concessionario.test.js`.

## 08/12/2026 · cognato (Luca) · v0.309 (**10 secondi per scappare dal fermo**)
- Luca: appena fermato, se prova a scappare, a 30-50 all'ora il BECCATO 3-2-1 lo prende subito (la volante è attaccata). Vuole 10 s di tempo dal fermo per partire e scappare, poi le regole di prima.
- `polizia.js`: `POL.beccato.grazia` 10 s, messa da `polFlee` in `pol.grazia` e scalata in `polChase`; finché dura niente BECCATO, presa del blocco né fermo. Sopra l'auto SCAPPA 10…1 (verde, giallo dagli ultimi 3), disegnato da `polFxDraw`. Azzerata in `polPresa` e `polClear`.
- Prove: test in `test/volanti_traffico.test.js`; `inseguimento` e il resto delle prove del BECCATO partono senza grazia. Tutti i test passano. Nel browser: Scappa con l'auto tenuta sotto i 33 km/h, SCAPPA 8 a schermo, nessun arresto per 10 s, poi preso.

## 08/12/2026 · cognato (Luca) · v0.308 (**Motore fuso: corsia d'emergenza e il pilota che scende**)
- Luca: col motore rotto il soccorso diceva «aspetta, l'auto sta finendo una manovra»; vuole che l'auto vada da sola in corsia d'emergenza, anche da ferma, e l'animazione del pilota che scende e va davanti al motore. Causa: il pilota automatico che accostava (`stopAt`) restava acceso dopo la fermata. Ora `muori` in `rottura.js` mette `lane = 0` (corsia d'emergenza) con `ap.rottura`, `ap.motore` e un `ap.gomma` finto per `street2d.js`; la scena `rotScena`/`ROT_SCENA` (scende dal lato strada, gira intorno al muso, guarda il motore dal lato del marciapiede, torna, risale; portiere, frase in `ROT.frasi.guarda`, scritta in basso con la barra, U accelera ×3) si disegna con `cgDraw` di `cambiogomma.js` (agganci a `cgStart`/`cgStatus` messi al primo giro con `_rot`); finita, `game.ap` si spegne e arriva la domanda. `soccorso.js`: `socPuoi` lascia chiamare durante l'accostata del motore fuso, `socCall` non sposta l'auto in terza col motore fuso, `socSpawn` accetta la corsia 0 (il carro arriva in prima e si mette davanti in emergenza). Guardato nel browser: accostata, pilota davanti al cofano col fumo, carro attrezzi. Test in `test/rottura.test.js`.


## 08/12/2026 · cognato (Luca) · v0.307 (**Turbo Drag Competition e mappa DRAG**)
- Luca: un turbo come il Drag Monster ma «Drag Competition», e solo per lui una quarta mappa oltre a ECO, NORMALE e FORTE: DRAG, picchi da 5 a 5,2 bar.
- `cars.js`: `tb_dragc` in `GEN_TURBO_PIU` (Precision Pro Mod 98, 4,0 bar, entra a 0,6-0,86 del limitatore, € 15.500, 110 km), con `turbo.drag` e `turbo.picco` 5,2; anche nei turbo in più della V40; la Supra tiene il suo catalogo. `TURBO_DRAG` e `dragCap`: col Drag Competition, centralina col taglio d'accensione (stand-alone o pop & bang) e iniettori da 2,4 bar in su, il tetto della pressione sale a 5,2; senza resta quello di centralina e benzina (da 1 a 2,4).
- `comandi.js`: `CMD_BOOST` ha DRAG (k 1,3 → bersaglio 5,2), il pulsante TURBO la propone solo con `turbo.drag` (`cmdBoostNext(s, sim)`), e se era rimasta su DRAG con un altro turbo vale FORTE (`cmdBoostOra`); l'avviso dice «fino a 5,20 bar (picchi 5,2)». `sim.js`: `turbo.picco` è un tetto rigido della pressione in tubo (i picchi della wastegate non passano 5,2).
- Misure (fisica vera, tirata in 3ª): Golf e V40 in DRAG tra 5,1 e 5,2 di media, picco 5,2; FORTE ~4,7; la E36 col motore più pigro arriva ai picchi ma in media sta più bassa (~4,4).
- Disegno `turbo-dragc` in `img/componenti/modifiche.svg` (chiocciola più grossa con anello rosso), voce del campione come il Drag Monster (sirena).
- Nel catalogo i turbo vanno in ordine di prezzo, quindi il Drag Competition è l'ultimo: le prove della «preparazione al massimo» (`accelerazione`, `impennata`) restano col Drag Monster; il bidisco da corsa della V40 sale da 920 a 1.300 Nm (col Drag Competition a 4 bar il motore fa ~970 Nm; le altre auto si dimensionano già da sole in `genCar`).
- Prove: `test/turbo_drag.test.js` (4); tutti i test passano (660, 1 saltato). Nel browser (V40): montato con stand-alone e iniettori, tetto 5,2, pulsante TURBO fino a DRAG. Non l'ho guidato in tirata nel browser. Col motore di serie e il nuovo sistema dei guasti 5 bar possono romperlo: è voluto, ma va provato.
## 08/12/2026 · cognato (Luca) · v0.306 (**Motore che si rompe: tempi giusti e il boom della turbina**)
- Luca, dopo aver fatto esplodere il motore: mancava il boom della turbina e ci voleva un «bzz» della turbina mezza esplosa; senza raffreddamento deve scassarsi subito, con tutto può durare tanto, di serie quasi mai. `rottura.js`: `rotRaff(tune, turbo)` (radiatori, olio, bendaggi, intercooler, 0-1) e `ROT.fresco` (senza niente il minimo al 12 % e il rischio ×7), `ROT.serie` (stress sotto 0,05 = mai); `turbinaRotta` col BOOM e la voce continua `bzz` (girante storta che sferraglia coi giri). Test in `test/rottura.test.js`.

## 08/12/2026 · cognato (Luca) · v0.305 (**NOS**)
- Luca: sezione NOS da Luca Tuning con bombole da 5 kg (massimo 2), erogazione in cavalli o secondi, spurgo «alla Fast and Furious» da fermo e fiamma blu NOS dedicata (da ossidrica, a sé). Fatto: `nos.js` (reparti `nos` e `nosspurgo` su tutte le auto, gruppo «NOS» di `officina.js` con `NightNos.html/click`: nove colpi da +40 a +300 CV coi secondi a bombole piene, ricarica 14 €/kg; `sim.nosKW` → coppia in più in `sim.js` solo a gas aperto, in marcia, dai 1.800 giri; ~2 minuti a 100 CV per 5 kg), SPAZIO = NOS col NOS montato e frizione a pedale su MAIUSC (`updateInputs`), `fxNos` in `effetti2d.js` (getto blu teso col cuore bianco e i diamanti, luce blu sull'asfalto; le altre fiamme non le tocca) e la nuvola `nos` dallo spurgo, indicatore della bombola accanto al mini acceleratore, suoni fatti a codice. Test in `test/nos.test.js`.
- Per Nico: in `AVVISI.md` la richiesta delle bombole che si vedono dietro (cunetta blu).

## 08/12/2026 · cognato (Luca) · v0.304 (**Il motore spinto scalda anche al limitatore**)
- Luca, con la V40 tutta al massimo e niente raffreddamento: si scaldava solo la turbina, il motore era indistruttibile. Misurato: al limitatore in quarta esce il 43 % della potenza di serie e il calore di `sim.js` seguiva solo quella. Ora `SIM_TH.alti`: carico termico = max(potenza vera, gas × alti giri (55-95 % del limitatore) × (CV di picco / CV di serie)^0,65, tetto 2,6), `sim.caloreR`; olio `pw` 11 → 8. Zona della rottura (`rottura.js`) acqua 115-126, olio 140-156, scarico 1030-1100, minimo 45-75 s, `rate` 1/80. Risultati al limitatore: V40 max nudo 112 °C a 2 min, 120 a 3, rottura mediana 4,7 min (10 % 3,9, 90 % 6,5); max col radiatore in alluminio ~100; medio ~91; di serie fermo; Panda al massimo come la V40 grazie al tetto. Con la protezione motore accesa resta tutto sotto controllo come prima. Test in `test/calore_alti.test.js`.

## 08/12/2026 · cognato (Luca) · v0.303 (**Il motore si rompe davvero**)
- Luca: dopo un bel po' a temperature altissime (turbina a 1000 °C, acqua a 120) deve arrivare a sorpresa e di rado un mega botto, silenzio, auto ferma, chiazza d'olio nera che si allarga, carro attrezzi e «cambio motore» carissimo; più varianti (rumore metallico, motore che gira malissimo e si spegne) e frasi del pilota. Nuovo `rottura.js`: rischio solo senza protezione e nel Viaggio (`rotPasso`: secondi di abuso pesati da `rotAbuso` nella zona `ROT.zona`, minimo 28-55 s a caso, poi `ROT.rate` × salute del motore), tipo da cosa soffriva (`rotTipo`: botto, bielle, grippato, turbina solo col turbo), sequenze `rotCopione`, `maint.rotto` salvato, `sim.rotto`/`sim.bloccato` in `sim.js` (non parte; col botto o grippato il motorino fa solo clac), accosta a destra, domanda col carro attrezzi (`socTraino` accetta il motore fuso), servizio «Cambio motore» da Nico (`rotCambioPrezzo`: 1.800 + 18 € a CV, minimo 2.500; la revisione non basta più), suoni fatti a codice (`NightRottura.suono`: botto, battito, clonk, stridio, sirena e schianto della turbina, tosse, metallo che ticchetta), pezzi, scintille, fumo, scritte KA-BOOM!/CLONK!/KRRRK!/KRASH!, chiazza d'olio nei riflessi dell'asfalto, frasi in `ROT.frasi`. Prova: `NightRottura.rompi(tipo)`, `.ripara()`. Test in `test/rottura.test.js`. Guardato nel browser tutti e quattro i tipi.

## 08/12/2026 · cognato (Luca) · v0.302 (**Temperature controllate su tutte le auto**)
- Luca: sulla Panda l'acqua lavora bene (91-92), sulla V40 era rossa anche a 60 °C. Era l'allarme fisso dei pezzi rovinati (la salute è per auto: la V40 si era cotta, la Panda no), già tolto nella v0.301; provato nel browser con testata e turbina rovinate a motore freddo: nessun allarme. Controllate tutte le 38 auto di serie a tavoletta: acqua 90-91, olio 102-111, scarico 717-836, crociera 87-89; ora è un test fisso in `test/salute.test.js`. Con uno swap `cv0Di` usa i CV di serie del motore donatore se più potente (prima un motore di serie da un'altra auto scaldava come un motore tirato).

## 08/12/2026 · cognato (Luca) · v0.301 (**Turbina e bendaggi veri, consigli di Luca sulle temperature**)
- Luca: acqua in allarme a 81 e a 60 °C, turbina in allarme a 281 °C. Causa: in `salProblemi` testata o turbina rovinate (sotto metà) davano un allarme fisso; ora gli allarmi dei manometrini sono solo di temperatura, i pezzi rovinati li dicono spie e messaggi. Cercato: le turbine si rovinano oltre ~1000 °C continui, a tavoletta 900-1050 (HP Academy); i bendaggi tengono il calore nello scarico e tolgono fino a metà del calore nel vano motore, non raffreddano la turbina.
- `sim.js` (`SIM_TH`): termostato 87-92 e radiatore di serie con margine (di serie a tavoletta resta sui 90); scarico dalla potenza rispetto a quella di serie (turbo di serie ~860 °C); vano motore (`soak`, ~7 min) che toglie al radiatore e aggiunge a olio e scarico; `simCalore()` per le previsioni. Soglie turbina 950/1000/1050. Bendaggi (`SAL_PEZZI.bendaggi`, reparto Turbo): base, medio (basalto), racing (titanio e coperta), drag (ceramica, titanio, coperta, scudi) → `tune.bendSoak`/`bendEgt`. Radiatori ×1,4/×2/×2,8, olio ×2,2/×4,5. `NightSalute.consiglio` (`salConsiglio`) in officina: «Attenzione, temperature elevate» con la zona e il reparto. Manometrini: blu da freddi, turbina con scala vera (850 a 0,6). Prove (E36 al massimo, tiro lungo): nudo acqua 114 e olio 148 in un minuto, turbina oltre 1000 subito; con kit, olio maggiorato, intercooler da gara e titanio acqua 90, olio 109, turbina 941 per 6 minuti (dai conti: oltre 950 verso i 4-5 minuti a potenza costante).

## 08/12/2026 · cognato (Luca) · v0.300 (**Temperature vere e quarto radiatore**)
- Luca: l'acqua sembrava rossa a 90 e col radiatore forte a 100 in quarta continuava a salire. Causa: il vecchio modello scaldava col «carico» moltiplicato per lo stress del motore, quindi un motore spinto scaldava anche in crociera, e tendeva lento (τ ~80 s). Rifatto in `sim.js` (`SIM_TH`): calore all'acqua = 0,6 × kW che il motore fa adesso + fondo; radiatore K × (acqua − 20) × flusso (velocità, ventola 99/95 °C che conta da fermo, `fanSempre` col kit); termostato 88-96 °C; K di serie = tiene l'auto di serie a 100 °C a tavoletta (`sim.saluteP0` da `salute.js`); capacità 0,9 kJ/°C per kW (meno col termostato chiuso). Olio = acqua + salto da potenza e giri ÷ radiatore dell'olio. La protezione ora limita il calore al quanto il radiatore smaltisce (`saluteProt`). Ventola decisa da `sim.fan`.
- Radiatori: alluminio ×1,35, gara ×1,7, nuovo «Kit raffreddamento completo» ×2,1 con ventole sempre accese; olio ×1,5 e ×1,9. Prove (E36, 90 s a tavoletta): di serie 97 °C; il doppio dei CV col radiatore di serie 110 in ~45 s, col gara ~100, col kit 95; in crociera torna a 88-89. Manometrini (`TACH_MANO.punti`, `caldo`): 90 °C a metà, azzurro fino a 104, ambra fino a 112, poi rosso (olio 122/130). Test in `test/salute.test.js`.

## 08/12/2026 · cognato (Luca) · v0.299 (**Raffreddamento, differenziale saldato e frizione da drag**)
- Luca: con i nuovi problemi di calore serviva qualcosa da Luca Tuning. Fatto in `salute.js` (`SAL_PEZZI`, aggiunti a tutte le auto come fa `impennata.js`): reparti `radiatore` (acqua: originale, alluminio ×1,3, gara ×1,6 → `tune.coolW`) e `radolio` (olio: niente, radiatore ×1,4, maggiorato ×1,75 → `tune.coolO`), gruppo «Raffreddamento» in `officina.js`; differenziale saldato in `final` (`diff: 'saldato'`, presa 1,03 e più wheel hop in `sim.js`) e frizione da drag in `clutch` (6 volte la coppia di serie). L'intercooler ora conta nel calore (`icF` in `sim.js`: collettore/turbina fino a −18 %, acqua un filo) e le note di frontale e aria-acqua lo spiegano, con il rimando al radiatore per l'acqua del motore. Gruppo Altro → «Kit drag» (barre di reazione e wheelie bar).
- Nota per Luca: l'intercooler (anche quello aria-acqua) raffredda l'aria che entra, non l'acqua del motore: per l'acqua che bolle c'è il radiatore nuovo. Wheelie bar vera (disegnata, anti-wheelie) messa nei sospesi al punto 52.

## 08/12/2026 · cognato (Luca) · v0.298 (**Contachilometri: manometrini fissi e la marcia in vetrina**)
- Luca: non gli piace il manometrino di destra che cambia grandezza; tutto fisso e in vista ai due lati, benzina tonda che si riempie dal basso, la marcia con un posto suo più importante, il resto del contachilometri invariato. `tachimetro.js`: `TACH_POSTI` e `tachManoPosti(turbo)` (al posto di `tachMano` e della rotazione), `benzinaTonda` (oblò col pelo che ondeggia, verde/ambra/riserva che lampeggia), riquadro della marcia (cornice nella base, bordo del colore della marcia, verde alla cambiata, rosso e blu al taglio), bagliore rosso dietro il singolo manometrino che va storto, autonomia nella riga dell'ODO. Test in `test/salute.test.js`. Guardato nel browser con e senza turbo.

## 08/12/2026 · cognato (Luca) · v0.297 (**Quantità di traffico in Sviluppatori**)
- Luca: nello stesso riquadro di «Disabilita polizia» la quantità di traffico in percento, fino a 0; 100 % = come adesso, mai di più.
- `game.js`: `trafficK` (da `TRAFFICO_K_INIT`, `localStorage` `nr_traffico` in percento, di serie 1; nei test 1) scala le auto che nascono da sole: il traffico continuo nasce con probabilità `trafficK` e il tetto delle auto vicine scala con lui; in `spawn()` ogni auto del traffico nasce con probabilità `trafficK`. Incidenti, posti di controllo, sfidanti, storia e titolo non cambiano.
- `sviluppatori.js`: riquadro «Traffico e polizia», cursore e pulsanti 0/1/10/50/100 %, `NightDev.traffico(p)` (abbassando, sparisce subito la parte in più delle auto fuori schermo); chip «Traffico n %» in alto se non è al 100 %.
- Prove: test in `test/traffico.test.js`; tutti i test passano. Nel browser a 120 km/h: 4 auto vicine al 100 %, 1 all'1 %, 0 allo 0 %, di nuovo 4 al 100 %.

## 08/12/2026 · cognato (Luca) · v0.296 (**Protezione motore e sintomi del calore**)
- Luca: la protezione fissa non gli piaceva; ora è di serie e si toglie da Luca Tuning (carta 05 della scheda Centralina, `NightSalute.protCambia`, 400 € una volta per auto in `carState().protComprata/protOff`). Senza: `salSintomi` (acqua −10 % + singhiozzi + vapore dal cofano `fumoCofano`; turbina −20 % + `respiro` della pressione + fumata bianca + collettori incandescenti col calore sotto l'auto; aspirato −10 %; olio −5 % + `saluteOilP` + ticchettio + olio che cala), battito in testa con strappetti, usura ×3 col fumo. Per tutti: ventola (suono), turbo timer (sim: il collettore al minimo raffredda in ~15-20 s), sbuffata azzurrina all'avvio col blocco segnato, pioggia/galleria in `saluteRaff`. Test in `test/salute.test.js`.
- Da sentire giocando: volume di ventola e ticchettio (`suono` in `salute.js`), e se i singhiozzi sono troppi. Le scritte nuove non sono nei dizionari inglese e portoghese.

## 08/12/2026 · cognato (Luca) · v0.295 (**Cambio regolabile con Applica e velocità per marcia**)
- Luca: «i parametri delle marce regolabili non cambiano realmente le marce». Controllato: arrivavano alla fisica (Node su E30, V40, Golf; nel browser V40 col cambio da corsa, 6ª 0,59 → 0,55). Tre magagne però: i cursori a passi di 0,01 arrotondavano le altre marce a ogni movimento (spostavi la 6ª e cambiavano di un pelo anche 2ª, 3ª e 5ª); una marcia accorciata più di quella prima si fermava senza dirlo; regolando da non fermo (rulli) `setSuspAdj` annullava con un avviso veloce. Più il dubbio vero: oltre una certa velocità comanda l'aria, non il rapporto.
- `officina.js`: i cursori mettono i rapporti in attesa (`gbPend`, per auto e cambio), il pulsante **Applica** li mette nel cambio (scritta «Rapporti cambiati: premi Applica…» / «Questi sono i rapporti montati», avviso «Cambio applicato» con la velocità); «Come di serie» e «Consigliato da Luca» vanno in attesa anche loro. Accanto a ogni marcia rapporto, moltiplicatore e km/h al limitatore; sotto la tabellina di tutte le marce e la velocità di punta (`gbKmh`, `gbVel`). Passi 0,001: niente più marce che si muovono da sole.
- `cars.js`: il doppia frizione ha `gb` marcia per marcia come il da corsa (7 cursori); `GB_400`: per tutti e due la ghiera verso il lungo arriva a 400 km/h al limitatore in ultima.
- Prove: test nuovo in `test/cambio_tipi.test.js`; tutti i test passano. Nel browser (V40): prima di Applica la fisica resta com'era, dopo la 6ª va a 400 km/h e le altre restano ferme; doppia frizione con 7 cursori e 7ª a 400.

## 08/12/2026 · cognato (Luca) · v0.294 (**Sviluppatori ripuliti, suoni definitivi**)
- Luca: via «Fiamme · eventi di after-fire» e «Botti · progetto bang» (i suoni vanno bene così, definitivi; con la libreria di prova accesa gli sparivano i botti), in Storia e telefono solo Installa tutte le app, Sblocca Luca Garage, Vai a L'ultima porta; Impennata resta per ora.
- `sviluppatori.js`: tolte le due schede, il campo del flag, la telemetria delle fiamme. `index.html`: `FE_FLAG = true`, `bottiVecchi = () => false`, all'avvio si cancellano `nr_fiamme_ev`, `nr_botti_vecchi`, `nr_bang`, `nr_bang_forza`. `bang.js`: libreria spenta al caricamento, niente più botto forzato da localStorage. Aggiornati `docs/bang` e `docs/fiamme`.
- Prove: tutti i test passano; nel browser la scheda Sviluppatori con Mondo, Storia e telefono e Laboratorio (solo Impennata), nessun errore in console.
## 08/12/2026 · cognato (Luca) · v0.293 (**Manometrini morbidi**)
- Luca, provando la v0.292: i due manometrini apparivano già sul valore e cambiavano di colpo. Ora `tachManoPasso` (slot per manometrino): al giro di prova la lancetta va 0 → massimo → 0 insieme ai giri, poi sale morbida al valore (`TACH_MANO.lancetta`); cambiando grandezza lo schermino si spegne (`spegni` 0,38 s), la lancetta torna a 0, si riaccende sfarfallando appena (`accendi` 0,55 s) e la lancetta risale. Vale anche per gli allarmi. Test in `test/salute.test.js`.

## 08/12/2026 · cognato (Luca) · v0.292 (**Salute del motore e mini acceleratore**)
- Luca: surriscaldamenti, usura e guasti «simpatici, ogni tanto», alla BeamNG ma leggeri; mostrarli con la grafica nel contachilometri (2 manometrini a destra, spie a sinistra partecipi) e un mini acceleratore trasparente a sinistra. Fatto: `salute.js` (stress = CV attuali ÷ CV di serie, soglie in `SAL`, testata/turbina/blocco in `maint`, protezione 75 %, fumo, avvisi, Revisione motore 650 €), calore in `sim.js` (`egt`, hook `salutePw`/`saluteBoostK`/`saluteKnock`/`saluteAcqua`), manometrini `TACH_MANO`/`tachMano` e spia turbo in `tachimetro.js`, `gaspedale.js` (`window.NR_GAS`). Test in `test/salute.test.js`.
- Da provare giocando: se i tempi di surriscaldamento (E36 al massimo ~1 min a gas pieno, build medie 2+ min) e il prezzo della revisione vanno bene a Nico.

## 08/12/2026 · cognato (Luca) · v0.291 (**Volanti e traffico, schianti, BECCATO 3-2-1**)
- Luca: «la polizia ci passa attraverso» (alle auto del traffico) e la vuole che rallenti e si accodi; se lui è di fianco e lei ha un'auto davanti, rallenta e gli va dietro anche se lo stava superando; ogni 15-20 frenate, variabile, una si schianta e si scassa. Prima `polChase` dava solo la velocità alle volanti, senza guardare chi avevano davanti.
- `POL.traffico`: `davanti(g, e)` trova chi ha davanti nella sua corsia (traffico, auto ferme, altre volanti); velocità per accodarsi a `dist` m, scarto in una corsia libera (`scarto`, solo in segue/recupero/perso e mai con te entro `fianco` m), e un tetto che non la fa mai entrare nell'auto davanti (`fermaA`). Anche i cambi di corsia di segue e recupero ora guardano il traffico (`varco`). Frenata vera = arriva almeno `dvInc` m/s più forte entro `incontro` m: conta una per auto (`C.incontro`), e ogni 15-20 (`pol.schN`, a caso) quella volante non frena e la centra: `polSchianto` (volante `wreck` ferma con danni e quattro frecce, auto del traffico ferma coi danni, KRAK!, scintille e pezzi, volante fuori dall'inseguimento, un po' di vantaggio; se era l'ultima resti ricercato). Le volanti tra loro non si schiantano.
- Luca: «a 50-60 all'ora, fermo, con auto davanti e dietro non mi arrestano più». Prima ti prendevano solo col blocco intatto davanti o da fermo (sotto i 7 km/h) con certe condizioni. Ora `POL.beccato`: sotto i 60 km/h con una volante entro 32 m parte BECCATO 3-2-1 (scritta sopra la tua auto, `polFxDraw`), a zero `polPresa` (inchioda, scende l'agente, multa); se acceleri o lei si allontana il conto torna indietro al doppio della velocità.
- Prove: `test/volanti_traffico.test.js` (5); tutti i test passano (635, 1 saltato). Nel browser: schianto (KRAK!, auto ferme con le frecce) e BECCATO 2 col fermo dopo. Le ammaccature sulla volante si vedono poco; il fumo dalla volante scassata non l'ho visto nelle foto.
- Da provare giocando (Luca): SOSPESI 51.
## 08/12/2026 · cognato (Luca) · v0.290 (**Marmitta: il rosso corre più piano**)
- Luca: tempi perfetti, ma la corsa del rosso dal motore alla parte terminale è troppo veloce, «il doppio più lenta», anticipando il lumino di 1-2 s. `MARMITTA.dopo.sale` 0,18 → 0,36 (minimo 3 s), `anticipo` = 10 % dell'attesa tra 1 e 2 s: lumino moderna di serie 17,1 s, turbo di serie 14, medio 11-8, tanto lavorata 4-3. Test in `test/fiamme.test.js`.

## 07/12/2026 · cognato (Luca) · v0.289 (**Stelline del ricercato e volante sempre in vista al fermo**)
- Luca: «quando l'omino scende la volante deve stare sempre a 4-5 m, sempre in visuale; questo giro non si è vista». Causa: preso dopo una fuga, la volante restava davanti alla distanza a cui ti aveva tagliato (fino a ~25 m) e con la domanda aperta l'inquadratura spostava l'auto a destra, dando per scontata la volante dietro. Ora la volante davanti si porta a `POL.agente.dist` (9 m fra i centri, 4-5 m tra i paraurti) e con la volante davanti l'auto va a sinistra (`AG_CAM.davanti`). Dietro era già a 9 m.
- Ricercato «a cazzo di cane»: prima ogni multa pagata dava una stella e scappando si saliva subito a 3. Ora (`POL.stelle`, stato `s.pol.stelle`, `s.heat` lo specchia): **pagare azzera** (fermo, posto di controllo, sfanalata, multe vecchie di `game.js`); fuori da una fuga le stelle sono sempre zero. Scappando si parte da 1; +1 ogni 35 s di inseguimento vero (non in ricerca), +1 per volante bruciata (`polJoin` senza `msg`; i rinforzi no), +1 per posto di blocco bruciato; tetto 5. `polStelle(n)`, `polStelleSu(perché)`, `polAgg()`.
- Aggressività `agg = (stelle − 1) / 4`: vmax della volante +3 → +13 m/s, sorpasso +5 m/s, pressione prima del tentativo −60 %, recupero −60 %, preavviso −30 %, frenata in azione +3 m/s², corsia seguita e ritorno dietro più svelti, rinforzi −40 %. **Da 4 stelle**: in azione, se esci nella corsia accanto, dopo 0,25 s la volante mette la freccia e in 0,45 s ti segue **una volta** (`C.giro`, `C.girato`), poi resta lì; resta l'obbligo della via d'uscita (`scappatoia`). Presi: multa della fuga +300 € per stella oltre la prima (`POL.fuga.aStella`).
- Le volanti dell'inseguimento ora cambiano corsia morbide (`e._z` azzerato solo quando rientrano sulla strada, non a ogni passo).
- Prove: `test/stelle.test.js` (4), aggiornati `polizia`, `inseguimento` (le volanti messe dalla prova partono a 1 stella), `test1`; tutti i test passano. Nel browser: fermo con volante dietro e preso a 4 stelle con volante davanti, foto: tutte e due in quadro.
- Da provare giocando (Luca): SOSPESI 50.
## 07/12/2026 · cognato (Luca) · v0.288 (**Marmitta: il lumino rosso aspetta**)
- Luca: il riscaldamento è ancora troppo rapido; i secondi vanno contati da quando entri negli alti giri a quando COMINCIA il lumino rosso dal motore (la v0.285 contava fino all'incandescenza e il lumino partiva subito). `marmittaTempi` ora dà `attesa` (scala `MARMITTA.tempo`: moderna di serie 19 s, turbo di serie 15, medio 12 → 9, tanto lavorata 5 → 4) e dopo il lumino calore sotto e marmitta proporzionali (`MARMITTA.dopo`); `marmittaCalore` tiene `w` (secondi già passati, mollando cala di uno al secondo), `marmW` in `index.html`. Test in `test/fiamme.test.js`.

## 07/12/2026 · cognato (Luca) · strumenti (**Reel della Panda con lo scarico rovente**)
- Nuovo reel verticale per TikTok (`strumenti/reel/panda.py`, istruzioni in `strumenti/reel/LEGGIMI.md`): Panda 141 (1000 Fire) Stage 1 aspirata, 3ª, 4ª al limitatore finché lo scarico diventa rovente, 5ª che lo raffredda. Gioco non toccato.
- `trailer03.js`: copione con le marce (`--marce`), `--fps`, `--jpg`, temperatura dello scarico in `meta.json`; `centralina_audio.mjs`: `CATPOP=1`, `EVENTI=1`.

## 06/12/2026 · Taurus · v0.288 (**Il Ritrovo Notturno rifatto**)
- Tre sezioni (Prove, Piazzale, Furgoncino), auto ospiti da scoprire sotto il riflettore e dialoghi che cambiano col tema e col tuning. Rifatti capannone, piazzole, luci, inquadrature e ambiente sonoro. Sfida e premi della serata invariati.
- Uscendo, scena, audio delle prove e furgoncino seguono la visita: se un fotogramma fallisce resta il pannello, non una tela bloccata sopra la strada. Cinque test di regressione in test/interni.test.js.
- Direzione street underground: lettering NIGHT/RUN originale all’arrivo e nel piazzale, cavalcavia, poster strappati, gomme accatastate, asfalto segnato e toni acidi nel pannello.
- Rifinitura pixel art: travature e rete in prospettiva, officina profonda con mensole e attrezzi sotto le serrande, lampade e insegna con supporti, furgoncino disegnato di profilo con ruote, vetri, vassoi e banco.
- Ruote nelle scene: vano, ruota in scala con quota di incastro e sola lamiera a mascherare il bordo. Applica anche ad auto in vetrina, carcasse e traffico visto dai locali. Texture del piazzale rifatte: lamiera rivettata, ruggine, rappezzi, crepe e caditoie.
- Rifacimento premium: due fondali originali giorno/notte a 2×, insegna e furgoncino in livelli separati, auto e cerchi del motore di gioco, luce della scena applicata alle sagome, pannello con testata illustrata, tre sezioni e progressione del rispetto.
- Piazzale vivo: scambio di lampeggi con l’ospite, fotografia PNG locale, passanti e vapore del furgoncino. Il semaforo di prova misura il tempo fra verde e pressione, riconosce le false partenze e non tocca puntate, soldi o rispetto.
- Semaforo separato dalle gare: scheda dedicata con un solo pulsante fisso (mouse, tocco o Spazio), verde misurato quando viene mostrato, ultimo tempo, record della sosta e tentativi validi. Prova annullata uscendo o cambiando scheda/finestra. Grafica delle ottiche condivisa con la sfida dei 400 m.
- Reputazione: profilo apribile con ranghi, valigette e ultimi tre guadagni salvati. Suono + estetica nella stessa serata danno una Doppietta (+3, fuori dal raddoppio del tema); dialoghi legati al rango. Nessuna modifica alle puntate, ai progressi già salvati o al semaforo di prova.

## 07/12/2026 · cognato (Luca) · v0.287 (**Gomme che tengono e impennate col turbo**)
- Luca: con le slick e man mano che si elabora l'auto «sgomma sempre, prima seconda terza quarta»; vuole più grip in cima alla scala, una scelta più ampia con un numero che dica quanto tiene, e la larghezza della gomma di trazione regolabile oltre alla mescola. E le impennate (le ha provate, gli piacciono): anche in terza e quarta, quando il turbo prende coppia, la macchina si deve alzare di potenza e scendere quando la spinta cala.
- Banco prima del lavoro (`/home/claude/prove`, non nel repository): E30 a 586 CV con le semi-slick sgommava per tutta la 1ª, 2ª e 3ª; le sportive valevano appena +6 % sull'originale.
- Mescole (`cars.js`, `tuning.js`): originali ×1, sportive ×1,15, semi-slick ×1,35, radiali da drag ×1,6 (`genDrag`, nuove per le auto da disegno; Supra e V40 le avevano), slick da drag ×1,9 (`genSlick`); la Supra ha anche le sportive. Le gomme da corsa tengono più forza oltre il picco (`tyre.fall`) e sul bagnato perdono di più (`tyre.wet`: semi-slick 0,3, drag 0,35, slick 0,45). Le originali non cambiano (regola 4).
- Larghezza (`tuning.js`: `GOMMA`, `gommaW0`, `gommaState`, `gommaResolve`): `tires.w0` per auto (dal nome della gomma o dal peso; V40 195, Supra 265), `S.adj[auto].tw` in mm come altezza e rigidità; grip × (larga/originale)^0,35, carico sopportato × √ (`tyre.wk` in `sim.js`), attrito × ^0,6; tetto per mescola (+40 mm le originali, +120 le slick). In officina sotto le gomme: GRIP grande (μ × 100), cursore della larghezza, «Larghezza originale» / «La più larga», grip di tutte le mescole (`gommaBlock` in `officina.js`).
- Impennata (`sim.js`, `impennata.js`, solo col progetto acceso): calo con la velocità che parte a 108 km/h e col 4-link da drag ne lascia il 65 % (col ponte di serie come prima), e il **colpo di coppia** (spinta veloce − spinta lenta, × `colpo` 1,5 × geometria, solo da lanciati sopra ~30 km/h): il turbo che entra in 3ª-4ª alza il muso, la cambiata lo rimette giù. Ponte di serie: niente; barre: un cenno; 4-link: 1ª-3ª; 4-link da drag: fino alla 4ª sulle auto più spinte.
- Banco dopo: con le slick larghe E30, E36, 2002 e Supra al massimo non sgommano più oltre la 1ª; le trazioni anteriori molto potenti (Golf 677 CV, 205 777 CV) sgommano ancora un po' in 2ª-3ª: è il peso che va via dalle ruote che tirano.
- Prove: `test/gomme_trazione.test.js` (4), `test/test1.test.js` aggiornato (radiali della Supra 1,76); tutti i test passano. Nel browser la scheda gomme col numero e il cursore.
- Da provare giocando (Luca): SOSPESI 49.

## 06/12/2026 · proprietario (Nico) · v0.286 (**La frenata si sente**)
- Nico: «lavoriamo sulla frenata e sul sound della frenata». Prima la tua auto frenava muta (lo stridio c'era solo per il traffico, e `dsp.js` riceveva `spin` e `abs` senza usarli). Nico ha scelto suoni delle gomme, suoni dei freni ed effetti visivi; il freno dosabile da tastiera no. Nuovo file `frenata.js`, tutto fatto a codice in Web Audio.
- Gomme: stridio (tre bande strette + dente di sega che trema, tono da 780 a 1.650 Hz con la velocità) quando blocchi senza ABS o sgommi; sul bagnato resta al 30 % e diventa fruscio; con l'ABS 14 impulsi al secondo come la fisica, col colpetto sordo della pompa. Freni: soffio delle pastiglie a fondo in velocità; fischio sotto i 20 km/h deciso a ogni frenata (22 % di serie, 55 % sportive, 80 % da gara, quasi sempre da gara fredde o consumate); cigolio una volta quando ti fermi arrivando da più di 7 km/h; tic dei dischi oltre 300 °C da fermi. Manopole in `FREN`.
- Strada: SCREEECH! anche quando blocchi, fumo grosso dalle gomme bloccate oltre i 43 km/h, chiazza rossa dei fanali stop sull'asfalto (di notte, più forte a fondo e col bagnato), il muso che al fermo torna su con un dondolio (spinta alla molla della cassa di `street2d.js`).
- `sim.js` non toccato (ci lavora Luca): spazi di frenata come prima (Golf 54 m, V40 45 m da 100). Toccati fuori da `frenata.js` solo `index.html` (script e una riga nel ciclo). Prove: `test/frenata.test.js` (3); tutti i test passano. Guardato nel browser di notte; suoni misurati in WAV (livelli e frequenze), non ascoltati. Prova a mano: `NightFrenata.ascolta('blocco'|'abs'|'pattina'|'fischio'|'soffio'|'cigolio'|'tic')`.
- Da sentire giocando (Luca e Nico): volume dello stridio e dell'ABS rispetto al motore, se il fischio esce troppo spesso.

## 06/12/2026 · cognato (Luca) · v0.285 (**Marmitta: tempi per auto e più lunghi**)
- Luca giocando: tutta la dinamica del surriscaldamento va allungata e decisa dall'auto. `marmittaTempi(score)` in `fiamme.js` (scala `MARMITTA.tempo` sul punteggio di `flameTier`, `MARMITTA.quota` 0,3 per il calore che corre sotto): aspirata di serie 16,5 s al limitatore per l'incandescenza, turbo di serie ~14 (Uno Turbo 0,33, Supra 0,41 di punteggio), un po' modificata 12 → 10, tanto modificata 9 → 5. `marmittaCalore` e `marmittaRossa` prendono `tempi` (senza, i tre livelli di prima); `index.html` li passa (`marmTp`). Test in `test/fiamme.test.js`.

## 06/12/2026 · proprietario (Nico) · v0.284 (**Gare in strada**)
- Nico: «qualche auto che ti sfanala e ti sfida». Fatto come attività secondaria per farsi due soldi (come aveva deciso Luca), nuovo file `gare.js`: ogni 7-14 km di notte (×1,8 di giorno), solo nei tratti liberi o a 150-160 (`limiti.js`), mai nelle capitali, nei lavori o con la polizia addosso, tra 55 e 150 km/h, un'auto del gioco preparata arriva da dietro nella corsia accanto, sfanala e sgasa (scoppio fatto a codice, fiammata, PA-PAM!). Domanda con le puntate (¼, ½ e tutto il tetto: 150/300/600/1.000 € coi km, mai più dei soldi che hai; senza soldi «per l'onore»); 6 s per rispondere, poi se ne va.
- Due tipi: sprint lanciato fino a un traguardo a 1,2-2,2 km (sul radar come la meta) e stacco (vince chi si porta 200 m avanti, al massimo 4 km). Conto alla rovescia 3-2-1-VIA con le frecce del rivale; falsa partenza = si rifà, la seconda annulla. La puntata si paga al VIA, vincendo torna doppia.
- Il rivale ha la sua fisica (`garaAcc`: potenza, peso, aria, aderenza; `GARA.eff` 0,77 tarato sulla fisica vera, entro il 4 % su Golf, E36, Supra) col rapporto peso/potenza tra 0,88 e 1,12 del tuo (`cvP` ricalcolato al momento: più spendi da Luca, più forte è lo sfidante, ma resta tirata); scarta il traffico se la corsia accanto è libera, se no si accoda. Incidente o fermata = persa; una volante a meno di 90 m vi vede (60 %) e ti insegue.
- Radar: rivale rosso lampeggiante, in basso SFIDA! / GARA · PRONTI / GARA +35 m · 1,2 km / STACCO −64 m / 200. Statistiche (sfide vinte e perse), diario, pensieri, tre traguardi (prima vinta, 10 vinte, battere un'auto con più cavalli). Interruttore «Sfide in strada» in Impostazioni → Guida (`nr_gare_off`). Prova a mano: `NightGare.sfida()`, `NightGare.stato`.
- Toccati fuori da `gare.js`: `radar.js` (tre righe), `index.html` (una riga di script), `lingue/en.js` e `pt.js` (frasi nuove). Prove: `test/gare.test.js` (6); tutti i test passano (608, 1 saltato). Guardato nel browser di notte: arrivo, scoppio, conto, corsa e sfida persa a stacco. Al telefono non provato.
- Da provare giocando (Luca e Nico): frequenza, puntate e se lo sfidante è troppo forte o troppo debole.

## 06/12/2026 · cognato (Luca) · v0.283 (**Scarico silenzioso = suono originale**)
- Luca l'aveva già chiesto 2-3 volte: con lo scarico in SILENZIO il suono deve essere quello dell'auto originale, solo il motore che sale di giri, niente bang. `silenzioDsp` in `index.html` (`SILENZIO`: vol 0,65, fischio 0,55, aria 0,6) rimette in `dspCfg` scarico, catalizzatore (senza scoppi), aspirazione, valvola e wastegate di serie, toglie l'ululato dei cornetti; `popVol`/`limPopVol` a zero, niente `seq`, niente pop & bang, flag dei campioni spenti; `campioni.js` (`o.silenzio`) zittisce i gruppi scarico e botti e dimezza il motore, nessun colpo di mappa/limitatore/scarico; registrazioni della Supra senza scoppi; libreria `bang.js` muta. APERTO resta com'era. `nightRun.dspCfg()` per le prove. Test in `test/comandi.test.js`.

## 06/12/2026 · cognato (Luca) · v0.282 (**Cambi di Luca Tuning a cinque livelli e cambiata vera**)
- Luca: in Trasmissione → Cambio per tutte le auto cambio di serie, sportivo che allunga un po' le marce, sportivo col solo rapporto finale, da corsa a 6 marce regolabili, doppia frizione a 7 automatico super rapido. Con la frizione automatica la cambiata deve avere i suoi 3-5 decimi (giri che scendono piano, clac dell'innesto, coppia che riprende), con la frizione a pedale niente. Suono: di serie «glung» morbido e corposo, da corsa «ta-tac» secco.
- `cars.js`: `genGearbox` rifatto (`GB_TEMPI`, `gbSerie`): `lungo` (1ª ×0,95, le altre ×0,92), `sport` (ghiera unica `gb.mode 'all'`), `race` (6 marce `'each'`), `dct` (7 marce, ultima fino alla velocità del cambio da corsa); `sim.tipo` per ogni pezzo, `gbTipo` nei parametri (anche V40, che tiene i suoi Ravvicinato e Drag, e Supra in `tuning.js`).
- `sim.js`: `SIM_GB` e un ramo nuovo della cambiata con la frizione automatica: stacca (gas a zero), la marcia entra a metà con l'evento `clunk {gb}`, poi la frizione si richiude e la coppia torna in modo lineare; i tempi di serie e lunghi seguono ancora `P.shiftK0`. Doppia frizione: marcia subito, frizione mai del tutto aperta, niente buco di coppia, pavimento della frizione da fermi (si spegneva in partenza).
- `dsp.js`: l'innesto cambia risonanze secondo il tipo (`clR1-3`): morbido per serie, lunghi e sport (attacco filtrato, metallo corto, botta bassa 78→44 Hz), due colpi a 26 ms per la corsa, click di 13 ms per la doppia frizione. `index.html`: la doppia frizione forza la frizione automatica.
- `componenti.js` e `img/componenti/modifiche.svg`: disegni nuovi `cambio-lungo` e `cambio-dct`.
- Misure (V40, 2→3): serie 0,46 s, lunghi 0,37, sport 0,26, corsa 0,16, doppia frizione 0,08; 0-100 corsa 8,67 s, doppia frizione 8,26. **Di serie lo 0-100 cresce di circa mezzo secondo** (V40 9,1 → 9,7 s) perché ora la cambiata dura davvero: per questo l'E30 in `test/telaio.test.js` arriva a 7,6 s e la soglia del TC in `test/accelerazione.test.js` passa a 0,45 s; l'E36 forte lì monta il cambio da corsa.
- Prove: `test/cambio_tipi.test.js` (3); tutti i test passano (601, 1 saltato). Nel browser: corsa con 6 cursori, doppia frizione con 7 marce e frizione automatica; audio di prova mandato a Luca.
- Da provare giocando (Luca): SOSPESI 48.

## 06/12/2026 · cognato (Luca) · v0.281 (**Forature ogni 75-150 km e l'agente che scende al fermo**)
- Luca: «le forature sono ingiocabili, sei sempre con le ruote a terra»; vuole un guaio a caso ogni 75-150 km, foratura lenta o scoppio vero «con tutta la dinamica che cambia la corsia e va sul cerchione». E: «non c'era l'animazione della polizia che scendeva e veniva a farti la multa? Mi sono fatto arrestare e non è successo niente».
- `forature.js`: un conto solo `s.forat = { km, tipo }` (`FOR.ogni` 75-150, `FOR.scoppioP` 0,5, il tipo si pesca col km; i vecchi conti ripartono da capo). Prima: lenta ogni 15-20 km + scoppio ogni ~43 = circa 80 guai ogni 1.000 km, ora 7-13. Lo scoppio tiene botto, PSSSHHH, gomma che sbatte, cambio corsia sopra gli 83 km/h, e in più: pezzi di battistrada e sbuffo nell'istante (`foraFx` su `fxCar`), sul cerchione scintille e bagliore che tremola dove il cerchio striscia, cassa che pende verso la gomma a terra (`forBecco`, una riga nel beccheggio di `street2d.js`), ruota di profilo schiacciata anche se è scoppiata quella dal lato lontano (`gomme2d.js`: la più sgonfia dell'asse).
- La polizia: l'animazione non c'era (il fermo apriva la domanda appena l'auto si fermava). Ora `polAgente`/`polAgTick` in `polizia.js`: la volante si ferma, l'agente (divisa blu, `pgStanding`) scende, cammina al finestrino, «PATENTE E LIBRETTO!», scrive sul blocchetto e solo allora c'è Paga / Contesta / Scappa; pagato saluta, torna e risale e la volante accosta; se scappi corre a risalire («ALT! FERMO!») e la volante parte con lui. Vale per tutti i fermi: velocità, etilometro, presa dopo la fuga. L'inquadratura tiene dentro volante e auto e con la domanda aperta sposta l'auto a destra del riquadro (al telefono la domanda copre comunque la strada).
- Prove: `test/forature.test.js` rifatto (9), uno nuovo in `test/polizia.test.js` (fasi dell'agente, pagato e fuga); tutti i test passano (596, 1 saltato). Guardato nel browser (computer e telefono): agente che cammina, al finestrino col blocchetto, torna; scoppio con pezzi di gomma, scintille e coda giù.
- Da provare giocando (Luca): se 75-150 km e metà scoppi vanno bene (SOSPESI 35) e se i 4-5 s dell'agente prima della domanda stancano.

## 06/12/2026 · cognato (Luca) · v0.280 (**Calore sotto l'auto: si raffredda tutto insieme**)
- Luca si è corretto: il calore sale dal motore verso lo scarico (resta così), ma raffreddandosi deve spegnersi tutto insieme, più morbido, partendo appena si molla il gas insieme al terminale; un filo di bagliore in più verso il motore. `marmittaCalore` ha l'intensità `i` (si accende in 0,35 s, mollando cala insieme alla marmitta e arriva a zero quando lei è al minimo più 2,2 s di coda; `s` non rientra più); `fxSottoCalore` spegne con curva morbida e verso lo scarico un po' prima (`SOTTO.motore`). Test aggiornato.

## 06/12/2026 · Taurus · v0.279 (**Ripristino luci e test neve**)
- Ripristinata la pozza di luce dell’abitacolo nella penombra, mantenendo la correzione degli strati della strada e il nuovo calore sotto l’auto. Aggiunti due test per la neve a terra.

## 06/12/2026 · cognato (Luca) · v0.279 (**Calore sotto l'auto rifatto: posizione, tempi, proporzioni**)
- Luca l'ha visto: il riflesso deve partire dopo la ruota davanti, la ruota dietro deve stare sopra, deve essere legato alla marmitta (in una marcia tirata quasi arriva, alla cambiata torna dentro il motore; al limitatore arriva e da lì la marmitta parte dal minimo), in proporzione e allineato col riflesso della marmitta.
- `marmittaCalore({ s, h }, dt, o)` in `fiamme.js` (sostituisce `marmittaSotto`): `s` sale tirando negli ultimi 1.500 giri in `MARMITTA.sotto.sale` s (3,5 / 2,8 / 2 per livello); a 1 la marmitta riparte da `inizio` (rosso 0) e arriva a `picco` coi tempi di sempre (8 / 5,5 / 4 s); mollando la marmitta si raffredda come prima e quando è al minimo `s` rientra in `MARMITTA.sotto.scende` s (1,6). `index.html` tiene `marmS` accanto a `marmH`. Il rosso della marmitta ora arriva dopo ~3,5 s al limitatore invece di 13 (poi dura uguale).
- `fxSottoCalore` (`effetti2d.js`): da dietro la ruota davanti (`ax[1] - wr`) alla bocca dello scarico, sulla stessa linea, altezza e colore del riflesso della marmitta (`y0`, 4, `#ff4018`), quindi i due si attaccano; luce in proporzione a `MARM.asfalto` (da solo il 70 % della marmitta rovente, con la marmitta accesa sale fino a pari; divisa per la sovrapposizione dei cerchi); la ruota dietro ritagliata via (`y0 - wr`, come la disegna `street2d.js`); tolta la luce nella mappa notturna, che tingeva la gomma. Guida vera: in seconda arriva al 60 %, alla cambiata rientra, in terza riparte. Test in `test/fiamme.test.js`.
## 06/12/2026 · Taurus · v0.278 (**Neve e strati della strada dietro le auto**)
- La fascia bianca del porto era il bordo innevato, disegnato con i fiocchi davanti alle auto. I depositi ora seguono l’asfalto e il marciapiede prima di tutti i veicoli. Fiocchi, foschia e luci restano atmosferici.
- Anche miraggio, scie basse, arredo e pali dei semafori sono disegnati prima dei veicoli. Precedenza fra le corsie, meteo e fisica invariati. Confronto al porto, in montagna e in pianura; controlli nuovi in `test/meteo.test.js`.

## 06/12/2026 · proprietario · v0.278 (**Luce interna delle auto**)
- `pilota2d.js` (`drawDriver`): di notte, sotto la figura e solo sui vetri, l'abitacolo si scurisce con un velo caldo; cruscotto ambra dal basso davanti e un filo d'azzurro della radio a motore acceso; plafoniera dal tetto a motore spento (sale piano, si spegne in fretta all'avviamento) che illumina anche il pilota. `glassAll` trova tutti i vetri della fascia dei finestrini (anche dietro), in cache sul disegno. `street2d.js` mette la pozza di luce (`lightAdd`) dove dice `_drvWin`, così la penombra non la spegne. `view2d.luceInterna = false` la toglie (prove). Foto di notte guardate su V40 (ferma e in marcia), Golf, E30, Panda.
- Da vedere giocando: se il cruscotto in marcia va più forte o più tenue.

## 06/12/2026 · proprietario · v0.277 (**Spie sul contachilometri**)
- `tachimetro.js`: sopra le ali due mensole di vetro (`TACH.su`, `TACH_SPIE`). A sinistra freccia, motore, olio, temperatura, batteria, freni, gomme (stesse regole delle spie del quadro: `spie()` di `index.html`, data da `nightRun.tachSpie`); a destra TRC, ABS, launch armato (L/C), anabbaglianti, abbaglianti (anche sfanalando), freccia. All'accensione si accendono tutte durante il giro dei LED. Accanto ai litri l'autonomia (`game.consumption`, dopo i primi 300 m), accanto al contachilometri l'ora del gioco. Pure `tachSpie`, `tachAutonomia` con un test; la plancia è più alta e il pulsante Entra sale da solo.
- Da vedere giocando: se le spie spente vanno ancora più tenui o se le mensole stonano con Racing pixel.
## 06/12/2026 · cognato (Luca) · v0.276 (**Calore sotto l'auto anche di giorno**)
- Luca ha visto il riflesso di giorno e gli piace: resta com'era (quello della marmitta sull'asfalto non è mai stato toccato). Il riflesso nuovo che corre sotto l'auto (v0.275) di giorno non c'era: ora segue la stessa regola, 30 % di giorno e pieno col buio (`fxSottoCalore`, `effetti2d.js`). Foto di giorno guardata.

## 06/12/2026 · cognato (Luca) · v0.275 (**Calore che corre sotto l'auto**)
- Chiesto da Luca: prima che si accenda la marmitta, un riflesso rosso sotto l'auto che parte dal motore e va indietro fino allo scarico; quando arriva, la marmitta fa il suo rosso scuro → incandescente come prima. Tempi della marmitta invariati, il pezzo caldo non si vede, di giorno niente.
- `marmittaSotto(h, tier)` in `fiamme.js` (parte a `MARMITTA.sotto` = 0,4 di `inizio`, arriva a 1 esattamente a `inizio`: di serie da 5,2 a 13 s di tiro, media da 3,8 a 9,5, spinta da 1,2 a 3); `marmSotto` nello stato di render (`index.html`); disegno `fxSottoCalore` in `effetti2d.js` (luci sotto la scocca, tra la bocca dello scarico e la terra, più vive sul fronte, pulsano piano; luce nella mappa notturna; intensità col buio, zero di giorno).
- Provato nel browser di notte (le quattro fasi forzate e una salita vera al limitatore in folle). Test in `test/fiamme.test.js` (tempi della marmitta uguali). Nota: col contachilometri nuovo la cupola copre il primo tratto sotto il motore nella vista di sempre.

## 06/12/2026 · Taurus · v0.274 (**Ruote e riflessi sotto i lampioni**)
- Ruote incassate e ombre di contatto morbide. A velocità elevata sfumano i raggi, non la gomma. Il lampione illumina la lamiera in un unico passaggio dopo le ruote, senza l’impronta scura sul parafango.
- Esteso alla Supra, alla V40 e al traffico. Fisica e asset invariati. Conservati i limiti autostradali e i botti di Luca.

## 06/12/2026 · cognato (Luca) · v0.273 (**Limiti variabili dell'autostrada**)
- Chiesto da Luca: limite che cambia a tratti, divertente e non snervante, col cartello vero sul contachilometri. `limiti.js` (nuovo, dopo `polizia.js`): piano a tratti fisso per km (`limPiano`, `limTratto`): primi 6 km a 130, poi libero 4-7 km, 150 3-6 km, 160 2-4 km, 130 2-3,5 km, lavori a 80 di 0,5-1 km (col tratto a 110 di 400 m prima se arrivi da più veloce). Su 400 km: ~38 % libero, ~41 % a 150-160, 16 % a 130, ~5 % tra 110 e 80. Davanti a incidenti, posti di controllo e posti di blocco 80 da 500 m prima a 100 m dopo.
- `speedFine(kmh, lim)` (null = niente multa) e `game.speedLimit(x)` in `game.js`; polizia, autovelox, Tutor (il limite più basso del tratto), volanti e posti di controllo usano il limite del tratto. Nei tratti a 80/110 il traffico rallenta (`limVMax`). Cartelli sul ciglio (`limsign`: rotondo, giallo nei lavori con la targhetta, «fine dei limiti» a righe con LIBERO), coni e lampeggiante nei lavori, avviso a ogni cambio. Contachilometri (`tachimetro.js`) e contachilometri digitale (`leggibilita.js`): cartello del limite vero, righe nere quando è libero, si gonfia quando cambia. Suggerimento del limite riscritto; inglese e portoghese aggiunti.
- Provato nel browser (foto dei cartelli 110, 80, LIBERO e del contachilometri), test `test/limiti.test.js` (4). Da decidere giocando: le proporzioni del mix (`LIM.tipi`, pesi e lunghezze) e se i lavori vogliono un cantiere vero in corsia.

## 06/12/2026 · cognato (Luca) · v0.272 (**Botti più presenti, limitatore a ritmo che suona**)
- Luca: i botti gli piacciono (nitidi, corposi), li vuole un pelo più presenti; il limitatore a ritmo è una bella idea ma va reso più musicale.
- Botto: `popG` 0,82 (era 0,72), il motore sotto il botto scende fino a −6 dB (era −4,4); `cmpLimG` di `campioni.js`: il 100 % del cursore SCOPPI AL LIMITATORE è il vecchio 200 % (di serie i botti al limitatore erano a metà e affogavano nel motore).
- Limitatore a ritmo: passi a tre stati (0 spinge, 1 colpo, 2 BOTTO con l'accento: taglio più lungo, scoppio grosso e basso), swing (`sw`), undici melodie (`ECU_RITMI` con accenti: Mitragliatrice, Galoppo, Battito, Cassa e rullata, Reggaeton, Clave, Shuffle, Trap, Anti-lag, Stomp, S.O.S.), tempo fino a 160 ms. `sim.js`: ogni colpo taglia solo la prima parte del suo passo (`seqPasso`, metà; l'accento l'80 %), così due colpi di fila sono due scoppi; `seqN`/`seqBig`; `audioParams` porta `seq`/`seqT`. `dsp.js`: sequencer con l'orologio del suono (`seqBlocco`, `addSeqPop`: un botto per colpo al campione giusto, niente doppi, niente ritardo a caso, niente scoppi a caso al limitatore durante il ritmo), il motore scende di 8 dB nel ritmo e quasi tace sotto ogni colpo (−17 dB, −26 sugli accenti) e torna su in 70 ms; anteprima `{ ascolta }` col botto vero anche a motore spento (`nightRun.dspMsg`). `index.html`: `cfg.seq`, niente botto chiesto dagli eventi del limitatore durante il ritmo (le fiamme restano, una per colpo). `campioni.js`: niente colpi dei campioni durante il ritmo (sarebbero sfasati). Scheda: casella spinge → colpo → BOTTO, legenda, Swing.
- `strumenti/filmato_botti.js` (nuovo): video MP4 col suono del gioco vero (guida a copione o `RITMI=` da fermo); `ascolta_campioni.js` con `"__ritmo"`, `ascolta.mjs` col sequencer. Due video mandati a Luca.
## 06/12/2026 · proprietario · v0.271 (**Reel della centralina in inglese e in italiano**)
- Due video separati (`LINGUA=en|it` in `strumenti/reel/centralina.py`): scritte tutte in una lingua (`centralina_testi.js`), la versione inglese con la scheda ripresa col gioco in inglese (`centralina_ui.js --lingua en`).
- Dizionari `lingue/en.js` e `pt.js`: avviso del battito in testa, «+N CV» → HP, «a N giri», «{t} Originale» (si vedevano in italiano nel gioco in inglese).

## 06/12/2026 · proprietario · v0.270 (**Reel della centralina**)
- Reel verticale 1080×1920 di 34 s per il pubblico: Supra al limitatore a ritmo, officina di Luca, acquisto della centralina, mappe pronte (+32 CV con Pista), anticipo al massimo e battito in testa (−18 CV), limitatore a ritmo con la sequenza che si accende a tempo coi botti, prima/dopo, chiusura. Inglese grande, italiano piccolo; niente «gratis» né indirizzi.
- Strumenti nuovi: `strumenti/reel/centralina_ui.js`, `centralina_audio.mjs`, `centralina_testi.js`, `centralina.py` (guida in `strumenti/reel/LEGGIMI.md`). `trailer03.js` prende `--sel` e `--ritmo`; `strumenti/ascolta.mjs` ha `GAIN` e col `RITMO` chiede un botto a ogni taglio. Il video non va nel repository.
- Da sapere: la musica sotto è `audio/house/midnight_redline.mp3` (come il reel garage). Le fiamme della Supra al limitatore sono piccole e blu (kit drift): se si vogliono più grosse si cambia `--kit`.

## 06/12/2026 · proprietario · v0.269 (**«Entra» sopra il contachilometri**)
- Il pulsante «Entra · <negozio> U» (`.enterbtn`) veniva coperto dal contachilometri nuovo. `tachimetro.js` mette in `.hud` la variabile `--tach-h` (altezza occupata, 0 quando è nascosto) e il pulsante sta a `max(62px, --tach-h + 12px)` dal fondo, al 64 % della larghezza (davanti all'auto ferma, non sopra). Al tocco resta in alto a destra come prima.
- Provato a 1920×1080 (Street Racing, Da Luca Tuning) e 1280×720 (Racing pixel, bar). Test: 582.
## 06/12/2026 · Taurus · v0.268 · Stato dell’auto

- In Stato dell’auto: solo i pezzi montati, raggruppati per reparto, anche dopo uno swap. Accesso rapido da Partita; manutenzione invariata.
- Fiamme e scarico: kit, colore, lunghezza, valvola, momenti e ultimo rilascio (fiamma, solo botti o motivo). Nessuna modifica alle soglie o alla resa delle fiamme. In Libera i pensieri del Viaggio ora vengono ignorati senza interrompere il fotogramma.

## 06/12/2026 · cognato (Luca) · v0.267 (**Botti come nel video**)
- Luca: i botti li vuole come quelli di uno short di YouTube («Top 5 pops and Bangs from cars»), come fragore, volume ed eco; più del motore gli interessa il botto. Il video l'ha registrato dal telefono e allegato; misurato (`docs/bang/RIFERIMENTO.md`, script `strumenti/bang/misura.py`), non entra nel repository.
- `dsp.js`, botto pulito (quello di serie): raffica di rumore rosa piena 11-18 ms che sfarfalla e poi crolla, coda di strada morbida a destra e a sinistra (più lunga in città e galleria), motore e borbottio che si abbassano un attimo sotto il botto, borbottio a metà, raffiche di 3-7 botti a 110-180 ms con le pause, «pa-pa-pam» a 60-90 ms, livello 0,72 senza tetto; manopole in `this.botto`. Senza il flag (`nr_botti_vecchi`) tutto come prima.
- Campioni `mappa/pop_bang` e `limitatore/colpi` rifatti con la stessa ricetta (`botto_strada`), `CMP_VER` 6. `strumenti/ascolta.mjs`: ambiente e `POPS` di nuovo passati alla prova. Test del botto pulito riscritto sulla forma del video. MP3 di confronto mandato a Luca.

## 06/12/2026 · Taurus · v0.266 · Fiat Cinquecento Sporting

- Sporting rossa dal disegno fornito: sprite SD/HD, ruote separate, maschera vernice, pilota e scarico dinamico. FIRE 1.1 aspirato, trazione anteriore e cinque marce.
- Autosalone Notte, Sportive: prezzo di listino €3.600 e giro di prova gratuito; sblocco al km 10, primo salone al km 27,4. Nessuna modifica ai salvataggi o al traffico. Riferimento: omologazione FIA n. 5529 e listino Fiat del 15 settembre 1994.

## 06/12/2026 · Taurus · v0.265 · Restyling Benzina 24H

- Ridisegnati la pensilina, il totem e le isole, mantenendo gli allineamenti con porta e piazzola esistenti.
- Vetrata della cassa ripensata come controcampo del piazzale: luce fredda sull’auto, calda su Rossana. Nuovo display 24H e importo sincronizzato con il flusso reale. Nessuna modifica a tempi, prezzo o comandi.

## 06/12/2026 · proprietario (Nico) · v0.264 (**Radar con la strada avanti e contachilometri nuovo**)
- Nico: la mappa orizzontale in basso al centro non serviva più; tappe e polizia dentro il radar in alto a destra, e al suo posto un contachilometri bellissimo. Radar (`radar.js`): sotto le corsie la striscia «strada avanti» (300 m dietro, 3 km davanti) con i locali (lettera e colore), consegne, carichi da scaricare, la meta del lavoro (bandierina, o sul bordo coi km), pattuglie, controlli, blocchi, volanti che inseguono, autovelox e Tutor col tratto in blu, e in ambra il pezzo visto nelle corsie; sotto, la riga delle prossime cose coi metri (`radProssimi`); autovelox, Tutor e locali vicini anche nella corsia d'emergenza. Mappa tolta da `index.html` (testi che la citavano aggiornati, anche in inglese e portoghese).
- Contachilometri (`tachimetro.js`, al posto di quello digitale di `leggibilita.js`, stessa scelta in Grafica e tasto J): plancia di vetro a cupola con le ali, arco dei giri a 48 LED (ghiaccio, bianco, ambra, rosso), zona rossa, lancetta di luce col picco, luci della cambiata (verde nella cambiata giusta, rosso e blu al limitatore), velocità grande con le cifre spente dietro, alone della velocità nel colore dell'auto, ODO, limite che si accende, benzina a tacche coi litri, marcia (con P R N D S) che salta quando cambi, turbo o acqua, giro di prova all'accensione, riflesso che passa sul vetro. Provato a 1920×1080 e 1280×720, Street Racing e Racing pixel, col turbo; i pensieri ora stanno accanto al contachilometri. **Da provare sul PC (Luca)**: come si legge guidando; frasi nuove in inglese e portoghese da rileggere.

## 06/12/2026 · proprietario (Nico) · v0.263 (**Nottolino del titolo**)
- Un solo scatto meccanico di 145 ms per la chiave del menu principale, uguale per tutte le auto, con volume del gioco e dissolvenza se si rilascia subito.
- Provato nel browser con puntatore e Invio; il campione è identico a ogni pressione e la scena si avvia regolarmente.

## 05/12/2026 · cognato (Luca) · v0.262 (**Botto pulito**)
- Luca: i botti della libreria facevano schifo e non si sentivano; quello di prima andava quasi bene, ma era da fare nitido, senza eco. Misurato: la libreria aveva tutto sotto i 120 Hz (dalle casse non arriva), il vecchio botto suonava nel tubo (coda 150-400 ms), passava dall'eco dell'ambiente e saturava contro il tetto dell'uscita. Ora il **botto pulito** di `dsp.js` (di serie): la stessa voce di prima più l'onda d'urto e un corpo nei medi, all'uscita da solo (niente tubo, eco, saturazione), botti distinti; campioni dei botti asciutti, pop & bang coi botti separati. Libreria spenta (Sviluppatori). Fascicolo `docs/bang/` aggiornato.
- Provato: test verdi (2 nuovi sul botto pulito), nel browser niente errori; resa completa (fisica, sintesi, campioni, compressore del gioco) prima/dopo in città e in galleria. **Da sentire sul PC (Luca)**. Torna a prima con Sviluppatori → Botti → Botto pulito spento.

## 05/12/2026 · proprietario (Nico) · v0.261 (**Impostazioni premium**)
- Nico: Impostazioni più premium, leggibili, a banner. Nuovo `impostazioni.js` (caricato prima di `leggibilita.js`): le sottoschede Grafica, Audio, Tasti, Guida, Lingua diventano banner con icona, colore e una riga sotto; ogni sottoscheda ha una testata illustrata (titolo grande, frase, icona luminosa, skyline con le finestre accese); i riquadri sono card con l'icona; ogni regolazione è una riga grande con icona, nome e una frase che spiega cosa fa (`IMP_VOCI`), la scelta a destra; levette, cursori col valore, pulsanti a segmenti e pulsanti d'azione (Cambia i tasti, Joystick) ridisegnati. Stessi controlli e stessi id. In Grafica il riquadro «Qualità, ora e meteo» è diviso: le scelte dell'interfaccia vanno in «Strumenti a schermo».
- Vale con Street Racing, Street Premium e GT Notturno; con Racing pixel e Classico le aggiunte sono nascoste (provato). Frasi nuove in inglese e portoghese **da rileggere (Luca)**. Provato su PC a 1920×1080, in italiano e in inglese.

## 05/12/2026 · cognato (Luca) · v0.260 (**Centralina programmabile e limitatore a ritmo**)
- Luca: centraline da comprare nella scheda Centralina e parametri come una centralina vera, semplici e premium, coi CV che si vedono; e limitatori personalizzati che «suonano» come ai raduni. Fatto in `centralina.js` sopra la scheda Centralina di Nico (v0.256, il suo riquadro di giri e launch resta in fondo). **Per Nico**: nel frattempo avevi spostato anche tu centralina e limitatore nella scheda (v0.257, `drawEcu`): nella scheda ora c'è la mia (con le carte dei livelli che dicono cosa sbloccano), la tua `drawEcu` resta come riserva se `centralina.js` manca; il filtro di Motore è il tuo. 01 centraline (e cosa sbloccano), 02 mappa motore a tacche con mappe pronte (Di serie, Eco, Strada, Pista, Raduno), schermo con CV, coppia in basso, affidabilità, consumo e battito in testa, 03 limitatore a ritmo: tipi di limitatore comprati qui, sequenza di 16 passi, 8 melodie, tempo, dove, ▶ Ascolta. Reparti `ecu` e `limiter` tolti da Modifiche → Motore.
- Provato: test verdi (7 nuovi), nel browser compra la stand-alone, mappa Pista (+10 CV sulla V40), ritmo Galoppo acceso nella fisica, nessun errore in console; WAV delle melodie al limitatore con `ascolta.mjs RITMO=`. **Da sentire e da provare sul PC (Luca)**: il ritmo vero in partita (da fermo, gas a fondo con taglio d'accensione) e se i guadagni della mappa vanno bene. Frasi in inglese e portoghese da rileggere.

## 05/12/2026 · proprietario (Nico) · v0.259 (**Cartello del banco prova intero**)
- Nico: entrando da Luca il riquadro in alto a sinistra (CV, auto, 400 m) spesso era tagliato. Causa: l'interno copre lo spazio lasciato dal pannello e si centra sull'auto; con la finestra stretta (o il pannello largo) la scena si taglia ai lati e il cartello (x 62-202) finiva fuori. Ora `interni.js` dice la parte visibile (`NightInterni.vista()`) e il cartello in `interni_hd.js` ne segue il bordo e si rimpicciolisce fino a 0,6 per non coprire l'auto; anche il punto toccabile lo segue.
- Provato a 1280×720, 1366×768 e 1920×1080: intero in tutti e tre.

## 05/12/2026 · proprietario (Nico) · v0.258 (**Anteprime dei ricambi da Luca**)
- Su 37 auto, 2.837 opzioni del catalogo controllate. Da Luca Tuning le alternative di uno stesso reparto hanno tutte una tavola associata e si distinguono tra loro.
- Filtro a cono, a fungo, pannello rosso, trombette e airbox hanno forme proprie. Scarichi a doppio terminale, senza silenziatore centrale e liberi sono distinguibili. Nuove illustrazioni anche per freni, volani, alimentazione, alleggerimento e interventi specifici di ogni motore.

## 05/12/2026 · proprietario (Nico) · v0.257 (**Centralina tutta in una scheda**)
- Chiesto da Nico («aggancia tutto»). Da Luca Tuning la scheda **Centralina** (`officina.js`, `drawEcu`) ora ha in cima i pezzi **Centralina** (rimappatura, stand-alone, pop & bang) e **Limitatore**, da comprare e montare come in Modifiche; sotto le regolazioni gratis (giri, taglio, launch). In Modifiche → Motore quei due reparti non ci sono più (`OF_ECU`). La riga delle schede è `rows()`, comune a Modifiche e Centralina.
- Provato nel browser: comprato un limitatore dalla scheda Centralina, la riga del limitatore si aggiorna subito. **Per Luca**: la tua centralina programmabile si aggancia qui (`drawEcu`). Frasi nuove in inglese e portoghese da rileggere.

## 05/12/2026 · proprietario (Nico) · v0.256 (**Menu più snello, Centralina da Luca**)
- Chiesto da Nico. Menu (`menu.js`): la scheda **Officina** diventa **Stato dell'auto**, da guardare soltanto (barre, rapporti, km): i pulsanti Fai, Lava, Carrozziere e Gomme nuove sono nascosti nel menu e restano da Nico, dove c'è anche il lavaggio a mano. Tolte le schede **Guida** (avviamento e comandi dell'auto: sono sulla strada) e **Quadro e dati** (quadro grande e telemetria restano nella pagina, nascosti in `#gmFuori`).
- **Limitatore e launch** (giri, discesa e durata del taglio, giri del launch, spunta del launch control, strumenti del tuning) vanno da Luca Tuning nella scheda nuova **Centralina** di `officina.js`: è lo stesso riquadro della pagina, che `index.html` presta finché sei dentro. Cambio automatico, frizione, doppietta, guida automatica e controllo di trazione restano in Impostazioni → Guida.
- Provato nel browser (menu, Centralina avanti e indietro, uscita, Nico coi suoi pulsanti). Frasi nuove in inglese e portoghese **da rileggere (Luca)**. Test 566 su 566.

## 05/12/2026 · cognato (Luca) · v0.255 (**Sviluppatori rifatta**)
- Luca: la scheda Sviluppatori era diventata una lista a caso, la voleva premium. Ora è una «zona test»: stato in alto (contanti, auto, km, cosa è acceso), quattro sezioni a schede colorate, interruttori a levetta, meteo e ora che mostrano la scelta, risultato in una barra in fondo. Nuova scheda **Botti · progetto bang** (libreria accesa/spenta e ▶ per ascoltare i cinque botti). Stessi id e stesse funzioni di prima.
- Provato: test verdi, foto su PC (Street Racing, Racing pixel, inglese) e telefono, nessun errore in console. **Da vedere (Luca)**: se il layout ti gasa.

## 05/12/2026 · proprietario (Nico) · v0.254 (**Casinò nelle piazzette e «Vai a» in città**)
- Luca non vedeva il Casinò: quando Casinò o Ritrovo capitano in una piazzetta, uno dei due negozi non si disegnava (posto auto vuoto; al km 37 mancava il Motel, al km 101 il Casinò accanto a Luca). Causa: `piazzetta.js` si carica prima di `casino.js` e `ritrovo.js` e chiamava solo la catena di disegno sotto di sé. Ora disegna ogni negozio con tutta la catena (`this.drawTripPlace`), e Casinò e Ritrovo lasciano a lei le tappe doppie (`e.twin`).
- «Vai a» degli Sviluppatori in città (carriera e libera) cercava le tappe del Viaggio: ora usa i negozi della città (Benzinaio, Luca, Niko, Russian Kùstòm); per le altre tappe dice che sono solo nel Viaggio. **Per Luca**: tocca solo `vaiKm`/`vaiTappa` e i messaggi in `sviluppatori.js`, da tenere nel rifacimento della scheda.
- Provato nel browser (piazzette ai km 37 e 101, città libera). Test 566 su 566.

## 05/12/2026 · cognato (Luca) · v0.253 (**Progetto bang**)
- Luca: il bang è sporco, troppo eco, troppo alto, gratta. Nuova libreria dei botti (`audio/bang/`, `bang.js`, fascicolo `docs/bang/` come per le fiamme): cinque botti puliti fatti a codice (pieno, secco, cannone, schiocco, Pa-BAM), già montati sugli scarichi al posto dei botti sintetizzati di `dsp.js` (che ora li conta soltanto, la fiamma esce uguale) e dei botti dei campioni di centralina e limitatore. Più bassi e mai più di un botto ogni 90-160 ms.
- Provato: test verdi (5 nuovi), nel browser i botti partono e i file si caricano senza errori; WAV prima/dopo su V40, Golf e Supra con `ascolta.mjs BANG=1`. **Da sentire sul PC (Luca)**: carattere e volume dei cinque botti. Torna a prima con `localStorage.nr_bang = '0'`.

## 05/12/2026 · proprietario (Nico) · v0.252 (**«Vai a» degli Sviluppatori sistemato**)
- Segnalato da Nico: il teletrasporto di Sviluppatori → Vai a non portava da nessuna parte. Causa: col primo lavoro (tutorial di `missioni.js`) ancora da fare, il gioco riportava subito davanti al Bar Sport. Ora `vaiKm` in `sviluppatori.js` dà per fatto il primo lavoro (come `strumenti/prova.js`) e lo dice nel messaggio; aggiunto il pulsante Ritrovo.
- Provato nel browser con il tutorial aperto: Autosalone km 27,4 e Ritrovo km 53, si entra. Test 561 su 561.

## 05/12/2026 · proprietario (Nico) · v0.251 (**Avvisi delle app nuove a fasce**)
- Punto 5 del controllo, scelto da Nico. In `telefono.js` gli avvisi «Nuova app» dei cartelloni si raccolgono e si dicono in un momento calmo: sotto `TEL_AVVISO_LENTO` (30 km/h), in un locale, o al massimo dopo `TEL_AVVISO_ATTESA` (90 s); più app insieme = un avviso solo. Col telefono aperto sulla schermata principale non serve.
- Provato nel browser: a 100-120 km/h niente avviso, fermandosi arriva «Nuove app: Lavori, Passeggeri». Frase nuova in inglese e portoghese da rileggere (Luca).

## 05/12/2026 · proprietario (Nico) · v0.250 (**Avvisi uno alla volta, lingue, Ritrovo vivo**)
- Dal controllo del gioco, punti 1-3 scelti da Nico. **Avvisi**: a destra uno alla volta (due solo per polizia, perdite, soldi), un avviso normale aspetta al massimo 6 s che sparisca la striscia gialla; l'avviso del telefono e i pensieri aspettano che non ci sia già un'altra scritta (`NightCalma.occupato` in `leggibile.js`, telefono al massimo 10 s, le cose brutte mai). Test nuovo `test/calma.test.js`.
- **Lingue**: partita automatica in inglese e portoghese per menu, telefono e tutti i locali; aggiunte le frasi rimaste in italiano (diario, libretto, quadro, radio che disturba, date). **Da rileggere (Luca)**.
- **Ritrovo**: nella scena dell'interno c'è la tua auto; «Fai sentire lo scarico» fa sobbalzare l'auto con scoppi, fumo e VRAAAM, «Mostra l'auto» flash dei telefoni e scintille, la sfida ha il semaforo, le due auto che partono e VINTO/PERSO (il risultato nel pannello arriva a corsa finita). Da sentire sul PC: i botti dello scarico usano `askPop`.

## 05/12/2026 · proprietario (Nico) · v0.249 (**Lingue nel programma per Windows**)
- Nico: messo l'inglese, ma titolo col nottolino, menu e impostazioni restavano in italiano. Il programma per Windows non copiava la cartella dei dizionari (`lingue/`) in `desktop/app` (`copia-gioco.js`): senza dizionario niente traduzione. Nel browser (GitHub Pages) funzionava già.
- Ora la copia, più un test in `test/lingua.test.js`. Arriva col prossimo aggiornamento del programma (la build parte da sola caricando su `main`). **Da provare sul PC** dopo l'aggiornamento.

## 05/12/2026 · proprietario (Nico) · v0.248 (**Lingua in gioco**)
- Chiesto da Nico: cambiare lingua anche a partita in corso. Nuova sottoscheda **Impostazioni → Lingua** con le tre bandiere; scelta una lingua, la conferma è scritta in quella lingua («Restart in English»). Il gioco salva, si ricarica e riparte subito in strada dove eri (niente sigla né titolo); l'audio torna al primo tasto o tocco. Anche la tendina di Grafica fa lo stesso. Dentro un locale no.
- Provato: test verdi (1 nuovo), nel browser da italiano a inglese con soldi e posizione uguali, senza errori in console. Le due frasi nuove in inglese e portoghese sono da rileggere (Luca).

## 05/12/2026 · proprietario (Nico) · v0.247 (**Ritrovo Notturno**)
- Chiesto da Nico (la novità n. 6): il ritrovo notturno. Tappa nuova `meet` al posto del **secondo bar** di ogni giro (`VG_PATTERN[4]`, primo al km 14,6; il primo bar resta, i panini e le bibite si prendono al furgoncino del ritrovo). Tutto in `ritrovo.js`.
- Di notte: fai sentire lo scarico, mostra l'auto (auto della serata = soldi), sfida dei 400 m con scommessa (tempo da peso e cavalli o dal tuo miglior 400 m vero). Rispetto a livelli con valigetta, tema della serata, quattro traguardi. Gente generica, niente personaggi della storia.
- Provato: test verdi (6 nuovi), nel browser facciata di notte e di giorno, prove, sfida e soldi, in italiano, inglese e portoghese senza errori in console. **Da vedere sul PC**: la facciata dal vivo (l'insegna sta sul muro perché sopra la copre lo specchietto) e il ritmo dei premi. Traduzioni da rileggere (Luca).

## 05/12/2026 · proprietario (Nico) · v0.246 (**Ruote del traffico e chiave del titolo**)
- Nico: nella schermata iniziale le ruote del traffico giravano al contrario. Era un segno sbagliato in `street2d.js` (le ruote disegnate del traffico ruotavano in senso antiorario andando avanti; la nostra auto in senso orario): valeva anche nel gioco. Ora girano nel verso giusto; le ruote a codice (`this.wheel`) restano come prima.
- Nico: girando la chiave (Invio) il suono non piaceva e continuava quando partiva il gioco. Ora c'è solo lo scatto della chiave nel blocchetto (due clic e un tonfo, meno di 0,3 s, `scatto` in `titolo.js`); l'avviamento di prima resta con `MOT.vecchio = true` e non si prepara più all'apertura.
- Provato: 552 test verdi, la pagina senza errori in console. **Da sentire sul PC**: lo scatto nuovo (non ho potuto ascoltarlo) e il verso delle ruote dal vivo.

## 05/12/2026 · proprietario (Nico) · v0.245 (**Lingue: radio e personaggi**)
- Chiesto da Nico: «radio e npc». La radio che disturba di notte (`notte.js`) ora traduce l'avviso prima di sporcarlo col fruscio. Nomi dei pezzi tradotti anche nell'avviso d'acquisto (`game.js`), allo sfascio (`sfascio.js`) e tra i premi delle valigette (`valigette.js`). Tradotte la domanda del cambio a inizio viaggio, «Non ricordi di aver passato un confine» e i testi della demo.
- `lingua.js`: un modello con {t} non vale se un suo {t} è una frase lunga che non si sa tradurre (prima «{t} per {t}» prendeva qualunque frase con un «per» e la lasciava mezza italiana).
- Le battute di chi sta nei locali (Nabir, Rossana, Phill Grill, Tito, Nico, Luca, Jeshka, Rocco, Massimo, il croupier) erano già tradotte: ho rifatto il giro di tutti i locali in portoghese e inglese, restano solo marche e nomi propri.
- Provato: 552 test verdi, nel browser la radio che disturba in inglese («The wind dro*s»), giro di tutti i locali in pt e en senza errori in console. **Non provato**: PC vero e telefono vero.

## 05/12/2026 · proprietario (Nico) · v0.244 (**Icone del menu di pausa**, Codex)
- La barra delle sezioni usa icone vettoriali con tratto uniforme. Ogni voce conserva il proprio colore e quella selezionata si riconosce anche dalla tinta di sfondo.
- Nota (v0.245): due caricamenti successivi («ok», «pk») avevano lasciato i segni di un conflitto (`<<<<<<<`) in `menu.js`, `interfaccia_stili.css`, `VERSIONI.md` e `DIARIO.md`: con `menu.js` rotto il gioco non partiva. Tolti tenendo la versione delle icone.

## 05/12/2026 · proprietario (Nico) · v0.244 (**Lingue: quarta fase, tutto il resto**)
- Chiesto da Nico: «finisci di tradurre tutto». In inglese e portoghese ora c'è anche il resto: i nomi e le descrizioni dei pezzi di tutte le auto in officina (la marca resta com'è, il nome del pezzo si traduce: `officina.js` e `index.html` passano il nome a `NightLingua.tr`), schede dei motori, famiglie di suono, i tipi di fiamme, il menu, i tasti, joystick e volante, Sviluppatori, salvataggi e aggiornamenti, la radio, paesaggi e capitali, avvisi di guida e cambio. Circa 1.450 frasi in più in `lingue/en.js` e `lingue/pt.js` (blocchi «v0.244, quarta fase»).
- `lingua.js`: la frase coi soli numeri vale prima dei modelli con {t}, e un modello con {t} che non traduce niente lascia provare il successivo.
- **Da fare per Luca**: rileggere (le traduzioni sono mie). Restano in italiano solo marche e nomi propri (Eibach, Pirelli, «Hi-Power»…), nomi di vie, locali e canzoni, la radio che disturba, le frasi a caso dei baristi e qualche pezzo di frase composta.
- Provato: 552 test verdi; nel browser in portoghese e in inglese officina di Luca (pezzi, schede, info), menu e impostazioni, benzinaio; controllo automatico di tutti i cataloghi dei pezzi: restano solo marche. Nessun errore in console. **Non provato**: sul PC vero e al telefono vero.

## 05/12/2026 · proprietario (Nico) · v0.243 (**Lingue: terza fase, storia e chat**)
- Chiesto da Nico: terza fase delle traduzioni. In inglese e portoghese ora c'è anche la storia: tutte le chat del telefono (Elena, Dario, Rosa, Livia, zio Claudio, la presenza), il prologo (lettera del notaio e colloquio: `prologo.js` traduce la frase prima di batterla a macchina), incursioni, ultima porta e finali, «Ti tengo compagnia» (Jeshka e Luca), i pensieri, le capitali con i pensieri dei tratti e le anomalie, la barra di confidenza e i gusti. Circa 2.250 frasi in più in `lingue/en.js` e `lingue/pt.js`, trama invariata.
- **Da fare per Luca**: rileggere le traduzioni della storia (sono mie, fedeli all'italiano; i blocchi sono segnati «v0.243, terza fase» in fondo ai due file). Nomi di strade e di locali lasciati come sono.
- Restano in italiano: la radio che disturba, i nomi dei pezzi con la marca, le frasi a caso dei baristi e qualche frase composta a pezzi.
- Provato: 552 test verdi, nel browser in portoghese e in inglese prologo (lettera e notaio), notifica e conversazione di Elena con barra di confidenza; nessun errore in console. **Non provato**: le incursioni e i finali a schermo, sul PC vero e al telefono vero.

## 05/12/2026 · proprietario (Nico) · v0.242 (**Lingue: seconda fase, telefono e missioni**)
- Chiesto da Nico: seconda fase delle traduzioni. In inglese e portoghese adesso ci sono anche il telefono con tutte le app, le missioni e i lavori, il viaggio (autostoppisti, bisogni e bagno, consegne, eventi strani), polizia e multe, forature e cambio gomma, pompa, lavaggio, compressore e bar, gratta e vinci, Autosalone, sfascio e Casinò: circa 1.100 frasi in più in `lingue/en.js` e `lingue/pt.js`.
- `lingua.js`: un `{t}` in fondo alla frase può essere vuoto (frasi come «danni al 14 %» che a volte hanno un pezzo in più) e un filtro rapido salta le frasi che non possono combaciare.
- Restano in italiano: storia e chat (terza fase, le traduco io e le rilegge Luca), la lettera del notaio, la radio che disturba, i nomi dei pezzi con la marca (scelta della prima fase) e qualche frase composta a pezzi.
- Provato: 552 test verdi, giro nel browser in portoghese e in inglese (telefono, app, Autosalone, sfascio, Casinò, benzinaio) con le frasi rimaste raccolte e aggiunte; nessun errore in console. **Non provato**: sul PC vero e al telefono vero; i testi del Casinò dentro la sala (solo il pannello).

## 05/12/2026 · proprietario (Nico) · v0.241 (**Lingue: inglese e portoghese, prima fase**)
- Chiesto da Nico: scegliere la lingua all'avvio. Alla prima apertura una schermata con Italiano, English, Português (portoghese del Brasile); si cambia dal pulsante ◍ in basso nel titolo o da Impostazioni → Grafica → Lingua (ricarica la pagina). In italiano non cambia niente.
- Come funziona: `lingua.js` (subito dopo `leggero.js`, prima della sigla) traduce le scritte della pagina, i fumetti e le scritte a pixel cercando la frase italiana in `lingue/en.js` e `lingue/pt.js` (circa 1.260 frasi: `{0}` = i numeri della frase, `{t}` = un testo che si traduce a sua volta). Quello che manca resta in italiano. Prova: `node strumenti/prova.js --lingua en ... raccolte:file.json` salva le frasi rimaste in italiano.
- Fatto oggi: titolo, menu e impostazioni, quadro, avvisi, officina di Luca (pezzi, swap, suoni, fiamme), locali e scritte degli interni. **Prossime fasi**: telefono e missioni, poi storia e chat (le traduco io, senza cambiare la trama; le rilegge Luca). Restano in italiano anche le frasi a caso dei baristi e le schede tecniche di alcune auto.
- Provato: 552 test verdi (nuovo `test/lingua.test.js`), foto in inglese e portoghese (scelta della lingua, titolo, menu, Da Luca Tuning, bar), nessun errore in console. **Non provato**: sul PC vero; la sigla col primo avvio (nelle prove automatiche sigla e scelta non compaiono).

## 05/12/2026 · proprietario (Nico) · v0.240 (**Street Racing di serie**)
- Deciso da Nico: Racing pixel non piace come stile di serie. Ora di serie è **Street Racing** (`premium.js`: `nr_stile` vuoto = street, `'pixel'` = Racing pixel); Racing pixel resta sceglibile in Impostazioni → Grafica → Interfaccia. Chi lo aveva perché era di serie torna a Street Racing.
- Provato: 550 test verdi, foto a 1920×1080 (strada, menu, Da Luca Tuning), cambio stile avanti e indietro, nessun errore in console.

## 05/12/2026 · proprietario (Nico) · v0.239 (**Caratteri leggibili nel Racing pixel**, punto 48)
- Pixelify Sans ha la C quasi chiusa (sembra una O), la Z come un 2 e il € come un 8: nei pannelli usciva «DA LUOA TUNING», «OASINÒ MEƧƧANOTTE», «Oilindrata». Ora titoli e pulsanti sono in **Silkscreen** normale (il grassetto mandava tutto a capo) senza spaziatura extra, e le frasi, i paragrafi e i nomi dei pezzi dell'officina in **Barlow Semi Condensed** (`pixel.css`, `menu_pixel.css`: variabili `--px-f-title`, `--px-f-text`, `--px-w-title`; `interfaccia_stili.css` per il carattere scelto nel menu). Il marchio NIGHT RUN resta in Pixelify.
- Provato: 550 test verdi, foto a 1920×1080 (strada, menu, Da Luca Tuning, Casinò, benzinaio) e al telefono in orizzontale (bar), nessun errore in console. **Non provato**: sul PC vero, e le schermate meno battute (telefono interno, valigette, casinò in sala) solo di passaggio.

## 04/12/2026 · proprietario (Nico) · v0.238 (**Menu di pausa**)
- Tolto il selettore della carrozzeria da Partita. Mappa del mondo, Schermo intero, Foto e Replay vanno in Impostazioni → Tasti e mostrano le assegnazioni attive.
- Come si gioca e Aggiornamenti hanno una voce ciascuno nel menu laterale. Il programma Windows conserva il controllo degli aggiornamenti, mentre la versione web mostra il collegamento alle versioni pubblicate.
- Il font scelto in Impostazioni → Grafica viene ricordato e si applica ai menu, al telefono, all’HUD e ai dati del quadro, mantenendo il marchio Night Run.

## 03/12/2026 · proprietario (Nico) · v0.237 (**Garage Notturno**)
- Menu di pausa con profilo completo dell'auto, scena del garage, modalità e salvataggi riordinati e statistiche espandibili. Le pagine condividono la navigazione a icone e le testate illustrate. Nel Bagagliaio gli oggetti occupati si leggono per riga, con peso e capacità.

## 02/12/2026 · cognato (Luca) · v0.236 (**Inseguimenti col ritmo**)
- Luca: «con una macchina lenta la volante mi supera, mi fa da tappo e prima o poi mi prende; con una potente basta tenere giù il gas». Prima il tappo era una fase che copiava ogni tuo cambio di corsia, ripetuta da tutte le volanti a turno: contava solo la velocità.
- **Mossa con inizio e fine** (`polizia.js`, `polChase`): pressione da dietro (`segue`) e tentativo da davanti: `avvicina` → `preavviso` (~1 s, frecce + luce freno + corsia evidenziata sul radar) → `azione` (~2 s, resta nella corsia scelta, non ti copia) → `chiusa` → **recupero condiviso** 5-10 s (`ep.rec`) in cui nessun'altra volante rifà il tappo (rinforzi compresi). Parte solo con un varco vero e una risposta praticabile: il traffico civile conta (`varco`, `scappatoia`), se il varco si chiude la mossa si annulla (`tentAnnulla`). Il posto di blocco già previsto dal gioco resta una cosa separata.
- **Fine della fase attiva**: il vantaggio (`ep.van`) nasce da tentativi falliti o distanza tenuta, non dal tempo (zigzag a vuoto = niente) e porta alla **ricerca** (`polRicerca`: volanti `perso`, `ep.grazia` senza rinforzi, rinforzi solo da lontano). Seminato ≠ non più ricercato: restano locali e posti di blocco.
- **Sconfitta leggibile**: rallentare non basta. La presa (`polPresa`) vuole pressione effettiva nella finestra di blocco (`pol.presaK`, barra PRESA sul radar, cala in fretta se il blocco si rompe), oppure fermo con la volante addosso. Una sola multa per episodio (`ep.multato`).
- Tutti i numeri in `POL.ins`. `radar.js`: banda rossa lampeggiante sulla corsia puntata e scritte BLOCCO · CORSIA n, PRESA n % · ESCI!, RICERCA, RICERCATO. Test: `test/inseguimento.test.js` (11, con tre auto vere panda/golf/supra, tre stili gas/bravo/errore, 1 e 3 volanti, strada libera e fitta; `TABELLA=1` stampa gli esiti) e `test/polizia.test.js` (test 5 e 6 riscritti: non premiano più solo la velocità).
- **Provato**: 551 test (550 verdi, 1 saltato), foto a 1920×1080 del radar, nessun errore in console. **Non provato**: la sensazione a 60 fps e con un volante vero. **Aperto**: in traffico fitto con solo gas una macchina bloccata dietro un civile lento resta in pressione per minuti senza mosse (voluto: niente blocco senza via d'uscita); da tarare coi playtest (`POL.ins`).

## 02/12/2026 · cognato (Luca) · v0.235 (**Insegna di Luca: 1998**)
- Luca: nel sottotitolo dell'insegna interna «2003» diventa «1998» (`interni_hd.js`, `S.nSub`). Nient'altro cambia.

## 02/12/2026 · cognato (Luca) · v0.234 (**Da Luca Tuning: un solo LUCA, nell'insegna, più premium**)
- Luca: «un Luca voglio, solo nell'insegna; rivedila, più curata, con qualche neon, premium». Tolto il nome dal **bancone** (la scritta stampata), dal **coperchio del motore** (ora una doppia fascia da corsa) e dal **cartello dei dati** (ora solo «BANCO PROVA»). Resta nell'insegna interna e sulla facciata esterna del locale.
- **Insegna** (`interni_hd.js`, `SH.ins` ora 248 × 42): pannello nero lucido con riflessi diagonali e viti agli angoli, lampadine che corrono, **cornice di neon** azzurra con gli angoli smussati rosa (pulsa piano), **doppie freccette** ai lati che si inseguono (azzurro e rosa, specchiate a destra), **LUCA** ambra e **GARAGE** arancio a tubo con alone morbido (GARAGE ogni tanto sfarfalla), linea rosa con i rombi sotto la scritta e sottotitolo «TUNING · PERFORMANCE · 2003» con due lineette di neon. Tutto in cache (`neonTubo`, `neonTxt`, `neonTela`): in dyn solo `drawImage`. Striscione degli sponsor e poster spostati un po' più in basso (y 50 e 48).
- Provato: 539 test verdi (v. sotto), foto a 1920×1080, nessun errore in console, ~640 comandi di disegno a fotogramma (tetto 2.600). **Non provato**: 60 fps sul PC.

## 02/12/2026 · cognato (Luca) · v0.233 (**Da Luca Tuning: motore, banco e scaffale rifatti**)
- Luca: sotto il ponte solo un motore e il banco degli attrezzi rosso (più curati); la gru col motore a destra e il banco con i cassetti a sinistra restano, ma turbo rifatto e un bel filtro dell’aria a cono; sullo scaffale bombolette, una latta d’olio e cose che si capiscano, niente cerchi e quadrati.
- **Sotto il ponte** (`interni_hd.js`): tolto il quattro cilindri blu col bancale. Il **V8 rosso** (`motoreV8`) ha coppa con le alette, blocco con tappi d’ottone, testate, collettori con le sfumature del calore, coperchio punterie con la scritta LUCA e i bulloni, collettore d’aspirazione lucido col rail oro e il corpo farfallato, manicotto blu, pulegge con la cinghia, alternatore, filtro dell’olio, campana e motorino; il **cavalletto** ha traversa, montante e piastrone imbullonati, tre ruote. Il **cassettone** (`cassettone`) ha carrello a cinque cassetti e cassetta a due, maniglie cromate, serratura, un cassetto aperto con le chiavi a bussola, adesivi, maniglia di spinta e sopra chiavi, martello e una bomboletta.
- **Banco**: piano di legno con assi e macchie, cassetti d’acciaio con maniglie cromate, serratura e etichette; sopra un **turbo** di profilo rifatto (`turbo2`: compressore lucidato col manicotto blu, cartuccia con la treccia dell’olio, turbina scura che brilla, wastegate), un **filtro a cono** blu pieghettato col collo cromato (`filtroCono`), la valvola di sfiato con la tromba (`bov`) e la centralina con il cablaggio (`centralina`).
- **Scaffale** (a tre ripiani: il pavimento comincia a y 240): bombolette spray (VD 44, SVITA, GRASSO, FRENI, CATENA: nomi inventati, `bomboletta`), latta d’olio, flacone 5W30, antigelo, tanica rossa, pistola del grasso e oliatore a pompa. Luca è spostato un po’ a destra (156).
- Provato: 539 test verdi, foto a 1920×1080, nessun errore in console, ~600 comandi di disegno a fotogramma (tetto 2.600). **Non provato**: 60 fps sul PC.

## 02/12/2026 · cognato (Luca) · v0.232 (**Da Luca Tuning: un’officina vera, LUCA GARAGE**)
- Luca: «vorrei che sembrasse una vera officina con motori in giro, attrezzi e un’atmosfera da negozio tuning anni 2000; metti ben in vista Luca Garage come insegna e anche il cartello coi dati auto». Rifatta la scena interna `HD.shop` di `interni_hd.js` (a computer si vede x 57-531: le cose importanti stanno lì).
- **Insegna**: pannello con cornice di metallo e lampadine che corrono, **LUCA** ambra e **GARAGE** arancio (ogni tanto sfarfalla) in neon grande (scala 2,8), riga azzurra «TUNING · TURBO · SCARICHI» sotto; striscione rosso degli sponsor con bordo a scacchi (nessun marchio vero), poster al tramonto, neon BOOST rosa. Anche la **facciata** (`locali2d.js`, `lcGarage`) dice LUCA GARAGE in neon grande (scala 3) con la riga azzurra, al posto di «DA LUCA TUNING»; il nome del locale nel pannello e nelle tappe non cambia.
- **Cartello dei dati** (banco prova) in alto a sinistra, 140 × 112 unità invece del riquadro piccolo: nome dell’auto, CV in grande con i giri, Nm, limitatore, turbo, kg e kg/CV, 400 m, curve di CV e Nm; sopra un pezzo le differenze verde/rosso come prima (`NightOfficina.anteprima`). Si disegna in una tela e si rifà solo quando cambiano i numeri.
- **Officina**: V8 sul cavalletto e quattro cilindri col turbo su un bancale sotto il ponte, cassettone rosso con gli adesivi, motore viola e oro appeso alla gru che dondola (braccio blu, pistone), banco con turbo, testata e scatole, scaffale con olio e cerchi, pile di gomme, fusto, righe gialle e macchie d’olio sul pavimento, caditoia, orologio, luce viola e azzurra sotto il telaio. Il punto toccabile «Swap motore» è sulla gru.
- Provato: 539 test verdi, foto a 1920×1080 dentro e fuori, nessun errore in console, ~500 comandi di disegno a fotogramma (tetto 2.600). **Non provato**: a 60 fps sul PC, il telefono in orizzontale (la foto verticale è coperta da «Gira il telefono»). Manopole: `SH` (posizione di cartello e insegna) e `motoreV`, `cassettone`, `pila` in `interni_hd.js`.

## 02/12/2026 · cognato (Luca) · v0.232 (**Punto Brasil da valigetta, valigette nuove**)
- Fatto: la **Punto 75 Brasil** non si vende più (niente salone, usato, sfascio): esce solo dal **leggendario** delle valigette (`CASE_BRASIL` 0,3, molto più facile della slitta; se ce l'hai già esce un'altra auto). Nel traffico di Rio resta. Al salone c'è la **Punto 75 di serie**, ora **rossa**, senza livrea (`img/punto1*.png` ricolorati con la maschera della vernice, in tutte e due le risoluzioni; vale anche nel traffico).
- Fatto: **valigette ridisegnate** (`drawCase`) nello stile del gioco: filo di neon del colore del livello (arancio, azzurro, oro), alone sotto come i sottoscocca di Russian Kùstòm, targa NR, fascia gialla e nera di pericolo, rivetti, piedini, bandierina a scacchi sul coperchio, texture diversa (pelle bulinata, alluminio zigrinato, carbonio); le schede del negozio hanno il bordo al neon. Test: `test/valigette.test.js`.
- Aperto: guardare la scena d'apertura e le schede nel telefono sul PC; il rosso della Punto è un ricolore a codice, se Nico la vuole di un altro rosso si cambia in `img/punto1*.png`.

## 02/12/2026 · cognato (Luca) · v0.231 (**Peugeot 106 Rallye 1.3**)
- Prima serie dal disegno fornito, con interasse di 2,385 m, pneumatici 175/60 R14, ruote animate e maschera vernice separata dalla livrea. Terminale singolo, dischi anteriori e tamburi posteriori. In vendita a € 8.500 dal km 25 nella categoria Sportive e presente nel traffico.
- TU2J2 aspirato con 98 CV a 7200 giri e 106 Nm a 5400. Cambio MA e finale 59/13 dalla [fiche FIA 5505](https://historicdb.fia.com/node/320550); misure, assetto e prestazioni stradali dal [Club Storico Peugeot](https://www.clubstorico.it/la-peugeot-106-rallye-compie-30-anni/).
- Su asfalto asciutto, con cambiate vicino al limitatore, il simulatore misura 9,57 s nello 0–100 km/h, 17,14 s sui 400 m e 191,0 km/h di punta. L’assetto usa il modello di trasferimento di carico e beccheggio del gioco, tarato per la Rallye.

## 02/12/2026 · cognato (Luca) · v0.230 (**fiamme più corte e più varie**)
- Luca: le fiamme erano troppo lunghe quasi ovunque (rally, drift, drag e Lanciafiamme arrivavano a 150-230 unità, il Borbottio a ~45). Il metro è ora il **Borbottio dello stile Strada** (`FIAMMA_REF` = 45 unità, 30 = un metro, a misura 1): ogni carattere ha il suo tetto (`FIAMMA_LUNG`, tutti ≤ 1,15 volte il Borbottio) e solo il **Lanciafiamme** (Show, carattere `drago`) arriva al triplo (135) e non oltre. Misurato su 400 scene per kit e momento: prima la lunghezza media dei kit grossi era 60-126 (massimo 150-230), ora 22-35 (massimo ~48); il Lanciafiamme da media 90-117 e massimo 233 a media 55-72 e massimo 126; il Borbottio quasi com'era (massimo da 55 a ~41, media invariata).
- **Forma al posto della lunghezza**: ogni scena può essere aderente al tubo (si stacca tardi e sale poco), normale o slanciata (`FIAMMA_ZL`); a volte lancia tanti pezzi incandescenti (grumi e scintille), a volte pochi o nessuno; le varianti a colpo singolo hanno spesso una seconda lingua più corta e storta (`FIAMMA_RICCA`, `FIAMMA_COLPO_SOLO`). La misura del tipo e la forza dell'evento contano a potenza 0,75 (prima stiravano la fiamma fino a 1,6 volte). L'ossidrica è passata da max ~76 a ~50; l'allungamento col vento della corsa da +30 % a +12 % (così strada e officina si assomigliano); l'anteprima di Luca mostra intero il Lanciafiamme (×0,55) e gli altri a misura piena. Testi dei kit senza «un metro e passa».
- Provato: 539 test verdi (nuovi: tetto per carattere e forma delle scene), disegno vero di `fiamme2d.js` in un foglio di confronto (una riga per kit, 3 scene × 2 istanti). **Non provato**: a 60 fps sul PC in guida vera, ad occhio sulla strada e sui rulli. Le scene di nitro e Lanciafiamme restano le più grosse: se servono ritocchi, le manopole sono `FIAMMA_LUNG`, `FIAMMA_LK` e `FIAMMA_ZL` in `fiamme.js`.
- «Lunga» (×1,3, regolazione per auto) si applica ancora sopra: sul Lanciafiamme porta a ~3,9 volte il Borbottio. Da decidere se il tetto deve valere anche per quella.

## 01/12/2026 · cognato (Luca) · v0.229 (**reel «garage»: tutte le auto in sequenza**)
- Luca: un reel con tutte le auto una dopo l'altra, stile Need for Speed Underground 2 / Heat, una in evidenza per un paio di secondi in un luogo apposta, poi la prossima che «gira»; senza autobus, furgone, ambulanza, carro attrezzi; premium, tanti effetti; senza repo e senza «prova gratis». Fatto con il gioco vero (32 riprese di 2,8 s a 30 fps, fisica vera, ognuna nella sua città: Tokyo, Roma, Parigi, Londra, Berlino, Stoccolma, Praga, Vienna, Atene, Lisbona, Madrid, Hakone, San Gimignano, Positano, Rio, Washington, Route 66 e la campagna) con `strumenti/reel/garage.js` (derivato da `riprese.js`, ordine e testi in `garage_dati.json`; CV, Nm e kg dalle schede del gioco).
- **Montaggio** (`garage_card.js`, `garage_titoli.js`, `garage.py`): 69 s = 144 tempi a 125 BPM (apertura 8 tempi con logo e contatore fino a 32, 32 auto da 4 tempi l'una = 1,92 s, chiusura 8 tempi con la griglia di tutte le auto); per ogni auto la scheda animata (marca su nastro giallo, nome stencil che sale lettera per lettera con sbavatura, luogo, frase in inglese con la riga italiana piccola, tre barre CV · Nm · kg che si riempiono con il numero che sale, scheda tecnica), colpo di zoom a ogni tempo di musica, bagliore, righe di velocità, passaggio con rotazione a scatto (whip spin con sfocatura radiale e sbavatura rosso-blu) a ogni cambio. Ordine dalla più piccola (Panda 1000 Fire, 45 CV) alla più grossa, **finale con la Supra a Tokyo**; la Datsun di Babbo Natale è la 27ª con «solo valigetta leggendaria».
- **Audio** (`garage_audio.py`): `audio/house/midnight_redline.mp3` (del proprietario, vedi LICENZE.md) tagliata a battute (salita, parte forte A di 15 battute, parte forte B di 17, chiusura) con il drop al primo tempo della prima auto, il motore vero di ogni auto sotto la sua scheda (`teaser_audio.mjs`), un «whoosh» a ogni passaggio, i colpi del logo e di «32 CARS.»; −13,9 LUFS, picco −0,6 dBFS. Uscita `night_run_garage.mp4`, 1080 × 1920, 69,1 s, 89 MB (H.264 10 Mbit/s, AAC).
- **Regole rispettate**: inglese grande e italiano piccolo; niente «gratis»/«free», niente indirizzo del repository, in chiusura «NIGHT RUN · IN DEVELOPMENT» e «in fase di sviluppo»; il Doblò (furgone nell'aspetto) è fuori come i veicoli commerciali. Non provato: come Instagram comprime il file, l'ascolto sulle casse del telefono (si controllano solo livelli e punti dei tagli, non l'orecchio).
- Per rifarlo (altre auto, altri testi, nuova patch): `strumenti/reel/LEGGIMI.md`, sezione «Reel garage». I video non vanno nel repository.

## 30/11/2026 · cognato (Luca) · v0.228 (**niente indirizzo del repository nei video**)
- Luca: nei video non deve comparire il repository (e quindi non lo si indicizza). Tolto l'indirizzo dal piede dei lampi (`flash03_testo.js`) e del trailer (`trailer03_testo.js`: resta solo «IN DEVELOPMENT» / «IN FASE DI SVILUPPO»); rifatti i tre lampi da 0,3 s. Regola per i prossimi testi di marketing: **mai «gratis»/«free» e mai l'indirizzo del repository**, finché Nico e Luca non decidono altro.

## 30/11/2026 · cognato (Luca) · v0.227 (**niente «gratis» nei video**)
- Luca: i video vanno bene, ma non si deve dire che si può giocare gratis; si dice che è in fase di sviluppo. Cambiato in `flash03_testo.js` (piede: «NIGHT RUN · IN DEVELOPMENT» e «in fase di sviluppo») e in `trailer03_testo.js` (indirizzo con «IN DEVELOPMENT» / «IN SVILUPPO»); rifatti i tre lampi da 0,3 s (`flash_limiter`, `flash_neon`, `flash_flame`), stessi fotogrammi, durata sempre 0,3 s. Regola per i prossimi testi di marketing: **mai «gratis»/«free»**, finché Nico e Luca non decidono altro.

## 30/11/2026 · cognato (Luca) · v0.226 (**lampi da 0,3 secondi**)
- Luca: «deve essere proprio un flash», 3 decimi di secondo, non 10 ripetizioni. Il montaggio vecchio (v0.221, cella da 0,3 s ripetuta 10 volte per i 3 s minimi di Instagram) resta, ma i video nuovi durano **esattamente 0,3 s** (18 fotogrammi a 60 fps, un solo colpo, `--ripeti` di `flash03.py` per allungarli). Inglese grande (lingua principale) e italiano piccolo sotto, in pixel come il gioco.
- Tre lampi, tutti dal gioco vero (`trailer03.js`): **limitatore** (Supra col tipo «Ritmo da drift» blu, gas a fondo, quattro fiammate in 0,3 s e una barra dei giri a tacche che sale al rosso e rimbalza a ogni taglio: il ratatata; «IT SPITS FIRE / il limitatore sputa fuoco»), **neon di Russian Kùstòm** (la scocca è buia per 6 fotogrammi, poi il neon viola si accende e la scena vira al viola; «NEON MOD / nuova modifica: neon sotto la scocca»), **fiamme** (la fiammata del rilascio, «21 FLAME TYPES»). Sopra le scritte il gioco in un quadrato con bordo a scacchi, colpo di zoom, sbavatura rosso-blu, scossa, righe di velocità; niente lampi bianchi a schermo intero.
- Nuove opzioni di `trailer03.js`: `--limiter 1` (gas sempre a fondo: i tagli del limitatore sono la fiammata, `lim` e `cut` nei dati per fotogramma) e `--neon '#b07bff' --neonon 30` (colore del neon e fotogramma in cui si accende; il gioco rimette l'estetica ogni tanto, il neon resta). Guida in `strumenti/reel/LEGGIMI.md`. Non provato: come Instagram tratta un video da 0,3 s (i Reels vogliono almeno 3 s: serve `--ripeti 10`, oppure Storie e annunci).

## 30/11/2026 · cognato (Luca) · v0.225 (**trailer da 0,3 secondi per Instagram**)
- Luca: un video da 0,3 s da spammare a nastro, con 2-3 righe in italiano e in inglese, una novità della patch e qualcosa di figo nello sfondo. Fatto con il gioco vero, non con un montaggio finto: `trailer03.js` (derivato da `riprese.js`: tempo finto del browser a 60 fps, canvas senza interfaccia) fa la fiammata di una Supra rossa col kit Gruppo B blu su Tokyo di notte (rilascio dal pedale con gli eventi di after-fire v0.209: «PAM!» e «PSSSH!» sono i fumetti veri del gioco); `trailer03_testo.js` disegna le scritte coi caratteri a pixel del gioco; `trailer03.py` monta la cella da 18 fotogrammi (colpo di zoom, sbavatura rosso-blu, scossa e righe di velocità che si spengono in 0,3 s, fondo sfocato dello stesso fotogramma) e la ripete.
- **Perché 10 ripetizioni**: Instagram Reels non accetta meno di 3 s, e in 0,3 s non si leggerebbero tre righe: 10 × 0,3 s = 3 s, con la scritta ferma e il colpo che si ripete a 3,3 Hz. Escono `night_run_0-3s_it.mp4` e `_en.mp4` (1080 × 1920, 60 fps, ~7,6 MB, senza suono: si mette il sonoro di tendenza di Instagram) e le celle da 0,3 s `cella_it.mp4` e `cella_en.mp4`, che si ripetono senza stacchi. Niente lampi bianchi a schermo intero (a 3,3 ripetizioni al secondo darebbero fastidio): bagliore morbido e poco intenso.
- Testi (in `TESTI` di `trailer03_testo.js`): gancio «È UN GIOCO NEL BROWSER?!» / «THIS RUNS IN A BROWSER?!», etichetta NUOVA PATCH · v0.213, «21 TIPI DI FIAMME ALLO SCARICO · Drift, rally, drag, V8, supercar: ogni auto spara a modo suo», «GRATIS · akaoni97.github.io/Night_Run». Da cambiare a ogni patch. I video non vanno nel repository. Non provato: come li comprime Instagram.

## 29/11/2026 · cognato (Luca) · v0.224 (**riquadri in alto a sinistra in ordine**)
- Luca (screenshot dal PC): le due finestre a sinistra erano sovrapposte, i pulsanti coprivano la riga dei bisogni del riquadro del viaggio. Causa trovata misurando i riquadri nel browser: `.dash` di base è `position: absolute; left: 12px; bottom: 72px`, e dentro `.hud-col` (la colonna di `menu.js`) la regola `.hud-col > .dash { position: relative }` ereditava quei valori: il relative spostava i pulsanti **su di 72 px e a destra di 12**, sopra il riquadro. Corretto in `index.html` con `left: 0; top: auto; bottom: auto`.
- In più le tessere del riquadro (ora, si sblocca, prossimo lavoro, bisogni) avevano larghezze diverse (260 e 283 px) e i sei bisogni uscivano dal bordo: ora la griglia è a una colonna `minmax(0, 1fr)`, tutte le tessere larghe uguali e i bisogni dividono la riga (`flex: 1 1 0`). Aspetto di Nico (v0.211 Racing pixel) invariato: stessi colori, cornici e caratteri.
- Provato a 1920×1080 e 1280×720 (anche col quadro J acceso): la colonna è in fila (riquadro, poi pulsanti, 8 px di distanza) con gli stessi bordi a sinistra e a destra; nessun errore in console; suite 522 su 522. Non provato: telefono (al tocco la colonna non esiste, `html.tdash`) e un monitor con altro scaling.

## 29/11/2026 · cognato (Luca) · v0.223 (**fascicolo delle fiamme**)
- Luca: non c'era una cartella delle fiamme, si ripartiva ogni volta dai file sparsi. Adesso c'è `docs/fiamme/`: `README.md` (indice e regole di lavoro), `MAPPA.md` (file, flusso dell'evento dalla fisica a schermo e audio, stato salvato, dove si tara), `STORIA.md` (cronologia v0.44-v0.209 con decisioni e cose scoperte provando), `APERTI.md` (da provare, approssimato, aperto, da decidere con Nico, idee: **si aggiorna a ogni intervento**), `PROVE.md` (test, telemetria, CSV, strumenti, cosa controllare), `ricerca_v0207/` (il pacchetto «Fiamme Research» com'era, con prototipo, 16 test e log; il file unico `MEGA_DOCUMENTO` non c'è, ripete i sei documenti).
- `AGENTS.md` ha una riga in testa che manda lì chi lavora sulle fiamme; `docs/README.md` elenca la cartella. Nessun cambio al gioco. Verificato: i 16 test del prototipo passano anche dalla nuova posizione.
## 30/11/2026 · proprietario (Nico) · v0.222 (**Fiat Punto 75 Brasil**)
- Auto nuova dal disegno di Nico (zip con un PNG già trasparente; `sfondo_via.py` si mangiava il contorno nero, quindi usato l'originale ripulito dei pixel quasi trasparenti ai bordi): id `puntobr`, sprite e misura HD con `disegni_hd.py`, ruota ritagliata dal disegno (pinza gialla tolta: girerebbe col cerchio), maschera della vernice **solo sul verde** (cambiando colore la bandiera resta), nitidezza ripassata.
- Dati: base Punto 75 (passo 2,45, cambio 5 marce vero, finale 3,733) con preparazione **inventata** alla brasiliana: 1.2 Fire 8V a etanolo 84 CV a 6.300 e 112 Nm a 4.300, limitatore 6.900, 880 kg, 195/50 R15, assetto basso (baricentro 0,50), freni un po' migliori, due posti (roll-bar e casse dietro), categoria piccola sportiva, famiglia di suono sportiva, pezzi suoi in `schede.js` (Ponteira, Escape direto, camme «rua»/«arrancada», reparto Etanolo). Salone dal km 35 a € 9.500; traffico quasi solo a Rio (`mix: { puntobr: 500 }` del luogo).
- Controllato come chiesto da Nico: **scarico** sotto il paraurti dietro (`ex` [4, 65], foglio di `strumenti/scarichi.js`), **pilota** nel finestrino davanti (`WIN` [76, 104, 16, 33], foto a Rio), **fisica**: 0-100 in 10,6 s, 400 m in 17,7 s, 172 km/h (la Punto 75 di serie nel gioco: 11,9 s e 168). 537 test, prova di fumo.

## 30/11/2026 · proprietario (Nico) · v0.221 (**Rio de Janeiro**)
- Nico vuole il Brasile per una Fiat brasiliana che darà lui: **Rio de Janeiro** è la tredicesima capitale, tra Atene e Washington (Atene → costa di Positano → **Rio al km 462** → Route 66 → Washington, che passa da 462 a 504). File nuovo `citta_rio.js`: tre quartieri (AVENIDA ATLANTICA, la favela **MORRO DA LUA** inventata, LAPA), la facciata `rio_favela` fatta a codice (case una sopra l'altra a mattoni o dipinte, lajes coi ferri, caixa d'água blu, parabole, bucato, fili del «gato», scale esterne, birosche con le insegne BAILE, BIROSCA, LAN HOUSE, MOTO TAXI), stili `rio_copacabana` e `rio_lapa`, monumenti `morro` (cresta di colline coperte di luci, dietro ogni tessera della favela), `paodeacucar`, `cristo`, `arcos`, oggetti `coqueiro`, `quiosque`, `orelhao`, `bandieraBR`, `poste`, `moto`, `carrinho`, `calcadao`, asfalto con la riga gialla. `capitali.js`: testo d'arrivo, cartelli e il pensiero del tratto Rio → Washington (**scritti da Claude: da rivedere**, la storia è di Nico); il pensiero di Atene ora esce prima di Rio. Mappa del diario per più di 12 capitali.
- Provato: 537 test (contano 13 capitali), prova di fumo, foto dei tre quartieri di notte e dei monumenti, arrivo (banner, avviso, cartelli). **Da sapere**: la statua del Cristo Redentore è protetta come immagine dall'Arcidiocesi di Rio, che ne chiede l'autorizzazione per usi commerciali: prima della vendita su Steam va verificato (voce in `SOSPESI.md`).

## 30/11/2026 · proprietario (Nico) · v0.220 (**fiamme con lo swap**)
- Nico non vedeva le fiamme sulla Twingo con lo swap del 2JZ. Trovato un difetto vero: con lo swap i pezzi del motore si chiamano «supra:decat», «supra:link»…, e `feTick` (`afterfire.js`) non li trovava nelle sue tabelle e li trattava come di serie (catalizzatore quasi chiuso, rimappatura senza forza). Ora conta l'id del pezzo; test nuovo in `test/afterfire.test.js` (537 test). Provato nel gioco: Twingo + 2JZ + scarico dritto + decat + pop & bang (o Link) + Fiammata grossa → fiamme a ogni rilascio. **Aperto**: con la stessa configurazione nella prova le fiamme uscivano anche prima; per capire cosa le ferma nella partita di Nico serve il «motivo» della telemetria (Sviluppatori → Fiamme) o lo stato della valvola SCARICO.

## 30/11/2026 · proprietario (Nico) · v0.219 (**entrata in officina**)
- Preparando il trailer «filmino» per Instagram (fuori dal repository) è venuto fuori che entrando da Da Luca Tuning (e da Nico) l'auto, mentre sfuma dentro il portone, diventava una **sagoma nera**: il contorno scuro (`heroOutline`, `pilota2d.js` e `nitido2d.js`) si disegnava pieno anche con l'auto trasparente. Ora il contorno non si disegna quando l'auto sfuma, e neanche il pilota (`entrata2d.js`). Provato: 536 test, prova di fumo, foto dell'entrata.

## 30/11/2026 · cognato (Luca) · v0.218 (**font e banner dell’interfaccia**)
- In Impostazioni → Grafica → Interfaccia, Street Premium e GT Notturno si aggiungono agli stili dei pannelli e degli avvisi. Per i caratteri si sceglie Del tema, Arcade, Street o GT Notturno. Le preferenze si salvano separatamente nel browser.

## 30/11/2026 · proprietario (Nico) · v0.217 (**gadget del concorso**)
- Grafiche per i premi del concorso, pronte per la stampa (300 dpi) in `marketing/gadget/` con le note per la stamperia (`LEGGIMI.md`): 8 carte delle auto col retro (63 × 88 mm con l'abbondanza; disegni del gioco con le ruote, scena notturna, dati veri, rarità dai CV), due spille da 30 mm (luna e chiave), portachiavi in acrilico, tre adesivi (logo, Casinò, SOLO AVANTI) e il deodorante per auto a forma di cartello. Si rifanno con `node strumenti/gadget.js`.
- Nico ha chiesto se si possono usare i nomi veri delle auto: sono marchi registrati, sui gadget **nomi inventati** (proposte in `GADGET_NOMI`, da approvare); nel gioco il rischio cresce quando si vende, prima di una vera uscita conviene passare a nomi inventati e sentire un avvocato dei marchi.
- **Più tardi, 30/11**: Nico mette **in pausa demo e marketing** (Luca non è convinto). Resta tutto pronto e fuori dal gioco: `strumenti/demo.js` + `demo.js` (il gioco completo non lo carica), `marketing/gadget/`. Voci 44, 45 e 46 di `SOSPESI.md` segnate IN PAUSA.

## 30/11/2026 · proprietario (Nico) · v0.216 (**demo pronta**)
- Per il concorso coi gadget serve un gioco da far provare: Nico ha deciso **demo fino al km 50, niente storia tranne il prologo**. `node strumenti/demo.js <cartella> --zip demo.zip` fa la copia (831 file, ~95 MB, sta nei limiti di itch.io): i file della storia e gli Sviluppatori **non ci sono proprio**, gli eventi strani sono vuoti, radio che disturba e «Quella dietro» spente. Al km 50 «Fine della demo» coi record e «Continua a girare» dal km 27. Guida per itch.io in `docs/DEMO.md`. `prova.js --radice` prova un'altra copia del gioco.
- **Da sapere**: il repository `Akaoni97/Night_Run` è **pubblico** e GitHub Pages è acceso: chi ha il link gioca già il gioco completo e può leggere la storia su GitHub. Renderlo privato vuole GitHub Pro per tenere Pages, e il programma per Windows non si aggiornerebbe più da solo senza ritocchi. Decide Nico.
- Provato: 536 test (2 nuovi), la demo nel browser (titolo e prologo, Casinò, menu senza Sviluppatori, telefono senza chat, km 50 e ritorno al 27, 30 s di guida), nessun errore.

## 30/11/2026 · proprietario (Nico) · v0.215 (**classifiche online pronte, da accendere**)
- Nico: online leggero, classifiche aperte a tutti (chi arriva più lontano, chi va più forte...); niente controlli sugli Sviluppatori perché la scheda sparirà all'uscita del gioco. Nuovo `classifiche.js` con quattro classifiche: più lontano, velocità massima, miglior 400 m, vincita più grossa al Casinò. Soprannome scelto dall'app **Classifiche** del telefono (niente email né account), record migliorati mandati da soli, posizione in classifica.
- Il servizio è **Supabase** (gratuito). **Serve Nico**: creare il progetto e mandare indirizzo e chiave «anon public» seguendo `docs/CLASSIFICHE.md` (5 minuti, incollare `strumenti/classifiche.sql`). Finché non c'è, l'app dice «non ancora collegata» e il gioco non chiama nessuno.
- Il database rifiuta i record impossibili e si può solo aggiungere e leggere. Il programma per Windows lascia passare solo `https://<progetto>.supabase.co/rest/v1/` (CSP e filtro delle richieste in `desktop/main.js`): va rifatto l'eseguibile perché valga lì.
- Provato: 534 test (3 nuovi), 25 test del programma per Windows, prova di fumo; nel browser contro un finto Supabase locale (invio, classifica, posizione) e la finestrella del soprannome (i tasti scritti non arrivano al gioco).

## 30/11/2026 · proprietario (Nico) · v0.214 (**Casinò Mezzanotte**)
- Nico: «per il casinò ti do carta bianca, basta che sia spettacolare». Nuova tappa `casino.js` al posto del **secondo motel** di ogni giro (primo al km 37,0; il primo motel resta, il sonno cala di 1 ogni 140 km). Bar e benzinai non toccati.
- **Fuori**: palazzo nero e oro, insegna CASINO a lampadine che corrono con la corona, MEZZANOTTE al neon rosa, slot gigante che fa 7 7 7, semi delle carte che si accendono, pensilina a lampadine, porte dorate, palme, tappeto rosso coi cordoni, due fari che spazzano il cielo. **Dentro**: slot che girano, lampadari, la Ruota della notte sul muro, la roulette in primo piano, il croupier in abito.
- **Sala a tutto schermo** («Entra in sala»): Slot Notte Jackpot (tre rulli coi simboli a pixel, leva, jackpot progressivo, suspense sull'ultimo rullo), Ruota della notte (40 spicchi, lancetta che sbatte sui pioli), roulette europea (piatto e pallina che girano al contrario, tavolo delle puntate, ultimi numeri), blackjack (croupier, carte che scivolano dallo sabot, raddoppio, 3 a 2). Fiche da € 5 a € 2.500; puntata massima che cresce coi km; mai a credito; monete che piovono, coriandoli, fuochi e JACKPOT!; suoni fatti a codice. Il banco vince sempre un po' (slot 95,6 %, ruota 97,5 %, roulette 97,3 %, blackjack ~99 %).
- Quattro traguardi (prima giocata, blackjack, € 10.000 in una giocata, jackpot). Il Casinò è anche nella prova di fumo e nel «Vai a» degli Sviluppatori.
- Provato: 531 test (6 nuovi), prova di fumo, foto della facciata di notte, dell'interno e di tutti e quattro i giochi a 1920×1080. **Aperto**: classifiche online (serve un servizio esterno: vedi la proposta in chat).

## 29/11/2026 · proprietario (Nico) · v0.213 (**menu rifatto in Racing pixel**)
- Nico ha mandato le foto delle pagine del menu dal programma per Windows (Impostazioni, Partita, Officina, Bagagliaio, Guida) e ha chiesto: «rifai completamente queste pagine, leggibili, premium, nello stile del gioco, icone, banner; sempre la possibilità di tornare indietro col tema». Le sue foto erano in Street Racing, una versione prima della v0.211.
- Nuovi `menu_pixel.css` (dopo `pixel.css`, regole solo sotto `:root.pixel:not(.classico) .gamemenu`) e `menu_pixel.js` (dopo `menu.js`). Cosa cambia:
  - un carattere solo per i testi (Pixelify Sans 15-17 px) e numeri su display (VT323);
  - intestazione con le strisce da corsa e lo stemma grande nel colore della scheda;
  - ogni riquadro ha un titolo a striscione con icona, bandiera a scacchi e dato in LCD;
  - sottoschede a linguetta con icona, che restano ferme in alto;
  - **ogni impostazione su una riga uguale** (icona, nome, tendina a pixel con la freccia gialla);
  - cursori a tacche col riempimento nel colore della scheda, interruttori ON/OFF, tasti in rilievo, caselle di spunta a pixel;
  - statistiche della Partita su display verdi con l'icona;
  - servizi dell'Officina con icona e barre a tacche;
  - caselle del bagagliaio da inventario, telemetria del Quadro su display;
  - salvataggi come cartucce, pagina Sviluppatori sistemata, barra di scorrimento a pixel.
- 30 icone nuove a pixel (10×10, come quelle di `premium.js`). Le icone sono `<mp-i>` e non `<i>`, perché `renderMaint` prende il primo `<i>` del riquadro per la barra.
- Il tema si cambia sempre da Impostazioni → Grafica → Interfaccia: con Street Racing e Classico il menu è identico a prima (foto di controllo).
- Provato: 525 test (2 nuovi in `test/menu_pixel.test.js`), prova di fumo, foto a 1920×1080, 1366×768 e telefono in orizzontale di tutte le schede e sottoschede. **Da vedere sul PC di Nico**: il programma per Windows prende queste novità con il prossimo aggiornamento.

## 29/11/2026 · proprietario (Nico) · v0.212 (**colonna dei comandi sotto la barra: corretta**)
- Nico ha mandato due foto (programma per Windows, 1920×1080, Windows al 125 %). La barra non copriva niente: la colonna in alto a sinistra era **scivolata in su**. Il riquadro del viaggio era sparito sopra e la prima fila di pulsanti era tagliata dal bordo della strada. In pratica un contenitore della strada (`.hud` o `.road`, `overflow: hidden`) era stato «scorso»: con `overflow: hidden` il browser lo può ancora scorrere, da codice o mettendo a fuoco un elemento.
- Corretto: `overflow: clip` su `.hud` e `html.game .road` (non si possono scorrere in nessun modo) e, come riserva, `menu.js` (`fermi()` in `cruscottoInAlto`) rimette a zero lo scorrimento di ogni contenitore della colonna appena succede e ogni 0,7 s.
- Provato: forzando lo scorrimento come prima la colonna si spostava di 150 px, ora resta al suo posto. 523 test (uno nuovo in `test/leggibilita.test.js`) e prova di fumo. **Aperto**: non ho trovato cosa faceva scorrere il contenitore sul PC di Nico. Se la colonna scivola ancora, serve una foto.

## 29/11/2026 · proprietario (Nico) · v0.211 (**interfaccia Racing pixel**)
- Nico: «rifacimento del layout, banner ecc! più racing pixel art». Nuovo stile di serie **Racing pixel** (`pixel.css` sopra `premium.css`, solo con `html.pixel`): pannelli scuri a dither con bordo nero e angoli a gradino, rilievo a pixel (luce sopra, ombra sotto), niente arrotondamenti né sfocature. Caratteri a pixel locali scaricati da Google Fonts (OFL, licenze in `vendor/fonts/licenze/`, impronte in `FONTI.md`, crediti e `LICENZE.md` aggiornati): Pixelify Sans (titoli), Silkscreen (etichette), VT323 (numeri da display).
- Rifatti: barra in alto con la bandiera a scacchi, soldi e ricercato su display LCD verdi, MENU arancio e pulsanti a tasto; riquadro del viaggio (ora in LCD), bisogni a tacche; tasti del cruscotto (arancio/verde/azzurro pieni quando attivi); barra delle tappe con la riga gialla; ENTRA che lampeggia; frecce, schermo intero, radio, contachilometri digitale (numeri LCD, giri a tacche, marcia arancio); avvisi con le strisce di pericolo; notifiche col tempo che scende a tacche; domanda in basso col bordo doppio; POLIZIA a lampeggianti; traguardo d'oro; prima guida; **banner di quartieri e capitali con la bandiera a scacchi sopra e sotto**; pannelli dei locali; menu a schede (numeri della partita in LCD); officina di Luca. Il radar disegna angoli vivi e VT323 con `html.pixel`.
- Impostazioni → Grafica → Interfaccia: **Racing pixel** (di serie) / Street Racing (`nr_stile = 'street'`) / Classico. Chi aveva Street Racing di serie passa a Racing pixel; lo può rimettere lì.
- Provato: 522 test (uno nuovo: regole sotto `:root.pixel:not(.classico)`, caratteri presenti, ordine dei fogli, tre scelte), prova di fumo, foto a 1366×768, 1920×1080, telefono in orizzontale; strada, banner, domanda, bar, menu, officina. Da vedere sul PC di Nico: gusto e leggibilità delle etichette a 10 px.

## 29/11/2026 · proprietario (Nico) · v0.210 (**barra in alto sopra i comandi: non riprodotta**)
- Nico: nel programma per Windows, sempre sulla strada, la barra in alto (NIGHT RUN, BAGAGLIAIO, TELEFONO) gli va sopra i pulsanti AUTO/TC/LAUNCH. Misurato barra e colonna dei comandi (`.hud-col`) a 15 misure del computer (anche quelle di Windows ingrandito al 125-200 %), schermo intero, stile Classico, quadranti vecchi, telefono verticale e orizzontale, e nel programma vero (Electron sotto Xvfb, copia del gioco di oggi, release 0.2.135 aggiornata): barra fino a y 50, colonna da y 68, mai sovrapposte. **Aperto**: serve lo screenshot di Nico (e la scala dello schermo di Windows).
- `strumenti/prova.js`: `--mob --vista 844x390` prova il telefono in orizzontale (prima `--mob` era sempre 390×844).

## 29/11/2026 · cognato (Luca) · v0.209 (**fiamme a eventi: quando escono davvero**)
- Luca ha fatto analizzare la v0.207 e un'ampia serie di fonti tecniche (pacchetto «Fiamme Research»: diagnosi, ricerca, prototipo, test): il problema non era la grafica, era **quando** partivano scoppi e fiammate, soprattutto mollando il gas ai medi giri (3.000-5.000 giri). Verificato sul codice: la fiammata al rilascio era armata su `sim.cut === 1`, che è il **DFCO** (taglio carburante in decelerazione: lì non entra benzina); suono, fiamma e lampo decidevano ognuno col suo orologio (conteggio dei botti del DSP, probabilità a ogni fotogramma). Qui c'è una sola decisione.
- **`afterfire.js`** (nuovo, puro, adattato dal prototipo ai dati veri del gioco): `feTick` riconosce il rilascio dal **pedale** (carico alto, poi pedale giù entro 0,9 s: fotografia di giri e carico in quell'istante), il taglio del limitatore dal **contatore** `sim.cutN` (uno per taglio, anche a 20 fps), la cambiata da `sim.shiftN` (con `shiftDownLast`/`shiftFlatLast`). Un evento esiste solo con una causa: centralina pop & bang (0,78) o rimappatura (0,42, `S.tune.ecu`), anti-lag (tipi rally, Gruppo B e Big turbo **col turbo**: il turbo da solo non lo è), taglio d'accensione (`limType` spark/stutter; il taglio benzina no), flat-shift vera, oppure un **tipo di Luca** (resta disponibile su qualunque benzina, anche di serie). Energia (udibile) e visibilità (fuori dal tubo) sono due cose: il catalizzatore (`oem` 0,06, `sport` 0,45, `tubolare` 0,7, `decat` 1) e lo scarico tolgono fuoco, non botto; il calore dello scarico ha inerzia (si scalda in ~3,5 s, si raffredda in ~11). Ogni evento ha **ID che non riparte mai**, orario di simulazione, forza, causa; periodo refrattario di 0,5 s tra due rilasci; valvola chiusa, motore spento e diesel (salvo Lanciafiamme) li annullano insieme alla coda.
- **Grafica e suono dallo stesso evento**: `index.html` costruisce l'`io` a ogni fotogramma, chiama `feTick`, **chiede il botto nell'istante dell'evento** (`popBus.askPop`) e passa l'anello degli ultimi 16 eventi alla strada (`vs.fev`, `vs.fnow`); `effetti2d.js` disegna una scena per evento (`feConsuma`: una volta sola, niente perdite a 20 fps, scarta quelli più vecchi di 0,6 s) con la misura data dalla forza; stesso per la scena dentro da Luca (`interni_hd.js`). Niente più `fkick`, `fsh`, fiamma-da-conteggio-botti né caso a ogni fotogramma quando il controllore è attivo; l'audio spento non impedisce la fiamma. Il DSP continua a fare da solo i suoi borbottii (solo suono: un botto può non avere fuoco). Il replay rivede le scene dal bagliore, come prima.
- **Conservato**: i 21 tipi con le loro miscele per momento, `pref`, scene e varianti (`fiammaTipo`, `fiammaCopione`), i colori, le lunghezze di Luca (v0.200), «Quando escono», i requisiti (turbo, 6 cilindri, diesel), gli acquisti e i salvataggi (nessuna migrazione: lo stato del controllore non si salva e riparte pulito a ogni cambio auto).
- **Prima/dopo, nel gioco vero** (E36, cambio manuale, rilascio a 4.100-4.400 giri, audio acceso): mappa pop & bang + decat + scarico da gara: **prima 5-9 scene per rilascio per 1,2-2,5 s; adesso 3 scene (forza 0,6 / 0,3 / 0,2) in 0,3-0,4 s**, a partire da 40-90 ms dopo il pedale e mentre il DFCO è in corso. E36 di serie: **0 eventi**, motivo nel registro `centralina_originale` (il DFCO c'era: 3 rilasci a 4.280-4.370 giri con `cut1 dfco:1`). Supra di serie: **prima 3 scene di borbottio, adesso 0** (non è più «armata» di default). Col tipo Flat-shift JDM su E36 di serie: flat-shift alla cambiata a 6.200 giri, 2 eventi al rilascio, uno per ogni taglio del limitatore. Conti 1:1:1: eventi = botti chiesti = scene disegnate, **persi 0**; fiamma dopo il botto ~8 ms (app, stesso ciclo), latenza audio del browser stimata 42 ms. Vecchio innesco con l'interruttore: nessun errore.
- **Sviluppatori → «Fiamme · eventi di after-fire»**: interruttore (`nr_fiamme_ev`, ricarica la pagina), telemetria ogni mezzo secondo (eventi, visibili, botti chiesti, disegnati, persi, fusi; ultimo evento con giri e forza; ultimo «no» col motivo; calore; ritardi; audio acceso o no) e «Copia il registro (CSV)» (una riga per evento o per rilascio senza fiamma: `t,car,id,kind,cause,rpm,strength,visible,reason,heat`; `nightRun.feTel().csv()` dalla console).
- **Cosa è fatto, cosa è approssimato, cosa è aperto** (come chiede il pacchetto). *Fatto*: il rilascio dal pedale, l'evento unico con ID, causa e catalizzatore, limitatore per taglio, flat-shift, 20/30/60 fps, blocco da 180 ms, valvola, diesel, cambio auto, telemetria, test. *Calibrazione approssimata* (parametri di gioco, non mappe vere, in `FE` di `afterfire.js`): le forze per centralina e catalizzatore, le soglie udibile 0,10 e visibile 0,21, tempi e numero dei colpi, calore con inerzia 3,5/11 s. *Aperto*: l'anti-lag come pezzo vero (adesso è dei tipi rally; un turbo con pop & bang spara come mappa pop); il bus audio unico (i borbottii e gli scoppi autonomi del DSP, e i campioni dei pezzi, restano a parte: due botti di fila uno del DSP e uno dell'evento sono possibili); calore da temperatura vera e usura; le due bocche dello scarico del tipo Supercar; la prova dell'orecchio e dei 60 fps sul tuo PC.
- Test: 25 nuovi in `test/afterfire.test.js` (16 puri come quelli del pacchetto adattati, più il registro, il refrattario, tutti gli id dei cataloghi, i contatori della fisica e **tre con la fisica vera**: l'E36 di serie ha DFCO ma niente fuoco, con la mappa pop le fiamme escono mentre il DFCO è in corso, il limitatore conta un evento per taglio e col taglio benzina nessuno). Suite completa 517 su 517.
## 29/11/2026 · proprietario (Nico) · v0.208 (**freni da Luca Tuning**)
- Nico: mancava un potenziamento dei freni. Nuovo reparto **Freni** comune a tutte le auto (`FRENI_LV`, `freniCat` in `tuning.js`; Supra, V40 e auto da disegno), nel gruppo «Ruote e telaio» dell'officina: Originale, Pastiglie sportive (€ 300), Kit sportivo 4 pistoncini (€ 1.400, 15 km), Impianto da gara 6 pistoncini (€ 3.200, 35 km), Carboceramici (€ 9.000, 70 km); prezzi e km scalati per auto come gli altri pezzi. Preparazioni della V40: Street pastiglie, Familiare cattiva kit sportivo, Drag 450 da gara.
- Fisica (`sim.js`, `tune.brakes`; di serie `{}` = tutto come prima): forza del pedale (`bk`), ripartizione, ABS più fine (`absK`, `absHi`), fading più tardi e più lento (`fade`, `span`), dischi che scaldano meno e si raffreddano prima (`cap`, `cool`), pastiglie da gara e carboceramici che da freddi mordono meno (`cold`).
- Misure (V40 100-0 a pedale pieno): serie 45,1 m, pastiglie 44,9, sportivo 44,5, gara 44,0, carbo 43,8 (il limite resta la gomma, come nella realtà); a metà pedale serie 71,8 m, sportivo 63,7; coi dischi a 580 °C quelli di serie si allungano di oltre il 12 %, quelli da gara no. Test in `test/freni.test.js` (4). Provato nel gioco: comprato e montato da Luca, salvato, la fisica lo riceve, nessun errore.
- Possibili passi dopo: kit ABS per le auto che non ce l'hanno, ripartitore regolabile, pinze colorate sul disegno.

## 29/11/2026 · proprietario (Nico) · v0.207 (**tutte le auto più nitide**)
- Nico: «fai così con tutte le auto». `strumenti/nitidezza.py` ripassa con una maschera di nitidezza leggera i disegni rimpiccioliti di auto, versioni tuning, camion e carro (carrozzeria e ruote, misura normale e densità doppia: 282 file; la Datsun era già fatta). Prima del filtro i pixel trasparenti prendono il colore del bordo, così niente aloni attorno alla sagoma; alfa e maschere della vernice uguali (ruote, scarichi, vetri, danni, kit si misurano come prima).
- Una volta sola per file: registro `img/nitidezza.json`; rilanciarlo non ritocca niente. Per le auto nuove va lanciato dopo `disegni_hd.py` (scritto in `PASSAGGIO.md`).
- Provato: 492 test, prova di fumo, E36 e Golf a 1080p in qualità alta senza errori. Supra (disegnata a codice) non toccata; la V40 sì (disegno del proprietario).

## 29/11/2026 · proprietario (Nico) · v0.206 (**Datsun di Babbo Natale più nitida**)
- Nico la vedeva con pochi dettagli: le foto mandate erano a 1280×720 e il browser di prova aveva abbassato da solo la densità (auto a mezza risoluzione). A 1080p con qualità alta il gioco usa già il disegno a densità doppia (350 px di larghezza, il massimo della scena a 720 righe: più di così servirebbe una scena più fitta per tutto il gioco).
- Il disegno originale ha dettaglio fino al singolo pixel su 1.774 px: rimpicciolito di 4,6 volte si impastava. `img/slitta*.png` (carrozzeria e ruota, due misure) ripassati con una maschera di nitidezza leggera (raggio 1, 90 % sull'HD): lucine, fiocco, maniglie, tondo di Babbo Natale e righe più netti, senza aloni. Maschera della vernice invariata.
- Per le prove delle foto: `js:NightPrest.set('densita','doppia')` prima, altrimenti il browser senza scheda video scende alla densità normale.

## 29/11/2026 · proprietario (Nico) · v0.205 (**l'auto di Babbo Natale è una Datsun 510 Station**)
- Nico: «sostituisci l'attuale con questa nuova versione». La slitta della v0.204 diventa la Datsun 510 Station natalizia del nuovo disegno (pacco sul portapacchi, lucine, ghirlanda, tondo di Babbo Natale; `img/slitta*.png` rifatti, ruota ritagliata dal disegno). L'id resta `slitta` (chi l'avesse già vinta ritrova questa).
- Dati veri della 510 station: L16 1.6 monoalbero con due SU, 96 CV a 5.600 e 136 Nm a 3.600, cambio a 4 marce (3,382 / 2,013 / 1,312 / 1,0, finale 3,889, 165/80 R13), trazione dietro, ~1.000 kg, passo 2,42 m, niente ABS; 0-100 in 11,4 s, 167 km/h. Categoria familiare, 4 posti, famiglia di suono sportiva. Pezzi in `schede.js` (Isky, due Weber 40 DCOE, «pacco regalo tolto dal tetto»).
- Maschera della vernice solo sul rosso della carrozzeria: fiocco, lucine, ghirlanda e il tondo di Babbo Natale non cambiano colore. Rarità invariata (`CASE_SLITTA`); valore all'Autosalone € 40.000.

## 29/11/2026 · proprietario (Nico) · v0.204 (**Slitta di Babbo Natale, solo nelle valigette**)
- Auto nuova dal disegno del proprietario (`img/slitta*.png`, ruote e due misure con `disegni_hd.py`; la ruota ritagliata dal disegno stesso; maschera della vernice rifatta solo sul rosso: cambiando colore il bianco e l'oro restano). Passo 3,5 m, lunga 5,5 m, sei posti.
- Motore inventato (non esiste): 4.2 sei in linea «Stella Cometa», 340 CV e 460 Nm, trazione dietro, 6 marce, 1.950 kg; 0-100 in 6,6 s, 253 km/h. Pezzi del «Polo Nord» in `schede.js` (reparto suo: pattini in ottone, sacco dei regali vuoto). Categoria sportiva, famiglia di suono berlina.
- **Solo nelle valigette**: nel leggendario pesa `CASE_SLITTA` = 0,12 contro 1 dell'auto qualunque (~1 leggendario su 9, ~1 valigetta d'oro su 330); se ce l'hai già esce un'auto normale. Non è in `VG_SHOP` (niente salone, usato, sfascio), né nel traffico né nella ruota. Rivenduta all'Autosalone vale come un'auto da € 180.000 (`valore`).

## 29/11/2026 · cognato (Luca) · v0.203 (**fiamme per ogni stile di tuning, nuovo menu**)
- Luca: «fai queste fiamme che rappresentino bene la realtà e tutte le varie possibilità di fiamma per ogni stile di tuning; vedi come gestire il menù». Fatto come un gaming designer: ogni scena del tuning ha le sue fiamme, e il menu è organizzato per stile.
- **Nove stili, 21 tipi** (`FIAMME_STILI`, `FIAMME_KIT` in `fiamme.js`): **Strada** (Borbottio, Crackle da mappa, Botto), **Tuner** (Fiammata media, grossa, spinta), **JDM** (Flat-shift, Big turbo), **Drift** (Ritmo da drift, Drift da gara), **Drag** (Cambiata da drag, Ossidrica blu, Nitro da funny car), **Rally** (Anti-lag, Gruppo B), **Supercar** (Crepitio, Sinfonia da hypercar), **Muscle V8** (Palla di fuoco, Compressore e collettori), **Show** (Lanciafiamme, Mitraglia). Gli id vecchi sono rimasti: chi aveva comprato o montato un tipo lo ritrova.
- **Cinque caratteri nuovi** con la loro forma (`fiammaCopione`, ognuno con 3-5 varianti, scintilla di accensione e coda): `jdm` (flat-shift: colpo giallo corto, tozzo e a punta con due scoppietti dietro; lingua d'after-fire; popcorn al limitatore), `drift` (miscela grassa: colpi arancio sfrangiati a ritmo, crescendo, lingua lunga che sale, braci), `super` (due tubi simmetrici, crepitio secco e fitto, botto di lancio con la stella), `muscle` (palla di fuoco grassa e lenta che sale, il «ba-dum» storto del V8, ruggito), `nitro` (colonne di fuoco in alto, diagonali, dai collettori verticali). Palette nuova `ricca` (rosso scuro, arancio, giallo caldo) e colore **Rosso fuoco**.
- **Ogni tipo ha la sua miscela per momento** (`mom`): rilascio sotto e sopra i 5.000 giri, limitatore, **cambiata in salita a gas aperto (la flat-shift)** e **scalata**. La fisica distingueva già le due cambiate (`shiftSeq.down`): la supercar sputa allo scalare, il JDM e la dragster alla cambiata in salita, il drift al limitatore, la dragster e il nitro non al rilascio. Il colpo della cambiata parte nell'istante del taglio (`fsh`, `shiftKick` in `index.html`) e con un tipo montato esce anche sull'auto di serie (a gas oltre il 60 %); senza tipo resta come prima.
- **Requisiti realistici** (`fiammeAdatta`): Big turbo, Gruppo B e Anti-lag vogliono il turbo; **Palla di fuoco V8 e Compressore vogliono 6 cilindri o più** (anche con lo swap motore: `TP.dsp.cyl`); i diesel solo il Lanciafiamme. La carta dice cosa manca.
- **Menu** (`officina.js`, scheda Fiamme da Luca): in alto le schede degli stili (e «Come viene»); sotto la spiegazione dello stile nel mondo vero e le carte dei suoi tipi, ognuna con l'anteprima viva che **passa in rassegna i momenti in cui quel tipo spara** (scritti in alto: CAMBIATA, SCALATA, RILASCIO, LIMITATORE), i pallini dei momenti e i requisiti (TURBO, 6+ CILINDRI); poi **«Quando escono»**: tre interruttori per auto (al rilascio, al limitatore, alle cambiate; `fiammeQuando`, stato in `game.s.fiamme.qd`, vale anche per «Come viene»: se con l'automatico ti stanca il fuoco a ogni marcia lo spegni); in piccolo il colore.
- Provato nel gioco vero (E36, V40; cambio manuale, `/tmp` non nel repository): le scene nascono nel momento giusto (`shiftDown/super/scalata`, `shift/jdm/flat`, `limiter/drift/ritmo`, `liftHigh/muscle/lope`), con le cambiate spente **zero** flat-shift, la dragster non spara al rilascio; fotogrammi dei cinque caratteri ritoccati finché non si leggevano come stili diversi (il muscle sembrava il lanciafiamme, il drift un muro continuo, la flat-shift un laser). Nel menu: compra, monta, spegne le cambiate, carte «NON ADATTA». Test: 29 in `test/fiamme.test.js` (stili, miscele per momento, forma dei caratteri, varianti preferite, quando escono, requisiti, colori). **Non provato** sul PC a 60 fps né ascoltando il suono (il botto parte con ogni fiamma come prima).
- **Unito con la lunghezza delle fiamme (v0.200, Luca)**: il selettore Corta / Standard / Lunga per auto (`fiammeLunghezza`, `fiammeRegola`, `flen` nello stato di render) vale per ogni tipo, anche per i caratteri nuovi: stira in X la fiamma attorno alla bocca. Nel menu nuovo sta sotto «Quando escono» (stile e funzione sue, `data-flen`); l'anteprima delle carte ha adesso l'inquadratura larga della sua (130 unità) e si allunga o accorcia con la sua scelta.
- Da sapere: i 21 tipi costano 500-4.000 €; le anteprime animano solo le carte dello stile aperto (2-3 per volta). Il «BANG!» a fumetto resta un sistema a parte (Impostazioni → Grafica → Scritte sulla strada).

## 28/11/2026 · cognato (Luca) · v0.203 (**fiamme più vere, tipo e colore nel menu**: la prima parte, stessa versione)
- Luca: le fiamme sembravano ancora finte; nel menu dove si cambiano i colori voleva scegliere il **tipo** (botto, fiammata media, grossa, spinta...) e in più una piccola sezione per i colori.
- **Aspetto** (`fiamme2d.js`): la fiamma si disegna su una tela d'appoggio e sulla strada ci va il disegno netto (nucleo bruciato, sette bande, bordo a puntini) più due copie sfocate a luce somma (bagliore stretto e alone largo): è il bagliore che fa sembrare vero il fuoco di notte. La luce sulla strada e nell'aria è morbida (`chiazza`, prima erano ellissi a gradini), il fumo viene dopo la fiamma ed è rado, la corsa schiaccia la fiamma all'indietro (sale meno e si allunga), i grumi del rally sono più piccoli, e tolti la stella a raggi e l'anello d'urto a fumetto. `Street2D.fiammeVecchie = true` rimette le fiamme di prima.
- **Menu** (scheda Fiamme da Luca, `officina.js`): in cima i **tipi** (`FIAMME_KIT` in `fiamme.js`: Come viene, Borbottio, Botto, Fiammata media, Fiammata grossa, Fiammata spinta, Anti-lag da rally, Cambiata da drag, Ossidrica blu, Lanciafiamme, Mitraglia; ognuno con i suoi caratteri `tipi` e la sua misura `scala`), sotto una piccola sezione **Colore della fiamma** (`FIAMME_COLORI`: naturale, blu, verde, viola, rosa, ghiaccio; vale per ogni tipo; palette nuove `rosa` e `ciano` in `effetti2d.js`). Stato in `game.s.fiamme` = `{ own, mont, col }`; `fcol` nello stato di render. I vecchi kit colorati (Smeraldo, Neon) diventano Fiammata media verde e viola (`fiammeMigra`, quello che avevano pagato resta loro). Le anteprime della scheda e le fiamme dentro il negozio di Luca (`interni_hd.js`) usano le scene nuove.
- **Revisione da appassionato di meccanica (stessa v0.203)**: incoerenze trovate e sistemate. (1) I **diesel** potevano sputare fiamme coi kit: non hanno niente che accenda la miscela (il gioco già dice «niente scoppi, è un diesel»), adesso niente fiamme salvo il **Lanciafiamme** (candela nello scarico; `fiammeAdatta` in `fiamme.js`). (2) L'**anti-lag da rally** funzionava su un'aspirata: ora vuole il turbo (carta «NON ADATTA · Serve il turbo»), e i tipi misti (media, grossa, spinta) spostano i pesi verso il botto secco senza turbo. (3) **Fiamma e botto scollegati**: ogni scoppio sentito (sintesi, registrazioni, campioni dei pezzi) ora fa uscire la sua fiamma (`popBus` in `index.html`, `popN` in `dsp.js`, il worklet rimanda i botti alla pagina, `fpop` nello stato di render) e le fiamme che nascono da sole (kit, cambiata, primo scoppio al rilascio) chiedono il loro botto (`askPop`). (4) La fiamma usciva **orizzontale** anche con la macchina inclinata e poteva finire **sotto l'asfalto**: ora segue la `pendenza` e si ferma sopra il suolo. (5) La grandezza non dipendeva dai **giri**: adesso scala da 0,72 a 1,22 coi giri sul limitatore. (6) L'anteprima di «Come viene» mostrava sempre una spinta: ora mostra quello che fa davvero l'auto (di serie niente, preparata il suo livello) e le anteprime dei tipi usano il turbo dell'auto.
- **Più fotogrammi per tipo**: ogni fiammata ha adesso un prima e un dopo (una **scintilla di accensione** blu-bianca alla bocca, poi il colpo, poi una **coda** di fiammelle sempre più piccole che si spengono), vive 33-56 fotogrammi a 60 fps (prima 15-35) e ha 3-5 varianti per tipo (borbottio: fiammella, sbuffo, tremolio, sussurro; tuner: crackle, sparata, colpo, rimbalzo, doppietta; rally: cannone, raffica, lingua, continuo, esplosione; drag: foglio, doppio, pennacchio, pulsante; race: palla, cono, doppio, lampo; lanciafiamme: rotolo, getto, sbuffo; mitraglia: raffica, sventagliata, martellata). Le lingue della fiamma non sono più periodiche (sembravano le barre di un equalizzatore) e il botto non è più fatto di aghi verticali.
- Provato: foto del gioco vero (rally, botto, drag, tuner, lanciafiamme, anche con il colore verde), la scheda nel negozio di Luca (compra, monta, cambia colore), test e prova di fumo. **Non provato** sul PC a 60 fps. Da sapere: il «BANG!» rosso a fumetto che compare con gli scoppi non è una fiamma, è il sistema delle scritte da fumetto (Impostazioni → Grafica → Scritte sulla strada → Scritte da fumetto): si spegne da lì.
## 29/11/2026 · cognato (Luca) · v0.202 (**prima guida**)
- Dopo il prologo e la scelta del cambio, una scheda segue avviamento, marcia, gas e freno in tempo reale. Usa i comandi della tastiera o del tocco e lascia il posto al primo lavoro. La guida si può saltare e lo ricorda per partita.

## 29/11/2026 · proprietario (Nico) · v0.201 (**corsie e traffico del titolo**)
- `street2d.js`: le tre corsie disegnate erano larghe 24, 38 e 35 unità (righe a 238, 262, 300, 335) e la terza aveva le ruote a 240, sulla riga del bordo: auto, camion e autobus sembravano sul marciapiede. Ora i tratteggi sono a 268 e 302 (`STRADA_RIGHE`, `Street2D.RIGHE`, usati anche da `paesaggi2d.js` e `quartieri2d.js`) e le ruote a 320, 287 e 256 (`laneY`): corsie quasi uguali, ruote dentro la propria. Vale per tutto il gioco, anche la tua auto.
- Proporzioni misurate: tutti i mezzi del traffico sono disegnati a ~44 pixel per metro, ruote di misure vere; il tir (`tir`) risulta alto 4,6 m (vero: 4 m), il resto torna. Non toccati.
- `titolo_vivo.js`: camion e autobus solo nella corsia di destra (come `strada.js`), chi raggiunge quello davanti rallenta (niente auto una dentro l'altra), i mezzi nascono appena fuori dall'inquadratura (prima quasi tutti fuori quadro), `TV.ritmo` 2,2.

## 29/11/2026 · cognato (Luca) · v0.200 (**lunghezza delle fiamme**)
- Da Luca Tuning, scheda Fiamme: Corta, Standard o Lunga, gratis e per auto. Il disegno usa una scala orizzontale centrata sulla bocca dello scarico, in strada, dentro l'officina e nelle anteprime dei kit.

## 29/11/2026 · proprietario (Nico) · v0.199 (**titolo senza auto né protagonista**)
- `titolo_vivo.js`: dietro il nottolino solo Roma e il traffico. La ripresa scorre piano (`TV.v` 6 m/s) e nelle tre corsie passano auto vere (`TV.traffico` [1, 2, 3], `TV.ritmo`, più veloci a sinistra, qualcuna più lenta), già presenti all'apertura. Niente più E36 blu né auto della partita.
- `street2d.js`: interruttore `senzaAuto` (lo accende solo lo sfondo del titolo): l'auto del giocatore non si disegna (trasparente, niente ombra, contatto delle gomme, luce di riempimento e guidatore di riserva); il titolo le dà anche una tela vuota (`carSprite`) e motore e fari spenti, così non restano contorno, fari né fumo.
- Aperto: il quadro fermo di riserva di `titolo.js` (si vede solo se lo sfondo vivo non parte, o con `?titolo=fermo`) ha ancora auto e protagonista col telefono.

## 28/11/2026 · proprietario (Nico) · v0.198 (**tutti i personaggi in alta definizione, tranne il protagonista**)
- `personaggio.js`: alta definizione (`q = 2`) appena un pixel del disegno supera 1,2 pixel veri (`PG_HD`, prima 3: solo interni): ora anche il meccanico del soccorso, il notaio e gli altri del prologo. `pgStanding(..., hd)`: `false` = mai; il protagonista lo passa ovunque (entrata nei locali, cambio gomma, titolo, prologo, editor), resta com'era come voluto da Nico. Fermi, i 32 fotogrammi danno 8 disegni diversi: la cache ne tiene uno per disegno. Rimpiccioliti (sotto 1 pixel vero) si sfumano.
- `quartieri2d.js`: chi sta fermo (fumatore, chi aspetta) e i bambini col disegno vero (`pedSprite` con posa `idle`), non più l'omino a blocchi; restano a blocchi solo chi è seduto per terra e l'operaio del muletto. `viaggio2d.js`: autostoppisti col disegno vero (aspetto fisso per ognuno, zaino, saluta). `street2d.js` `person`: Nico e Luca davanti ai negozi (`PG_GENTE`).
- Fotogrammi misurati a Roma di giorno con la gente (`strumenti/misura_fps.js --fisso`, senza scheda video): prima 16,5-16,9, dopo 17,6-18,5 (una figura è un solo disegno in cache invece di decine di rettangoli). Prova di fumo coi comandi di disegno: passa.

## 28/11/2026 · proprietario (Nico) · v0.197 (**sei miglioramenti dalla revisione: 1-6**)
- 1 Nebbia (`meteo2d.js`): di giorno, fuori dall'horror, il velo mangia il fondo ma lascia vedere strada vicina e auto (prima la tua auto diventava bianca); di notte e nella nebbia horror fitta come prima.
- 2 Personaggi (`personaggio.js`): `pgSprite(..., q)` con `q = 2` disegna lo stesso personaggio a doppia risoluzione (forme a mezzo pixel, arti lisci, occhio con iride e luce, sopracciglia, bocca e narice fini, barba a puntini sparsi, contorno sottile); `pgStanding` la usa quando un pixel del disegno è ≥ `PG_HD` (3) pixel veri: interni ed editor. I passanti della strada restano come prima.
- 3 Scritte (`leggibilita.js`, solo computer): etichette maiuscole del quadro e della barra a 11 px, distanze, menu, prezzi e titoli dei locali a 12-12,5 px.
- 4 Telefono con l'ora del gioco (`telefono.js`, era l'ora del computer); pannello del bar (`index.html`, `vgPlace`): Pipì e Cacca nella fila «Al bancone», «Alcolici» e «Da portare via» chiusi con un clic sul titolo (`chiudibile`, `nr_gruppi`; i punti toccabili della scena li aprono): a 1280×720 sta in una schermata.
- 5 Finestre strette: a 932 px (anche al tocco) la barra in alto allargava la pagina di 17 px e tagliava radio, TELEFONO e GAS: colonna `minmax(0,1fr)` e via il sottotitolo sotto i 1.100 px. Al tocco la sigla dice «TOCCA LO SCHERMO».
- 6 Il quadro coi quadranti nascosto dal contachilometri digitale non si ridisegna più (`drawHudPro`).

## 28/11/2026 · proprietario (Nico) · v0.196 (**suono della sigla**)
- Nico ha scelto la versione **calda**: `audio/sigla/duo_maniacs.mp3` (126 KB, fatto da `python3 strumenti/sigla_suono.py`, poi ffmpeg a 192 kbps). `sigla.js` lo scarica subito e lo suona quando parte la luce sul marchio (`SIG.audio`, `SIG.vol` × volume generale del gioco, muto se il gioco è muto); saltando la sigla a metà sfuma in 0,3 s. Provato nel browser con le regole normali: suona al tasto, poi parte la musica del titolo.

## 28/11/2026 · proprietario (Nico) · v0.195 (**sigla: premi un tasto, suono da scegliere**)
- `sigla.js`: nel browser, quando il gioco è caricato, sotto il fanale compare «PREMI UN TASTO» (lampeggia piano). Il primo tasto, clic o tocco fa partire la luce sul marchio, il secondo salta la sigla. Serve perché il browser non lascia suonare niente prima di un gesto: ora la sigla può avere il suo suono (`NightSigla.suono`, chiamato quando parte la luce) e la musica del titolo parte subito dopo (provato con le regole normali del browser). Nel programma per Windows (`window.nightUpdate`) parte da sola come prima.
- Suono della sigla, idea scelta da Nico: «due note che si incontrano» come i due anelli del marchio (non legato alle auto: è il marchio dello studio). `strumenti/sigla_suono.py` lo fa a codice in tre versioni (base, calda, elettronica): due note, una chiara a sinistra e una calda a destra, un po' stonate, che a 1,6 s si agganciano su La e Mi (la tonalità della musica del titolo) con un «tin» di metallo, poi un respiro basso e la coda. **Aperto**: Nico ascolta i WAV e sceglie; poi si mette nella sigla (in `audio/` o fatto dal vivo).

## 28/11/2026 · proprietario (Nico) · v0.194 (**musica del titolo, chiave, specchietto**)
- Musica della schermata principale: «Midnight Gear Shift» del proprietario (Gemini, piano a pagamento) in `audio/titolo/`, suonata da `titolo_musica.js` dopo la sigla: entra sfumando, si abbassa mentre giri la chiave, sfuma e si ferma entrando in partita; segue il volume generale; pulsante «♪ Musica» accanto a «Come si gioca» (`nr_musica_titolo`). Il browser la fa partire dopo il primo clic o tasto.
- Suono della chiave (`titolo.js`, `rendiMotore`): il motorino si staccava sempre a 0,95 s ma il motore prende a caso tra 0,45 e 0,95 s, così circa un avvio su tre si spegneva e si sentiva solo il motorino. Ora il motorino resta finché il motore gira, i colpi di gas (`MOT.gas`) puntano ai giri dopo che ha preso (prima lo stesso gas portava la Panda a 2.200 giri e la E36 a 6.400), un filo di gas in rilascio evita il taglio della benzina (prima quasi un secondo di silenzio), il motorino è più basso del motore e il suono si prepara prima (0,9 s). Il motore del gioco non è toccato.
- Specchietto (`viaggio2d.js`): tolta la sagoma del guidatore, che c'era sempre e sembrava un passeggero. `viaggio.js`: un passeggero la cui fermata è saltata (locale, «Vai a», traino) scende comunque dopo 500 m, invece di restare a bordo per sempre. Test in `test/titolo_musica.test.js`.

## 28/11/2026 · proprietario (Nico) · v0.193 (**leggibilità da pilota**)
- `leggibilita.js` (nuovo, solo computer: al tocco non cambia niente): contachilometri digitale in basso sotto l'auto, accanto alla barra delle tappe (velocità grande, marcia, barra dei giri verde lampeggiante nella zona della cambiata e rossa al limitatore, cartello 130 che diventa arancio oltre il limite e rosso dove scatta la multa). In Impostazioni → Grafica → **Contachilometri** si torna ai quadranti di prima («quadranti, come prima») o si tengono tutti e due. Pulsanti di guida compatti (icone, i spenti più tenui, col mouse sopra tornano con le scritte); radio spenta = bottoncino, accesa si abbassa dopo 6 s dall'ultimo cambio, pulsante dello schermo intero accanto alla radio; TASTI e RIAVVIA tolti dalla barra in alto (restano nel menu); frecce ◀ ▶ del tocco quasi trasparenti col mouse; contatore FPS che non arriva più sulla barra delle tappe; velo scuro leggero in alto e in basso. Ogni scelta si può rimettere com'era in Impostazioni → Grafica (`nr_leg`), anche la grandezza di radar e contachilometri.
- `radar.js`: portata che segue la velocità (`radPortata`: 120-320 m davanti, 60-115 m dietro, tacche in `radTacche`), righe più chiare, la parte dietro appena illuminata, la tua auto nel colore della vernice (prima una freccia rossa: prendeva il colore della Supra), largo come la radio intera e mai fino alla striscia gialla. Test in `test/leggibilita.test.js` e `test/radar.test.js`.
- Da provare sul PC: se il contachilometri sotto l'auto è comodo e se i pulsanti a sole icone si riconoscono.

## 28/11/2026 · proprietario (Nico) · v0.192 (**radar delle corsie nuovo**)
- Il radar era piccolo, disegnato dentro la scena (pixel grossi, seguiva lo zoom) e diceva poco. Ora (`radar.js`) è una tela sua sotto la radio, nitida: da 60 m dietro a 200 m davanti con le tacche, tre corsie e quella d'emergenza; veicoli per forma (auto, camion, volante coi lampeggianti) e per colore secondo la velocità rispetto a te (azzurro più lento davanti, grigio uguale, arancio chi arriva forte da dietro) con la scia; stop quando frenano, freccia quando cambiano corsia, triangolo sugli ostacoli fermi. Accanto alla tua auto le frecce del cambio corsia (verde libera, rossa occupata); sterzando verso una corsia occupata lampeggia e dice ANGOLO CIECO. L'auto davanti a meno di 3,5 s accende il bordo d'arancio, sotto 1,8 s di rosso con FRENA e i metri. In fondo: corsia, metri e velocità dell'auto davanti, CODA, VOLANTI. Strada libera: più trasparente.
- `leggibile.js`: gli avvisi a destra e del telefono passano sotto il radar (la striscia gialla no). Il radar di prima resta come riserva (`Street2D.radarVecchio = true`). Test in `test/radar.test.js`.

## 28/11/2026 · proprietario (Nico) · v0.191 (**schermata principale che colpisce**)
- Fotogrammi: sotto la schermata principale il gioco disegnava tutta la strada a ogni fotogramma anche se non si vedeva (30 ms, quanto la città viva del titolo). Ora `index.html` non chiama `garage.update` finché il titolo copre lo schermo (riparte quando comincia a sparire): da 13,9 a 20,8 fotogrammi nel contenitore di prova senza scheda video (+50 %).
- Effetti nuovi in `titolo_fx.js` (i file del titolo di Luca non sono toccati): entrata cinematografica dopo la sigla (città che si posa da uno zoom, «NIGHT» scoperta da una lama di luce, «RUN» che si accende come un neon, sottotitolo che si stringe, pannello della chiave che scivola dentro), riflesso che attraversa il titolo ogni 8 s, «RUN» che respira, nebbia bassa, fari di un'auto che passa, pulviscolo, grana da pellicola, anello della chiave che respira, città e titolo che si spostano col mouse. Solo trasformazioni e trasparenze; con «movimento ridotto» fermi.
- Da vedere sul PC vero (qui niente scheda video): i fotogrammi e se gli effetti sono troppi o troppo pochi. Test in `test/titolo_fx.test.js`.

## 28/11/2026 · proprietario (Nico) · v0.190 (**Twingo e Panda 1000 Fire coi disegni nuovi**)
- Dagli zip di Nico: i sei PNG della Twingo 1.2 (fiancata della Twingo del 1994) e i sei della Panda 1000 Fire (`panda141`, proporzioni della Panda Super del 1987) al posto dei vecchi, stesse misure. Controllato sul disegno: ruote, fari, fanali e scarico tornano coi punti di `GEN_DATA`; il finestrino del pilota in `WIN` di `pilota2d.js` rimisurato (Panda [61, 96, 13, 27], Twingo [62, 102, 15, 29]). Nella maschera della vernice della Twingo aggiunti il bordo del tetto e gli angoli dei montanti (riverniciata restavano azzurri).
- Provato nel gioco: tutte e due in strada col pilota al posto giusto, riverniciate di rosso; test e prova di fumo.

## 28/11/2026 · proprietario (Nico) · v0.189 (**officina dal portone e parcheggio a mano**)
- Da Nico e da Luca si entra con l'auto (`GAME_POSTI.niko/shop`: posto davanti al portone, `garage: true`): l'auto si mette davanti al portone, sale verso il fondo e sparisce dentro (`GAR` in `entrata2d.js`), il portone si richiude dietro (`inside.chiudi`, letto da `drawPlace` di `street2d.js`) e da Nico il motore si spegne; uscendo il portone si alza, l'auto esce e riparte. Niente camminata.
- Parcheggio a mano (`GAME_PARK` e `parkPreciso` in `game.js`): fermo nella corsia di destra con l'auto entro 0,6 m dal centro del posto, U salta la manovra lunga; chi ti serve lo nota (Nabir, Rossana, Phill Grill, Tito, Nico, Luca, Jeshka, Rocco, Massimo), conteggio in `s.vg.parcheggi`, traguardo «Dentro le righe» a 10 (valigetta d'argento). Avvicinandosi piano le strisce diventano gialle, verdi (con la U) quando sei dentro.
- Il benzinaio parcheggiava già alla pompa. Tito e la chiave del motel non li ho fatti. Provato nel browser (Nico, bar), test nuovo in `test/entrata.test.js`, prova di fumo.

## 28/11/2026 · proprietario (Nico) · v0.188 (**entrata nei locali più viva**)
- Manovra (`entrata2d.js`, `entScena`): freccia mentre accosta, stop quando si ferma, luce della retromarcia quando entra in retro (`s.rev`, disegnata in `street2d.js`); parcheggiato il motore si spegne davvero (fari spenti; non da Luca, dove serve per i rulli), portiera che si apre e si chiude, «bip-bip» della chiusura con due lampi delle frecce (`s.blinkNow`). La porta del locale si apre: luce calda nel vano e sul marciapiede, suono della porta (din-don al benzinaio, autogrill e Autosalone, campanello al bar e al motel, portone nelle officine). Niente più nero pieno: un po' di penombra, la strada resta ferma e l'interno ci entra sopra in dissolvenza. Uscendo il contrario: porta, «bip» e lampo, sale, avviamento vero (in folle, poi la leva rimette la marcia), freccia per rientrare.
- Zoom da fermi al massimo 1,12 (era 1,3) e più lento: i disegni hanno 2 pixel per unità, avvicinandosi l'auto si gonfiava. Sfocatura delle ruote in velocità da 40 a 94 km/h (prima da 22 a 79): entrando non cambiano più di colpo.
- Provato nel browser (bar, cambio automatico e manuale: il motore riparte e si guida), test e prova di fumo.
## 28/11/2026 · cognato (Luca) · v0.187 (**sigla Duo Maniacs Studio in alta definizione**)
- La sigla usa il PNG originale da 2048 × 1152. Una luce rivela il logo, poi la sigla sfuma nella schermata iniziale. Anche il marchio sopra il titolo usa gli anelli del PNG originale.

## 28/11/2026 · proprietario (Nico) · v0.186 (**pilota della Punto 75 al posto giusto**)
- Nella Punto 75 prima serie il pilota stava troppo avanti, schiacciato contro il montante del parabrezza e lo specchietto: il riquadro del finestrino in `WIN` di `pilota2d.js` era misurato male ([76, 104, 17, 30]). Rimisurato sul disegno: [61, 100, 16, 33]. Ora sta davanti al poggiatesta con testa e cappellino interi. La Uno era già giusta.

## 28/11/2026 · proprietario (Nico) · v0.184 (**test del borbottio sistemato**)
- Il test «al rilascio del gas il motore borbotta» (`test/test1.test.js`) falliva a caso circa una volta su quattro: fisica e motore audio scelgono gli schiocchi con `Math.random` e di serie ne uscivano da 6 a 19 (soglia 8). Ora il test usa un caso fisso (seme) e rimette `Math.random` alla fine: sempre 24 di serie e 33 col pop & bang. Il gioco non cambia.

## 28/11/2026 · proprietario (Nico) · v0.183 (**avvio pulito: prima la sigla, poi il titolo in dissolvenza**)
- Aprendo il gioco si vedeva per ~2,5 s il titolo che si sistemava da solo (vecchio pannello, poi il blocchetto, poi la città) e solo dopo partiva la sigla: la sigla si montava a pagina letta. Ora (`sigla.js`) la pagina resta nera e nascosta dal primo istante, la sigla si monta subito (fanale che lampeggia mentre carica, poi il logo) e alla fine sfuma (0,9 s) mentre sotto entra la schermata principale già pronta. Senza sigla (pagina ricaricata) il titolo entra in dissolvenza quando la sua scena è pronta (`nt-on`, al massimo 3 s). Nelle prove automatiche niente velo.
- Provato registrando l'avvio in video (con e senza sigla).

## 28/11/2026 · proprietario (Nico) · v0.182 (**prezzo della benzina coerente**)
- Il tabellone dentro il market diceva 1,839-1,859 al litro e la pompa faceva pagare 1,95. Nico: deve essere quello della pompa. Ora il tabellone del market, il totem davanti al benzinaio e le insegne della strada leggono `GAME_FUEL_PRICE` (game.js): cambiando quel numero cambiano tutti insieme.

## 28/11/2026 · proprietario (Nico) · v0.181 (**lavaggio, gomme e bar fatti a mano**)
- Dopo la pompa, Nico voleva altre cose interattive: lavaggio, gomme e bar (`interazioni.js`). Lavaggio da Nico: si paga, poi passi la lancia sull'auto infangata col mouse (o il dito) e il fango va via solo dove passi, poi il panno per lucidare; se lasci dei pezzi sporchi l'auto resta un po' sporca. Al benzinaio il compressore: quattro gomme col manometro, gonfi o sfiati tenendo premuto, giusta tra 2,2 e 2,4 bar (troppo gonfie tengono meno, una forata non tiene l'aria). Al bar il caffè si sorseggia tenendo premuto (appena fatto scotta e rende meno: giralo col cucchiaino), cornetto e panino a morsi, l'acqua a sorsi; quello che lasci non conta.
- Provato nel browser: lavaggio fino a pulita, compressore (corretto lo Spazio che arrivava alla pompa dietro), caffè col cucchiaino, cornetto a morsi; test in `test/interazioni.test.js`.

## 28/11/2026 · proprietario (Nico) · v0.180 (**la pompa del benzinaio, interattiva**)
- Nico voleva il benzinaio più interattivo: non più «Pieno» e la barra che si riempie da sola. Ora (`pompa.js`) la pistola si tiene premuta (Spazio o il pulsante grande): il grilletto si stringe piano e il flusso cresce fino a 6,5 litri al secondo, lasci e si ferma. Display della pompa con importo e litri che scorrono, prepagato da € 10/20/50 (si ferma da sola), CLAC a serbatoio pieno, si paga riagganciando la pistola (o uscendo). Gioco di mira: fermarsi entro 5 centesimi da un euro intero, e Rossana abbona i centesimi. Suoni fatti a codice: pompa, benzina che scorre, scatto a ogni litro, CLAC.
- Provato nel browser (erogazione, CLAC, pagamento), test in `test/pompa.test.js`. Da vedere: il tabellone dentro il market dice 1,839-1,859 al litro, la pompa fa pagare 1,95 (c'era già prima).

## 28/11/2026 · proprietario (Nico) · v0.178 (**vano ruota: niente più strada nel passaruota**)
- Nico vedeva a volte la strada tra ruota e passaruota: nei disegni delle auto il passaruota è un buco trasparente e la ruota si disegna a parte. Ora `Street2D.passaruota` (`estetica2d.js`) trova il buco in ogni disegno (dal bordo dell'arco alla linea della fiancata; sotto resta la strada, come sotto un'auto vera) e ci mette il vano: rivestimento scuro con le nervature, ammortizzatore con la molla, braccio della sospensione. Vale per le 32 auto da disegno, per il traffico e i camion. Dietro le razze dei cerchi di serie anche il piatto scuro del mozzo (tra le razze, sotto il disco del freno, si vedeva la strada).
- Provato: foglio dei passaruota su sfondo magenta (ruota normale e alzata), vano senza ruota, foto nel gioco; test in `test/estetica.test.js`.

## 28/11/2026 · proprietario (Nico) · v0.177 (**prestazioni: recupero, stessa grafica**)
- Nico: «recupera». Asfalto a specchio (`wetHD`, `nitido2d.js`): la tela capovolta alla risoluzione del riflesso (prima 4 volte più grande) e sull'asciutto un aggiornamento ogni due fotogrammi: 9,9 → 3 ms in cloud. Pilota (`pilota2d.js`): figura rimpicciolita una volta per ridisegno e poi copiata; a finestrino chiuso niente tela dei riflessi (non disegnava niente): 2,4 → 1,7 ms.
- Misura: città di notte da ~60 % a ~53-55 % del fotogramma sul PC medio (stima), con la pioggia da ~64 % a ~57 %. Foto prima e dopo identiche (asciutto e pioggia). La foschia non costa davvero (spenta il gioco non va più veloce). `strumenti/carico.js` salva anche i tempi per funzione nel JSON. Dettagli in `SFRUTTAMENTO.md`.

## 28/11/2026 · proprietario (Nico) · **sfruttamento del motore rifatto, avvisi letti**
- Nico ha letto i due avvisi di Luca del 23/11 (sfruttamento del motore e risposte sulle capitali): tolti da `AVVISI.md`.
- Misura nuova (`strumenti/carico.js`, ora conta anche le scene delle fiamme di `fiamme2d.js`): città di notte ~60 % del fotogramma sul PC medio (stima), ~64 % con la pioggia; il 23/11 era ~66 %. Sul PC di Nico i 58-60 fps veri del 24/11 restano il numero che conta. Dettagli e storico in `SFRUTTAMENTO.md`.

## 28/11/2026 · proprietario (Nico) · v0.176 (**estetica della V40 per tutte le auto**)
- Nico: la Volvo aveva molte più modifiche estetiche delle altre, da pareggiare guardando proporzioni e dettagli. Ora tutte le 32 auto da disegno hanno da Russian Kùstòm, coi prezzi della V40: **cerchi in lega** (5 razze € 550, a raggi € 900, col colore dei cerchi e le pinze), **kit leggero** (labbro, minigonne in tinta, diffusore con le alette; € 1.200, accanto al «Kit completo» del disegno tuning che resta) e **spoiler** (€ 350: sul bordo del tetto per due volumi, familiari e furgoni, alettone su due supporti per le berline; non su autobus e ambulanza). Dai pezzi del motore, come sulla V40: **intercooler frontale** dietro il paraurti con l'intercooler maggiorato e la scritta **TURBO** con la riga rossa coi due turbo più grossi.
- Come: `estetica2d.js` (dopo `gomme2d.js`) misura la sagoma di ogni disegno (`estProfilo`: antenne e specchietti non contano) e ci disegna sopra gli strati in `genBase`; i cerchi in `genWheel`. Catalogo in `cars.js`, `fmic`/`turbo2` in `genParams`.
- Provato: foglio con tutte le 32 auto modificate (controllati uno per uno spoiler, kit e cerchi: sistemati spoiler che galleggiavano per colpa delle antenne e diffusori staccati), acquisto vero da Russian Kùstòm con la Punto (prezzi giusti) e foto sulla strada, test nuovi in `test/estetica.test.js`, nessun errore in console. Da guardare: sui furgoni e sull'ambulanza la scritta TURBO va sopra le strisce della livrea.

## 28/11/2026 · proprietario (Nico) · v0.175 (**traino col carro attrezzi, come nel video**)
- Nico ha mandato il video «Night Run · Carro attrezzi» e voleva quel procedimento nel gioco. Prima il traino era una catena e poi il buio. Ora, chiamando il carro attrezzi dall'app Soccorso con l'auto distrutta: il carro di Nico arriva e si ferma davanti col lampeggiante, Nico scende e va alle leve; il **pianale scivola indietro e si inclina** fino a toccare terra (PSSHHH), Nico **aggancia la catena** al muso (CLINK!), torna alle leve e il **verricello tira su l'auto** per la rampa (RRRRRR, l'auto si inclina davvero salendo), poi il **pianale torna giù e si blocca** (CLAC!) e si parte con l'auto sopra. Buio e arrivo davanti all'Officina Nico come prima, con l'auto già scaricata.
- Come: `strumenti/carro_pianale.py` stacca il pianale dal disegno del carro (`img/carro_telaio*.png` senza pianale, `img/carro_pianale*.png` solo pianale; `CAMION.carro_telaio` in `cars.js`); `soccorso.js` muove pianale e auto (`SOC.pianale`, `socCarico`, `socAltezza`, `socDietro`, cavo del verricello); `street2d.js` ha due agganci: chi è `e.dietro` si disegna prima della nostra auto, e `towPose` solleva e inclina l'auto (ruota dietro e ruota davanti ognuna all'altezza del piano). La ripresa tiene dentro carro e auto.
- Sistemato anche un difetto che c'era già: il salto del traino fino all'officina passava sotto un Tutor e dava una multa a «media 2002 km/h»; ora un salto di strada in un fotogramma non passa da autovelox né Tutor (`polizia.js`).
- Provato: test nuovi in `test/soccorso.test.js` e `test/polizia.test.js`, prova nel browser con foto di tutto il carico e dell'arrivo, nessun errore in console. Da vedere sul PC: la scena a velocità normale (circa 25 secondi, ×4 col tasto U).

## 28/11/2026 · proprietario (Nico) · v0.174 (**schermata iniziale viva: Roma**)
- Nico non voleva più lo sfondo della schermata iniziale. Fatti cinque sfondi dal gioco vero (Tokyo, Roma, Hakone, Positano, Route 66, di notte, col titolo e il nottolino sopra): scelto **Roma, animato**.
- `titolo_vivo.js` (dopo `titolo.js`): un secondo Street2D dietro il nottolino disegna via del Corso (km 49,2-53,4, poi ricomincia) con una copia del gioco (`Object.create(game)`: km, luogo, corsia, traffico ed effetti suoi; la partita resta com'è). L'auto è la E36 blu a partita nuova, quella che guidi se è cominciata; il traffico nasce appena fuori dal quadro nelle altre due corsie (`spawnTraffic`). Niente specchietto né radar. Il quadro fermo e gli strati animati di prima restano sotto, nascosti (`.nt-vivo`); `?titolo=fermo` li rimette; se il disegno dà errore si torna da soli al quadro. Si ferma quando parte il gioco. Test in `test/titolo_vivo.test.js`.
- Provato: 448 test, prova di fumo verde, foto a 1920×1080 e al telefono in orizzontale, nessun errore in console. Una volta su quattro giri è fallito un test non legato (non si è ripetuto). Da guardare sul PC: fluidità (qui senza scheda video 12-14 fotogrammi anche prima).

## 28/11/2026 · proprietario (Nico) · v0.173 (**marchio scelto: gli anelli, nero e antracite**)
- Fatti cinque prototipi di marchio per Duo Maniacs Studio (pixel art HD con due faccine, minimal con due anelli intrecciati, adesivo street, insegna al neon, sigillo vintage): Nico ha scelto il **minimal**, in versione scura. Marchio: due anelli intrecciati per davvero (in alto passa sopra il rosso, in basso il grigio), uno grigio acciaio e uno rosso cupo, su fondo nero che sfuma nel grigio antracite; «DUO MANIACS» grigio chiaro molto spaziato, un filo, «STUDIO» rosso, «GAMES · MMXXVI». Fatti anche l'icona «DMS» e il biglietto da visita (fronte nero, retro antracite, campi segnaposto): i file stanno fuori dal repository.
- Nel gioco: `img/dms/logo.png` (200×99, tavolozza grigi e rossi) nella sigla; in `sigla.js` fanale rosso, «PRESENTA» grigio, fondo nero neutro.
- Provato: 447 test verdi, foto della sigla a vari tempi, nessun errore in console.

## 27/11/2026 · proprietario (Nico) · v0.172 (**Duo Maniacs Studio**)
- Il nome del duo cambia: **Duo Maniacs Studio** (non più Twin Turbo Maniacs). Marchio generico, non legato alle auto: stemma esagonale a doppio filo d'oro con la ghiera di tacche e la trama incisa, monogramma DM a spigoli vivi (la gamba destra della D è la prima della M) in oro cesellato, gemma viola nella V; «DUO MANIACS» in oro, «STUDIO» tra due fili, «EST. MMXXVI». Fatti a codice anche l'icona quadrata «DMS» e il biglietto da visita fronte e retro (campi segnaposto): i file stanno fuori dal repository.
- Nel gioco: `img/dms/logo.png` (200×120, tavolozza viola e oro) al posto di `img/ttm/` nella sigla (`sigla.js`); stesso comportamento di prima.
- Provato: test verdi, foto della sigla a vari tempi, nessun errore in console.

## 26/11/2026 · cognato (Luca) · v0.170 (**fiamme dell'auto rifatte**)
- Luca: la fiamma che esce **dalla macchina** (non quella del riquadro in officina) era ancora poca roba: piccola, a nastro, sempre la stessa. Guardata nel gioco vero (V40 al limitatore e al rilascio, foto della coda) e rifatta: ora ha **volume e sfumature** (sette bande dal rosso scuro al bianco caldo, `ramp` in `fiamme2d.js`), **lingue che guizzano** in alto (`lick`), due ottave di turbolenza, bordo a puntini che sfuma nel buio e scintille che salgono dalla cresta; i **grumi di fuoco** che restano indietro (rally, lanciafiamme) sono piccole **fiamme a goccia** che guizzano (`_fireBlob`), non palline; misure più grandi (`FIAMMA_SCALA`, ×1,25 in lunghezza e ×1,2 in spessore).
- **Più varianti per ogni carattere** (`fiammaCopione`, campo `v`): burble (fiammella, sbuffo, tremolio), tuner (crackle, sparata, colpo), rally (cannone, raffica, lingua), drag (foglio, doppio con due getti paralleli, pennacchio), race (palla, cono, doppio), drago (rotolo, getto), mitraglia (raffica, sventagliata); inoltre ogni sparo ha direzione, altezza (`dy`) e misura sue.
- Tolta la **fiammella dritta** (`sus`) che saltava fuori tra una scena e l'altra: con le scene nuove non si disegna più. Prove: `Street2D.fiammaForzata = 'rally'` (o `drag`, `race`, `tuner`...) fa uscire solo quel tipo.
- Provato: foto del gioco vero (V40 con i kit Lanciafiamme e Ossidrica, tipo forzato, al limitatore e al rilascio), 445 test, prova di fumo. **Non provato** sul PC a 60 fps e col suono. Visto di passaggio, non mio: dietro l'auto si vede un riquadro scuro rettangolare (l'aria calda `fxHaze` che tremola) in tutte le foto.

## 26/11/2026 · cognato (Luca) · v0.169 (**fiamme con carattere**)
- Richiesta di Luca: le fiamme erano tutte la stessa lingua dritta, cambiava solo il colore. Ora ogni fiammata è una **scena** di qualche decimo di secondo che cambia forma mentre vive (bulbo alla bocca, si allunga, si **stacca dal tubo** e resta indietro con l'aria della corsa, si spezza in grumi, si spegne) e ha un **carattere**: `burble` (borbottio basso, blu e arancio), `tuner` (crackle da strada: raffica di 2-5 scoppietti), `rally` (anti-lag da Gruppo B: lingua larga a brandelli che sale, grumi di fuoco, doccia di scintille, secondo e terzo sparo), `drag` (foglio lungo e sottile blu con i diamanti, pulsa), `race` (botto da supercar: palla di fuoco spigolosa con la stella e l'anello), `drago` (lanciafiamme del kit, ribolle e sale), `mitraglia` (kit, scoppietti fittissimi). L'ossidrica resta quella di prima.
- Quale esce lo decidono livello, momento (limitatore, rilascio, cambiata) e **turbo** (l'anti-lag è da turbo, il botto secco da aspirato): `fiammaTipo` in `fiamme.js`; i kit di Luca hanno i loro pesi (`tipi`). Le scene sono scritte da `fiammaCopione` (pura, con seme, provata in `test/fiamme.test.js`) e disegnate da `fiamme2d.js`; `Street2D.fiammeVecchie = true` rimette le fiamme di prima. Anche l'anteprima della scheda Fiamme in officina usa le scene.
- Provato: strisce di fotogrammi per ogni carattere (anteprima a copione, non nel repository), percorso vero `fxCar` al limitatore e al rilascio senza errori, test e prova di fumo. **Non provato sul PC con il suono e a 60 fps**: da guardare guidando (sospeso 40).

## 26/11/2026 · proprietario (Nico) · v0.168 (**sigla Twin Turbo Maniacs**)
- Il nome del duo è **Twin Turbo Maniacs**. Logo fatto a codice (due chiocciole del turbo speculari con la targhetta del 2, «TWIN TURBO» e «MANIACS» al neon, colori di Night Run), con la versione quadrata «TTM» per icona e social: i file stanno fuori dal repository (mandati a Nico).
- Nel gioco: `sigla.js` (subito dopo `leggero.js`) e `img/ttm/logo.png` (200×117, il logo portato a pixel con una tavolozza fissa). Aprendo la pagina un fanale lampeggia finché il gioco si carica, poi i pixel arrivano da destra e sinistra con la scia, prima pochi e poi fitti, lampo, bagliore e «PRESENTA», ~4 s; un tasto o un clic la saltano e i tasti non arrivano al gioco. Una volta per scheda (`sessionStorage` `nr_sigla`), mai nelle prove automatiche (`navigator.webdriver`), `?sigla=1` per riguardarla, `?sigla=0` o `localStorage` `nr_sigla_off = '1'` per spegnerla. Test in `test/sigla.test.js`.
- Provato: 440 test verdi, prova di fumo verde, foto della sigla a vari tempi, nessun errore in console. Da guardare sul PC vero: fluidità del volo (qui la macchina senza scheda video fa 13-14 fotogrammi anche senza sigla).

## 26/11/2026 · proprietario (Nico) · v0.167 (**schermata iniziale senza pioggia**)
- Nico ha chiesto di togliere le righe che attraversano la schermata iniziale: era la pioggia, sorteggiata a caso più o meno una volta su quattro. Ora il tempo del titolo è sereno (65 %) o nebbia (`titolo.js`, `meteo`); la pioggia resta solo a mano con `?meteo=pioggia`. Fasci dei fari di ricerca nel cielo lasciati come sono.
- Provato: 20 avvii senza pioggia, nessun errore; test del titolo verdi. Fatte anche tre immagini pulite del gioco per un video di Gemini (fuori dal repository).

## 25/11/2026 · proprietario (Nico) · v0.166 (**quadro sotto i pulsanti, B che chiude, scritte della chiave**)
- Sospeso 36 (proposta di Luca, approvata da Nico): sul computer nella colonna in alto a sinistra ora vengono prima i pulsanti (AVVIA, AUTO, TC...) e sotto il quadro. Accanto all'angolo del quadro il tasto ⤢ lo porta da 280 a 560 px e indietro; si ricorda in `localStorage` `nr_quadro_grande` (`menu.js`, CSS in `index.html`). Col quadro grande la colonna può scendere fino all'82 % dell'altezza (prima 60 %): su finestre piccole copre un po' il retro dell'auto, è voluto.
- Sospeso 37: un secondo B chiude il bagagliaio se il menu è aperto su quella scheda (`gameMenu.tab`).
- Sospeso 39: «Tieni premuta la chiave…», OFF e «Come si gioca» sotto il blocchetto hanno un fondo scuro (`titolo.js`): la riga della strada non li copre più, al PC e al telefono.
- Provato: 438 test verdi, foto a 1920×1080 e 1280×720 e al telefono in orizzontale, nessun errore in console. Da guardare sul PC vero: il quadro grande.

## 25/11/2026 · proprietario (Nico) · v0.164 (**Fiat Uno Turbo i.e. e Punto prima serie**)
- Dai disegni di Nico (zip del 25/11) due auto nuove, sprite normali e ad alta definizione con `strumenti/disegni_hd.py` (ruota ritagliata dal disegno stesso; sfondo già trasparente, quindi niente `sfondo_via.py`, che si mangiava il contorno nero). Maschera della vernice dell'Uno fatta a mano: si ricolora solo la parte grigia, la fascia scura sotto resta.
- **Uno Turbo i.e.** (`uno`, € 16.000 dal km 90, piccole sportive): 1.3 con **turbo IHI VL2 vero** (0,6 bar, ritardo e valvola come R5 e 2002 Turbo; la curva di `GEN_DATA` è quella senza pressione), 105 CV a 5750 e 147 Nm a 3200, 845 kg, C510 3,909/2,267/1,44/1,029/0,875, finale 3,353, 175/60 R13; due kit turbo suoi. Prova: 0-100 in 8,7 s, 203 km/h (vera 8,3 s, ~200).
- **Punto 75** (`punto1`, € 4.500 dal km 5, utilitarie): 1.2 Fire 8V da 73 CV e 106 Nm, 860 kg, 3,909/2,158/1,48/1,121/0,897, finale 3,733, 165/65 R14. Prova: 12,2 s, 171 km/h (vera ~12 s, 170). Le due auto entrano nel test delle prestazioni (`test/telaio.test.js`).
- Aperto: i rapporti e la pressione dell'Uno sono «media» (le fonti non sono d'accordo su terza, quarta e bar); WAV dell'allungo mandati a Nico per sentirle.

## 25/11/2026 · proprietario · v0.163 (**righe sotto le auto e ruote fuori scala**)
- Tolti i residui del fondo da dieci disegni di auto, la riga piena del sottoscocca al neon e il bordo duro dell’ombra di contatto. Il neon illumina l’asfalto e la luce proietta ancora l’ombra della carrozzeria.
- Corretti i raggi grafici in base al passo e alle misure delle gomme, anche per il traffico e le versioni con kit. Prove in Chromium su desktop e mobile, 437 test passati.

## 25/11/2026 · proprietario · v0.162 (**nottolino OFF e START**)
- La chiave gira mentre la tieni premuta. Il motorino parte con il gesto e dopo 1,2 secondi si entra nel Viaggio. Se molli prima, torna su OFF e il suono sfuma. Invio e Spazio fanno partire la sequenza.
- Provati mouse, touch e tastiera nel browser. 437 test passati.

## 24/11/2026 · cognato · v0.161 (**pulsante bagagliaio, cambio gomma animato**)
- Pulsante **BAGAGLIAIO** (tasto B) nella barra in alto tra MENU e TELEFONO (`menu.js`, icona `box` in `premium.css`): apre dritto la scheda del bagagliaio, un altro clic la chiude; anche nel dock a schermo intero.
- **Cambio gomma** (`cambiogomma.js`, nuovo; `changeTyre` di `viaggio.js`; «Usa» sulla scorta in `game.js`): ora si fa anche in corsa, l'auto va nella corsia di destra e si ferma, poi il protagonista (il tuo aspetto) scende, va al bagagliaio (CLAC), porta la scorta alla ruota, in ginocchio: crick, TAC TAC TAC, cambio, giù; torna con la forata (SBAM), risale. ~15 s, U accelera ×3. La gomma torna buona solo a lavoro finito. Il menu si chiude da solo per guardare la scena. Provato nel browser (V40 in corsa, foto); test `test/cambiogomma.test.js` (437).
- Da guardare sul PC: se il ritmo del cambio (15 s) va bene e se l'inginocchiato si legge.

## 24/11/2026 · cognato · v0.160 (**Luca Tuning: numeri sullo schermo, fiamme in officina**)
- Richiesta di Luca: CV, Nm, kg e 400 m erano due volte (riquadro del pannello e schermo del banco nella scena). Tolto il riquadro dal pannello (`officina.js`, più spazio ai pezzi); lo schermo (`interni_hd.js`, `SHOP_MON`) ha anche i 400 m e, passando sopra o toccando un pezzo, le differenze in verde/rosso accanto a ogni numero (`NightOfficina.anteprima`). Lo schermo è spostato a sinistra sopra il pannello degli attrezzi: a destra restava sotto il pannello del negozio.
- Fiamme da Luca: col gas libero si sgasava ma le fiamme uscivano solo sulla strada, coperta dalla scena. Ora `shopFiamme` le disegna sullo scarico della tua auto nella scena, con gli stessi disegni della strada (kit compresi) e la marmitta rovente; lo stato del fotogramma arriva da `nightRun.fx`. Provato nel browser con la V40 e il kit (al limitatore e al rilascio).

## 24/11/2026 · cognato · v0.159 (**impennata rifatta sulla fisica**)
- Luca: troppo finta, partiva come un aereo, restava su al limitatore, e non deve essere una mossa. Tolto l'innesco «da fermo dopo 5 metri» e la potenza per tonnellata come interruttore. Ora `SupraSim.impennata` confronta la **spinta di adesso** (accelerazione della cassa addolcita su 0,4 s, quindi il primo colpo schiaccia solo la cassa) con quella che serve a quell'auto (peso × distanza baricentro-asse dietro contro accelerazione × altezza baricentro × G del 4-link × «film»). «film» = 1,6 per quello che la fisica semplice del gioco non ha (ponte che si torce, molle che rimbalzano), cresce coi CV per tonnellata (×0,7-×1,2), +15 % con gomme da drag, svanisce sopra i 70 km/h. Tra 85 e 100 % il muso si alleggerisce soltanto (il «cenno», più visibile di prima). Tetto 10°, molla più morbida (si tira su, non scatta).
- Provato nel gioco vero (E36 preparata, automatico, W a fondo): la cassa si siede, il muso si stacca a ~7 m, sale a 8° in seconda, cala da solo verso i 90 km/h. Al limitatore in prima torna giù. Colpo di frizione in seconda: a 30 km/h si alza (10° la E36 al massimo, 2° la E36 poco preparata), a 40 di meno, a 60 solo cenno; di serie niente; con le semislick niente. Test `test/impennata.test.js` (435).

## 24/11/2026 · cognato · v0.158 (**scoppiettii coi pezzi di scarico, volumi, launch**)
- Scoppiettii al rilascio decisi da **scarico + catalizzatore/collettore** (`SCOPPI`, `scoppiPop` in `tuning.js`, usato da `dspCfg`): tutti e due di serie = niente scoppi e niente borbottio, il primo livello di uno dei due ne fa qualcuno, poi crescono di numero e di forza fino al massimo (scarico da gara + decat). Misurato con `ascolta.mjs` sulla E36 (sgasate, 10 s): di serie 0 colpi, terminale + cat sportivo 46, gara + decat 114, niente saturazione. La mappa pop & bang scoppietta anche con lo scarico di serie.
- Scheda **Suoni** da Luca: «Volume scoppiettii» (rilascio, sintesi e campioni di scarico e pop & bang) e «Scoppi al limitatore» (taglio d'accensione, 2-step, 3-step). Il livello di prima dei botti al limitatore è il 200 % (un pelo sotto), di serie al 100 % = metà. Si sentono subito.
- **Launch**: spento non limita più niente (lo stutter box limitava i giri in folle anche col launch spento); si accende solo se la centralina ha il launch (o c'è lo stutter box), altrimenti un avviso. Test `test/launch.test.js`.
- Aperto: ascoltarli sul PC (i numeri dicono che non è rotto, non che è bello).

## 24/11/2026 · cognato · v0.157 (**il banco prova da Luca dice la verità**)
- Lo schermo BANCO PROVA nell'interno di Da Luca Tuning (`interni_hd.js`, `dynoDati`) mostrava «280 ± 40 CV» a caso. Adesso: nome dell'auto, CV e a che giri, Nm e a che giri, limitatore, turbo con i bar (mappa ECO/FORTE compresa) o aspirato, peso e kg/CV (col pilota, come nel riquadro dell'officina), e le curve vere di CV (arancio) e Nm (azzurro) da 1.000 giri al limitatore, con un cursore che le scorre. Stessi conti di `estimatePeak` di `sim.js`; si ricalcola solo quando cambiano auto o pezzi. Tutto a sinistra perché il pannello del negozio copre la parte destra dello schermo.

## 24/11/2026 · cognato · v0.156 (**i cursori dei suoni da Luca tornano a contare**)
- Luca: nella scheda Suoni dell'officina, volumi al minimo o al massimo non cambiavano niente in strada. I cursori erano collegati bene (misurato: a 0 % i campioni spariscono, a 200 % salgono di 6 dB), ma i campioni stavano 18-20 dB sotto il motore sintetizzato (rifatto più forte nella v0.142), quindi non si sentivano comunque. `CMP.k` in `campioni.js` da 1,1 a 3,2: col turbo e lo scarico della V40 i campioni ora stanno ~9 dB sotto il motore (prima ~19), a 200 % sono quasi alla pari. Saturazione del mix 0,004 % al 100 %. A 200 % su tutto il mix può toccare lo zero: lì decide l'orecchio.

## 24/11/2026 · proprietario (Nico) · v0.155 (**quadro e pulsanti in alto a sinistra**)
- Sul computer il quadro strumenti (`#hudP`) e i pulsanti di guida (`#dash`: AVVIA, AUTO, TC, LAUNCH, STRUM., fari, MAPPA, finestrini, e la fila di `comandi.js`) stavano in basso a sinistra e coprivano l'auto, le fiamme e chi arriva da dietro. Ora stanno in una colonna in alto a sinistra (`.hud-col`, `cruscottoInAlto` in fondo a `menu.js`): riquadro del viaggio, sotto il quadro, sotto i pulsanti (più bassi), tutto sul cielo e sui palazzi. Se la finestra è stretta la colonna si rimpicciolisce da sola (fino a ×0,6) per non scendere sulla carreggiata (1920: ×1; 1280: ×0,81). Al tocco niente cambia (STRUMENTI e DATI).
- Aperto: Nico lo guarda sul PC; se il quadro sembra piccolo si può allargare la colonna (`.hud-col` in `index.html`, 280 px).

## 24/11/2026 · cognato · v0.154 (**impennata in partenza da fermo**)
- Luca: BMW preparata, il muso non accenna. Provato nel browser come lui (dal minimo, automatico, W a fondo): la E36 da 1.400 CV parte a 1.500 giri, il turbo non ha pressione fino ai 6.000 e il controllo di trazione taglia, quindi la spinta del momento non arrivava mai alla soglia. Ora in partenza da fermo decide la **potenza per tonnellata** (con gomme da drag, asciutto, gas a fondo): almeno 280 CV/t col 4-link da drag, 380 col 4-link. Il muso va su appena le gomme mordono (5-9 km/h), arriva a 12° e resta su fino a ~60 km/h, poi ricade. Provato nel browser: E36 ed R5 su a 12°, con l'urlo del pilota. Motori di serie restano a terra (test, 432).
- R5 che «slitta»: con la bidisco da corsa (1.140 Nm, il motore al massimo ne fa 675) la frizione non slitta; in seconda e terza sono le gomme dietro che pattinano (600 CV su 970 kg): giri che salgono e velocità che non segue. Con la frizione di serie (380 Nm) o rinforzata (570) e il motore spinto slitta davvero: l'officina lo dice in rosso.

## 24/11/2026 · proprietario · v0.153 (**nottolino Racing**)
- Il blocchetto del reel Turn the Key prende il posto della chiave precedente. Il rilascio su START, Invio e Spazio richiamano l’avvio del Viaggio. Il menu conserva i tre salvataggi e il suono di avviamento.

## 24/11/2026 · cognato · v0.152 (**lo scoppio ti porta via di corsia**)
- Idea di Luca: sopra gli 83 km/h (`FOR.sbandaKmh`) lo scoppio cambia corsia da solo, una a caso tra quelle accanto (dalla prima o dalla terza c'è solo una scelta), con l'avviso «La macchina ti scappa a destra/sinistra!». Se di là c'è qualcuno, l'urto lo fa il gioco come sempre. Niente col pilota automatico che accosta. `foraSbanda` in `forature.js`, un test in più in `test/forature.test.js`; 430 in tutto.

## 24/11/2026 · cognato · v0.151 (**impennata secca**)
- Luca: deve prendere, alzarsi e basta, di potenza. Molla della salita più rigida (k 150, c 11): da staccata a 12° in 0,2-0,3 s; l'angolo può solo crescere finché si spinge, quindi resta piantato su invece di fare su e giù. Il colpo della frizione da solo non basta ancora (media della spinta su 0,3 s): il motore di serie resta a terra.
- La foto della v0.149 era una V40 solo perché è l'auto di partenza del browser di prova, con l'angolo forzato a mano: nel gioco le trazioni anteriori (V40, Golf, Panda...) non hanno i pezzi e la fisica non le alza nemmeno forzando la geometria (test). Impennano solo Supra, R5 Turbo 2 (motore centrale, trazione posteriore), 2002 Turbo, E30, E36, E34 (più bus e ambulanza).

## 24/11/2026 · cognato · v0.150 (**forature in due: lenta e scoppio**)
- `forature.js` (nuovo, dopo `strada.js`): due conti in km indipendenti, solo nel Viaggio e solo in movimento (`FOR`): **foratura lenta** ogni 15-20 km (colpo secco, la gomma perde piano, «tac» e un filo d'aria) e **scoppio** ogni 42-45 km sfasato di ± 5 (quindi 37-50): gomma a terra, scossa della ripresa, scritta da fumetto (`gomma` in `fumetti2d.js`), botto sintetizzato (schiocco saturato + colpo basso nella scocca + strappo), PSSSHHH dell'aria che scende di tono in ~2 s e poi la gomma a terra che sbatte a ogni giro di ruota finché non ti fermi (`NightForature.tick` dal ciclo di `index.html`). Tolte la foratura a caso di `viaggio.js` e la gomma dagli eventi a caso di `strada.js`. Prova: `NightForature.scoppio()`, `.lenta()`, `.stato()`. Test `test/forature.test.js` (6), 429 in tutto.
- Il suono è misurato fuori dal browser (picco 0,88, niente saturazione) ma «suona bene» lo decide Luca: WAV mandato in chat.
## 24/11/2026 · cognato · v0.149 (**impennata da film**)
- Luca: E36 e 2002 Turbo preparate non alzavano il muso. Le «Gomme da drag slick» avevano la presa di una slick da pista per tutto il tempo; quelle da drag in partenza tengono molto di più (μ 2,5-3). Col progetto acceso: slick da drag ×1,6 sotto i 22 km/h (×1 verso gli 80), ET Street ×1,25, sul bagnato peggio di prima. E quando la spinta che dura supera il 70 % di quella che serve (4-link, gomme da drag, asciutto, gas a fondo, prima o seconda, sotto i 90) parte l'impennata «da film»: il muso sale fino a 12° (3° con la wheelie bar), resta su finché spingi, ricade e rimbalza. Test `test/impennata.test.js` (423), conti in `docs/fisica/IMPENNATA.md` §0bis.
- Da sapere: servono **Barre di reazione → 4-link** o **4-link da drag** (Ruote e telaio), le gomme da drag calde e partire coi giri alti; dal minimo con un turbo enorme il motore si siede.

## 24/11/2026 · cognato · v0.148 (**da Luca Tuning il gas è libero**)
- Richiesta di Luca: nel negozio di Luca Tuning, appena entrato, l'acceleratore funziona come in strada. L'auto resta ferma col freno tirato, al primo colpo di gas la marcia va in folle (si rimette uscendo) e il motore sale di giri: monti un pezzo e lo senti subito. Col cambio automatico si avvia anche con la leva in D. (`game.control`, `game.gasMarcia`, `levaApply`/`startOn` in `index.html`.) Solo da Luca: negli altri locali il gas resta fermo.
- Il banco a rulli torna com'era: in fondo al pannello, «Sali sui rulli» apre la schermata grande (la barra in basso resta come opzione, pulsante «Barra»). Test in `test/banco.test.js` (422).

## 24/11/2026 · cognato · v0.147 (**rulli dal vivo da Luca Tuning**)
- Da Luca Tuning, in cima al pannello, **Attiva rulli**: la macchina va sui rulli davanti al negozio (si vede la strada al posto della scena dell'interno, con pedana e rulli sotto le ruote) e in basso c'è la barra del banco: avvia, marce, gas a cursore o tasti 0-9 / ↑ ↓, freno, giri, CV, Nm. Il pannello dell'officina resta aperto: **monti un pezzo col motore in tiro e lo senti subito**; fiamme, kit e marmitta rovente sono quelli veri. «Curve» apre il banco grande di prima con la curva di potenza. (`banco.js`, `street2d.js`, `interni.js` `hide`, `game.canMount`; test in `test/banco.test.js`, 421.)
- Aperto: provarlo sul PC col suono; sul telefono in verticale la barra è stretta (il gioco chiede comunque di girarlo).

## 24/11/2026 · cognato · v0.146 (**testi delle chat più naturali, gatto Fufi**)
- Richiesta di Luca (la fidanzata li trovava «tradotti dall'inglese»): tutti i 908 nodi delle chat riscritti come li scriverebbero due persone che si mandano messaggi (punteggiatura, «eh», «mica», «va'», frasi intere al posto delle formule da verbale), **stessa trama, stessi bivi, stessi effetti e flag**. Stanno in `chat_modifiche.js` (il livello dei ritocchi per ID, sopra `chat_dati.js`): rigenerando `chat_dati.js` dal materiale restano. Le risposte uguali della presenza sono rimaste volutamente «troppo accomodanti» (è il segnale dell'horror).
- Il gatto di Elena si chiama **Fufi** (era Pasta). Nelle domande di casa la presenza sbaglia ancora: dice «Fido» (prima «Pesto») e, alla domanda «Quando dici Fufi, di chi parli?», parla di un peluche (prima della cena: il gioco di parole con pasta non c'è più). La domanda «Chi si è preso la casa?» è diventata «chi è che comanda in casa tua?» (risposte uguali).
- Ritoccati anche gli epiloghi A/C/D (`storia.js`), B1/B2 (`regia.js`) e i sottotitoli delle quattro incursioni. Restano col vecchio testo il materiale in `materiale_chat/` e i documenti in `docs/storia/` (Pasta compreso): non entrano nel gioco. 414 test ok.

## 24/11/2026 · cognato · v0.145 (**progetto impennata, in prova**)
- Fisica dell'impennata in `sim.js` (`SupraSim.impennata`, `[IMPENNATA]`): momento della spinta contro il peso attorno alle ruote dietro, inerzia di beccheggio, tetto della wheelie bar (2,5°) o del paraurti (7,5°), ricaduta con botta. Solo trazione posteriore, solo col progetto acceso. Pezzi in `impennata.js` (Ruote e telaio: barre di reazione → 4-link da drag, wheelie bar), grafica in `street2d.js`, niente cambio corsia col muso su, interruttore in Sviluppatori (ricarica la pagina). Test `test/impennata.test.js` (420).
- Banco R&D `node strumenti/impennata.js`: il limite è la gomma, non il motore. Su strada solo la **R5 Turbo 2** tentenna (86-95 % della spinta che serve, si stacca per un attimo); Supra e BMW no (servirebbero 1,76 g, la gomma ne dà 1,3). Tabella e conclusioni in `docs/fisica/IMPENNATA.md` §0.
- Aperto: provarla sul PC con la R5 (pezzi al massimo, slick calde, frizione a 3/4 dei giri). Se un giorno arriva una pista da drag preparata, le altre impennano da sole.

## 24/11/2026 · cognato · v0.144 (**motore muto riparato**)
- Dalla v0.142 il motore sintetizzato era muto nel gioco (avviamento e motore spariti, restavano scoppi e turbina dei campioni): `index.html` manda al worklet solo il testo di `BQ` ed `EngineDSP`, e le costanti nuove `DSP_TB`/`DSP_CB` di `dsp.js` restavano fuori → errore al primo campione. Ora `dspConst` le copia; se il worklet va in errore (`onprocessorerror`) si passa al motore sulla pagina invece di restare muti. `test/worklet.test.js` ricostruisce il worklet com'è nel gioco e controlla che suoni (fallisce se manca una costante). **Regola**: una costante nuova usata da `EngineDSP` va aggiunta a `dspConst` in `index.html`.

## 24/11/2026 · proprietario (Nico) · v0.143 (**fiamme dello scarico a scelta da Luca Tuning**)
- Officina di Luca, scheda nuova **Fiamme** (`officina.js`, `drawFiamme`): cinque kit più «Come viene» (`FIAMME_KIT` in `fiamme.js`): **Ossidrica blu** € 1.800 (getto blu col cuore bianco), **Lanciafiamme** € 2.600 (lunga e piena, arancio e gialla), **Mitraglia** € 1.500 (botti a raffica), **Smeraldo** € 3.200 (verde), **Neon viola** € 3.600 (viola e rosa con lingue blu). Ogni scheda ha l'anteprima animata (gli stessi disegni della strada: `fxFlameV`, `fxTorch`, `fxBang`). Si compra una volta e si rimonta gratis su ogni auto (`game.s.fiamme`, `fiammeMonta`, `fiammeKit`).
- Come i kit veri le fiamme escono **da qualunque auto**, anche di serie, al rilascio e al limitatore (`index.html`: `fkit` arma il rilascio e il limitatore; `effetti2d.js`: tipo con `fiammeScegli`, colore con `fiammePal`, tavolozze nuove `verde` e `viola` con luce e palline di fuoco dello stesso colore). Con la valvola dello scarico in silenzio niente. Senza kit tutto come prima. Test in `test/fiamme.test.js` (413).
- Aperto: guardarle sul PC; prezzi da rivedere se sembrano troppo alti o bassi.

## 24/11/2026 · cognato · v0.142 (**suono di turbo, cambiate e aspirazione**)
- Turbo: la nota della girante non è più un fischio fisso a 5-9 kHz ma aria intorno a una nota più bassa, con le bande dell'albero, che sale dentro ogni marcia e cala alla cambiata; forte mentre prende giri, più calma a pressione ferma; sotto un «vooosh» grave che cresce coi bar. Aria del compressore più cupa (prima più di metà dell'energia era fruscio sopra i 6 kHz). Cambiata: innesto metallico + botta della trasmissione + leva. Aspirazione: cassa del filtro, tubo, aria che pulsa coi cilindri, «whoomp» al colpo di gas. Anelli dei campioni di turbo, compressore e cambio rifatti (CMP_VER 5). Manopole in `DSP_TB`/`DSP_CB` (`dsp.js`). **Scarichi e collettori non toccati** (il test dei livelli degli scarichi ora misura il solo scarico).
- Aperto: va ascoltato sul PC (sei MP3 prima/dopo mandati a Luca); la Supra di serie ha il soffio del turbo più basso di prima (~3 dB(A)): era quasi tutto fruscio acuto.

## 24/11/2026 · proprietario (Nico) · v0.141 (**interfaccia Street Racing**)
- Riquadro Partita con garage notturno e sprite dell’auto, obiettivo prima delle statistiche, navigazione a pixel e barra compatta al tocco. Lo stile si sceglie in Impostazioni → Grafica.
- Avvisi, domande, quartieri, capitali e traguardi usano pannelli opachi con icone a pixel, titoli leggibili e colori per tipo. Gli avvisi usano la stessa scadenza per la barra visiva e per la coda.

## 24/11/2026 · proprietario (Nico) · v0.140 (**quadri originali di V40, Supra ed E30**)
- Tre quadri in **Originale dell’auto**: Volvo con display verde e strumenti a destra, Supra con contagiri centrale, BMW con scala ambra e contachilometri a rulli. Le cornici e i quadranti fissi sono memorizzati in cache.
- Il totale dei chilometri legge il salvataggio della singola auto anche nel quadro grande; il contatore del viaggio continua a mostrare la distanza della partita.

## 24/11/2026 · proprietario (Nico) · v0.139 (**scritte sulla strada: tre interruttori**)
- Impostazioni → Grafica → **Scritte sulla strada** (riquadro nuovo, `menu.js`): **Scritte da fumetto** (gli sticker che escono dalla marmitta, urti, frenate e il lampo PERFETTA!; è il vecchio «Grafiche anime», `S.anime`), **Versi del pilota** (le vignette «VRAAAAM!» sopra la testa e la faccia stupita, `S.reazioni` → `street2d.reaOn` in `reazioni.js`; prima si spegnevano insieme ai fumetti: chi li aveva spenti li trova ancora spenti), **Pensieri** (tutti / solo la storia / spenti, `S.pensieri` → `game.pensMode` in `pensieri.js`).
- «Solo la storia» tiene i pensieri della trama (capitali, eventi strani, Jeshka, la notte: `vgThink(testo, true)`). Con «spenti» gli eventi strani che erano un pensiero escono nel riquadro della domanda, e le frasi di Jeshka e dello specchietto come avviso: la storia non si perde. Test nuovo in `test/pensieri.test.js` (410).

## 24/11/2026 · proprietario (Nico) · v0.138 (**i 60 fps anche fuori città, controllo nella prova di fumo, schermata iniziale**)
- **Paesaggi**: contando i comandi di disegno paesaggio per paesaggio (densità doppia, notte) le capitali erano a 1.100-1.900, ma fuori città 3.100-6.700: tralicci, cavi, pioppi, cedri, il Fuji, le mesas, i cipressi, la gru e la rete dello sfascio, il ponte del Wangan si disegnavano pixel per pixel a ogni fotogramma. Ora ogni forma è una figura sola (`batch(g, fn)` in `street2d.js`: rettangoli raggruppati per colore; `ridge`, `text`, `drawNearSide`, `paesaggi2d.js`, `vita2d.js`, `sfascio.js`): tutti i paesaggi tra 830 e 1.900. Stesso fotogramma prima e dopo: differenza media sotto 0,2 su 255 (qualche pixel dove due linee trasparenti si incrociano). Provato e scartato un «raccoglitore» generale dei fillRect (`lotti2d.js`): nel browser senza scheda video rallentava del 12-15 %.
- **Controllo** (punto 1): passo `comandi:N` in `strumenti/prova.js` (conta i comandi di 60 fotogrammi, fallisce sopra il tetto) e nella prova di fumo a San Gimignano di notte con la pioggia a densità doppia, tetto 2.600 (oggi ~2.000). Provato che fallisce col tetto basso.
- **Schermata iniziale** (`titolo.js`): al telefono in orizzontale il cruscotto sta a destra, più piccolo, e non esce dallo schermo (Pixel 7, iPhone 13, iPhone SE: sospeso 26 chiuso); l'auto prende la luce della scena (fredda dal cielo, calda dal lampione), ha il contorno scuro e il riflesso sull'asfalto, un lampo sul faro; per una partita nuova c'è la E36 blu del prologo (disegno ad alta definizione: la V40 ha solo quello piccolo), per una partita cominciata l'auto che guidi; sfondo con foschia sulla città lontana, bagliore all'orizzonte, riflessi delle luci della città sull'asfalto, fari di ricerca più morbidi (non tagliano più il logo). `NightPrologo.arte` dà anche `recolor` e `load`.
- Aperto: guardare sul PC fuori città (Wangan, Bassa, Route 66) che restino 60 fps.

## 24/11/2026 · proprietario (Nico) · **prova sul PC: 58-60 fps**
- Dopo i tre giri sulle prestazioni (v0.131-v0.137) Nico misura **58-60 fps** sul suo PC (prima 11-24). Obiettivo raggiunto, sospeso 27 chiuso.

## 24/11/2026 · proprietario (Nico) · v0.137 (**prestazioni, terzo giro: meno comandi alla scheda video**)
- Contati i comandi di disegno di un fotogramma (notte, pioggia, Roma): **3.877 `fillRect`**, 281 `drawImage`, 80 sfumature rifatte, ~2 tele nuove (gli sbuffi di fumo, finché la loro scorta non è piena). Una scheda video paga ogni comando: tanti rettangoli piccoli costano molto più dei loro pixel. Ora si riempiono in una figura sola: pioggia (1.300 → 1), `span` (le ellissi a righe: nuvole della pioggia, ombre, 760 → 1 per ellisse), riflessi sull'asfalto in 6 livelli di trasparenza (`vitaRiflessi`, ~350 → pochi), riflesso tremolante dei lampioni, sampietrini di Roma (~280 → 2). Totale ~900 `fillRect`. Stesso fotogramma prima e dopo: differenza media 0,1 su 255.
- Nel browser di prova (senza scheda video, anche quella «emulata» è software) non cambia niente, come previsto: lì conta solo il numero di pixel. Sul PC vero conta il numero di comandi: va visto sul contatore.
- Aperto: «30 fps esatti» su uno schermo a 60 Hz vuol dire fotogrammi appena sopra i 16,7 ms (il browser ne mostra uno ogni due rinfreschi) oppure browser senza scheda video. Serve la riga del **Contatore FPS** (Impostazioni → Grafica) dal PC vero: fps, ms del gioco, della strada, del browser e nome della scheda video (sospeso 27).

## 24/11/2026 · cognato · v0.136 (**proposta: progetto impennata**)
- `docs/fisica/IMPENNATA.md`: impennata solo se la fisica lo permette (μ_eff·G ≥ b/h), trazione posteriore, slick calde, 4-link, peso dietro, colpo della frizione; pioggia e trazione anteriore no; grafica a taglio verticale con tetto a 8°; interruttore «Progetto impennata» in Sviluppatori (spento = gioco identico); piano in 6 passi e 5 domande per Luca. Nessun codice cambiato.

## 23/11/2026 · cognato · v0.135 (**risposte sulle capitali**)
- Luca ha risposto alle sei domande di `docs/storia/PROPOSTA_CITTA.md` (sezione 5): collegamenti veri all'inizio e strani più avanti; momenti forti a Roma (Colosseo), Washington (obelisco), Tokyo (torre di luci), Vienna da decidere; bivi come progetto futuro (`SOSPESI.md` 28); la storia va confermata tutta con Nico. Tolto l'avviso per Luca, messo quello per Nico.

## 23/11/2026 · proprietario (Nico) · v0.134 (**prestazioni, secondo giro**)
- Fatto (da 11-24 fps verso 50-60, senza togliere animazioni; unito col primo giro della chat di Luca, v0.131-v0.133): **la tela dello schermo** non è più grande quanto lo schermo (con 4K o lo zoom di Windows anche 8 milioni di pixel a passata) ma un multiplo intero della scena (×2 a densità doppia, ×3 a quella normale, `fitScreen` in `street2d.js`): si disegna in una passata a pixel netti e il browser la porta alla misura vera con la scheda video (`image-rendering: auto`); prima erano due passate e una tela d'appoggio da 3,7 milioni di pixel. Bagliore, colori e vignettatura sulla tela interna **anche con lo zoom della ripresa** (tra 60 e 160 km/h c'è quasi sempre: prima si tornava alla strada lenta a tutto schermo). Bagliore: i due livelli sommati su una tela piccola e poi una passata sola (`nitido2d.js`). Quadro strumenti grande quanto si vede (era quasi tre volte i pixel, `drawHudPro`). Il gradino automatico delle Prestazioni ricordato da prima si rimisura una volta (`PREST_RIMISURA`). Strumento `strumenti/misura_fps.js` (fps, stili e layout per fotogramma, `--sonda` per funzione, `--profilo` della CPU, `--js` per spegnere una cosa, `--gpu`).
- Misure nel browser di prova (senza scheda video, quindi più lento di un PC vero; contano i rapporti), 1920×1080, notte, pioggia, città: gradino più basso **da 19,6 a 47,6 fps**, densità doppia **da 10,5 a 18**, «Automatica» da ~15 a ~35-40. Stesso aspetto (stesso fotogramma confrontato con la vecchia strada: differenza media 4 su 255). Test 409, prova di fumo, foto di notte, giorno, fermi al bar, entrata, interno.
- Aperto: guardare il contatore FPS sul PC vero (sospeso 27). Se a densità doppia resta sotto i 50, la prossima cosa sono le carrozzerie e i passanti (tanti disegni piccoli).

## 23/11/2026 notte · cognato · v0.133 (**quale scheda video**)
- `index.html` (`GPU`, accanto a `fpsTick`): legge da WebGL la scheda video che usa il browser e la scrive nel contatore FPS; se è un rendering software (SwiftShader, llvmpipe, «Basic Render Driver») scrive SENZA SCHEDA VIDEO e all'avvio dà un avviso con come riaccendere l'accelerazione grafica. Il Canvas 2D usa già la scheda video quando il browser ce l'ha accesa: questo serve a scoprire se sul PC di Luca è spenta. Prossimo passo possibile: presentazione in WebGL (ingrandimento, bagliore e colori fatti da uno shader).

## 23/11/2026 notte · cognato · v0.132 (**prestazioni, primo giro**)
- Stesso aspetto, meno lavoro. `leggero.js` (primo script): le scritture sulla pagina che non cambiano niente (testi, `hidden`, classi, `aria-*`, stili uguali) non si fanno più, prima erano ~35 a fotogramma. Pilota (`pilota2d.js`) ridisegnato al massimo 20 volte al secondo e su tela in memoria. `blit` (`nitido2d.js`): la tela di mezzo non si rifà a ogni fotogramma e niente mipmap. Riflesso bagnato (`wetHD`) capovolto e sfumato in una volta (da 180 copie a pochi tratti). Bagliore, colori da anime e vignettatura sulla tela interna prima dell'ingrandimento (`presentFx` in `street2d.js`; con lo zoom come prima). Dentro un locale la strada sotto non si presenta (`NightInterni.covers`) e la scena misura la pagina 4 volte al secondo. Il quadro grande nel menu non rilegge `offsetWidth` a ogni fotogramma.
- Contatore FPS (Impostazioni → Grafica) ora dice i ms: gioco (strada) e browser. **Luca: dimmi i numeri sul tuo PC** (in guida e al bar): da lì si capisce se il collo è il codice o la scheda video/pannelli (vetri sfocati `backdrop-filter`, ombra del cruscotto). In cloud: da 12,5 a ~14 fps a densità doppia (senza scheda video, poco indicativo). 409 test ok. Due chat sullo stesso lavoro (Luca e Nico): misure in `strumenti/carico.js` dell'altra.

## 23/11/2026 · cognato · v0.131 (**sfruttamento del motore grafico**)
- `node strumenti/carico.js` misura quanto pesa ogni parte su un fotogramma (pilota, logica, asfalto bagnato, foschia, ingrandimento, luci, fisica, città, passanti, effetti, vita, scritte) e stampa le barre col totale; schema, metodo e storico in `SFRUTTAMENTO.md`; skill `night-run-sfruttamento` per rifarla quando la chiedete. Prima misura: ~66 % del fotogramma su un PC medio (stima dal cloud, ±30-50 %); i pezzi più pesanti sono il pilota in auto e la logica. Luca vede 11-24 fps sul suo PC: serve un contatore vero (da fare). Avviso per Nico in `AVVISI.md`.

## 23/11/2026 · cognato · v0.130 (**marmitta rovente più calma**)
- Tempi del rosso (`MARMITTA` in `fiamme.js`): di serie comincia prima e ci mette di più (da 13 a 21 s, prima 15-21), media da 9,5 a 15 (prima 10-14,5), spinta da 3 a 7 (prima 2-5,5). Test aggiornati.

## 23/11/2026 · cognato · v0.129 (**marmitta rovente rifatta**)
- Via l'alone tondo grande e biancastro (era la luce notturna larga più il bagliore): ora di notte c'è solo un bagliore stretto sulla bocca e il riflesso rosso sull'asfalto (di giorno solo il metallo e il riflesso tenue).
- Il terminale si scalda a pixel (celle da mezzo pixel del disegno): rosso ciliegia scuro → rosso → arancio, giallo quasi bianco solo alla bocca al massimo; il tubo si spegne a scalini verso la carrozzeria, il centro è più chiaro, il contorno diventa rosso cupo, il buco resta scuro e poi brilla dei gas; il calore tremola e al massimo staccano faville minuscole. Costanti in `MARM` (`effetti2d.js`). Provato con `strumenti/scarichi.js --rossa` e nel gioco sulla V40 di serie.

## 23/11/2026 · proprietario (Nico) · v0.128 (**il blocchetto come nel modello**)
- Il blocchetto d'accensione della schermata iniziale (`titolo.js`) ora segue l'immagine del proprietario: pannello «ACCENSIONE» in metallo spazzolato con le viti agli angoli, spie BAT / OLIO / MOT in alto a destra, arco con LOCK, ACC, ON e START e un puntino ambra che segue la chiave, la chiave vista da sopra (testa ovale con la presa a righe) che gira nel quadrante, e sotto «QUADRO SPENTO → ACCESSORI → AVVIAMENTO IN CORSO → MOTORE ACCESO» con la barra a dieci segmenti che si riempie.

## 23/11/2026 · proprietario (Nico) · v0.127 (**via il fascio di luce dal blocchetto**)
- Il fascio di luce che passava sopra il blocchetto era il riflesso lucido del pulsante «premium» (`premium.css`, `.gate .go::after`, animazione `pShine`): nella schermata iniziale ora è spento.
## 23/11/2026 · cognato (Luca) · v0.126 (**vignette a versi**)
- Fatto: le nuvolette del protagonista non dicono più parole («WOW!», «SORPASSO!»), fanno **solo versi** come chi imita la macchina (`reazioni.js`): secondo il momento (accelerata, partenza, sorpasso, scoppi, limitatore, turbo), secondo il motore (`REA_FAM`: tre cilindri «TRATRATRA!», diesel «BRUUUUUU!», cinque cilindri «BWAAAAAAH!», sei «UUUAAAAAAH!», utilitaria «NIIIIIII!», turbo «VRUUU FIIIUUU!») e negli scoppi secondo la preparazione (`REA_BOTTO`: leggera POP!, media PUPUPU!, spinta TRATATAN! / TARATARATA!). Più carattere: le lettere escono una alla volta e ballano, l'ultima salta su; scoppi, limitatore e partenze hanno la vignetta a punte che trema (più gialla e coi colori alternati quando l'auto è spinta); coda a punta verso la testa. Check: approvati 1, 2, 3, 4, 8, 9, 12, 17, 19, 23 (tolti dai sospesi). Test 409, foto di tutti i tipi su V40 e Polo, nessun errore.
- Aperto: guardarle guidando sul PC (sospeso 25).

## 23/11/2026 · proprietario (Nico) · v0.125 (**la chiave vista da sopra**)
- La chiave è ora una **barretta verticale** al centro del cilindro, vista dalla testa dall'alto, che ruota quando tieni premuto (LOCK → ACC → ON → START). I fari di ricerca sono ritagliati davvero nel cielo (prima un fascio passava ancora sopra il blocchetto).

## 23/11/2026 · proprietario (Nico) · v0.124 (**schermata iniziale: più vita, chiave di taglio**)
- **Blocchetto d'accensione** rifatto: ghiera cromata, targa con LOCK/ACC/ON/START (e i puntini che si accendono), la chiave vista **di taglio dalla testa**, infilata nel cilindro, che gira con lui.
- Via l'insegna «SOLO AVANTI» dal palazzo (ora è scritta sul dirigibile che passa) e il cartello dice **ULTIMA USCITA**.
- **Fari di ricerca** rifatti: stanno nel cielo (ritagliati sopra la città), con la base che brilla, mai sulla strada né sul blocchetto. Tolti il fascio lungo dei fari dell'auto e il cono del lampione di destra.
- **Più sfondo**: case sulle colline con finestre e camini, pini, **ruota panoramica** che gira con le cabine che brillano, dirigibile con scritta a led, stelle cadenti, stormi di uccelli, cinque gruppi di finestre che si accendono e spengono.
- Provato: foto a 1280×720 e 1920×1080, chiave in giro, 4 test, prova di fumo. Da guardare dal vivo.

## 23/11/2026 · proprietario (Nico) · v0.123 (**la chiave si gira davvero**)
- **Schermata iniziale** (`titolo.js`): via le luci che passano e le scie; strada ferma, lampioni che sfarfallano. Sfondo animato in CSS: luna con alone, nuvole, due fari di ricerca, un aereo, luci rosse sui palazzi, finestre che si accendono e si spengono (trovate leggendo i pixel del quadro).
- **Niente più pannello «Accendi e parti»**: c'è il blocchetto d'accensione con la chiave. Si **tiene premuto** (mouse, dito, Invio o Spazio): ACC, ON, poi START col motorino; a metà la chiave torna indietro e il motore non prende. In fondo il motore prende, le spie (BATT, OLIO, MOT) si spengono e parte il gioco. Le tre partite sono portachiavi su una barra; «Come si gioca» è un fumetto.
- **Suono**: l'avviamento non è più sintetizzato a mano ma reso una volta con `EngineDSP` e `SupraSim` del gioco (motorino, presa, colpo di gas, minimo); se non è pronto, riserva semplice. **Non posso ascoltarlo: da giudicare a orecchio.**
- Le prove automatiche partono subito (solo i clic veri girano la chiave). Dopo il caricamento Ctrl+F5.

## 23/11/2026 · proprietario (Nico) · v0.122 (**aggiornamenti subito**)
- Dopo un caricamento su `main` il gioco poteva mostrare il codice vecchio fino a 10 minuti anche ricaricando: `sw.js` chiedeva i file alla rete ma passando dalla cache HTTP di GitHub Pages. Ora chiede sempre se il file è cambiato (`cache: 'no-cache'`: se è uguale arriva un 304), e `VERSIONE` è `nr-3-aggiornamenti`. Il service worker nuovo si attiva alla seconda apertura dopo il caricamento; intanto si forza con Ctrl+F5.

## 23/11/2026 · proprietario (Nico) · v0.121 (**la schermata iniziale vive**)
- **Scena animata** (`titolo.js`), sempre con animazioni CSS sulla scheda video (nessun ridisegno: lo scatto della v0.103 non torna): auto del traffico che passano con fanale rosso, faro bianco e scia; le quattro frecce che lampeggiano; il lampione spento che ogni tanto sfarfalla; il telefono che pulsa; stelle che brillano.
- **Il tempo cambia a ogni avvio**: sereno, pioggia o nebbia, a caso (si prova con `?meteo=pioggia` nell'indirizzo).
- **«Accendi e parti» gira la chiave**: il pannello scende, le frecce si spengono, i fari si accendono forte, la telecamera spinge in avanti e si sente un avviamento (motorino, motore che prende, colpo di gas, minimo; sintetizzato). Poi parte il gioco di sempre. Funziona con clic e con Invio o Spazio; le prove automatiche partono subito.
- **Logo**: scintille e sotto, al posto di «Stanotte si corre» fisso, una frase che cambia (sette frasi: capitali, motori, meteo, partite...).
- **Partite come schede**: auto, dove sei arrivato (capitale), km, soldi e ultima volta.
- Provato: foto delle tre atmosfere, sequenza della chiave con clic vero (il gioco parte e non ci sono errori), schede con tre partite finte; 405 test.
## 23/11/2026 · cognato · v0.120 (**fiamme allineate allo scarico, marmitta rovente**)
- **Fiamme e terminale allineati su tutte le auto**: la fiamma usciva sempre 2 pixel sotto il punto `ex` (in `frame` di `street2d.js` il disegno sta a `top - k` e la fiamma a `top + k`: ora tutte e due a `- k`; si vedeva bene sulla V40, fiamma sotto il terminale). Il terminale montato da Luca era disegnato sempre in fondo al paraurti (x 0) anche sulle auto col kit e lo scarico laterale: ora sta centrato su `ex`. Le auto di serie avevano tutte `ex: [3, h-11]` a occhio (fiamma nel vuoto dietro il paraurti): misurati sui disegni (sotto il paraurti, in fondo alla coda); col kit corretti A112 (scarico laterale 6 px più in basso), bus e ambulanza. Foglio di controllo: `node strumenti/scarichi.js [--nuda] [--rossa 0.8]`; test in `test/scarichi.test.js`.
- **Marmitta rovente**: gas oltre metà negli ultimi 1.500 giri (limitatore compreso) scalda lo scarico; il terminale (o il tubo sotto il paraurti) diventa rosso scuro, rosso, poi arancio quasi bianco con alone e riflesso sull'asfalto. Di serie / poco preparata comincia a 15 s (pieno a 21), media a 10 (14,5), spinta a 2 (5,5); fuori dal tiro si raffredda piano (~10 s dal massimo). Livello = `flameTier`. `MARMITTA`, `marmittaPasso`, `marmittaRossa` in `fiamme.js`, `fxMarmitta` in `effetti2d.js`, `marmitta` nello stato di render. Provato nel browser sulla V40 di serie in P (rossa a 17 s, incandescente a 22, ancora rossa dopo 6 s). 404 test (con i 4 delle reazioni di Nico).

## 23/11/2026 · proprietario (Nico) · v0.119 (**il protagonista reagisce, vapore, fari sul bagnato**)
- **Il protagonista in pixel art**: la figura in auto era a vettori sfumati; ora si porta alla griglia di mezza unità dei disegni HD (`drvPixel` in `pilota2d.js`), con colori a livelli e il contorno scuro dei passanti, senza perdere occhi e bocca (sopracciglia, occhi e bocca più grandi in `personaggio.js`).
- **Nuvolette di pensiero** (`reazioni.js`, nuovo): accelerazione forte, launch (pronti / via), sorpasso, scoppio grosso, motore al limitatore. Esce sopra la testa una nuvoletta con la sua frase (WOW!, ANCORA!, CHE SPINTA!, SORPASSO!, CHE BOTTI!...) e in faccia compare lo stupore (occhi grandi, bocca a O). Mai più di una ogni 7-11 secondi, ogni tipo ha il suo riposo. Si spegne con Grafiche anime.
- **Vapore**: colonne dai tombini più alte e larghe, e dallo sfiato sul tetto dei locali di ramen/soba (prima `meta.steam` non faceva niente).
- **Fari sul bagnato** (`fxFariBagnato`): la luce dei fari e del fanale si specchia sull'asfalto; molto con la pioggia, appena sull'asciutto; più forte il fanale quando freni.
- Provato nel browser (prima e dopo, con 3 foto per cosa); 401 test.

## 23/11/2026 · proprietario (Nico) · v0.118 (**livelli: locali dietro i passanti, riflessi sotto le auto**)
- **Passanti e locali**: le facciate dei locali (bar, benzinaio, Sosta 24, motel, officine, Autosalone, sfascio, piazzetta) erano disegnate dopo i passanti, quindi chi camminava sul marciapiede spariva dietro l'edificio. Ora in città e nei paesi i locali si disegnano prima dei pedoni (`placesEarly` in `draw` di `street2d.js`); traffico e auto restano nel passaggio delle entità, dopo. Fuori da città e paesi non cambia niente.
- **Strisce di luce sull'asfalto**: i riflessi verticali di insegne e lampioni (e le scintille sul bagnato) erano in `vitaFront`, dopo le auto, e passavano sopra la carrozzeria. Ora sono `vitaRiflessi` (`vita2d.js`), disegnati prima delle auto: stanno sulla strada e la macchina ci passa sopra. `RIFL_K` 1,7 compensa la penombra che viene dopo.
- Provati: 397 test, prova di fumo, foto dei locali (benzinaio, Sosta 24, motel, Luca, Nico, bar) prima e dopo.

## 23/11/2026 · proprietario (Nico) · v0.117 (**fiamme dal vero scarico, gomme del kit più piccole, rilascio nel video**)
- **Fiamme e scoppi partono dal punto vero dello scarico** nel disegno col kit carrozzeria: prima partivano sempre dal paraurti dietro (`ex: [3, ...]`), anche dove lo scarico del kit è laterale (Golf, E36, E34, Audi 80, A112, Polo, Punto, Williams, Doblò, Van...). Misurato sui disegni di 23 auto (`spriteT.ex` in `cars.js`); restano come prima il bus e l'ambulanza (scarico non visibile) e le auto senza kit.
- **Gomme del kit più piccole** su BMW M3 E30 e Golf: col kit la ruota era il 5 % (E30) e il 15 % (Golf) più grande di quella di serie. Nuovo campo `wk` in `GEN_DATA[id].spriteT` (scala del disegno della ruota, letto da `genWheel` di `street2d.js`) e `wr` più piccolo: E30 14,4 (wk 0,935), Golf 14,2 (wk 0,91).
- Video «di serie e preparate»: ogni clip fa **accelerazione, rilascio, accelerazione...** (`waves`/`ONDE` in `strumenti/reel/preparate.js`), così si sentono borbottio e scoppi al rilascio di tutti i motori; le preparate hanno sgasate ferme + tirata in marcia a ondate (tutte e tre, BMW compresa). 397 test e prova di fumo ok.

## 23/11/2026 · proprietario · v0.117 (**più fluidità con fiammate e scritte**)
- Alleggerito il disegno di fiammate, aloni, fumo e fumetti. Le scritte riusano il disegno delle lettere, e gli avvisi misurano la loro posizione prima di spostarsi.
- Frequenza e durata degli scoppi, impostazioni del motore e suono restano quelli della preparazione. Provati i 397 test e il disegno nel browser a densità doppia e semplice.

## 23/11/2026 · proprietario (Nico) · v0.116 (**video: la 205 e la Golf tirano le marce lunghe**)
- Nel video «di serie e preparate» la 205 e la Golf preparate facevano un rumore strano: sono a trazione anteriore con 700-800 CV, da fermi il controllo di trazione tagliava il gas quasi sempre e il motore restava a un regime quasi fisso. Ora fanno le sgasate da ferme e poi una tirata in marcia (2ª, 3ª, 4ª, 5ª a gas pieno, i giri salgono e scendono a ogni cambiata), tagliata prima del limitatore in ultima (`mode: 'tira'` in `strumenti/reel/preparate.js`).
- Solo per il video: nelle due tirate le gomme hanno +80 % di aderenza (`grip` nella ripresa), il gioco non cambia. La BMW è rimasta com'era.
- `suono_preparate.js` non fa più andare oltre lo zero il picco del suono. Non toccato il gioco.

## 23/11/2026 · proprietario (Nico) · v0.115 (**video «di serie e preparate»**)
- Quattro strumenti nuovi in `strumenti/reel/` per un video verticale di ~66 s: tre auto (E30 col motore della Supra, 205 GTI col cinque cilindri della 850 R, Golf col 3.0 dell'M3 E36) prima di serie e poi preparate (swap, pezzi, kit, neon, cerchi). Fermo al semaforo fa sgasate e limitatore, poi parte a fondo.
- `suono_preparate.js` rifà il suono con motore, campioni dei pezzi (turbina, valvola, scoppi, limitatore a raffica) e compressore del gioco, partendo dallo stato della fisica salvato a ogni passo.
- Scritte da fumetto spente nelle riprese (coprivano auto e fiamme). Uso e ordine dei passi: in testa a ogni file. I video non vanno nel repository.
- Non toccato il gioco, solo strumenti.

## 23/11/2026 · proprietario (Nico) · v0.114 (**monumenti definiti, come le case**)
- Tutti i monumenti delle capitali sono stati ridisegnati **al doppio della risoluzione** (pixel da mezza unità) in `citta_monumenti.js`: pietra a conci con luce da sinistra, colonne scanalate coi capitelli, archi, cupole a spicchi, frontoni, finestre accese, faro dal basso che schiarisce solo il monumento. Si riconoscono: il Colosseo con i tre ordini di arcate e il lato crollato, il Pantheon col portico, San Pietro, la Torre Eiffel a traliccio con le tre piattaforme, l'Arco di Trionfo col fregio e i gruppi scolpiti, Notre-Dame col rosone e le due torri, il Big Ben col quadrante e Westminster, il Tower Bridge, il London Eye e il Riesenrad con le cabine, lo Stadshuset con le tre corone, il Fernsehturm, la Porta di Brandeburgo con la quadriga, il duomo di Berlino, il Tyn, San Vito, lo Stephansdom col tetto a losanghe, la Karlskirche, il Metropolis, il toro di Osborne, Santa Justa, la torre di Belem, il castello di Sao Jorge, il Partenone, il Campidoglio, l'obelisco e il Lincoln Memorial.
- I vecchi disegni semplici sono stati tolti da `citta_dati.js`. Le tessere dei monumenti hanno `hd: true` e il gioco le usa come sono.
- Da guardare sul PC con l'auto in movimento (da fermi l'inquadratura taglia in alto).

## 23/11/2026 · proprietario (Nico) · v0.113 (**più carattere alle città**)
- Ogni capitale ha ora i suoi **oggetti del marciapiede** (`citta_dettagli.js`): a Roma pini, cipressi, nasone, fontana, tavolini di trattoria, cartello ZTL, Vespa; a Parigi colonne Morris, fontanelle Wallace, metrò Guimard, lampioni a due globi, chioschi verdi; a Londra cabine e cassette rosse, cartello della metropolitana, lampioni neri, fermate, ringhiere; a Stoccolma bandiere, T-bana, biciclette, betulle; a Berlino semaforini Ampelmännchen, U-Bahn, colonne della pubblicità, Döner, pezzi del Muro; a Praga lampioni gotici, statue, birreria; a Vienna Würstelstand; a Madrid metrò, madroño e terrazze; a Lisbona palme, lampadine di festa, pastelaria, pannelli di azulejos; ad Atene ulivi, chioschi, taverna con pergola, gatti; a Washington bandiere, cassette blu, idranti gialli, metrò, ciliegi, hot dog.
- Sulle **facciate**: targhe delle vie nei colori del posto (VIA DEL CORSO, RUE DE RIVOLI, REGENT ST W1...), bucato e madonnelle a Roma, fioriere, croce verde e losanga del tabacchi a Parigi, **pub** con le lettere d'oro e l'insegna a bandiera a Londra, bandiere di Svezia, Grecia e Stati Uniti, graffiti a Berlino, azulejos e lampadine a Lisbona, prosciutti a Madrid, statue sui tetti, bouganville ad Atene. Sull'**asfalto**: LOOK RIGHT e doppia riga gialla a Londra, sampietrini a Roma.
- **26 monumenti** (otto nuovi: Pantheon, Notre-Dame, Tower Bridge, duomo di Berlino, Karlskirche, toro di Osborne, torre di Belem, Lincoln Memorial), su un basamento di case lontane e a distanza regolare.
- Da guardare sul PC con l'auto in movimento; se qualcosa è troppo fitto o troppo poco si regola `propP` e `landEvery` in `citta_dati.js`.

## 23/11/2026 · proprietario (Nico) · v0.112 (**le capitali sembrano città vere**)
- Prima tutte le capitali erano Tokyo con un altro nome (konbini, ramen, pagode). Ora ognuna ha i suoi palazzi, le sue insegne nella lingua del posto (BOULANGERIE, PUB, BIERGARTEN, TAPAS, TAVERNA...), i suoi quartieri (con i nomi di `capitali.js`) e i suoi monumenti sullo sfondo, illuminati: Colosseo e San Pietro, Torre Eiffel e Arco di Trionfo, Big Ben e ruota panoramica, Stadshuset, Fernsehturm e Porta di Brandeburgo, Tyn e San Vito, Stephansdom, Metropolis, Santa Justa, Partenone, Campidoglio e obelisco. File nuovi `citta2d.js` e `citta_dati.js`, aggancio in `street2d.js` (`setCity`). Tokyo non è cambiata.
- Strumenti del reel in `strumenti/reel/` (LEGGIMI.md); nelle riprese del teaser la leva va in D (prima l'auto restava ferma).
- Da guardare sul PC: se i colori di notte (tutto un po' viola) e i monumenti vi piacciono; i monumenti si vedono bene solo con l'auto in movimento (da fermi l'inquadratura taglia in alto). Non toccano la storia: è la parte «A» della proposta per Luca.

## 23/11/2026 · proprietario (Nico) · v0.111 (**proposta sulle capitali per Luca**)
- Scritto `docs/storia/PROPOSTA_CITTA.md`: com'è il giro oggi, cosa manca (le città sembrano tutte uguali, i collegamenti si ripetono) e sei domande per Luca. Niente trama inventata. Avviso per Luca in `AVVISI.md`, sospeso 23.

## 23/11/2026 · proprietario (Nico) · v0.110 (**pausa, avvisi del telefono, nomi dei salvataggi, mappa del diario**)
- **Pausa** (`pausa.js`): Esc ferma gioco e suono e apre una finestrella; Menu completo, Impostazioni e Salvataggi aprono il menu a schede e chiudendolo si torna alla finestrella. «Salva e torna al titolo» chiede conferma.
- **Premi sul telefono**: traguardi e valigette guadagnate arrivano come avvisi del telefono (uno alla volta, tocco = la loro app). Tolto il doppione «Valigetta di bronzo» a destra. Senza telefono resta la coppa grande.
- **Salvataggi**: ogni partita ha un nome (matita sulla casella) e «oggi / ieri / N giorni fa».
- **Diario**: mappa a serpentina con le dodici capitali, la strada fatta, dove sei e un punto per ogni momento; tocco sulla foto la ingrandisce.
- Da guardare sul PC: se la pausa a due livelli è comoda, se la coppa dei traguardi vi manca (si rimette facilmente), se la mappa piace.

## 23/11/2026 · proprietario (Nico) · v0.109 (**pulizia del codice**)
- Controllo del codice morto: tolte `renderUps` e `suspLabels` (index.html) e `sim0` (polizia.js), nessuno le chiamava; tolta `desk-fine.png` (uscita della prova di fumo) e messa in `.gitignore`. Restano esportate ma senza uso `bancoSim`, `gvMedia`, `gvVincita` (le provano i test), `FLAME_TIERS`, `ST_CAT_NAME`. Immagini e suoni: tutti usati.

## 23/11/2026 · proprietario (Nico) · v0.108 (**check e avvisi sul titolo**)
- Check: nessun commit nuovo su `main`, 384 test su 384, prova di fumo senza errori. Corretto il punto 20 dei sospesi: gli avvisi a destra aspettano finché c'è la schermata iniziale o il prologo (`index.html`).

## 22/11/2026 · cognato (Luca) · v0.107 (**pezzi per tutti i motori, cambi lunghi, compressori veri**)
- Supra (2JZ): da Luca ora ha gli stessi reparti delle altre: aspirazioni (pannello, cono, il suo filtro, airbox con presa fredda, cornetti), cilindrata (alesata e +300 cc), benzina (pompa, iniettori) e i cambi sport e da corsa regolabili. La frizione bidisco OS Giken ora regge 1.500 Nm (con la cilindrata maggiorata 1.300 non bastavano). I diesel restano senza camme e catalizzatore apposta (c'è il FAP).
- Cambi: il da corsa di serie in ultima al limitatore tira a 350 km/h sulle belle (dai 200 CV: Supra, M3, M5...), 320 sulle normali, 300 sulle piccole (Panda, Twingo...) e sui mezzi pesanti; il cambio sport con la ghiera tutta lunga arriva a 300/275/255 e il bus a 200. È la velocità del rapporto: se il motore non ha i cavalli, l'aria lo ferma prima.
- Turbo: il modello nuovo della v0.106 vale già per ogni turbo (tutte le auto, V40, Supra, swap). I compressori invece adesso vanno a cinghia: il volumetrico dà pressione piena dai bassi, il centrifugo cresce coi giri, niente ritardo e niente valvola in rilascio. Test in `test/cambi.test.js`.

## 22/11/2026 · cognato (Luca) · v0.106 (**turbo più vero, dentro e fuori**)
- Fisica (`sim.js`, costanti `SIM_TB`): la girante la muove l'energia dei gas di scarico (giri × aria × pressione, che si alimenta da sola: il turbo grosso «entra» invece di salire a rampa), la wastegate comincia ad aprire al 95 % del target e la capsula risponde in 0,12 s (picco del 5-15 % e assestamento sul target, un filo di tremolio), a metà gas meno pressione e a un quarto quasi niente, a farfalla chiusa depressione fino a −0,7 bar sul manometro (`sim.mapB`). La girante resta lanciata negli stacchi brevi (la pressione torna in 0,2-0,3 s).
- Suono (`dsp.js`): soffio dell'aria nel compressore in due bande che salgono con la girante e sibilo d'aspirazione, soffio della wastegate quando regola, fischio che in rilascio resta e cala invece di sparire, valvola con attacco netto e getto brillante che scende di tono. Campioni della valvola rifatti più puliti e nitidi (`pssh`, `pssh_grossa`, `trombetta`, `doppio_pistone`, `ricircolo`: attacco sotto il millesimo, meno grave, coda della turbina che rallenta), valvola +4 dB e fischio +2,4 dB, in abitacolo il gruppo motore dei campioni non è più tagliato a 3.200 Hz. Test in `test/turbo.test.js`.
- Da sentire sul PC: se il soffio è giusto o troppo (si regola col cursore di ogni componente nei Suoni).

## 22/11/2026 · cognato (Luca) · v0.105 (**pop & bang tra le centraline, volano a quattro livelli**)
- Pop & bang: tolta la spunta dal menu di pausa (Guida). Ora è l'ultimo livello del reparto Centralina da Luca Tuning, «stand-alone + mappa pop & bang» (Supra: «Elite 2500 + mappa»): niente cavalli in più, solo scoppi e fiammate in rilascio; sui diesel non c'è. Chi aveva la spunta accesa la ritrova montata, gratis, sulle auto con la centralina programmabile.
- Volano: reparto suo nella Trasmissione, separato dalla Frizione (che ora decide solo quanta coppia regge). Originale, pesante in ghisa (giri che salgono e scendono il 35-40 % più piano, minimo più basso e rotondo), alleggerito, superleggero in alluminio (giri quasi al doppio della velocità, minimo più alto e ballerino, tintinnio del cambio in folle). Chi aveva la frizione rinforzata o da corsa (che prima alleggeriva anche il volano) ritrova il volano alleggerito montato e suo. Test in `test/volano.test.js`.
- Corretto mentre provavo il volano: col superleggero e tutto al massimo una partenza su sei a gas pieno si spegneva (il controllo di trazione toglieva il gas a frizione chiusa vicino al minimo, e l'antistallo della frizione automatica scattava a 880 giri fissi, sotto il minimo di quel motore). Ora le soglie seguono il minimo vero e il TC non taglia lì: nessuna partenza spenta su tutte le auto.
- Corretto: l'anomalia «Corsia d'emergenza» scriveva «{Auto}»; ora dice l'auto che stai guidando. Numerazione tornata su v0 (le v1.00-v1.04 sono le v0.100-v0.104).
- Da decidere (in `SOSPESI.md`): le potenze col massimo dei pezzi si moltiplicano senza freno.

## 22/11/2026 · cognato (Luca) · v0.104 (**gomme che sgommavano da sole, controllo di fisica e motori, volume dei pezzi**)
- Luca: passando da in movimento a fermi le gomme restavano a sgommare, anche a motore spento, e smettevano solo riprendendo velocità. Causa in `sim.js`: dalla v0.71 la curva della gomma oltre il picco perdeva il segno, e con lo slittamento all'indietro (freno motore, scalata, ruote lanciate su un'auto fermata) la gomma spingeva avanti invece di frenare: la ruota girava all'indietro sempre più forte. Effetto anche su una scalata brusca: ruote bloccate, motore spento e l'auto che non frenava affatto. Corretto; in più `sim.ferma()` ferma ruote, trasmissione e gomma quando il gioco ferma l'auto di colpo (Luca Garage, tutorial, «Vai a», fondo della retro). Test in `test/fermo.test.js`.
- Controllo da pilota su tutte le auto, di serie e col massimo dei pezzi: frenate 100-0 tra 40 e 54 m, freno motore, veleggio, 0-100 e punte credibili; motori che partono, tengono il minimo e rispettano il limitatore. Da decidere: col massimo dei pezzi le potenze si moltiplicano senza freno (E36 1.393 CV, A112 da 70 a 595).
- Suoni di Luca Tuning: sotto ogni componente che suona un cursore VOLUME (0-200 %, «100 %» per tornare a posto), vale su strada e nell'ascolto, salvato nel computer (`nr_campioni`). Test in `test/campioni.test.js`.

## 22/11/2026 · proprietario (Nico) · v0.103 (**schermata iniziale: quadro fermo**)
- Nico: l'animazione della v0.102 scattava ogni tanto e le ruote sembravano ferme (giravano troppo veloci per i 60 fotogrammi: l'effetto delle ruote dei carri nei film). Fatto: `titolo.js` disegna **un quadro fermo, una volta sola** (e di nuovo solo se cambia la finestra): l'auto della partita ferma in corsia d'emergenza con le quattro frecce e i fari accesi, il protagonista appoggiato dietro col telefono acceso (`pgStanding`, posa `phone`), le scie del traffico come in una foto a lunga posa, il cartello USCITA 18 KM, il lampione in mezzo spento, la città con l'insegna SOLO AVANTI e la luna. Si muove solo la telecamera (zoom e spostamento lentissimi in CSS, fatti dalla scheda video: niente ridisegno, niente scatti).
- Da guardare sul PC: se piace così.

## 22/11/2026 · proprietario (Nico) · v0.102 (**schermata iniziale nuova**)
- Fatto: `titolo.js`, la schermata iniziale rifatta. Sfondo animato alla risoluzione del gioco con gli attrezzi del prologo (`NightPrologo.arte`): autostrada di notte, luna, città con le antenne e l'insegna SOLO AVANTI, colline coi tralicci, lampioni coi coni (uno ogni tanto si spegne), portale AUTOSTRADA/USCITA 18 KM, traffico e camion che sorpassiamo, e **l'auto della partita scelta** in primo piano coi fari e qualche botto dallo scarico. Logo in alto a sinistra, pannello a destra: per una partita già cominciata dice «Il Viaggio continua», auto, km e soldi, e il pulsante «Continua il viaggio». Stessi id di prima (`#gate`, `#introMenu`, `#goBtn`).
- Corretti: il link «Crediti» sotto il pulsante era sparito con i salvataggi (v0.101); i traguardi comparivano sopra la schermata iniziale (ora aspettano, anche durante il prologo).
- Da guardare sul PC: se piace, e se la scena scorre fluida.

## 22/11/2026 · proprietario (Nico) · v0.101 (**tre salvataggi**)
- Fatto: `salvataggi.js`, tre partite separate (una di Nico, una di Luca, una di prova). La partita in uso resta dove è sempre stata, le altre aspettano da parte (`<chiave>@n`, `nr_pezzi@n`); cambiando partita si scambiano e la pagina riparte dal titolo. Ognuna ha la sua auto, i soldi, i pezzi montati, il personaggio e le foto del diario; impostazioni, tasti e volume restano del computer. Si sceglie sulla schermata iniziale (sopra «Accendi e parti») e nel menu, Partita → Salvataggi (lì chiede conferma). La partita di prima è la Partita 1. «Nuovo viaggio» cancella solo quella in uso. Test in `test/salvataggi.test.js`; provato nel browser andata e ritorno tra le partite.
- Da provare: anche nel programma per Windows (salva su file tutto il `localStorage`, quindi dovrebbe andare uguale).

## 22/11/2026 · proprietario (Nico) · v0.100 (**anomalie di Luca, due errori piccoli**)
- Fatto: le otto anomalie proposte da Luca e approvate da Nico in `VG_ODD` (`viaggio.js`), rare, senza musica, su tre livelli coi km: *si notano appena* (dal km 12: l'auto nello specchietto che sparisce quando cambi corsia, il cartello «USCITA 18 KM» che dieci km dopo dice ancora 18, la radio che dice il km in cui sei), *si possono verificare* (dal km 60: la tua auto gemella ferma in corsia d'emergenza con le quattro frecce e la stessa ammaccatura, il barista che ti saluta «come l'altra volta», un cippo «KM -n»), *lasciano qualcosa* (dal km 150: un thermos ancora caldo nella cassa del motel, sei auto tutte uguali in fila). Le prime sono pensieri, le altre finestre. Effetti nuovi in `vgOddFai`: `pens`, `radio`, `mirror`, `then`, cippo col suo numero, auto ferme che non si urtano (prima le «parcheggiate» non si vedevano proprio). Test in `test/anomalie.test.js`.
- Corretti: fruscio della radio di notte che usciva come spazi vuoti; la prova di fumo credeva di provare lo sfascio ma entrava nel negozio accanto della piazzetta; il test dei campioni falliva una volta su ~30 per caso (seme fisso).
- Serve da Luca: rivedere i testi brevi delle anomalie (li ha scritti Claude dalle sue idee).

## 22/11/2026 · cognato (Luca) · v0.99 (**officina più chiara**)
- Fatto: pallini dell'officina e dei Suoni uguali dappertutto (verde montato, grigio tuo, rosso da comprare o bloccato); nei Suoni un kit non tuo si ascolta da solo e si compra solo col pulsante «Compra e monta» della scheda; intercooler da competizione aria-acqua (`race`, `heat` 0,12); turbo rinominati con nomi da catalogo (stesse funzioni, la nota dice cosa fanno); la schermata saltellava perché l'anteprima al passaggio del mouse aggiungeva una riga sotto i numeri: ora la riga c'è sempre, vuota.
- Aperto: niente.

## 22/11/2026 · proprietario (Nico) · v0.98 (**prologo alla qualità del gioco**)
- Fatto: `prologo.js` ridisegnato alla stessa risoluzione del gioco (tela 1280×720, coordinate 640×360, disegni HD, attrezzi di Street2D: facciate, lampioni, marciapiede, luci, scritte). Lettera sul tavolo con carta intestata e firma; via dei Cantieri sotto la pioggia (la E36 mette la freccia, parcheggia, spegne, la portiera si apre e lui gira davanti al cofano fino al portone); studio con libreria, pendolo, tende e lampada, notaio più curato; garage con le auto una alla volta sotto la lampada (← → Invio, miniature, «Prendi questa»); autostrada con un camion vero e il portale. Suoni: pioggia, freccia, portiere, passi. Il notaio in piedi è un personaggio del gioco col tratto nuovo `abito` (`personaggio.js`).
- Errori corretti: intestazione della lettera mai in grassetto e righe spezzate a metà; il «camion» dell'autostrada era un rettangolo nero sul guardrail; la portiera della E36 era un rettangolo blu e lui ci camminava sopra; tutto stirato da 640×360 a pixel di grandezze diverse; scegliere l'auto mentre la scena cambiava poteva chiudere il prologo prima del titolo; `play` chiamato due volte di seguito apriva due prologhi; durante il caricamento il gioco sotto non sapeva che il prologo era in corso.
- Da guardare giocando: ritmo dell'arrivo (14 s) e volume della pioggia.

## 22/11/2026 · cognato (Luca) · v0.95 (**sgommare ma spingere: controllo di trazione e bagnato**)
- Segnalazione: E36 da 600 CV, quinta, gas a fondo: giri al limitatore, sembra che slitti la frizione e la velocità sale di poco. Misurato (simulazione e gioco vero): la frizione non c'entrava (giri motore = giri ruote), erano le **gomme che sgommano** e due cose che le rendevano inutili: il controllo di trazione tagliava tutto o niente (80 % del gas tolto per mezzo secondo a ogni micro-slittamento: in 3ª-5ª la coppia alla frizione saltava da 785 a 300-500 Nm) e il **bagnato** toglieva il 27 % di aderenza più un 12 % di aquaplaning. Con la pioggia e il TC spento l'E36 faceva 0-200 in 25-34 s.
- Fatto (`sim.js`): TC **progressivo** (nessun taglio sotto lo 0,10 di slittamento, massimo verso lo 0,22, si riprende in 0,07 s); bagnato −20 % (era −27 %) e aquaplaning −7 % (era −12 %); dopo il picco la gomma tiene di più (`tyre.fall` 0,45, era 0,6). Risultati E36 al massimo: asciutto 0-100 in 4,5 s e 0-200 in 9,2 s (prima 4,65 e 9,5), bagnato con TC 5,5 e 10,9 s (prima 7,4 e 15,4), bagnato senza TC 7,6 e 13 s (prima 10,4 e 25). Test in `test/accelerazione.test.js`; aggiornati i due test della pioggia (un quinto, non un quarto).
- Aperto: con gomme di serie e 600 CV, bagnato e senza TC, si sgomma ancora (giusto): 0-200 in ~22 s.

## 22/11/2026 · proprietario (Nico) · v0.97 (**componenti per tutte le auto**)
- Fatto: Nico ha chiarito che i disegni dello zip sono componenti per tutte le auto, non della Supra (la Supra è un'auto come le altre). In `componenti.js` niente più «prima la Supra, poi le altre»: una sola regola per tutte, il nome del pezzo (`COMP_NOMI`: gomme da drag e slick → slick, sportive e semi-slick → sportive, biturbo → il disegno coi due turbo, nessun turbo o compressore → niente, scarico da gara → dritto) e poi il livello nel catalogo di quell'auto (il primo = di serie, gli altri dal più semplice al più spinto sui disegni rimasti, `COMP_SCALA`). Test `test/componenti.test.js` riscritto (stesse regole per tutte, catalogo inventato in ordine).
- Aperto: il catalogo dello zip (`img/componenti/catalogo.json`) dice ancora «Toyota Supra RZ» nel campo `car`: è il file di Nico, lasciato com'è.

## 22/11/2026 · proprietario (Nico) · v0.96 (**illustrazioni dei componenti**)
- Fatto: dallo zip «Night-Run-Sprite-Componenti» in `img/componenti/` i due fogli (48 pezzi della Supra, 128×96 e 256×192 l'uno), le sei cornici delle rarità e il catalogo. `componenti.js` (nuovo): `compPos` sceglie la casella (Supra: il disegno esatto; altre auto: stesso reparto a livello simile, più qualche abbinamento per nome in `COMP_NOMI`; reparti senza disegno, come peso, benzina o cilindrata, niente), `compHTML` la mostra. Officina di Luca (`officina.js`): l'illustrazione grande nella scheda del pezzo toccato e una piccola accanto a ogni reparto (il pezzo montato). Valigette (`valigette.js`): un pezzo vinto esce come illustrazione dentro la cornice della sua rarità. `LICENZE.md`: nota sui ricambi di marca. Test `test/componenti.test.js` (353 test), provato nel browser.
- Aperto: i disegni sono della Supra: sulle altre auto (e sulle utilitarie) il turbo o lo scarico mostrati sono quelli della Supra del livello simile. Se arrivano disegni per altre auto si aggiungono al foglio.

## 22/11/2026 · cognato (Luca) · v0.94 (**frizione dello swap**)
- Causa del «sembra sempre slittare, in quinta vado al limitatore»: misurato in simulazione (quinta, gas a fondo da 4.000 giri) e nel gioco vero. Le auto di serie e le preparazioni pronte non slittano mai; slitta chi ha il **motore di un'altra auto (swap)**, perché la frizione restava quella dell'auto (V40 420 Nm contro i 440-920 Nm della Supra: slittamento al 35 % del tempo) e chi tiene la **frizione di serie con il motore al massimo** (50-100 %). Con la frizione in sovraccarico il motore non è frenato e resta al limitatore senza spingere: è la fisica giusta, ma il giocatore non ha modo di capirlo.
- Fatto: con lo swap la frizione vale quella del donatore allo stesso livello (serie, sport, corsa), mai meno di quella dell'auto (`offSwapApply`); in Modifiche un riquadro rosso avverte «la frizione regge X Nm e il motore ne fa Y» e manda in Trasmissione; guidando, se la frizione slitta a gas pieno per 1,5 s lo dice (una volta ogni 90 s).  Test in `test/officina.test.js` (337 in tutto).
- Rapporti del cambio regolabili: li avevo fatti anch'io (±15 % per marcia), ma nel frattempo la v0.91 aveva il suo cambio regolabile (sport: un rapporto per tutte le marce, da corsa: marcia per marcia) e ne ho tolto il mio, per non avere due serie di barre.
- Aperto: la frizione di serie con motore al massimo slitta ancora (voluto, dissero). Il «singhiozzo» a caso col livello sport non c'è.

## 22/11/2026 · cognato (Luca) · v0.93 (**scritte anime più varie, con interruttore**)
- Fatto: nuovo `fumetti2d.js`: per ogni rumore ora si sceglie tra 5-8 voci (scoppi della marmitta, urti, sfiato, cambio che gratta, clacson, frenata, partenza, auto sfiorata: oltre 60 in tutto, mai la stessa due volte di fila), con forme diverse (stella, esplosione irregolare col retino, raggi del clacson, strisce di velocità, sbuffi dello sfiato), testo a due tinte con riflesso e scintille. Aggiunte W, X, Y al carattere a pixel. In Impostazioni → Grafica c'è «Grafiche anime» (accese/spente): spente, niente scritte da fumetto e niente lampo «PERFETTA!» sulle cambiate; la scelta si salva. Test in `test/fumetti.test.js` (310).
- Prima versione scartata: troppo grande e carica (l'urto copriva mezza auto, l'eco si sovrapponeva, la nuvola dello sfiato copriva il tetto). Confrontata con le vecchie nelle stesse situazioni vere e rimessa alle stesse grandezze e posizioni di prima: le vecchie erano ben proporzionate.
- Aperto: gli scoppi alla marmitta con la finestra piccola finiscono sotto i pulsanti a sinistra (già prima). Non provato guidando con l'audio: foto fatte provocando gli eventi veri (urto, sfiato, strisciata) e le scritte a mano per gli altri.
## 22/11/2026 · cognato (Luca) · v0.91 (**Luca Tuning da meccanico**)
- Fatto: nelle auto da disegno e nella V40 ogni pezzo nuovo cambia la fisica. **Aspirazione** a scelta: pannello, cono, fungo, airbox con presa fredda e cornetti; i cornetti perdono ai bassi e regalano in alto, e nella sintesi ululano. **Cilindrata**: l'ultimo passo è sempre +300 cc e la coppia cresce come la cilindrata; dove il reparto speciale era già la cilindrata (le due Panda) va in fondo a quello. **Turbo**: cinque nuovi (`GEN_TURBO_PIU`), coi giri scalati sul limitatore dell'auto. **Benzina e iniettori** (`genFuel`): la pressione la limitano centralina e benzina, e la scheda del turbo dice quanta ne usi davvero. **Cambio** (`genGearbox`, `gbState`/`gbGears` in tuning.js): sport con un rapporto per tutte le marce, da corsa con un cursore per marcia, cambiate più rapide (`shiftMul` in sim.js); la regolazione sta in `S.adj[auto]` (`gk`, `gr`) accanto all'assetto. **Slick da drag** anche su Supra e V40. La frizione da corsa ora regge sempre 1,3 volte la coppia dell'auto preparata al massimo.
- Di serie non cambia niente (test). Per tenere uguale chi usava la mappa FORTE, la benzina di serie regge i turbo che l'auto aveva già, anche al +20 %; la V40 regge 1,5 bar come prima.
- Aperto: la Supra ha solo le slick (il suo catalogo era già pieno). I suoni nuovi (ululato dei cornetti, voci dei turbo e del cambio) li ho misurati, non sentiti.

## 22/11/2026 · cognato (Luca) · v0.89 (**la notte**)
- Fatto, da una critica di Codex scelta dal cognato (`notte.js`): **giorno e notte contano** (`game.dayK` da `tickAtmosphere`: di notte volanti in giro ×0,45 e pattuglia in coda meno spesso, eventi strani del viaggio ×1,6; di giorno ×0,4). **Radio che disturba** di notte ogni 5-11 km (55 %): fruscio e per 2,4 s il titolo diventa un avviso già sentito sulla strada qualche minuto prima (niente testi nuovi). **«Quella dietro»** (scena di Codex): di notte, uscendo da un benzinaio dopo il km 12, una volta: il benzinaio ha visto un'auto identica alla tua parcheggiata dietro, vai a vedere (vuoto) o lasci stare, poi «Numero sconosciuto: Non accenderla. La tua è quella dietro.». **Interfaccia Essenziale / Meccanico** in Impostazioni → Grafica. **Buio nelle incursioni**: via tutto tranne strada, cruscotto e lampade; il buio lascia libera la strada. Test `test/notte.test.js` (anche: ogni condizione dell'ultima porta è messa da qualcosa che succede davvero).
- Per il proprietario: proposta di anomalie in `AVVISI.md` (è storia: decidi tu). La scena «Quella dietro» è la prima cosa di storia scritta da noi: se non ti va, `NOTTE_DIETRO` in `notte.js`.
- Aperto: l'auto gemella nella scena sta dietro di te e col quadro aperto si vede poco; il buio vero va provato giocando un'incursione intera.

## 22/11/2026 · proprietario (Nico) · v0.92 (**gratta e vinci, sigarette, occhi stanchi, botta forte**)
- Fatto: `tabacchi.js` (nuovo): nel market della Sosta 24 tre gratta e vinci («Notte Fortunata» 2 €, «Corsia di Sorpasso» 5 €, «Jackpot Autostrada» 10 €; premi in `GV_PREMI`, si vince il 24-25 % delle volte, in media tornano 70/77/81 cent per euro, fino a € 500/10.000/100.000) e il pacchetto di sigarette (10, € 5,50: ognuna −7 % di sonno, una dietro l'altra quasi niente, un filo di sete e igiene). Si grattano da fermi dal bagagliaio: biglietto a tutto schermo con la patina che si gratta col mouse o col dito, «Gratta tutto», suonino. Traguardo «Botta di fortuna» (vinci € 100). `sensi.js` (nuovo): col sonno le palpebre (sopra e sotto, orlo curvo) si abbassano, ogni tanto si chiudono pesanti, nel colpo di sonno si chiudono del tutto (`senApertura`, al posto della vignetta in `viaggio2d.js`); urto con differenza oltre ~36 km/h: fischio a due toni, motore ovattato (passa-basso dopo il compressore, `nightRun.audio.comp`) e buio che torna in 6 s (`senBotta`, prova: `NightSensi.prova()`). `index.html`: due righe (lista dell'autogrill, `audio.comp` e `nightRun.audio`). Test `test/tabacchi.test.js` (335 test), provato nel browser.
- Aperto: fischio e ovattato vanno sentiti sul PC (non ascoltati).

## 22/11/2026 · proprietario (Nico) · v0.90 (**meteo: vento vero, città, ora, nebbia horror**)
- Fatto (decisioni di Nico al check): in `meteo2d.js` il vento ha una direzione per episodio e soffia sulla fisica (`sim.windV` m/s contro la marcia o a favore, `sim.windX` di traverso; in `sim.js` l'aria che frena è quella relativa all'auto, di serie 0 = Supra e V40 come prima): una Panda col vento contro perde più di 10 km/h di punta. Neve e nebbia anche in città (prima in città sparivano), la neve smette solo al mare e nel deserto. Tempo dinamico secondo l'ora (`meteoPesi`: nebbia all'alba e la sera, neve più facile di notte, vento di pomeriggio). Di notte la nebbia arriva poco da sola e sale nei momenti horror: durante un'incursione o, una volta su due, dopo una cosa strana (`horrorFog`). Fruscio del vento più basso, lento e senza sibili. Test `test/meteo.test.js` (329 test), provati vento e neve in città nel browser.
- Aperto: il fruscio va sentito sul PC.

## 22/11/2026 · cognato (Luca) · v0.85 (**cinque auto iniziali**)
- Fatto: dai disegni HD del proprietario cinque auto nuove economiche, all'Autosalone: **Fiat Panda 1000 Fire** (45 CV, € 3.000), **Citroën AX 1.1** (60 CV, € 3.500), **Renault Twingo 1.2** (58 CV, € 4.500) da subito, **Dacia Sandero 1.2 16V** (75 CV, € 10.500) e **Toyota Aygo 1.0** tre cilindri (69 CV, € 9.500) dal km 10. Dati veri del motore in `schede.js` (coi pezzi di ognuna e un reparto speciale), voce in `GEN_NEW`, freni (le tre vecchie senza ABS), posti, nomi, traffico, finestrini del guidatore, utilitarie in garage e documenti, le tre vecchie anche allo sfascio. Test 318 (`suoni.test.js` conta 25 auto), foto in guida, prova di fumo.
- Aperto: guardarle e sentirle sul PC.

## 22/11/2026 · proprietario (Nico) · v0.88 (**cambi veri per tutte le auto da disegno**)
- Fatto: messa nel gioco la ricerca di Codex (`docs/fisica/RAPPORTO_CODEX_CAMBI.md`, 54 fonti: manuali d'officina, cataloghi, omologazioni svizzere, schede Quattroruote). `GEN_CAMBI` ha ora 20 auto con marce, finale e misura delle gomme di serie; il raggio della ruota si calcola dalla gomma (`genRaggio`, 97 % del geometrico). Velocità massime vicine alle vere (Panda 158/164, Twingo 150/151, 206 204/210, A80 190/186, Doblò 161/164, 850 R 241/250). 322 test, provata la Panda nel browser.
- Aperto: restano coi cambi comuni solo i mezzi generici (taxi, polizia, furgone, ambulanza, autobus). Sicurezza media per 206, 308, Clio e Corsa (vedi il rapporto). Le utilitarie spesso arrivano alla punta in 4ª: è così anche nelle vere (5ª lunga di risparmio).

## 22/11/2026 · proprietario (Nico) · v0.87 (**rapporti veri del cambio**)
- Fatto: cercati sul web (prove su strada d'epoca, manuali, forum dei singoli modelli) i rapporti veri. Messi in `GEN_CAMBI` (`cars.js`) per Golf GTI 1.8 (3,48-2,12-1,44-1,13-0,912, finale 3,65), 205 GTI 1.9 (BE1, 3,69), Clio Williams (JC5-014, 4,067), 850 R (M56, 4,00), Aygo (C551, 3,55), AX (MA, 3,937), Grande Punto (C514, 4,07), Sandero e Clio (JH3), Corsa (F13, 3,94). Risultati vicini ai veri: Golf 186 km/h e 8,6 s, 205 207 km/h e 8,0 s, Williams 213 e 8,0 s, 850 R 244 e 7,1 s. Test in `test/telaio.test.js` (322 test).
- Aperto: senza dati sicuri restano coi cambi comuni Panda, Panda 141, Polo, Twingo, 206, 308, A3, Audi 80, A112, Doblò e i mezzi generici (taxi, polizia, furgone, ambulanza, autobus). Le fonti della 850 R (la R aveva l'M56H, prima più corta), di AX, Clio e Corsa sono da forum o schede di modelli vicini: da sistemare se qualcuno trova il manuale.

## 22/11/2026 · proprietario (Nico) · v0.86 (**fisica e trazione vere delle auto**)
- Fatto: le 25 auto da disegno avevano tutte lo stesso telaio (passo 2,50 m, baricentro a 50 cm, 62 % del peso davanti, gomme uguali) e le ruote pesanti della Supra. Ora ognuna ha i suoi dati (`GEN_TELAIO` in `cars.js`): passo e peso sull'asse motore dalle schede, baricentro stimato, aderenza delle gomme di serie (le strette degli anni 80 e quelle da furgone 0,90-0,94, le sportive 1,0-1,03), inerzia delle ruote dalla loro misura (`genInerzia`). Attriti di trasmissione in scala col peso per le piccole (`P.lossK`, in `sim.js` di serie 1: Supra e V40 identiche), così arrivano alla velocità vera (Panda 157, AX 164, Aygo 164, Polo 162). M3 E30: finale europeo 3,25 al posto di 4,10 (0-100 in 6,7 s, 237 km/h come la vera). Il resto dello scatto resta quello tarato da Luca. Test `test/telaio.test.js`, 321 test. Provata nel browser la 205 GTI (cambio al motel, telaio caricato, partenza): nessun errore.
- Aperto: si sente guidando: carico che va dietro in partenza (le trazioni anteriori corte e alte pattinano prima), frenate, ruote più leggere sulle piccole. I rapporti del cambio restano quelli comuni (5 o 6 marce): quelli veri di ogni auto si possono mettere quando servono. Notato: uscendo dal motel la leva resta in D e il motore non si avvia finché non la metti in P (era già così).

## 22/11/2026 · cognato (Luca) · v0.82 (**auto nuove in alta definizione, versioni tuning e camion**)
- Fatto: le 25 auto da disegno (tutte tranne Supra e V40) rifatte dai disegni nuovi del proprietario, alla misura di sempre e a densità doppia (`img/<id>_hd.png`), con le ruote disegnate a parte che girano. Strumenti: `sfondo_via.py` (toglie lo sfondo), `affina_ruote.py` (centro dal cerchione, raggio fino a terra), `disegni_hd.py` (carrozzeria, ruota, vernice senza i vetri, versione tuning allineata), `camion_hd.py` (motrice + rimorchio in un disegno, assi quanti servono). In gioco: `street2d.js`/`nitido2d.js` disegnano la densità doppia senza Scale2x, danni anche sul disegno grande (`dettagli2d.js`), finestrini del guidatore rimisurati a mano (`pilota2d.js`). Versioni tuning (`spriteT`): «Kit completo» € 1.600 nell'estetica di ogni auto. Tolti dai disegni tuning gli stemmi (A112, scritta M della E36, Doblò). Camion: `CAMION` in `cars.js`, 12 voci in `GAME_TRAFFIC` (classe `truck`, pesano su `mix.truck` dei luoghi), il traino del soccorso arriva col carro attrezzi. Test 318, foto di tutte le auto, dei kit, dei camion e del traino.
- Aperto: guardarle sul PC (punto 20 dei sospesi). Le auto «iniziali» dello zip (Panda 141, AX, Twingo, Sandero, Aygo) sono pronte ma non sono nel gioco: non ci sono ancora auto con quei nomi; se si vogliono si aggiungono con scheda e prezzo.

## 22/11/2026 · proprietario (Nico) per il cognato · v0.84 (**campioni: correzione degli stridii**)
- Fatto: ascoltati da Nico, i campioni della v0.83 sembravano stridii acuti e irriconoscibili. Misurato: i botti avevano perso il corpo basso (sotto i 300 Hz dal 65-95 % al 30-55 % dell'energia) e i fischi d'aria acuti ondeggianti erano peggio dei seni di prima. Ora: anelli di turbo, compressore e cambio uguali alla v0.78, botti col tubo più cupo e il tonfo più forte (bassi di nuovo al 56-90 %, come prima), stu-tu-tu senza il soffio acuto; colpi più deboli alzati con una saturazione morbida (`LIVELLO`). Confronto «in gioco» (V40 e Golf con motore vero) mandato a Nico.
- Aperto: da ascoltare di nuovo (punto 2 dei sospesi). Se ancora non va, si torna ai campioni della v0.78 (`git show 7656e4b~3` per i file).

## 22/11/2026 · proprietario (Nico) per il cognato · v0.83 (**campioni dei pezzi meno robotici**)
- Fatto: Luca voleva i suoni dei pezzi più veri. Misurati i 42 kit: botti di scarico e limitatore erano per l'86-97 % toni puri sotto i 150 Hz (una «cassa da discoteca»), fischio del turbo e cambio seni quasi perfetti. In `strumenti/campioni_pezzi.py` ora: il botto è un colpo d'aria che rimbalza nel tubo (`tube`) con un tonfo di rumore cupo, i fischi sono aria stretta intorno alla nota che ondeggia a caso (`breath`, `_wander`, `pslow`: gli anelli si richiudono senza giunte), i «tu» della valvola sbuffi risonanti, il clack del cambio e il «whomp» dell'aspirazione senza seni, un filo di spazio intorno ai colpi (`spazio`, corto: il riverbero vero lo mette il gioco). Sonorità pesata A riportata a quella di prima kit per kit (`LIVELLO`), così `CMP.g` resta giusto. `CMP_VER` 2. 318 test, nessuna saturazione nel mix con V40 e Golf.
- Aperto: **non ascoltato** (punto 2 dei sospesi). Luca ascolti in cuffia il file prima/dopo che ha Nico e dica quali kit ritoccare.

## 21/11/2026 · cognato (Luca) · v0.81 (**chicche dell'officina, dalle idee di Codex**)
- Fatto (solo le cose semplici delle proposte di Codex, niente astronave): **toccare un pezzo non lo compra più**: si apre la scheda con nome intero, carattere (turbo Pronto/Stradale/Allungo coi giri di entrata e i bar, giri a 130 km/h per rapporto finale e cambio, chili in meno), cosa cambia sulla tua macchina (CV e Nm con un decimale se sono pochi) e un pulsante che dice cosa succede («Compra e monta · € N», «Monta»); al telefono finalmente si vede cosa si compra. Le scelte hanno il nome breve invece di «LIV. 2». «Suono diverso · potenza invariata» dove un pezzo cambia solo il suono. Assetto: pulsanti «Come di serie» e «Consigliato dal kit». **Correzione**: il FORTE non supera più il limite della centralina (`turbo.cap`, `sim.boostTop`): il GT3582 sulla centralina originale restava a 1,0 bar ma il FORTE lo portava a 1,2; il turbo piccolo da 0,5 sale ancora a 0,6. Test: `test/chicche-officina.test.js`.
- Aperto: le altre idee di Codex non sono state fatte (punto 2 dei sospesi). Provato nel browser su PC (scheda, acquisto, chiusura); al telefono non provato.

## 21/11/2026 · cognato (Luca) · v0.80 (**scarichi a livelli e collettore più cattivo**)
- Fatto: **scarichi**: ogni auto da disegno ha cinque livelli (originale, terminale, catback, senza centrale, da gara), ognuno più corto, aperto, forte e ruvido del precedente (`suoni.js`: `exTer`, `exCat`, `exCen`, `exRace`; per le auto fatte a mano `suonoMix` fa i gradini in mezzo; il terminale della V40 ora ha un suono suo, prima era uguale al catback). **Collettore/cat** (Supra, V40 e tutte le altre): quattro livelli (cat originale a 400 celle, cat a 200 celle, collettore tubolare con cat a 100 celle, decat) che non aumentano solo il volume: `dsp.js` accetta in `tune.cat` `len` (tubo più corto), `tone` (picchi in su), `bark`, `edge` (mordente dopo il silenziatore) e `rasp`/`jet`, quindi il suono sale di tono, è più duro e ruggisce di più. Misurato con il motore audio vero (media su tre regimi): il volume cresce di livello in livello (Panda, Golf, A3, V40...), il tono (centroide) sale con ogni livello di cat. Test in `test/suoni.test.js`.
- Aperto: **non ascoltato**, solo misurato: i passi e il «cattivo» vanno sentiti sul PC (punto 1 dei sospesi). Il tono dei cat sulle auto con scarico di serie molto chiuso (Supra, V40) sale poco: lo scarico di serie toglie gran parte degli alti, come nella realtà. 850 R: lunghezza dello scarico ritoccata (`timbro`) perché il catback suonava meno del terminale.

## 21/11/2026 · cognato (Luca) · v0.79 (**suoni diversi per ogni auto**)
- Fatto: prima 20 auto su 25 suonavano quasi uguale (Panda, Punto, Corsa, Golf, A112, Audi 80 identiche; 205, 206 e Williams identiche; i cinque diesel identici). `suoni.js` sceglie la famiglia dalla scheda del motore (città, berlina, sportiva, tricilindrico, turbo, cinque cilindri, diesel, autobus) e costruisce voce, scarico di serie, scarichi sportivi, aspirazione, inerzia di giri e tempi di cambiata; dentro la famiglia ogni auto cambia per cilindrata, valvole, giri e una «firma» fissa. I diesel hanno ritocchi propri (`timbro` in `schede.js`: il furgone secco, l'ambulanza rimbombante, il taxi malandato, la polizia più raffinata). Misurato con il motore audio vero: nessuna coppia di auto suona uguale, i volumi sono bilanciati. Test: `test/suoni.test.js`, tutta la suite passa.
- Aperto: **non ho potuto ascoltare**, solo misurare (spettro, volume, ruvidezza): il timbro va giudicato a orecchio sul PC, auto per auto (punto 15 di `SOSPESI.md`). I turbo di serie (A3, 308, Clio, 850 R, diesel) non hanno ancora il fischio della turbina: la fisica li tratta come aspirati con la spinta già nella curva.

## 21/11/2026 notte · cognato (Luca) · v0.78 (**campioni audio dei pezzi del motore**)
- Fatto: scheda **Suoni** nell'officina di Luca (`campioni.js`, accanto a Modifiche e Swap motore). Ogni pezzo montato porta la sua voce sopra la sintesi: **42 kit in 10 componenti** (valvola pop-off con pssh, trombetta, doppio pistone, sbuffo, quattro stu-tu-tu diversi e «mezzo e mezzo»; fischio del turbo per taglia fino alla sirena da drag; compressore volumetrico, centrifugo, a vite; screamer della wastegate; aspirazione fungo/cornetti/airbox; borbottio in rilascio in sei caratteri; centralina crackle, pop & bang, mitragliatrice, capodanno, anti-lag; limitatore, 2-step, fucilata in cambiata, stutter; cambio a denti dritti e sequenziale; spurgo nitro di scena). 180 file in `audio/campioni/<componente>/<kit>/`, **fatti a codice** (`strumenti/campioni_pezzi.py`, niente registrazioni di altri, 11 MB, si scaricano solo i kit montati). Montando un pezzo non di serie la sua voce arriva da sola e gratis; gli altri kit si ascoltano (▶), si comprano una volta per tutte le auto e si montano, o si spegne il componente; volume dei campioni 0-150 %. Note dei kit scritte da critico, col «Verdetto». In `dsp.js` tre flag (`valv`, `turb`, `bur`) zittiscono sfiato e pompaggio sintetizzati e abbassano fischio e borbottio quando li fa un campione (senza flag tutto come prima). Livelli tarati col nuovo `strumenti/ascolta_campioni.js` (fisica + sintesi + campioni in un WAV, con i livelli). Test 303 dopo l’unione con la v0.77 (9 nuovi), prova di fumo e prova nel browser (comprare, montare, guidare: i colpi partono) senza errori.
- Fatto anche: `desktop/copia-gioco.js` cercava ancora la cartella `pistone/` (cancellata nella v0.74) e la **build di Windows falliva a ogni caricamento** su main («Windows release», ENOENT): ora salta le cartelle che non ci sono.
- Aperto: **i suoni li ho misurati ma non ascoltati**: vanno sentiti sul PC (cuffie) e tarati (`CMP.g` in `campioni.js`, o il volume nella scheda). La mappa pop & bang resta spenta finché non la accendi (Guida), tranne quando monti apposta un kit della centralina.
- Cosa serve dall'altro: niente; il proprietario può provarli quando vuole (Da Luca Tuning → Suoni).

## 21/11/2026 sera · cognato (Luca) · v0.77 (**pulizia, Test 1, alta definizione leggera**)
- Fatto: tolto il codice morto. Scene vecchie degli interni (`interni.js` da 831 a ~270 righe, restano gli attrezzi, `dealerCar` e `junkCar`), consegne della vecchia modalità città (`offerJob`, entità `drop`, `game.job`), reputazione (chip in alto, `s.rep`, statistica del menu), controlli sulle sfide (`this.race`), traguardo ARRIVO delle gare (entità `line`), pedali e cambio a griglia nascosti nella scheda Guida (HTML, stile, aggiornamento a ogni fotogramma), bilancio di calore e protezione del motore costruito in `sim.js`, motore rotto in `soccorso.js` e `diario.js`. Restano `TEL_ATTI` e le app strane del telefono: si usano ancora. `test/motori.test.js` ora è `test/test1.test.js` («Test 1», anche nelle skill). Nuovo `insegne2d.js`: insegne grandi col carattere 5×7 in grassetto e oggetti del marciapiede ridisegnati a mezza unità, disegnati una volta e copiati (più leggeri di prima). Test 294, prova di fumo e foto prima/dopo.
- Aperto: le scritte piccole delle insegne (scala 1) restano col 3×5; se piacciono quelle grandi si possono fare anche loro.

## 21/11/2026 sera · cognato (Luca) · v0.76 (**aspetto dei personaggi**)
- Fatto: in `personaggio.js` i tratti speciali `L.x` (canotta, tatuaggi, muscoli, catena, pazzo, barbone), solo per i personaggi del gioco: l'editor del protagonista e i passanti non cambiano. Nico giovane e swag (cappellino, occhiali da sole, canotta nera, braccia tatuate, catenina) anche sul furgone del soccorso; Tito vecchio e pazzo; Rocco fisicato in canotta e un po' più grande; Massimo barbone con la bottiglia. Test 293, foto di tutti e quattro.
- Aperto: guardarli sul PC (punto 21 dei sospesi).

## 21/11/2026 sera · cognato (Luca) · v0.75 (**nomi nuovi di negozi e personaggi**)
- Fatto: Mario tolto, al suo posto Nico (Officina Nico; il furgone e il carro attrezzi del soccorso sono suoi, `SOC_LOOK` = il suo aspetto; il traino porta sempre all'Officina Nico). Neon Kustom → Russian Kùstòm (insegne a pixel RUSSIAN KUSTOM, il font a pixel ora toglie gli accenti invece di saltare la lettera), Motel Ovunque → Motel 4Ever (insegna 4EVER) con Tito. Personaggi con nome nei pannelli, negli interni e nelle missioni: Nabir (bar, ora un uomo), Rossana (benzinaio, ora una donna), Phill Grill (cassa della Sosta 24), Rocco Lostallone (Autosalone), Massimo Lo Sfascio (sfascio). Gli id delle tappe restano quelli di prima (`niko`, `style`, `motel`...): i salvataggi vanno. Test 292, foto di tutti gli interni senza errori.
- Aperto: aspetto dei personaggi (punto 21 dei sospesi). Le scene vecchie degli interni (`SCENE.<id>_vecchio`) hanno ancora la barista e la cassiera di prima: non si usano.

## 21/11/2026 sera · cognato (Luca) · v0.74 (**Pistone cancellato, Prestazioni, auto elaborate**)
- Fatto: cancellata la cartella `pistone/` (banco dei motori di Nico) e i suoi agganci (`index.html`, `sviluppatori.js`, `valigette.js`, `sfascio.js`, `sim.js` solo commenti). L'unica cosa che serviva ancora, il peso del motore per lo swap, è in `officina.js` (`offKgSerie`); chi aveva speso da Nico riceve i soldi una volta sola (`offPistoneRimborso`). Nuova sezione **Impostazioni → Grafica → Prestazioni** (`prestazioni.js`): scelte pronte, voci una per una, tetto a 30/60 fotogrammi, e in «Automatica» gradini che spengono una cosa alla volta (prima il bagliore, la densità per ultima) invece di passare subito a densità semplice. Vendita all'Autosalone: le modifiche valgono metà di quello speso in pezzi e swap (`dlMods`). Test 292 (tolti i 18 del Pistone, aggiunti 5), prova di fumo e prova nel browser senza errori.
- Aperto, **Nico cerca un'altra mansione** (punto 3 dei sospesi). Proposte di Claude: (a) **il ricambista dello sfascio**: sta allo Sfascio Ruggine e trova pezzi rari usati (già c'è il «pezzo raro» di `JK_FINDS`); (b) **il soccorso stradale**: è lui il meccanico del furgone di `soccorso.js`, che oggi è anonimo (`SOC_LOOK`); (c) **il preparatore del banco prova**: sta ai rulli di Luca (`banco.js`) e commenta le curve. La (b) costa meno e gli dà una faccia che si vede spesso.
- Cosa serve dall'altro: il proprietario guardi Prestazioni sul PC (se «Automatica» scende senza motivo, si alza `PREST.ms`).

## 21/11/2026 · cognato (Luca) · v0.73 (**frizione che non slitta col kit**)
- Fatto: misurato con il tuning massimo di ogni auto quanta coppia arriva alla frizione e quanto slitta in 3ª-5ª. Con la frizione migliore acquistabile 11 auto slittavano ancora (Panda, Polo, A112, Golf, Clio, 205, Williams, Audio 80, A3...): il kit «sport» regge solo ×1,5 la frizione di serie, ma il motore a fondo ha 2-3 volte la coppia di serie. Il Supra non cambiava affatto: i pezzi della frizione toccavano solo il volano, mai la capacità. Ora ogni auto ha un terzo livello «Bidisco da corsa con volano in acciaio leggero» (×3, € 2.600, km come gli altri pezzi di fascia alta; la preparazione «Da gara» lo monta) e il Supra ha oem 820 Nm / bidisco 1.300 Nm. Con la migliore: 0 % di slittamento in 3ª-6ª su tutte le auto; con quella di serie su un motore molto potente slitta ancora (E36 36 %, A3 100 %). Test in `test/frizione.test.js` (305).
- Aperto: il «singhiozzo ogni tanto» non c'è: con il kit giusto non slitta mai. Si può aggiungere un piccolo colpo a caso solo con il livello sport quando la coppia è oltre il 90 % della capacità: da decidere con Luca.

## 21/11/2026 · cognato (Luca) · v0.71 (**più sprint in accelerazione**)
- Fatto: misurato 0-60 e 0-100 di tutte le auto con il cambio automatico del gioco, col controllo di trazione acceso e spento. Le piccole erano a posto; le potenti perdevano troppo sgommando: con il TRC spento la E34 faceva 0-100 in 9,1 s contro 6,6 con il TRC (gomma che dopo il picco perdeva il 21 % della forza, spinta di aderenza sfruttata male, carico che passava dietro in ~0,8 s). In `sim.js`: `P.tr` 1,08, `tyre.fall` 0,6, trasferimento di carico più rapido, TRC al 12 %, cambiate ×0,8. Ora (cambio automatico, TRC acceso): Supra 6,1 → 5,8 s, E36 6,6 → 6,1, E34 6,6 → 6,2, V850 7,6 → 7,2, V40 9,5 → 9,2; Panda e Polo quasi uguali. TRC spento: E34 9,1 → 6,3. Test nuovi in `test/accelerazione.test.js` (302).
- Aperto: il Supra resta ~0,5 s più lento dei tempi da rivista (5,0-5,3): la potenza e il peso di serie sono giusti, il resto lo fanno la turbina che sale piano e le due cambiate. Da sentire sul PC; se serve ancora più scatto si tocca `P.tr` (aderenza) o `shiftK`, non la potenza. Non provato nel browser con l'audio (solo fisica).

## 21/11/2026 · proprietario · v0.72 (**pedoni in alta definizione, leggeri**)
- Fatto: a densità doppia i passanti che camminano sul marciapiede (`quartieri2d.js`, `fig`) sono disegnati come il protagonista: pixel art vera
  con giacca, capelli, passo. 34 aspetti fissi (24 qualunque, incappucciati, operai col caschetto, giacca scura), 8 pose ciascuno in memoria; al
  massimo 2 pose nuove per fotogramma (0,36 ms l'una), intanto resta l'omino di prima. Misurato: 168 pose in un minuto, 60 ms in tutto.
- Aperto: fermi (fumatore, seduto), bambini e muletto restano a blocchi; con qualità bassa o leggera tutto come prima.

## 21/11/2026 · proprietario · v0.70 (**editor della storia**)
- Fatto: pagina personale `strumenti/editor_storia.html` (fuori dal gioco): conversazioni per persona e fase, mappa a bivi con frecce, a destra testo originale e «come lo vorrei» (messaggi, varianti, risposte). Bozza salvata nel browser; «Copia modifiche» / «Scarica file» dà il JSON. Si assorbe con `node strumenti/assorbi_modifiche.mjs <file>`, che lo unisce in `chat_modifiche.js` (caricato dopo `chat_dati.js`, quindi sopravvive alla rigenerazione). Cambia solo le parole, non bivi, condizioni, effetti.
- Poi: lista **in sequenza di gioco** (scheda Sequenza: capitali, fasi, km) e striscia in alto con una corsia per persona e un pallino per ogni conversazione che parte (clic = ci va). I km sono quelli segnaposto di `CHAT_START`; le conversazioni con flag `luogo_*` o `ev_*` si posano sull'arrivo della capitale. Senza km: quelle a confidenza e quelle che partono da scelte o regia.
- Aperto: la storia secondaria di Jeshka e Luca sta in `jeshka.js` (`JL_SCENE`), non nelle chat: non è nell'editor. Non provato il tasto Copia negli appunti (nel browser di prova); Scarica file sì come logica.
## 21/11/2026 · cognato (Luca) · v0.67 (**chi è chi**)
- Fatto: sezione «Chi è chi» in `AGENTS.md` (solo per gli assistenti): Nico = proprietario e motorista del gioco, Luca = cognato e meccanico di Da Luca Tuning. «È per Nico» vuol dire il proprietario. Corrette le attribuzioni di v0.65 e v0.66 e dei sospesi (il punto 4, i pedoni, lo decide Nico).
- Aperto: i commit v0.63-v0.66 portano `Per: proprietario` (sbagliato per i miei: erano di Luca); la storia di git non si riscrive.

## 21/11/2026 · cognato (Luca) · v0.66 (**schede tecniche delle auto e pezzi con personalità**)
- Fatto: `schede.js` con la scheda vera di ogni auto (cilindrata, cilindri, valvole, alimentazione, benzina/diesel, CV, Nm, cambio, trazione) e i pezzi suoi: marchi e nomi propri per scarico, filtro, camme, downpipe, centralina, gomme e un reparto speciale a due livelli; nuovi reparti Downpipe e Camme sui benzina (sui diesel lo scarico ha il FAP, rimappatura più generosa, niente scoppi). Polo, Clio e 308 ora sono a **tre cilindri** (`dsp.js`: uno scoppio ogni 240°, voce ruvida). Il turbo di serie di A3, 308, Clio, 850 R e dei diesel è dichiarato. La scheda compare nell'officina (`officina.js`). Tolto il carattere audio «Codex · deciso» (menu, `dsp.js`, `index.html`, `ascolta.mjs`). Test: `test/schede.test.js`, 297 passati.
- Aperto: provata a vista solo la V40; prezzi, km e rese dei pezzi nuovi tarati a occhio; le modifiche vere (pezzi nuovi) si aggiungono man mano a `mods` di ogni auto. Vedi punti 15-16 di `SOSPESI.md`.

## 21/11/2026 · cognato (Luca) · v0.65 (**sospesi numerati**)
- Fatto: `SOSPESI.md` riscritto con punti numerati (regola: sempre elenco numerato, numerazione continua). Economia, missione della valigetta e danni sono in pausa fino alla fine (punti 1-3). Aggiunti il 16 (cosa riportare di Nico) e il 17 (provare la versione Windows).
- Aperto: decisioni sui punti 4-16; nessuna richiesta all'altro.
## 21/11/2026 · cognato · v0.69 (**installatore Luca**)
- Fatto: i file dell'installatore e del portatile si chiamano `Night-Run-Luca-<versione>-Installazione.exe` e `...-Portatile.exe` (`desktop/package.json`, workflow di rilascio, titolo della release «Night Run Luca»). Il nome interno (`appId`, cartella dei salvataggi) non è cambiato, per non perdere le partite.
- Regola: se questo installatore viene cambiato o se ne aggiunge un altro, **si chiede prima quale sovrascrivere**. Aperto: un installatore di Nico con lo stesso `appId` sullo stesso PC prenderebbe il posto di questo; se devono stare insieme servono `appId` e cartella dati diversi (da decidere con lui).

## 21/11/2026 · cognato · v0.68 (**aggiornamenti del programma Windows**)
- Fatto: dalla richiesta di Codex (aggiornamenti dal programma). Nel menu, Partita, in fondo, riquadro **Aggiornamenti** (`aggiorna_ui.js`, solo nel programma Windows): Cerca, Scarica, Installa e riavvia / Più tardi, stati chiari (aggiornato, nessuna versione, senza rete, download fallito). Dietro: `desktop/aggiorna.js` con `electron-updater` 6.8.12 (manuale: niente download né installazione da soli), ponte `window.nightUpdate` nel preload, installazione che prima scrive la partita su file e ne tiene un checkpoint a parte (se il salvataggio fallisce non installa). `.github/workflows/desktop-release.yml`: a ogni caricamento su `main` test, build Windows sullo stesso commit, release `v0.2.N` (bozza, poi pubblica a file completi, una alla volta). Versioni `0.2.N` SemVer, distinte da quelle di `VERSIONI.md`; commit in `info-build.json`. Test: 17 nuovi in `desktop/test/aggiorna.test.js` (292 del gioco ancora verdi), prova su Electron vero (ponte e riquadro, in sviluppo), impacchettamento provato fino ad `app-update.yml`.
- Aperto: **non provato** l'aggiornamento vero da un'installazione A a una B (serve Windows e due release): da fare sul PC dopo la prima release. Il workflow non ha mai girato su GitHub: alla prima esecuzione guardare i log (permessi di Actions: «Read and write» per i workflow). Portatile: solo link alla pagina. Niente firma digitale (SmartScreen resta). Il primo installatore con updater va installato a mano una volta.

## 21/11/2026 · proprietario · v0.64 (**Luca Garage**)
- Fatto: app **Luca Garage** nel telefono (`lucagarage.js`): ti lascia davanti al negozio di Luca più vicino (davanti o dietro) per € 150, da fermi e fuori dai locali. Si scarica con un
  cartellone sulla strada al km 26 (dopo l'app Motel); in Sviluppatori c'è «Sblocca Luca Garage» (`NightDev.luca`). Unita dopo l'officina v0.63.
- Aperto: «Luca Garage» non esisteva, è un'interpretazione: prezzo e cartellone si ritoccano in `LG` e `TEL_APP_OFFERS`. Il pulsante nel telefono non è stato cliccato col mouse (Shadow DOM), provata la stessa funzione `lgGo`.

## 21/11/2026 · proprietario · v0.63 (**officina di Luca: pezzi nuovi per la V40 e pallini verde/rosso**)
- Fatto: sulla V40 (`cars.js`) nuovi pezzi: turbo da **0,5 / 1,0 / 1,5 bar** (oltre ai due che c'erano; ogni turbo ha il suo flusso, la centralina originale tiene a 1 bar),
  **downpipe** (reparto Downpipe e catalizzatore: cat sportivo e decat), **terminale**, **airbox con presa d'aria fredda**, **camme** (sportive e da corsa), **cambio** (ravvicinato e
  corto da drag), **gomme da drag** (livello 3), **frizione da corsa**. La preparazione «Drag 450» (`V40_PRESETS`) arriva a ~520 CV, 620 Nm. Nell'officina (`officina.js`) ogni livello ha un
  **pallino**: verde = ce l'hai (un clic **monta**), rosso = non ce l'hai (un clic **compra**, poi lo monti), col lucchetto servono i km.
- Aperto: solo la V40 ha i pezzi nuovi (le altre auto hanno ancora i loro cataloghi più corti, `genCatalog` e `TUNING_SUPRA`). I pezzi di Nico (`pistone/`, magazzino) restano spenti: non sono
  nell'officina semplice. Le cifre (CV, prezzi, km) sono tarate a occhio.

## 21/11/2026 · proprietario · v0.62 (**Night Run per Windows, da Codex**)
- Fatto: unito il lavoro di Codex (Electron). `desktop/` (finestra del gioco con sandbox, protocollo `app://`, salvataggi in `%APPDATA%\night-run\salvataggi` con backup, build per
  installatore e portatile), `vendor/fonts/` (30 caratteri locali con le licenze al posto di Google Fonts), `sw.js` col nuovo `VERSIONE`. Guida in `desktop/LEGGIMI.md`.
- Aperto: l'installatore e il portatile non sono nel repository (si costruiscono da `desktop/` con `npm run dist`) e **non provati da me** (qui non c'è Windows): da provare sul PC con
  l'installatore di Codex, soprattutto l'ascolto del motore, una guida lunga e l'installazione e disinstallazione.

## 21/11/2026 · proprietario · v0.61 (**assetto a livelli**)
- Fatto: assetto a 6 livelli per ogni auto (`tuning.js`, `sim.js`): dal livello 1 due cursori regolano altezza (mm, anche rialzata) e rigidità (% delle molle di serie); la fisica
  (baricentro, aria, presa, beccheggio, partenza, saltellamento e fondo che tocca) e il disegno seguono. I cursori ora stanno nella **nuova officina** di Luca (`officina.js`, gruppo
  Ruote e telaio): il pannello a tendine su cui era scritto non c'è più. Il «ta-dum» dei giunti resta spento: dei giunti restano solo le scintille a assetto troppo basso.
- Aperto: valori tarati a occhio, da provare in mano. Nel 3D (tolto) l'altezza non si vedeva comunque.

## 21/11/2026 · proprietario · v0.60 (**la piazzetta**)
- Fatto: `piazzetta.js`. Ogni 2 o 3 tappe (dalla quarta) la tappa è una piazzetta con due negozi affiancati: la tappa non cambia (bacheca, lavori e consegne come prima), le si aggiunge un secondo negozio a caso tra gli altri. **Luca e Neon Kustom (Jeshka) non stanno mai nella stessa piazzetta**, le altre coppie sono tutte uguali. U sulla piazzetta chiede dove entrare. La telecamera punta al centro dei due negozi (`street2d.js`), le strisce del posto auto sono di ognuno (`entrata2d.js`). 4 test nuovi (269), la prova di fumo ci passa dentro.
- Aperto: nella piazzetta i due negozi hanno la stessa bacheca dei lavori della tappa; l'auto parcheggia nel posto del negozio scelto ma la camera resta sul gruppo. Da guardare col gioco vero: facciate larghe come il benzinaio con un garage possono stare strette.

## 21/11/2026 · proprietario · v0.59 (**frasi di pipì e cacca**)
- Fatto: nuovi pensieri (`pensieri.js`, `pee` e `poo`, sette frasi a livello, serie e comiche: «Oh merda, mi sto cagando addosso»), avvisi e tre frasi a testa per l'incidente quando arrivi a zero (`viaggio.js`). Testi miei, da rivedere.

## 21/11/2026 · proprietario · v0.58 (**pipì e cacca**)
- Fatto: due bisogni nuovi nel quadro (🚽 e 💩) e nei pensieri. Solo col tempo: la pipì si svuota in 12 «ore di viaggio», la cacca in 24, e un'ora di viaggio vale 3 minuti veri (`VG_BAGNO` in `viaggio.js`: l'orologio del gioco corre a 3 minuti per secondo e a ore di gioco vere sarebbe una pausa bagno ogni 4 minuti). Bere fa venire prima la pipì, mangiare la cacca. Il bagno è gratis in bar, autogrill, benzinaio e motel. A zero fuori da un locale te la fai addosso e l'igiene crolla. 4 test nuovi (265).
- Aperto: i tempi sono da provare (pipì ogni ~36 min veri, cacca ogni ~72): si cambiano in `VG_BAGNO`.

## 21/11/2026 · proprietario · v0.57 (**Sviluppatori: cinque strumenti in più**)
- Fatto: scheda Sviluppatori con **Vai a** (km o prossima tappa di ogni tipo), **Bisogni e benzina** (riempi, o infiniti), **Danni e usura** (ripara, o indistruttibile), **Meteo e ora** (pulsanti), **Storia e telefono** (flag di chat/storia, tutte le app, L'ultima porta). Le spunte si ricordano nel browser (`nr_dev`). Provati nel browser, senza errori in console.
- Aperto: nessun test automatico per questi strumenti (usano la pagina); li copre la prova a mano.

## 21/11/2026 · proprietario · v0.56 (**Sviluppatori: Disabilita polizia**)
- Fatto: nella scheda Sviluppatori la spunta **Disabilita polizia** (`POL.off` in `polizia.js`, `game.polOffSet`): la polizia c'è e si vede, ma non può fermarti, multarti né inseguirti (fermi per velocità, posto di controllo, etilometro, coda, sfanalare una volante); autovelox e Tutor restano sulla strada ma non multano; accesa, il ricercato e i verbali in arrivo si azzerano. Si ricorda nel browser. 1 test nuovo (261).
- Aperto: nessuno.

## 20/11/2026 notte · proprietario (**v0.55 · assicurazione, traino, diario**)
- Fatto: (1) **assicurazione con franchigia** (`documenti.js`): in regola, carrozzeria e soccorso costano al massimo € 150; il resto lo copre lei ed è un sinistro
  (premio +25 % l'uno, al massimo il doppio, ne sparisce uno ogni 300 km); scaduta si paga tutto. (2) **Guasti e traino** (`soccorso.js`): da fermo con motore
  rotto o gomma a terra la domanda propone l'app; servizio **Traino** (motore rotto → da Luca, dove Nico lo rifà; auto distrutta → da Mario): catena, buio,
  si arriva davanti all'officina (premi U), € 60 + € 12 al km; non si può con una consegna in corso prima dell'officina. (3) **Diario** (`diario.js`, app nel telefono):
  capitali, incidenti, fughe, motore rotto, auto nuove, soccorso, ogni 100 km, con foto piccole fuori dal salvataggio.
- Aperto: la prossima officina dello stesso tipo è lontana (Mario e Luca ogni ~38 km): il traino salta quella strada (eventi, bisogni sì, odometro no). Se è troppo,
  si può far arrivare al locale più vicino anche indietro. Il diario scrive anche «Arrivo a Tokyo» al km 0.

## 20/11/2026 notte · proprietario (**v0.53 · elenco delle versioni**)
- Fatto: `VERSIONI.md` (al posto di `VERSIONE.md`): versione attuale, regola e una riga per ogni versione con giorno, chi e cosa. Da v0.01 a v0.50 è
  ricostruito dalle voci del diario (approssimato), da v0.51 è esatto. Da qui in poi lo compila chi fa l'intervento, prima di chiuderlo.

## 20/11/2026 notte · proprietario (**v0.52 · conteggio delle versioni**)
- Fatto: `VERSIONI.md`. Ogni intervento (sessione o pacchetto di modifiche) alza la versione di un passo; si parte da v0.50 (le 50 voci del diario prima
  di oggi), il soccorso è la v0.51. Regola aggiunta in `AGENTS.md` (regola 1).
- Aperto: la versione non è ancora mostrata nel gioco (titolo o menu): se la vuoi vedere in Impostazioni, dimmelo.

## 20/11/2026 notte · proprietario (**v0.51 · soccorso stradale: chiami il furgone e ti sistema l'auto**)
- Fatto: app **Soccorso** nel telefono (`soccorso.js`): scegli uno o più servizi (pieno, carrozzeria, gomme, gomme nuove, manutenzione) col prezzo vero di ciascuno
  più l'uscita (€ 40). L'auto accosta nella corsia più a destra, il furgone ti supera e si ferma davanti con le quattro frecce, il meccanico scende e lavora
  (martello, aria, olio, pompa) e l'auto migliora davvero poco per volta; si paga alla fine. Riquadro con le barre e «Accelera ×4». Dal «A secco» si arriva all'app.
- Aperto: nel gioco non c'è una corsia d'emergenza vera, quindi si lavora nella corsia più a destra (il traffico rallenta per le quattro frecce); il furgone è il
  `van` del traffico, un carro attrezzi vero verrà dopo. Non provato su telefono in orizzontale (solo il riquadro e l'app, che sono HTML come il resto).

# Diario di Night Run

Due o tre righe a fine sessione, le più recenti in alto: cosa è stato fatto, cosa resta aperto, cosa serve
dall'altro. Lo scrive Claude a fine lavoro (skill `night-run-pubblica`); l'hook di inizio sessione mostra le ultime
due voci, e il controllo della sera le legge.

## 21/11/2026 · proprietario · v0.54 (**sei miglioramenti: prova di fumo, pausa, suggerimenti, prossimo traguardo, anteprima officina, qualità ricordata**)
- Fatto: **prova di fumo nel browser** su GitHub (`strumenti/fumo.js`, job `fumo`: una tappa per tipo, errori di console = rosso); **pausa** quando la finestra perde il fuoco (alt-tab: il gioco si ferma e riprende con un tasto o un clic; non al tocco; Impostazioni → Grafica, «Pausa se esci»); **suggerimenti dei primi minuti** (`suggerimenti.js`, uno ogni 40 s al massimo, una volta sola, spegnibili in Impostazioni → Guida; con un joystick non standard si apre da sola la finestra di assegnazione); **prossimo traguardo** sempre nel quadro (`obiettivo.js`); **anteprima nell'officina** (passando sopra un livello le barre mostrano il prima/dopo); **qualità**: se il computer è andato a densità semplice resta così al prossimo avvio (si azzera scegliendo la qualità a mano), contatore FPS opzionale. 10 test nuovi (256).
- Aperto: nell'anteprima con uno swap montato si guarda solo il motore (non peso né gomme); il tasto «Pausa se esci» è acceso di serie, se dà fastidio si spegne dalle Impostazioni.

## 21/11/2026 · proprietario (**officina semplice: Modifiche e Swap motore; Tutor ogni 10-15 km**)
- Fatto: `officina.js`. Da Luca una schermata sola a due schede (era un pannello di 3.600 px con Nico e sei schede): **Modifiche** (pezzi a livelli in riquadri, un clic compra e monta, la i spiega, livelli SERIE/1/2 sempre sbloccati e km solo dal 3 in su) e
  **Swap motore** (il motore di un'altra auto del gioco: curva, giri, turbo, cilindri, voce e peso; i pezzi del motore dopo lo swap sono quelli del nuovo motore). Il vecchio Nico resta in `pistone/` ma spento di serie (interruttore in Sviluppatori); nel menu la scheda
  Officina non ha più il negozio. 5 test nuovi (246 in tutto), provato nel browser: V40 140 CV → motore Supra 330 CV, turbo e pezzi del donatore comprabili. **Polizia**: un Tutor ogni 10-15 km lungo da 500 m a 1 km, niente autovelox a 700 m da lui; la prova del Tutor era instabile e ora è deterministica.
- Aperto: **da dire a tuo cognato** (i motori sono suoi): Nico è spento di serie, da decidere cosa riportare nell'officina semplice (interni V40, banco, motori costruiti). Non fatto: anteprima prima/dopo sulle barre, interni del motore (albero, bielle...) come pezzi semplici.

## 20/11/2026 notte · proprietario (**fluidità: palazzi preparati prima, meno lavoro a ogni fotogramma**)
- Fatto: il palazzo che sta per entrare da destra si porta a densità doppia (`tileHD`) quando è ancora fuori schermo, uno per fotogramma
  (`street2d.js`, `drawCity`): misurati 113 su 113 pronti prima di comparire, prima si facevano nel fotogramma in cui entravano (anche due o tre
  insieme). Numeri con un formattatore preparato una volta (`fmt` in `index.html`, stesso risultato); pedali, quadro grande e telemetria non si
  riscrivono col menu chiuso. Tre minuti di guida: memoria ferma a 14 MB, niente perdite.
- Da sapere: nel browser di prova (senza scheda video) il gioco passa da solo a densità semplice dopo 3 s (`this.slow`); per provare l'alta va forzato.

## 20/11/2026 notte · proprietario (**scatti: niente più letture di pixel dalla scheda video**)
- Fatto: misurato un minuto di guida. Timer, salvataggi e stile premium non pesano; il sospetto è nelle tele preparate al volo e poi rilette
  (~5 letture al secondo: palazzi, auto, sagome, Scale2x), che sul PC stanno nella scheda video e a ogni lettura la fermano. Ora nascono già
  «nel processore» (`willReadFrequently` alla creazione: 13 righe in `street2d.js`, `quartieri2d.js`, `nitido2d.js`). Ridisegnate a ogni
  fotogramma: invariate. Nel browser di prova (senza scheda video) lo scatto non si vede: va sentito giocando sul PC.
- Aperto: i palazzi creano ~9 tele al secondo mentre si guida (la cache tiene 260 tessere): se gli scatti restano, il prossimo passo è lì.

## 20/11/2026 notte · proprietario (**polizia: posti di controllo che multano al passaggio, autovelox, Tutor e mappa**)
- Fatto: il **posto di controllo** non ti ferma più e non fa partire nessuna volante: passi e ti multano (velocità sempre, documenti scaduti a caso),
  da ricercato non multano, ti inseguono (`polCheck` in `polizia.js`). **Autovelox** (palo con la cassetta quadrata, flasha) e **Tutor** (un palo con
  telecamera all'inizio e uno alla fine) multano subito, non più con il verbale dopo qualche km. **Mappa in basso**: nuovi segni per pattuglie, posto
  di controllo, blocco, volanti che ti inseguono, autovelox, Tutor con il tratto sorvegliato (`polMap`), e la scritta della più vicina.
- Aperto: le pattuglie che fanno il radar (parcheggiate o in giro) ti fermano ancora e hai Paga / Contesta / Scappa, come prima: se vuoi lo stesso
  passaggio senza fermarti, dimmelo.

## 20/11/2026 notte · proprietario (**estetica premium: layout, banner, icone**)
- Fatto: `premium.css` e `premium.js`. Icone disegnate al posto di emoji e simboli (barra in alto, bisogni, cruscotto a tessere, frecce, avvisi,
  pannelli dei locali, telefono); vetro scuro e pulsanti metallici; avvisi con icona e barra del tempo; traguardo dorato; titoli dei quartieri e
  delle capitali. Interruttore Premium/Classico in Impostazioni → Grafica (Classico = come prima). Provato su PC e al tocco, console pulita.
- Aperto: non guardati uno per uno i pannelli di autosalone, sfascio e Nico (prendono lo stile comune dei pulsanti).

## 20/11/2026 notte · proprietario (**grafica più nitida e dettagliata; ruote della trazione anteriore**)
- Fatto (`nitido2d.js` nuovo, agganci piccoli in `street2d.js`): ingrandimento sullo schermo a pixel tutti uguali (prima su un 1080p
  erano larghi 1 o 2 pixel a caso), carrozzerie e ruote dai disegni passate per Scale2x (curve e diagonali senza scalini, ruote che girano
  lisce), contorno e luci dell'auto alla densità vera, bagliore più netto, scia della velocità più leggera e nitida. Più dettagli:
  marciapiede a lastre con fughe, crepe e cordolo di pietra, cordolo vicino, lampioni nuovi (palo tondo, braccio curvo, base coi
  bulloni, vetro acceso), riflessi sull'asfalto più fini, cartacce riconoscibili (`vita2d.js`). Qualità bassa e leggera come prima.
- Fatto: sulle auto a **trazione anteriore** (V40, Panda, Golf...) ora gira forte la ruota davanti e la dietro rotola (`street2d.js`);
  al banco di Luca girano solo i rulli sotto le ruote motrici (`banco.js`). `strumenti/prova.js --vista 1920x1080` per le foto grandi.
- Aperto: i pedoni del marciapiede sono ancora i vecchi omini a blocchi (il prossimo passo: disegnarli come il protagonista).

## 20/11/2026 notte · proprietario (**fiamme al rilascio: medie fino a 5.000 giri, bella fiammata sopra**)
- Fatto: provando il gioco le fiamme al rilascio non uscivano quasi mai (servivano valvola o Supra e un caso fortunato). Ora ogni auto toccata dal
  tuning ne fa: molli sotto i 5.000 giri = fiamme di livello medio, sopra = una bella fiammata grossa (nello spinto con l'ossidrica); il primo
  scoppio parte subito appena molli il gas, sopra i 5.000 ne parte un secondo. Provato in folle a più giri: sotto 4.800 tre fiamme medie, da 5.600
  fiamme grosse. Il numero dei giri (5.000) è `FLAME_BIG_RPM` in `fiamme.js`.
- Aperto: da sentire/vedere giocando sull'auto vera (il livello dipende da quanto è preparata).

## 20/11/2026 notte · proprietario (**fiamme secondo il tuning**)
- Fatto: l'auto ha un livello di preparazione (leggero, medio, spinto: `flameTier` in `fiamme.js`) e da quello dipende la fiammata: leggero fa
  soprattutto un piccolo **botto** circolare, medio la **fiamma libera** in quattro versioni (classica, doppia lingua, lunga, tozza; arancio e
  giallo), spinto l'**ossidrica** (getto blu sottile e rapido, diamanti, scintille) e a metà rilascio la fiamma libera. Anche le cambiate
  danno qualche fiammata sull'auto potenziata. La mappa ECO/FORTE del turbo sposta il livello. Provate nel browser tutte e tre le famiglie.
- Aperto: il suono dei botti non cambia con il tipo (resta quello del motore audio); le soglie dei livelli vanno sentite giocando.

## 20/11/2026 notte · proprietario (**turbo vero, scarico, negozio dei pezzi a categorie**)
- Fatto: la mappa del turbo (ECO / NORMALE / FORTE) cambia i bar in tubo (0,44 / 0,79 / 0,89 con 0,9 di massimo), non solo la coppia; scarico
  aperto più forte (125 %), chiuso più basso (72 %) e senza fiamme; fiammata media al rilascio ai giri medi. Negozio di Luca in schede per
  categoria (Motore, Turbo e aria, Scarico, Trasmissione, Ruote e telaio) con i pezzi a livelli e un clic per montare (`renderTuneShop`).

## 20/11/2026 notte · proprietario (**briefing: AUTO 5 s, leva S, tasti, schede di Nico, vernice**)
- Fatto: AUTO 1 dopo 5 s; leva con la **S** sport (`autoBox` tiene i giri alti); tasti 1-4 solo per mangiare e bere (via le marce dai
  numeri, `tasti.js` aggiornato); pannello di Nico a schede (Livelli, La mia auto, Negozio, Magazzino, Banco, Motori); magazzino pezzi
  a 100 (`MOT.maxPezzi`); valigette senza turbo; maschera vernice di Golf GTI e 205 GTI rifatta (`strumenti/maschera_scura.py`).
- Aperto: codice morto delle vecchie gare, camion (disegni dal proprietario), alta definizione di marciapiedi e pedoni. Il cognato
  decide i punti motori di `SOSPESI.md` (vendere la V40 coi pezzi, estendere ai altri motori, vecchio Pistone).

## 20/11/2026 sera · proprietario (**la cassa pesante non blocca più le missioni**)
- Fatto (`missioni.js`, riga della bacheca in `index.html`): senza rimorchietto l'obiettivo dice cosa serve e dove
  («240 kg: serve il rimorchietto, al Motel Ovunque (€ 2.200)», o «attacca il rimorchio», o «fai spazio»); in bacheca
  c'è «Lascia perdere»: la cassa la porta un altro e il lavoro dopo (la busta) arriva alla bacheca successiva. Test in
  `test/missioni.test.js`.

## 20/11/2026 sera · proprietario (**prova dei primi 200 km col giocatore automatico**)
- Fatto: `strumenti/giocatore.js` gioca una partita nuova del Viaggio da solo a tempo accelerato (~6×: 200 km in 25
  minuti veri) e scrive il diario (soldi, spese, lavori, bisogni, eventi). Due partite da 200 km, nessun errore.
  Risultati e decisioni in `SOSPESI.md` (economia, rimorchio che blocca le missioni, missione da 38 km, danni).
- Per il cognato: si può rilanciare dopo ogni cambio di prezzi o paghe (`--km`, `--vel`, `--guida`).

## 20/11/2026 sera · proprietario (**tutti gli interni in alta definizione**)
- Fatto: come il bar, anche benzinaio, Sosta 24, motel, Mario, Luca, Neon Kustom, Autosalone e sfascio (`interni_hd.js`):
  doppia densità, profondità, materiali, luci, persone disegnate come il protagonista e **scritte leggibili** (carattere 5×7:
  prezzi a led, cartelli, menu, chiavi, calendario, CV del banco, prezzo in vetrina). Le scene vecchie restano (`_vecchio`).
- Per il cognato: da Luca c'è solo Luca; Nico lo aggiungi tu quando decidi come è fatto (`HD.shop` in `interni_hd.js`).

## 20/11/2026 sera · proprietario (**interni più belli: prototipo del bar**)
- Fatto: il bar rifatto in alta definizione (`interni_hd.js`): doppia densità come la strada, profondità su tre piani,
  materiali e luci vere, barista disegnata come il protagonista che lavora tra caffè e brioche. `interni.js` ora sa
  disegnare una scena a doppia densità (solo se la scena lo chiede: gli altri interni sono identici). Il bar vecchio
  resta in `SCENE.bar_vecchio`.
- Aperto: se lo stile piace, gli altri otto interni uno alla volta (quello di Luca col cognato, per Nico).

## 20/11/2026 sera · proprietario (**Impostazioni nel menu e meteo nuovo**)
- Fatto: nel menu una scheda **Impostazioni** con quattro sottoschede (Grafica, Audio, Comandi, Guida): ci sono finite le
  regolazioni che stavano sparse in Vista, Guida ed Extra (stessi controlli, spostati). Le schede Vista ed Extra non ci
  sono più: colore, mappa, foto, replay e «Come si gioca» stanno in Partita. File: `menu.js`.
- Fatto: **nebbia, neve e vento** (`meteo2d.js`), dal menu Meteo o col tasto K; in «dinamico» secondo il paesaggio. La
  neve fa scivolare più della pioggia, il vento fa sbandare l'auto sulle raffiche. Niente di `pistone/` toccato.
- Da provare sul PC: quanto si vede nella nebbia di notte, il fruscio del vento.

## 20/11/2026 · cognato (**negozio unico: Nico lavora da Luca, pezzi singoli sulla V40**)
- Deciso col proprietario: il negozio dei pezzi motore è uno solo, Da Luca Tuning. Nico ci lavora: compri un pezzo alla
  volta (a livelli), va in magazzino (un pezzo, un posto) e lo monti sul **motore originale della V40** (tutto tranne il
  blocco) o sul **banco di lavoro**, dove il motore nuovo ti aspetta finché non ha tutti i 14 pezzi. Il Pistone non è più
  una tappa: il secondo bar è tornato. Sulla V40 Luca non vende più turbo, intercooler, centralina, frizione e
  preparazioni (chi li aveva li riavrà in soldi). Prezzi dei livelli rifatti sull'economia (€ 300/900/2.400). Test: 211.
- Aperto: estendere alle altre auto quando la V40 è a posto; Nico non ha ancora un disegno da Luca (stasera la sua storia);
  vendendo la V40 i pezzi montati sopra se ne vanno con lei (da decidere se tornano in magazzino).

## 20/11/2026 · cognato (**il Pistone diventa un progetto in prova, separato**)
- Il proprietario ha passato al cognato la gestione dei motori. I motori costruiti da Nico sono un **progetto in prova**:
  cartella `pistone/` (prima `motori/`), separata dal tuning di Luca che resta la modifica dei motori di sempre.
  Interruttore nella scheda Sviluppatori (spento: niente tappa e niente swap, i motori restano salvati); ogni aggancio
  fuori dalla cartella è segnato `[PISTONE]`; in `pistone/LEGGIMI.md` le due sezioni e come togliere il Pistone del tutto.
- Anche: Mario sulla mappa è la O (Officina) e ha la M sulla tuta; «Sblocca tutto» non tocca più i livelli di Nico.

## 20/11/2026 · cognato (**riordino dei motori**)
- Controllato il lavoro di tutti e due sui motori: nessun ramo con lavoro non unito, niente file doppi. Tutto in
  `motori/` con la guida `motori/LEGGIMI.md` (sezione «Da non confondere»: tuning di Luca, banco prova contro banco di
  montaggio, revisioni di Mario contro motore rifatto al Pistone, `test/motori.test.js` che è il vecchio Banco Suono).
- Da Luca, con un motore del Pistone montato, ora c'è scritto che turbo, intercooler, centralina, camme e frizione sono
  quelli del motore di Nico (prima i pezzi di Luca sembravano montati ma non contavano). Vetrina del Pistone: RICOSTRUZIONI
  al posto di REVISIONI (le revisioni sono di Mario).

## 20/11/2026 · cognato (**motori a livelli, Nico e Mario**)
- Fatto: al Pistone **Nico** (era Ottone) insegna i pezzi a livelli 1-4, reparto per reparto, con requisiti (soldi, km,
  motori costruiti, livelli di altri reparti). Reparti nuovi: pompa dell'olio, intercooler, pompa della benzina,
  radiatore, frizione (14 in tutto). I pezzi devono andare d'accordo: intercooler piccolo col turbo grande = aria calda e
  battito; radiatore piccolo = l'acqua sale in strada, protezione della centralina, guarnizione che salta se insisti;
  frizione piccola slitta; pompa dell'olio o della benzina piccole si sentono. Bilancio di calore vero in `sim.js`, solo
  per i motori costruiti. L'officina dei tagliandi ora è di **Mario** (id interno sempre `niko`). Test: 208.
- Aperto: prezzi e requisiti dei livelli da provare giocando; sopra i ~480 CV nessun radiatore regge il gas pieno a lungo
  (si va in protezione, voluto); Nico ha ancora l'aspetto di Ottone (vecchio coi baffi bianchi).
- Per il proprietario: Niko → Mario e Ottone → Nico in tutti i testi, guarda se ti va bene.

## 20/11/2026 · proprietario → **AVVISO PER IL COGNATO**
- **Leggi `AVVISI.md`**: il gioco ora si installa come app sul PC da Edge o Chrome e si aggiorna da sola a ogni caricamento
  su `main`. Da adesso gli avvisi importanti stanno lì e l'hook di inizio sessione li mostra per primi.

## 20/11/2026 sera · proprietario (**costruzione del motore**, al posto del 3D)
- Fatto: locale nuovo **Il Pistone** (al posto del secondo bar di ogni giro, primo al km 14,6). Progetti un motore pezzo
  per pezzo (blocco 4/5/6 cilindri, albero, bielle, pistoni, testata, camme, turbo o volumetrico, iniettori, centralina)
  con CV, coppia, giri, peso, affidabilità e curva che cambiano; lo monti a mano sul cavalletto (si parte dal basso,
  Ottone ti corregge), lo accendi, e poi lo metti su **qualsiasi auto** (swap: cambiano guida, suono e peso). Motori
  troppo spinti si rompono tirandoli al limitatore. File `motori.js`, `motori2d.js`; test (200 in tutto).
- Anche: `strumenti/prova.js` (passo `entra`) aspetta la fine della camminata nei locali.
- Da provare sul PC: il suono dei motori swappati in strada e quanto costano i pezzi rispetto ai guadagni.

## 20/11/2026 sera · proprietario (**via il 3D**)
- Deciso dal proprietario: il 3D si toglie (servirebbero tutti i modelli delle auto). Cancellati `car3d.js`,
  `street3d.js`, `viaggio3d.js`, `models/supra_mk4.glb`; da `index.html` vista 3D/Abitacolo, Montagna, Vetrina,
  telecamera, modelli .glb, three.js; da `game.js` la guida in montagna; tasti C e G; crediti e licenze del modello.
  Tolto il test della Montagna (194). `sw.js` non toccato (la riga di three.js lì non fa più niente).
- Al posto del 3D: costruzione del motore in un locale nuovo (in corso).

## 20/11/2026 · proprietario (entrata nei locali)
- Fatto: entrando in un locale niente più teletrasporto. Ogni locale ha un **posto auto** accanto alla porta (strisce e P sul
  marciapiede; al benzinaio la pompa): l'auto ci entra con le ruote che girano (in retro se la porta l'hai passata), il
  protagonista **scende, va a piedi alla porta ed entra**, buio, interno. Uscendo esce dalla porta, risale e riparte. U
  durante la camminata la salta. Accostando, il cambio di corsia verso destra ora è deciso anche piano (prima si
  attraversavano le corsie a passo d'uomo e da dietro ti tamponavano: forse il problema di ieri del cognato).
- File nuovo `entrata2d.js`; in `game.js` posti e porte (`GAME_POSTI`) e tempi (`GAME_ENT`); un aggancio in `street2d.js`,
  una riga in `index.html` (U salta). Righe del cognato non toccate. Test `test/entrata.test.js` (195 in tutto).
- Aperto: nel 3D l'auto si ferma e basta (manovra e omino solo nel 2D).

## 20/11/2026 mattina · proprietario (app installabile)
- Fatto: il gioco si installa come app da Edge o Chrome (`manifest.json`, icone in `img/app/`): icona sul desktop, finestra
  sua, sempre aggiornato. Come si fa: `PASSAGGIO.md`, «Il gioco come app sul PC». Provato: Chromium la dà installabile.
- Deciso: l'exe per Steam più avanti (piano di `docs/pubblicazione/PERCORSO.md`). Weekend: proprietario sul 3D, cognato sul 2D.

## 20/11/2026 · proprietario (3D: locali, paesaggi, luci)
- Fatto: `viaggio3d.js` (file nuovo, `street3d.js` non toccato): nel 3D ci sono i locali del Viaggio con le stesse facciate
  del 2D (si entra anche dal 3D), i paesaggi (pianura, borgo, deserto, mare, montagna, autostrada) al posto della città
  sempre uguale, luci più belle (niente macchie bianche, coni sotto i lampioni). Provato con three.js preso da npm (il CDN
  qui è chiuso): notte, giorno, abitacolo, dentro un locale.
- Aperto: nel 3D l'auto è sempre la Supra (servono modelli .glb); paesaggi ancora semplici, da arricchire.
- Serve dal cognato: provarlo sul PC (vista 3D dal menu Vista) e dire cosa manca.

## 20/11/2026 · proprietario (controllo grande e scritte leggibili)
- Fatto: controllo della sera su 30 commit (polizia, banco, Jeshka, migliorie, caricamento): tutto provato nel browser, 191 test.
- Fatto: `leggibile.js`, file nuovo e separato: al telefono la finestra della polizia era coperta da STRUMENTI/DATI e gli
  avvisi finivano sotto la finestra e sulla striscia gialla. Ora la domanda sta sopra e gli avvisi che la coprirebbero
  aspettano. Nessun file del cognato toccato; sul PC non cambia niente se non c'è sovrapposizione.
- Prossimo: lavorare insieme sul 3D.

## 19/11/2026 · proprietario (autosalone e sfascio)
- Fatto: facciate rifatte anche per Autosalone Notte (`concessionario.js`: fascia scura con la scritta, portale col marchio,
  faretti sulle auto, ufficio vendite, porta scorrevole, bandiere e totem più bassi) e Sfascio Ruggine (`sfascio.js`: gru a
  traliccio col magnete, pile di carcasse fatte coi disegni veri ingialliti, lamiera col filo spinato, copricerchi,
  cancello a rete che scorre, ufficio nel container, ATTENTI AL CANE). Nuovo `lcWreck` in `locali2d.js`.
- PASSAGGIO: ora ci sono tutti e due gli artifact (proprietario e cognato), ognuno aggiorna il suo.

## 20/11/2026 notte · cognato (Jeshka e Luca)
- Fatto: storia secondaria «Ti tengo compagnia» (`jeshka.js`) dalla proposta di Codex, riscritta: sei scene nei
  negozi Neon e tuning, il cavo, Jeshka in macchina col messaggio falso, i cinque lampi, incontro e finale. 191 test.
- Aperto: Jeshka non è Rosa (la storia principale non cambia); entrate tramite Marco e incursione non fatte.
- Da provare: tutta la catena giocando dal km 20 in poi.

## 19/11/2026 sera · cognato (caricamento)
- Fatto: la grafica 3D (three.js dal CDN, car3d.js, street3d.js, circa 900 KB) si scarica solo se apri la vista 3D,
  la montagna o la vetrina; le registrazioni della Supra solo con la Supra; `sw.js` salva immagini, suoni e modelli
  nel browser (seconda volta più veloce, si gioca anche senza rete; il codice arriva sempre fresco).
- Banco prova: sui rulli c'è l'auto vera, col suo cambio (anche automatico) e il suo suono.
- Da provare: la vista 3D su GitHub Pages (qui non c'è rete verso il CDN per provarla).

## 19/11/2026 sera · cognato (banco prova)
- Fatto: banco prova a rulli da Da Luca Tuning (`banco.js`): auto sui rulli, acceleratore graduato, freno, marce,
  curva di CV e coppia con quella di prima in grigio per confrontare prima e dopo i pezzi. 187 test.
- Aperto: il banco non ha suono (il motore audio segue solo l'auto vera); se serve si collega dopo.

## 19/11/2026 sera · cognato (migliorie)
- Fatto: scuse assurde che a volte passano (anche il bagno); un evento ogni 8-10 km (incidente, controllo, foratura,
  uno che ha fretta); credito in rosso fino a 500 € per benzina, cibo e motel; nascondiglio con rischio (1 su 3 ti
  aspettano fuori); sirena e radio che seguono la distanza, volanti nel radar; statistiche nella scheda Partita;
  aquaplaning e frenate più corte per tutti sul bagnato; spie sul quadro; pensieri sullo stato dell'auto.
- Aperto: gli epiloghi A, C, D non li ho toccati (sono trama); il punto 4 (obiettivo vicino) da spiegare meglio.
- Da provare sul PC: grandezza delle spie sul quadro, volume della sirena.

## 20/11/2026 notte · proprietario (joystick, volante e pedali)
- Fatto: `joystick.js`. Il gioco leggeva solo il PRIMO dispositivo collegato e presumeva la mappa «standard»: con cambio a H, scheda pedali e pad insieme prendeva il
  cambio (niente assi) e il resto sembrava morto. Ora i comandi si assegnano premendo/muovendo il controllo giusto (Impostazioni → Comandi → Joystick e volante),
  ognuno su un dispositivo diverso, pedali calibrati, cambio a H (una marcia per pulsante, folle a nessuno premuto). Di serie vale solo il pad standard.
  `strumenti/prova_joystick.html` mostra cosa vede il browser. 7 test nuovi, 241 in tutto; provato nel browser con tre dispositivi finti (Hsifter, Maple, pad Xbox).
- Aperto: provarlo con i dispositivi veri (pedali Maple: quale asse è quale; cambio a H nel manuale con la frizione); nell'automatico solo la R del cambio a H serve.

## 19/11/2026 notte · proprietario (storia: blocco Elena di Codex)
- Fatto: integrato il pacchetto di Codex per Elena (`materiale5_01_*`, 8 file; rapporto in `docs/storia/RAPPORTO_CODEX_5_01_ELENA.md`). Dieci scene
  nuove (80 nodi, 124 risposte, ognuna con uno scontro: Pasta, Turno, Coinquilino, Cena, Bollette, Richiamo, Distanza, Riparazione, Nonno, Cena di ritorno)
  al posto di 96 vecchi nodi; prima sera e litigio restano come erano. Elena si apre alle soglie 25/50/75/100. `chat_dati.js`: 908 nodi, identico alla
  prova di Codex. L'importatore ora applica `rimuovi_nodi` e `sostituisci_unlock` (nuova attivazione: `materiale5_01_ingressi.json`). 183 test, cinque
  adattati a mano (Elena non parte più dai chilometri; ritirate le `V2_ELE_n*` e `s*`).
- Aperto: provarla giocando (scene e battute), approvare i dettagli [P1-P4] del rapporto (sedia, trapano, conto, piatto); i vecchi salvataggi con una chat
  aperta su un nodo ritirato non sono migrati (partita nuova). Blocchi B (Rosa e Livia), C (tre soste), D (presenza), E (contesti) ancora da fare a Codex.

## 19/11/2026 sera · cognato (inseguimenti)
- Fatto: da ricercato le volanti si sommano (quelle che bruci e i rinforzi da dietro) e ti fermano solo tagliandoti la
  strada: ti superano, ti si piazzano davanti, inchiodano fino a 50; sotto i 60 con una davanti ti prendono (multone,
  +400 € per ogni volante in più). Con tre fanno muro su tutte le corsie. `polizia.js`, 178 test.
- Da provare sul PC: quanto è facile scansarle con un'auto forte; i numeri sono in `POL.fuga` (sorpasso, taglio,
  frena, vTaglio, presa, reazione, rinforzi, max).

## 19/11/2026 pomeriggio · cognato (usato e polizia)
- Fatto: l'auto dell'usato col cartello VENDESI (e le facciate) ora sta dietro le auto in prima corsia (`street2d.js`,
  ordine a pari profondità). Inseguimenti: dopo «Scappa» sei ricercato; nessuna volante ti fa più accostare, quella che
  bruci ti insegue; si semina solo entrando in un locale o negozio, e lì il ricercato torna a zero (`polizia.js`).
- Aperto: l'inseguimento non ti prende più mai, quindi la multa da fuga oggi non arriva; dirlo se la si vuole indietro.
- Serve dal proprietario: provarlo sul PC (inseguimento con sirena, posto di blocco bruciato).

## 19/11/2026 sera · proprietario (storia: le proposte sono nel gioco)
- Fatto: le tre scene di prova di `docs/storia/REVISIONE_DIALOGHI.md` sono nelle chat. Elena, la prima sera (`ELE_ritiro_*`: temperino, trapano,
  bugia «domani la vendo», rinfaccio) e il litigio (`ELE_litigio_*`: ventisei ore di silenzio, niente scuse di manuale, riparazione più avanti col flag
  `elena_litigio`). Rosa e Livia in vivavoce (`ROS_vivavoce_*`, dopo il passato di Rosa). Dario (nuovo, [P]): il vero rinfaccia il trasloco saltato,
  la presenza lo imita più avanti (`ev_imitazione_dario`, Lisbona) e gli dà ragione subito: è il segno. Tutto da `materiale_chat/materiale4_01_*.txt`
  con l'importatore (`chat_dati.js` rigenerato, 1004 nodi); 180 test, uno nuovo per ogni regola (scelte finte, litigio, Dario, vivavoce).
- Ritirate: `V2_ELE_n3_01` (la foto promessa non esiste più nella nuova scena). Il flag `e08c` ora lo dà il «non mi va di spiegarlo» del litigio.
- Aperto: riscrivere il resto di Elena (altri 30 nodi di cortesie), Rosa, Livia e la presenza con le stesse regole; le tre soste di Codex nei file
  dedicati; le scene nel mondo (furgone di Rosa, banco pacchi, motel, piazzola). Serve dal cognato: approvare i fatti [P] (Dario, trapano, trasloco).

## 19/11/2026 pomeriggio · cognato (pubblicazione)
- Fatto: `docs/pubblicazione/PERCORSO.md`, il percorso per farne un gioco da installare (Electron, niente riscritture),
  costi (zero fino a Steam: 100 dollari recuperabili) ed esempi su cosa diventa più stabile. Collegato da `LICENZE.md` (punto 9).
- Serve dal proprietario: leggerlo e decidere insieme se e quando partire.

## 19/11/2026 pomeriggio · cognato (ritocchi)
- Fatto: "Come si gioca" riscritto per il gioco di oggi (viaggio, tappe, bisogni, documenti, polizia, leva) e tasti U, 0,
  Tab, P. Fermi davanti a un locale: l'inquadratura scivola avanti e la facciata si vede (street2d.js, `camT` tra 0,3 e
  0,5), gli avvisi a destra vanno a sinistra (`body.nearplace`, solo PC). Pensieri un po' più staccati dalla freccia D.
- Aperto: col motel (facciata larga) l'inquadratura è un compromesso: più a sinistra l'auto finirebbe sotto il quadro.

## 19/11/2026 pomeriggio · cognato (polizia)
- Fatto: `polizia.js`. Pattuglie in giro a 80-100 km/h (si superano). Al fermo l'agente guarda anche i documenti
  (assicurazione scaduta = la fai lì) e si può pagare, **contestare** (tre scuse a caso, risposte dell'agente, quattro esiti)
  o **scappare** (inseguimento, a volte posto di blocco dopo). **Autovelox e Tutor** rari, a volte niente per 7-12 km, V e T
  sulla mappa in basso, verbale sul telefono qualche km dopo. **Pattuglia in coda** ogni tanto. **Alcolici al bar** e
  etilometro fuori da un bar su cinque (si vede dalla vetrina); da brilli solo la testa che ciondola e qualche battuta.
- Da sapere per il proprietario: il posto di controllo in prima corsia ora ti fa accostare (prima era solo un avviso);
  `P.busted` e `P.payFine` di `game.js` sono sostituiti da `polizia.js`.
- Aperto: frequenze e multe sono a occhio; le battute sono segnaposto come gli altri pensieri.

## 19/11/2026 · cognato
- Fatto: polizia da autostrada: non ferma più chi è in sesta, ma chi le passa accanto oltre i 136 km/h (limite 130, tolleranza
  5 %). Multa a scaglioni come il codice della strada, moltiplicata dal livello di ricercato. Provato nel browser (149 km/h: € 170).
- Fatto: `strumenti/prova.js` dà per fatto il primo lavoro (dal tutorial obbligatorio `tappa:` e `km:` non saltavano più,
  il gioco riportava al Bar Sport); `--tutorial` per provarlo. Controllo della sera fatto.
- Da sapere: col borbottio nuovo gli scoppi della V40 sono tornati forti (copione `scoppi`: da −14,8 a −10,5 dB). Da sentire
  nel gioco prima di toccare `VOLVO_POP` o `burG`. Le facciate a 9 m dall'ingresso sono mezze fuori schermo a destra.

## 18/11/2026 notte · proprietario (facciate)
- Fatto: facciate dei locali rifatte in `locali2d.js`: bar, benzinaio, autogrill, motel, Niko, Luca e Neon Kustom con
  materiali, vetrine accese con la gente dentro, neon che sfarfallano, lampade, piante e luce sul marciapiede; di giorno
  neon spenti e vetri che riflettono. Insegne abbassate dove si vedono da fermi (lo zoom taglia la parte alta).
- Aperto: Autosalone e Sfascio sono rimasti come prima; ogni facciata costa 1-2,5 ms a fotogramma (prima 0,5-1,5).
- Serve dal cognato: niente; `drawTripPlace` ha un anello in più nella catena (vedi AGENTS).

## 18/11/2026 notte · proprietario (storia: revisione dei dialoghi)
- Fatto: letto lo zip «Le tre soste» di Codex e tutta la storia scritta (`STORIA_BOZZA_02.md`, `materiale_chat/`, `chat_dati.js`). Analisi misurata dei dialoghi di oggi
  (172 scelte su 783 sono finte, solo 28 righe su 758 con vero dissenso, litigi scritti come mediazioni), regole di scrittura, tre scene di prova
  (Elena, Rosa e Livia, Dario come prima imitazione) e piano: `docs/storia/REVISIONE_DIALOGHI.md`. Nel gioco non è cambiato niente.
- Idea guida: chi ti dà sempre ragione è la presenza; le persone vere ti contraddicono.
- Aperto: approvare il tono (proprietario, poi il cognato che scrive la storia), poi riscrivere Elena, Rosa, Livia e integrare le tre soste.

## 18/11/2026 notte · proprietario (ruote e borbottio)
- Fatto: **borbottio rifatto più forte**: il primo giro era inudibile (in abitacolo +0,5 dB: a gas mollato lo scarico normale è quasi muto e i pop restavano a -25 dB).
  Ora il borbottio ha voci e livello suoi in `dsp.js` (colpo basso che scende di nota + rumore cupo, raffiche "brrrap"), in abitacolo da -19 a circa -13 dB di RMS al
  rilascio. Sempre solo misurato, non ascoltato: il livello si regola con `burG` (e `lvl`/`rate` nel blocco "borbottio" di `cycle()`).
- Fatto: **scheda Sviluppatori** nel menu (`sviluppatori.js`): soldi a piacere e "Sblocca tutto" (pezzi dell'officina ed estetica, per l'auto in uso o per tutto il garage).
- Fatto: **tasto RIAVVIA** (`riavvia.js`) nella barra in alto, con domanda Sì / No; con Sì si cancella il Viaggio e si riparte dal titolo, editor del personaggio e prologo (stesso comportamento da "Nuovo viaggio" nel menu). Provato nel browser sul PC; al tocco solo "Nuovo viaggio" nel menu (non provato).
- Fatto: **ruote**. Controllate le 25 ruote disegnate contro la sagoma (`strumenti/centro_ruote.py`): il buco nel corpo e `ax/wy` combaciano, ma in
  cinque ruote il cerchio era fuori asse rispetto alla gomma (E30 di 3 px in alto, poi E34, R5, B2002, A112) e girando il mozzo ballava.
  `Street2D.wheelConc` (`street2d.js`) le rifà concentriche (cerchio al centro, corona di gomma uniforme); tabella `WHEEL_FIX`. Vale anche per
  traffico, concessionario e interni. Provate in gioco su 9 auto. Per nuove auto: `python3 strumenti/centro_ruote.py` e guardare l'ingrandimento.
- Fatto: **borbottio al rilascio** (`dsp.js`, `addBurble` e blocco in `cycle()`): mollato il gas sopra i 1300 giri il motore gorgoglia a raffiche
  (boato basso + colpetti irregolari + qualche raffichetta e ogni tanto un colpo grosso), si spegne in 2-4 s. Di serie è moderato, cresce con
  mappa pop & bang, taglio d'accensione e decat/scarichi aperti. Copione nuovo `rilascio` in `strumenti/ascolta.mjs` (conta gli schiocchi), test in
  `test/motori.test.js`. Provato solo con i numeri (4-5 schiocchi/s di serie, nessuna saturazione), **non ascoltato**: serve il tuo orecchio, i valori
  da ritoccare sono in `addBurble` e nel blocco "borbottio" (`lvl`, `rate`, ampiezze).

## 18/11/2026 notte · proprietario (modifiche di Codex)
- Fatto: recuperato il lavoro che il cognato aveva fatto con Codex (finito per errore nella sua copia del repository):
  850 R a cinque cilindri, «Carattere del motore» Originale / Codex · deciso nel menu Guida (di serie Originale, suono
  identico a prima), capitolo del Viaggio letto solo alla conferma. Tutto in `MODIFICHE_CODEX.md`, con come annullarlo.
- Lasciato fuori: consegne saltate spostate alla sede dopo (oggi si annullano apposta) e la copia dei salvataggi.
- Serve dal cognato: ascoltare la 850 R a cinque cilindri e il profilo deciso; chiudere la bozza n. 1 nella sua copia.

## 18/11/2026 notte · proprietario
- Fatto: radio nuova (`radio_ui.js`): pannellino in alto a destra con equalizzatore a 9 barre e striscia di spettro,
  frequenza ambra, nome della stazione e della canzone, titolo che scorre, barra del brano, sintonia animata con la neve.
  Le stazioni a una canzone hanno un nome di stazione inventato (`STA`: Redline Radio, Zona Rossa FM, Metallo Vivo,
  Radio Corda). Il pulsante dello schermo intero è sceso un po' sotto il pannello.
- Aperto: l'equalizzatore è finto (non legge l'audio). Serve dall'altro: niente.

## 18/11/2026 sera · fari (PR #14, unita su main la notte)
- Fatto: il fascio ora **parte dal faro vero** di ogni auto (`GE.head` dello sprite), disegnato sopra la carrozzeria, più largo sui mezzi grandi;
  il bagliore ovale vicino al faro è molto più piccolo (halo di `fxHeadlamp`, `light` del faro in `street2d.js`).
- Fatto: **fari rifatti** (`effetti2d.js`, `street2d.js`): niente più raggio laser. L'anabbagliante è una banda larga e piena che
  scende sulla strada con il taglio netto in alto; con gli abbaglianti si aggiunge una banda più alta e più lunga. Tolta la
  striscia orizzontale dei fari (`fl` e lama in `fxHeadlamp`). Provato sul PC (foto prima/dopo), non sul telefono.

## 18/11/2026 notte · cognato
- Fatto: scoppi dello scarico rifatti a voci (fino a 6 insieme): ogni scoppio cambia un po' altezza, crepitio e durata,
  ogni tanto un doppio «pa-pam» o una sgranata di schiocchi. Carattere per auto in `voice.pop` (`cars.js`): R5 e utilitarie
  acute e secche, E34 e 6 cilindri bassi e lunghi, diesel sordi. Fiammata: colori arancio, gialla, blu e una fiammella che
  resta accesa dopo gli scoppi. `ascolta.mjs` ha il copione `scoppi` e le variabili `PRESET`/`POPS`.
- Poi, su richiesta del cognato («sembra un petardo»): le Volvo (V40 e 850 R) hanno un boato basso (`boom` in `voice.pop`,
  `VOLVO_POP` in `cars.js`): BOOM grossi, bam medi, pim corti, meno schiocco. **La V40 quindi non suona più come prima negli
  scoppi** (solo lì: il motore è uguale). Per tornare indietro basta togliere `voice: { pop: VOLVO_POP }` dal `dsp` della V40.
- **Per il Claude di Nico**: la Supra non ha `voice.pop`, quindi lo scoppio medio è come prima, ma ora varia un po'
  da uno all'altro (è voluto). Se lo vuoi fisso: `voice.pop = { vary: 0 }`.
- Aperto: sentirlo nel gioco; i valori di `voice.pop` sono a orecchio sui numeri, non su un ascolto vero.

## 18/11/2026 sera · cognato
- Fatto: teaser rifatto (44 s): partenza senza controllo di trazione, gara al semaforo sotto la pioggia col gas dosato,
  telefono che sale con il messaggio dello Sconosciuto «Ho lasciato sei auto. Tu ne hai presa una.» (musica e motore si
  abbassano, vibrazione), Supra preparata (Big single) che tira la 3ª al limitatore, mette la 4ª e se ne va. Strumenti
  `teaser*` aggiornati (auto per ripresa, gomme gonfie e guida automatica spenta nelle riprese), `camHold` in `street2d.js`.
- Aperto: il cartello finale dice ancora «NIGHT RUN»; la frase del telefono si può cambiare in `SHOTS` di `strumenti/teaser.js`.
- Serve dal proprietario: il nome nuovo nel cartello (`strumenti/teaser_cartelli.py`) e rifare il montaggio.

## 18/11/2026 · cognato
- Fatto: comandi da telefono (pedali, palette del cambio, AVVIA, STRUMENTI e DATI, schermo intero, avviso in verticale),
  traffico da autostrada (caratteri dei guidatori, chi arriva da dietro rallenta, solo il distratto tampona, gomme che
  stridono, curiosi agli incidenti, uscite alle tappe, pullman che si sorpassano), qualità leggera per le prove da
  telefono, regola 7 in `AGENTS.md` (il gioco è pensato per il PC). Chiusa la PR #7 (vecchia: avrebbe cancellato
  `night-run-sera`).
- Aperto: lo stridio delle gomme va sentito nel gioco; decidere se togliere `create-game-assets` e il plugin ECC
  (proposte della PR #7).
- Risposta sulle gare: **ci saranno**, ma come attività secondaria per farsi due soldi (come le consegne), non come
  centro del gioco; le altre dinamiche per guadagnare sono ancora da valutare.
- **Per il Claude di Nico**: alle 17:55 il caricamento del cognato e la voce della sera del proprietario hanno toccato le
  stesse righe di `DIARIO.md` (conflitto di unione). Risolto a mano tenendo tutte e due le voci, quella del cognato sopra;
  `AGENTS.md`, `PASSAGGIO.md` e `INCORSO.md` si sono uniti da soli (unione `7ab72e7`). Controlla che la tua voce sia come
  la volevi (la riga "Deciso: … da mettere nel gioco" ora è superata dal "Fatto" sopra) e che nell'unione non manchi
  niente di tuo; se serve, sistemala tu.

## 18/11/2026 sera · proprietario
- Fatto: **due stazioni rap** con le 5 canzoni nuove del proprietario (Gemini, piano Pro, 18/11): FM 88.3 Rap di Strada
  (Asphalt Throne, Liquid Gold and Concrete, Midnight In The Street: intorno ai 90 BPM) e FM 106.7 Trap di Mezzanotte
  (Carbon Fiber Heart, Asphalt and Will: 808 più pesanti, tempo trap). Divise misurando tempo e sottobassi.
- Fatto: **retro sistemata**. Premendo U dopo la retro il pilota automatico dava gas in retromarcia e portava l'auto
  indietro fino al limite, bloccata (era il "mi porta indietro" e il "non riparte"): ora frena, mette la marcia avanti ed
  entra. Al limite dei 60 m l'auto si ferma davvero; retro al massimo 18 km/h; dopo R una E porta in D (o in prima).
- Fatto: **leva P R N D** del cambio automatico (E verso D, Q verso P, P blocca le ruote, avvio solo in P/N); in **folle** il
  gas fa solo salire i giri (niente più prima inserita da sola); **gomme** più vere (`gomme2d.js`): la V40 usa la ruota del
  disegno (prima i copricerchi a codice brillavano col bagliore), ombra del passaruota, fianco con le scritte, tasselli,
  rigonfiamento secondo la pressione vera (l'auto ereditata ha le gomme sgonfie: si vede), sfocatura in velocità.
- Fatto: **personaggio in pixel art vera** (prologo ed editor): contorno, luci e ombre, viso di profilo, pose animate (fermo,
  camminata a 8 fotogrammi, saluto, telefono, mani in tasca). In auto più grande e con contorno, sopracciglio e bocca; muove
  la testa a tempo con la radio e canticchia, col sonno ha gli occhi pesanti, sbadiglia e ciondola.
- Fatto: **editor del personaggio** (`personaggio.js`) prima del prologo e dal menu (Partita → Personaggio): pelle, capelli,
  cappellino/berretto, giubbotto/felpa/pelle/camicia, colori, barba, occhiali. Lo stesso personaggio nel prologo e in auto,
  dove ora sbatte gli occhi, respira, gira la testa con le frecce e verso lo specchietto, segue lo sterzo con la mano,
  mette il gomito fuori col finestrino giù e muove le spalle al cambio marcia. `strumenti/prova.js` conferma l'editor.
- Fatto: **cambio automatico vero** (cambia marcia da solo) e scelta Automatico/Manuale al km 0 dopo il prologo (anche dal
  menu Guida); **prologo** rifatto nelle scene: il protagonista scende dalla E36 ed entra dallo studio, è di spalle davanti
  al notaio, il notaio ha le chiavi nel garage (attrezzi, scaffali, calendario), l'auto scelta ha le ruote che girano e la
  città scorre a strati coi lampioni; corretti i palazzi che si vedevano attraverso il muro dello studio. Testi non toccati.
- Fatto (dal controllo del gioco): **partenza** (gas in folle da fermo mette la prima col cambio automatico), **avvisi in fila**
  (striscia gialla e messaggi a destra, due alla volta, prima quelli importanti), **cartelloni** illuminati in pianura e
  sulla Route 66 e **aree di servizio** lontane in pianura (`paesaggi2d.js`), schermata **Crediti** (`crediti.js`).
- Aperto: i testi dei crediti ("il proprietario e suo cognato") sono segnaposto: mettete i vostri nomi in `CREDITI`.
- Fatto: la **retromarcia** nel viaggio porta davvero indietro, fino a 60 m dal punto più lontano raggiunto (`GAME_BACK_MAX`
  in `game.js`): chi si ferma poco oltre un locale (anche nel primo lavoro) torna davanti e ci entra. Test `test/retro.test.js`.
- Fatto: il titolo **Night Run: The Last Highway** è nel gioco (titolo della pagina, scritta in alto, schermata iniziale,
  cartello alla fine del prologo); artifact aggiornato all'ultimo main. Restano le scritte del teaser.
- Fatto: controllo della sera (3 commit, solo documentazione e strumenti; 142 test passano, anche su GitHub).
- Deciso: il nome (da controllare nei marchi). La musica è fatta con Gemini, piano Google AI Pro: dettagli in `LICENZE.md`.
- Unione delle 17:55 controllata dal Claude del proprietario: non manca niente. Gare: risposta del cognato ricevuta.

## 18/11/2026 · proprietario
- Fatto: video teaser a velocità di gioco (strumenti `teaser*`), controllo delle licenze (`LICENZE.md`), il cognato carica
  su `main` senza approvazione, controllo della sera, `COMANDI.md`, test automatici su GitHub, hook di inizio sessione,
  `INCORSO.md` e questo diario.
- Aperto: nome definitivo del gioco ("Night Run" + una parola); provenienza della musica (Suno? quale piano?);
  la partenza al semaforo nel teaser mostra una gara, che nel gioco adesso non c'è.
- Serve dal cognato: dire se le gare torneranno; leggere `COMANDI.md` e le regole nuove in `AGENTS.md`.
