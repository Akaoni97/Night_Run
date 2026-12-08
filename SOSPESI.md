# Cose in sospeso e da rivedere

Lista viva: al **controllo della sera** (quando qualcuno chiede «il check») Claude la legge e la riporta nel rapporto,
poi la aggiorna con chi c'è (toglie quello che è fatto, aggiunge quello che salta fuori). In cima le cose più urgenti.
Formato: `N. [area] cosa · perché conta · (da chi / chi decide)`.

**REGOLA (21/11/2026, da Luca, il cognato): ogni sospeso si riporta SEMPRE come elenco numerato, un punto per voce, con la
numerazione continua in tutta la lista.** Così si risponde con «punto 3 voglio questo, punto 5 voglio quello». Nel
rapporto della sera e in ogni risposta sui sospesi: un punto = una cosa da decidere, frasi corte, niente paragrafi.
Quando una voce cambia numero, si dice nel rapporto («il 7 ora è il 5»).

**05/12 sera (Nico)**: approvati e tolti 49, 50, 51; il 48 rifatto (v0.239). Nessuna voce aperta in quel blocco; gli altri numeri invariati.

**05/12, check (Claude)**: nuovi il 48 (carattere Pixelify Sans poco leggibile), il 49 (menu di pausa Garage Notturno da provare), il 50 (inseguimenti col ritmo da provare) e il 51 (Peugeot 106 e Luca Tuning nuovo da guardare). Gli altri numeri invariati.

**30/11 (Nico con Claude)**: nuovi il 42 (classifiche online da accendere), il 43 (Casinò da provare), il 44 (repository pubblico e demo) e il 45 (nomi veri delle auto); poi 44, 45 e il nuovo 46 (concorso) messi in pausa perché Luca non è convinto. Gli altri numeri invariati.

**25/11 sera (Nico)**: fatti il 36 (quadro sotto i pulsanti e tasto ⤢), il 37 (B chiude) e il 39 (scritte della chiave), v0.166. Gli altri numeri invariati.

**25/11 sera, check (Nico con Claude)**: nuovi il 38 (Uno Turbo e Punto 75: da sentire) e il 39 (schermata iniziale: due scritte poco leggibili). Gli altri numeri invariati.

**25/11 mattina, check (Nico con Claude)**: niente di nuovo su `main` dal check di Luca; nuovi il 36 (proposta di Luca sul quadro, decide Nico) e il 37 (tasto B). Gli altri numeri invariati.

**24/11 sera, check (Luca con Claude)**: nuovi il 32 (cambio gomma e pulsante bagagliaio), il 33 (Luca Tuning coi rulli dal vivo), il 34 (quadro in alto a sinistra), il 35 (forature: ogni quanto). Gli altri numeri invariati.

**23/11 notte (Luca)**: approvati e tolti 1, 2, 3, 4, 8, 9, 12, 17, 19, 23; il 25 fatto come chiesto (vignette a versi, v0.126). Nuovo il 26 (schermata iniziale al telefono, staccata dal 19). Gli altri numeri non cambiano.

**23/11 sera, check (Luca con Claude)**: il 19 cambia (ora è la schermata iniziale con la chiave, col problema del telefono); nuovi il 24 (capitali da guardare) e il 25 (fiamme, marmitta, nuvolette, vapore). Nessun altro numero è cambiato.

**22/11 sera, decisioni (Nico)**: 1-4 si provano stasera giocando; 5 sì come l'ha proposto Luca; 6 da provare; media dopo; bassa decisa (vedi 14-16). Numeri invariati.

**22/11 sera, check (Nico)**: nuovi il 5 (anomalie, decidi tu) e il 6 (la notte); dal vecchio 5 in poi tutto scala di due (il 5 ora è il 7... il 17 è il 19).

**22/11 notte (Nico)**: nuovo il 3 (fisica e trazione vere, v0.86); dal vecchio 3 in poi tutto scala di uno (il 3 ora è il 4... il 16 è il 17).

**22/11 sera (Nico)**: approvati e tolti il 3 (scheda del pezzo), il 5 (Prestazioni), il 6 e il 7 (Windows), il 13 (camminata). Numeri cambiati: 4→3, 8→4, 9→5, 10→6, 11→7, 12→8, 14→9, 15→10, 16→11, 17→12, 18→13, 19→14, 20→15, 21→16.

**Riordinata il 22/11/2026 (Nico con Claude): divisa per priorità e per blocchi, TUTTI i numeri sono cambiati.** Vecchio → nuovo: 1→20, 2→21, 3→12, 4→16, 5→17, 6→15, 7→11, 8→9, 9→10, 10→6, 11→8, 12→18, 13→13, 14→4, 15→7, 16→5, 17→2, 18→3, 19→1, 20→19, 21→14. v0.82 (Luca con Claude): il 19 non è più bloccato, ora è «auto e camion nuovi» da guardare; numeri uguali.

## Priorità alta · cose nuove non ancora verificate (si fanno prima)

### Online e Casinò
42. [online] **Classifiche online da accendere** (v0.215, `classifiche.js`): il gioco è pronto, manca il progetto Supabase · senza, l'app Classifiche dice «non ancora collegata» · (Nico: 5 minuti con `docs/CLASSIFICHE.md`, poi manda indirizzo e chiave «anon public» a Claude; dopo va rifatto l'eseguibile di Windows)
43. [casinò] **Casinò Mezzanotte da provare sul PC** (v0.214, `casino.js`): ritmo dei giochi, suoni, quanto si vince e si perde, puntata massima coi km · (Nico e Luca giocando)
44. [demo] **IN PAUSA (30/11, deciso da Nico: Luca non è convinto)** · **Repository pubblico e demo** (v0.216): il gioco completo oggi si gioca e si legge da GitHub; la demo è pronta (`docs/DEMO.md`) · decidere se rendere privato il repository (GitHub Pro, aggiornamenti di Windows da sistemare) e quando pubblicare la demo su itch.io, coi link ai profili · (Nico)
45. [marchi] **IN PAUSA insieme al marketing (30/11)** · **Nomi veri delle auto** (v0.217): sui gadget ci sono nomi inventati (proposte in `marketing/gadget/LEGGIMI.md`, da approvare); nel gioco restano i nomi veri · prima di vendere il gioco, passare a nomi inventati (si può fare con una tabella unica) e chiedere un parere a un avvocato dei marchi · (Nico)

46. [marketing] **IN PAUSA (30/11): concorso coi gadget** · piano in chat del 30/11 (contest per merito più classifica, gadget in busta, circa 125-195 €), grafiche pronte in `marketing/gadget/`, demo pronta (`docs/DEMO.md`) · si riprende quando Nico e Luca sono d'accordo · (Nico e Luca)
47. [rio] **Rio de Janeiro da rivedere** (v0.221, `citta_rio.js`, `capitali.js`): testo d'arrivo, cartelli e pensiero del tratto Rio → Washington scritti da Claude (la storia è di Nico); nome inventato della favela (MORRO DA LUA); prima di vendere: la statua del **Cristo Redentore** ha i diritti d'immagine dell'Arcidiocesi di Rio (chiede l'autorizzazione per usi commerciali), da verificare o da rendere meno riconoscibile · (Nico)

### Cambi
48. [officina] **Cambi nuovi e cambiata a tempo** (v0.282): sentire sul PC il «glung» di serie e il «ta-tac» da corsa, se 0,4 s di serie sono troppi (lo 0-100 di serie è salito di ~0,5 s) e se la doppia frizione a 7 è troppo forte rispetto al cambio da corsa. La V40 ha ancora anche Ravvicinato e Drag: tenerli o toglierli? · (Luca)

### Gomme e impennate
49. [gomme] **Grip e larghezza delle gomme, impennate col turbo** (v0.287): provare sul PC se le slick larghe tengono abbastanza (o troppo), se la larghezza si sente e se le impennate in 3ª-4ª col 4-link da drag sono belle o esagerate. Le trazioni anteriori molto potenti sgommano ancora un po': va bene così? · (Luca)
52. [impennate] **Wheelie bar vera, da fare** (chiesta da Luca l'08/12, non ancora fatta): una wheelie bar che si veda agganciata dietro a ogni auto che impenna (disegno adattato a ogni carrozzeria, rotelline sull'asfalto) e che funzioni da anti-wheelie: con la barra montata la macchina non si alza, oppure (più difficile) si alza solo finché le rotelline non toccano terra e lì si ferma. Oggi `impennata.js` ha solo il reparto «Wheelie bar» del Kit drag, che ferma il muso a 3° (`IMP.barDeg`) senza disegno. · (Luca)

### Polizia
50. [polizia] **Stelline del ricercato e aggressività** (v0.289, `POL.stelle` in `polizia.js`): provare sul PC una fuga lunga fino a 4-5 stelle con 2 volanti: se sale troppo in fretta (una stella ogni 35 s, una per volante o blocco bruciato), se a 5 stelle il ciclo davanti/frena/dietro/supera è assillante ma non impossibile, se il cambio corsia unico in frenata (da 4 stelle) si vede arrivare. Al fermo, la volante a 4-5 m e sempre in quadro anche quando ti taglia la strada. · (Luca)
51. [polizia] **Volanti nel traffico, schianti e BECCATO** (v0.291, `POL.traffico`, `POL.beccato`): se si accodano bene senza scatti, se uno schianto ogni 15-20 frenate è troppo o troppo poco, se BECCATO sotto i 60 entro 32 m è giusto (o troppo facile da prendere nel traffico). · (Luca)

### Bagagliaio e gomme
32. [gomme] **Cambio gomma animato e pulsante BAGAGLIAIO** (v0.161, `cambiogomma.js`): da provare sul PC il ritmo (~15 s, U accelera), se si capisce che è in ginocchio, e se in corsia di destra il traffico da dietro si comporta bene con l'auto ferma. (cognato)

### Luca Tuning e quadro
40. [fiamme] **Fiamme per stile di tuning, con carattere, nuovo menu e «Quando escono»** (v0.169-v0.203, `fiamme.js`, `fiamme2d.js`, `officina.js`): nove stili e 21 tipi, cinque caratteri nuovi (jdm, drift, super, muscle, nitro). Da guardare sul PC guidando, con la E36 e un'auto a 4 cilindri: JDM (flat-shift alla cambiata a gas pieno), supercar (crepitio allo scalare), drift (colpi a ritmo al limitatore), V8 (serve un 6 cilindri), nitro (colonne in alto), rally e drag. Troppe o troppo grandi? Manopole nei copioni di `fiammaCopione` (lunghezze, `cool` = pausa tra scene) e `scala`/`rate` di ogni tipo in `FIAMME_KIT`. Da decidere: prezzi dei 21 tipi (500-4.000 €); se la cambiata con un tipo montato debba uscire anche col gas parzializzato (adesso oltre il 60 %); la cadenza degli scoppi non segue ancora i cilindri. (cognato)
41. [fiamme] **Fiamme a eventi (v0.209, `afterfire.js`)**: da guardare e ascoltare sul PC a 60 fps: V40, 205, E36, Supra e un diesel, mollando il gas a 3.000-5.000 giri di serie, con scarico sportivo, con mappa pop & bang, con decat. Di serie ora non esce fuoco (nemmeno sulla Supra) e catalizzatore e scarico di serie tolgono il fuoco ma non il botto: se ti sembra troppo severo, le manopole sono in `FE` (forze per centralina `mappa`, per catalizzatore `cat`, scarico `scarico`, soglie `udibile`/`visibile`). Da decidere con Nico: se tenere i tipi di Luca come «effetto nel pacco» (adesso sì, spara su qualunque benzina) o chiedere pezzi veri (centralina, anti-lag); l'anti-lag come pezzo vero (adesso è dei tipi rally); il bus audio unico (i borbottii del DSP e i campioni dei pezzi restano a parte). Interruttore di ritorno al vecchio innesco in Sviluppatori. (cognato)
33. [officina] **Luca Tuning dal vivo** (v0.147-v0.160): rulli dentro il negozio, gas libero mentre monti i pezzi, numeri solo sullo schermo del banco, fiamme anche in officina. Visto nel check (foto): lo schermo del banco si legge. Da provare sul PC sgasando con un kit di fiamme. (cognato)
34. [interfaccia] **Quadro e pulsanti in alto a sinistra** (v0.155): visto nel check su 1280×720, non copre la strada. Da guardare su una finestra stretta del PC (si rimpicciolisce fino a 0,6). (tutti e due)
35. [gomme] **Forature: ogni quanto?** Deciso da Luca (06/12): troppe, «sei sempre con le ruote a terra». **Fatto (v0.281)**: un guaio solo ogni 75-150 km, a caso lento o scoppio (sul cerchione, con scintille e pezzi di gomma). Da provare giocando; se va bene si toglie. (Luca)

### Notte e storia
5. [storia] **Anomalie di Luca** (fatte nella v0.100, otto su tre livelli in `VG_ODD`): i testi brevi li ha scritti Claude dalle idee di Luca, **da rivedere da Luca**; da provare giocando se sono troppo rare o troppo frequenti. (cognato)
6. [notte] **La notte** (v0.89, `notte.js`): di notte meno volanti e più cose strane, radio che disturba, scena «Quella dietro» al benzinaio, interfaccia Essenziale, buio nelle incursioni. Provato nel check: interfaccia e radio funzionano; i caratteri del fruscio (▒) che uscivano come spazi vuoti ora sono segni che si vedono (# % * / ~, v0.100). Da provare giocando un'incursione intera e la scena del benzinaio. (tutti e due)

### Auto nuove e schermata iniziale (25/11)
38. [auto] **Fiat Uno Turbo i.e. e Punto 75** (v0.164): viste nel check sulla strada a 1920×1080, ferme e in corsa, disegno pulito e ruote in scala, nessun errore. Da sentire sul PC i WAV dell'allungo; i rapporti e la pressione dell'Uno sono una media tra fonti che non concordano: vanno bene così? (proprietario)

## Priorità media · decisioni e tarature

### Officina
7. [officina] **Officina nuova** (Modifiche e Swap motore), **assetto a livelli**, **pezzi nuovi della V40 e pallini verde/rosso** (verde monta, rosso compra): CV, prezzi e km tarati a occhio; la preparazione «Drag 450» arriva a ~520 CV. **Vendita**: un'auto elaborata vale metà di quello speso in pezzi e swap (v0.74, `DL.modPezzi`, `DL.modSwap`): giusto? (tutti e due)
10. [officina] **Idee di Codex NON fatte** (file Night_Run_Tuning_per_Claude, 21/11): pressione fissa / manuale / elettronica con due profili Strada e Spinta; tre turbo «Pronto / Stradale / Allungo» rifatti su ogni auto con la loro risposta e un limite di portata agli alti; anteprima dell'altezza che muove subito l'auto mentre trascini; barre di erogazione bassi/medi/alti; freni a tre livelli; confronto della risposta (non solo dei picchi). Sono lavori grossi: quali ci interessano? (tutti e due)
10b. [officina] **Potenze al massimo dei pezzi** (controllo dei motori, v0.104): ogni pezzo da solo dà un guadagno
   sensato, ma si moltiplicano tutti senza freno: E36 1.393 CV, E34 1.532, A112 da 70 a 595 (×8,5). Si mette un
   rendimento che cala quando il motore è già tirato, o si lascia così perché è un gioco? (cognato)

### Menu e locali
11. [menu] **Resto delle idee sul menu** (fatte solo Impostazioni e meteo): **tre slot di salvataggio fatti (v0.101)**; **pausa a due livelli fatta (v0.110)**, **nomi dei salvataggi, mappa del diario e foto fatte (v0.110)**; restano sfondo vivo, controller e
   tastiera, garage vero, diario con mappa e foto, confronto prima/dopo sui pezzi. Quali e in
   che ordine? (proprietario)
### Personaggi e storia
13. [storia] **Testi segnaposto**: pensieri (`pensieri.js`), prologo (`PRO_LETTERA`, `PRO_NOTAIO`), finali A, C, D
   (`STORIA_EPI`, scritti da Claude). Chi li riscrive e quando? (cognato)

## Priorità bassa · rifiniture

### Meteo
14. [meteo] **Il vento spinge davvero?** Deciso da Nico (22/11): sì. **Fatto (v0.90)**: il vento contro frena, a favore spinge. Da provare guidando. (tutti e due)
15. [meteo] **Neve e nebbia anche in città?** Deciso da Nico (22/11): sì, e il dinamico secondo l'ora. **Fatto (v0.90)**. (tutti e due)
16. [meteo] **Nebbia di notte** e fruscio del vento. Deciso da Nico (22/11): nebbia di notte sì, nei momenti horror e ogni tanto; fruscio del vento sì ma non fastidioso. **Fatto (v0.90)**: il fruscio va sentito sul PC. (proprietario)

## Da guardare · arrivati il 22/11 (Nico)

18. [prologo] **Prologo nuovo** (v0.98): stessa risoluzione del gioco, arrivo sotto la pioggia, studio, garage con le auto una alla volta, autostrada. Da guardare sul PC: ritmo dell'arrivo (14 s) e volume della pioggia. (proprietario)
20. [menu] **Tre salvataggi** (v0.101): da provare anche nel programma per Windows. Gli avvisi a destra sulla schermata iniziale: sistemato nel check del 23/11 (v0.108), aspettano. (proprietario)

## Da guardare · arrivati il 23/11

24. [città] **Capitali con l'aspetto delle città vere** (v0.112-v0.114): palazzi, insegne, quartieri, oggetti del marciapiede, bandiere e 28 monumenti ad alta definizione. Roma guardata nel check (quartiere EUR): a posto. Le altre da guardare sul PC. (tutti e due)
25. [grafica] **Fiamme, marmitta e reazioni** (vignette rifatte a soli versi nella v0.126, chiesto da Luca) (v0.117-v0.120): fiamme dal punto vero dello scarico e allineate al terminale, marmitta che si arroventa ai giri alti (Luca), protagonista in pixel art con le nuvolette di pensiero (WOW!, SORPASSO!...), vapore dai tombini e dai ramen, fari che si specchiano sul bagnato, locali dietro i passanti (Nico). Da guardare guidando sul PC: le nuvolette ogni 7-11 s sono troppe? (tutti e due)

## In pausa fino alla fine (deciso da Luca il 21/11: non si tocca ora)

### Economia e guida
21. [economia] **Soldi ed economia in generale**: si toccano verso la fine del lavoro, non prima. Prova dei primi 200 km
   (giocatore automatico, `strumenti/giocatore.js`, 20/11): ~2 h 20 di gioco, € 28.000 guadagnati (70 % dalle missioni),
   € 16.700 in tasca al km 200; benzina, cibo e motel non pesano quasi niente. (tutti e due)
22. [guida] **Danni**: 4 tamponamenti in 94 km anche con l'AUTO 1, carrozziere fino a € 2.600 a volta, gomme bucate ogni
   ~30 km. Luca (21/11): per ora si lascia così, si tara giocando. (tutti e due)

## Proposte nuove

31. [suono] **Turbo, cambiate e aspirazione rifatti** (v0.142, Luca): da ascoltare sul PC con un turbo grosso (Supra big single, V40 Drag 450) fuori e in abitacolo; manopole in `DSP_TB`/`DSP_CB` di `dsp.js` se qualcosa è troppo o troppo poco. (Luca)

30. [fisica] **Progetto impennata** (v0.145, in prova, spento di serie: Sviluppatori → «Progetto impennata»): da provare sul PC con la R5 Turbo 2 preparata (l'unica che su strada ci arriva vicino, vedi `docs/fisica/IMPENNATA.md` §0). Decidere poi se lasciarlo acceso per tutti. (Luca)

28. [storia] **Bivi nella storia** (progetto futuro, da Luca il 23/11): qualche bivio inserito nella storia, dopo una capitale due uscite con prove diverse e il finale che ne tiene conto (proposta D di `docs/storia/PROPOSTA_CITTA.md`). Si fa dopo i collegamenti e i momenti forti delle capitali. (Luca, da confermare con Nico)
29. [città] **Capitali, risposte di Luca** (`PROPOSTA_CITTA.md`, sezione 5): collegamenti veri all'inizio e strani più avanti; momenti forti a Roma (Colosseo), Washington (obelisco), Tokyo (torre di luci), Vienna da decidere; da confermare con Nico. (tutti e due)

## Fatto di recente (si toglie al prossimo controllo)
- 06/12 (v0.279, check di Luca con Claude): **test del volano ballerino**: su GitHub una volta è fallito («panda141: col superleggero il minimo balla (27 contro 18)»), rilanciato è passato; in locale passa sempre. Dipende dal caso: va reso fisso (`test/volano.test.js`).
- 06/12 (v0.275, Luca): calore che corre sotto l'auto prima della marmitta rovente (v0.279: posizione, tempi e proporzioni rifatti come chiesto; ora il rosso della marmitta arriva dopo ~3,5 s al limitatore invece di 13). Da guardare sul PC di notte: intensità del riflesso (`SOTTO` in `effetti2d.js`) e la cupola del contachilometri che copre il primo tratto sotto il motore.
- 06/12 (v0.273, Luca): limiti variabili dell'autostrada (`limiti.js`). Da provare giocando: il mix (`LIM.tipi`) e se i lavori a 80 vogliono un cantiere vero che chiude una corsia (per ora coni e lampeggiante sul ciglio).
- 05/12 (v0.239, Nico): 48 caratteri del Racing pixel leggibili (titoli e pulsanti in Silkscreen, frasi in Barlow). 49 menu di pausa, 50 inseguimenti, 51 Peugeot 106 e Luca Tuning: approvati.
- 05/12, check (Claude): 108 commit dal 24/11 (v0.163-v0.238), 551 test (550 verdi, 1 saltato, 0 falliti), nessun file eliminato, nessun lavoro rimasto in `INCORSO.md`. Nel browser a 1920×1080: strada, menu di pausa, Casinò fuori e dentro, Da Luca Tuning dentro, nessun errore in console. In `VERSIONI.md` la v0.232 compare due volte (Luca Tuning e Punto Brasil), da tenere a mente.
