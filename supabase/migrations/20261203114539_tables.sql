-- Lot 1 · Créer une table et obtenir son lien (lots.md, issue #1).
-- Crée les tables de jeu et leurs règles d'accès (RLS) dans la même migration (règle 03) :
-- tout est refusé par défaut, seules les deux actions du lot 1 sont permises.

create table public.tables (
  id uuid primary key default gen_random_uuid(),
  -- Le service nettoie et valide déjà le nom ; la base le revérifie, car un client peut l'appeler
  -- sans passer par lui. Le nom doit donc arriver nettoyé (sans espaces autour, ce qui exclut aussi
  -- un nom fait d'espaces) et compter de 1 à 60 caractères.
  nom text not null check (nom = btrim(nom) and char_length(nom) between 1 and 60),
  -- Le code forme le lien d'invitation : unique pour qu'un lien ne mène qu'à une seule table.
  code_invitation text not null unique check (code_invitation ~ '^[A-Za-z0-9]{10}$'),
  -- Le meneur est fixé par la base à l'identité du visiteur connecté (connexion anonyme Supabase),
  -- jamais par le client. Ses tables disparaissent avec son compte.
  meneur_id uuid not null default auth.uid() references auth.users (id) on delete cascade
);

-- Les politiques filtrent sur meneur_id : l'index évite de parcourir toute la table (recommandation Supabase).
create index tables_meneur_id_idx on public.tables (meneur_id);

alter table public.tables enable row level security;

-- Droits minimaux : rien pour un visiteur non connecté, lecture et création seulement pour
-- un visiteur connecté. Modifier ou supprimer une table n'est pas prévu au lot 1 : refusé.
revoke all on table public.tables from anon, authenticated;
grant select, insert on table public.tables to authenticated;

-- (select auth.uid()) est évalué une seule fois par requête, et non à chaque ligne (recommandation Supabase).
create policy "le meneur lit ses tables"
  on public.tables
  for select
  to authenticated
  using ((select auth.uid()) = meneur_id);

-- Empêche de créer une table au nom d'un autre meneur, même en fournissant meneur_id à la main.
create policy "un visiteur connecte cree une table dont il est le meneur"
  on public.tables
  for insert
  to authenticated
  with check ((select auth.uid()) = meneur_id);
