# Classifiche online: come si accendono (5 minuti, una volta sola)

Il gioco è già pronto (`classifiche.js`, app **Classifiche** nel telefono). Manca solo il posto su internet dove
tenere i record: un progetto gratuito su **Supabase**. Lo crea il proprietario col suo account.

1. Vai su https://supabase.com e fai **Start your project** (si entra anche con l'account GitHub).
2. **New project**: nome `night-run`, una password del database qualunque (salvala da qualche parte, al gioco non
   serve), regione **Central EU (Frankfurt)**, piano **Free**. Aspetta un paio di minuti che sia pronto.
3. A sinistra **SQL Editor** → **New query**: incolla tutto il file `strumenti/classifiche.sql` e premi **Run**.
   Deve dire «Success. No rows returned».
4. A sinistra **Project Settings** → **API** (o **Data API**): copia **Project URL** (tipo
   `https://abcdefgh.supabase.co`) e la chiave **anon public** (una riga lunga che comincia con `eyJ`).
5. Manda le due cose a Claude (o incollale tu in `classifiche.js`, in cima: `CL.url` e `CL.chiave`).

La chiave **anon** è fatta apposta per stare dentro il gioco: con lei si possono solo aggiungere record e leggere
la classifica, non cambiare o cancellare niente. **Non** mandare mai la chiave `service_role` né la password del
database.

## Cosa c'è dentro
- Quattro classifiche: più lontano (km del Viaggio), velocità massima, miglior 400 m, vincita più grossa al Casinò.
- Ogni giocatore ha un soprannome (2-16 lettere o numeri) e un numero a caso del suo computer: niente email, niente
  account. Il soprannome si sceglie nell'app Classifiche.
- I record migliorati partono da soli, al massimo uno ogni 20 secondi.
- Il database rifiuta i record impossibili (oltre 480 km/h, 400 m sotto i 6 s, ...): `strumenti/classifiche.sql`.
- Il programma per Windows lascia passare solo gli indirizzi `*.supabase.co` (`desktop/main.js`); tutto il resto
  resta bloccato.

## Pulire la classifica
Da Supabase: **Table Editor** → `record` → seleziona le righe sbagliate → **Delete**. Da lì si può fare tutto a mano.
