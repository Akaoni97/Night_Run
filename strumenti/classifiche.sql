-- Night Run · classifiche online (v0.215). Da incollare una volta sola in Supabase: SQL Editor → New query → Run.
-- Una tabella dove il gioco SCRIVE i record (non li può cambiare né cancellare) e una vista da cui li LEGGE:
-- per ogni giocatore e classifica solo il suo record migliore. I limiti sono gli stessi di CL_CAT in classifiche.js.

create table if not exists public.record (
  id bigint generated always as identity primary key,
  giocatore uuid not null,                                   -- numero a caso del computer del giocatore (mai mostrato)
  tag text not null check (tag ~ '^[0-9a-f]{6}$'),           -- sigla pubblica per riconoscere la propria riga
  nome text not null check (char_length(nome) between 2 and 16 and nome ~ '^[[:alnum:] ._-]+$'),
  cat text not null check (cat in ('km', 'vmax', 'm400', 'casino')),
  valore double precision not null,
  auto text check (char_length(auto) <= 40),
  versione text check (char_length(versione) <= 12),
  creato timestamptz not null default now(),
  constraint record_possibile check (
    (cat = 'km' and valore between 0.5 and 100000) or
    (cat = 'vmax' and valore between 30 and 480) or
    (cat = 'm400' and valore between 6 and 60) or
    (cat = 'casino' and valore between 10 and 1000000))
);
create index if not exists record_cat_valore on public.record (cat, valore);

-- permessi: chi gioca può solo aggiungere righe; nessuno (col gioco) può leggerle direttamente, cambiarle o cancellarle
alter table public.record enable row level security;
drop policy if exists "il gioco aggiunge" on public.record;
create policy "il gioco aggiunge" on public.record for insert to anon with check (true);
revoke all on public.record from anon, authenticated;
grant insert (giocatore, tag, nome, cat, valore, auto, versione) on public.record to anon;

-- la classifica: il record migliore di ogni giocatore (per il 400 m vince il tempo più basso), senza il numero del giocatore
create or replace view public.classifica as
  select distinct on (cat, giocatore) cat, tag, nome, valore, auto, creato
  from public.record
  order by cat, giocatore, case when cat = 'm400' then valore else -valore end, creato;
revoke all on public.classifica from anon, authenticated;
grant select on public.classifica to anon;
