-- =============================================================================
-- Line-ups Valorant : schéma Supabase
-- À coller dans Supabase → SQL Editor, puis « Run ». Le script peut être relancé.
--
-- Une fiche = une line-up (Sova) ou un setup (Cypher, Sage). Ses utilitaires sont
-- stockés dans la même ligne (colonne jsonb validée), pour qu'un ajout ou une
-- modification se fasse en une seule requête, sans état intermédiaire.
--
-- Accès : lecture ouverte à tous (le site est public) ; écriture réservée au
-- propriétaire de la fiche, c'est-à-dire ton compte (inscriptions désactivées).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Validation des utilitaires
-- Format attendu (coordonnées en fraction de la minimap, de 0 à 1) :
--   [{ "type": "recon", "depart": {"x":0.6,"y":0.28}, "arrivee": {"x":0.4,"y":0.19} },
--    { "type": "cam", "arrivee": {"x":0.33,"y":0.25}, "image": "..." }]
-- ---------------------------------------------------------------------------
create or replace function public.point_valide(p jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p is null or p = 'null'::jsonb then
    return true; -- point facultatif
  end if;
  if jsonb_typeof(p) <> 'object'
     or coalesce(jsonb_typeof(p -> 'x'), '') <> 'number'
     or coalesce(jsonb_typeof(p -> 'y'), '') <> 'number'
     or (select count(*) from jsonb_object_keys(p)) <> 2 then
    return false;
  end if;
  return (p ->> 'x')::numeric between 0 and 1
     and (p ->> 'y')::numeric between 0 and 1;
end;
$$;

create or replace function public.utilitaires_valides(u jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  e jsonb;
begin
  if u is null or jsonb_typeof(u) <> 'array' or jsonb_array_length(u) not between 1 and 12 then
    return false;
  end if;
  for e in select value from jsonb_array_elements(u) loop
    if jsonb_typeof(e) <> 'object' then
      return false;
    end if;
    if exists (
      select 1 from jsonb_object_keys(e) as k
      where k not in ('type', 'image', 'depart', 'arrivee')
    ) then
      return false;
    end if;
    if coalesce(e ->> 'type', '') not in ('recon', 'shock', 'trap', 'cam', 'cage', 'mur', 'slow') then
      return false;
    end if;
    if e ? 'image' and (jsonb_typeof(e -> 'image') <> 'string' or char_length(e ->> 'image') > 500) then
      return false;
    end if;
    if not public.point_valide(e -> 'depart') or not public.point_valide(e -> 'arrivee') then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- Table des fiches
-- ---------------------------------------------------------------------------
create table if not exists public.fiches (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  agent       text not null check (agent in ('sova', 'cypher', 'sage')),
  map         text not null check (map in (
                'abyss', 'ascent', 'bind', 'breeze', 'corrode', 'fracture', 'haven',
                'icebox', 'lotus', 'pearl', 'split', 'summit', 'sunset')),
  side        text not null check (side in ('attaque', 'defense')),
  site        text check (site in ('A', 'B', 'C', 'Mid')),
  titre       text not null check (char_length(btrim(titre)) between 1 and 120),
  utilitaires jsonb not null check (public.utilitaires_valides(utilitaires)),
  video_url   text check (video_url ~ '^https://' and char_length(video_url) <= 500),
  images      text[] not null default '{}' check (cardinality(images) <= 10),
  notes       text check (char_length(notes) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.fiches is 'Line-ups (Sova) et setups (Cypher, Sage), une ligne par fiche.';

-- Filtre principal de l'app : une map, un agent, un side.
create index if not exists fiches_map_agent_side_idx on public.fiches (map, agent, side);
create index if not exists fiches_owner_idx on public.fiches (owner);

-- Date de modification tenue à jour automatiquement.
create or replace function public.maj_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists fiches_maj_updated_at on public.fiches;
create trigger fiches_maj_updated_at
  before update on public.fiches
  for each row execute function public.maj_updated_at();

-- ---------------------------------------------------------------------------
-- Droits et règles d'accès (Row Level Security)
-- ---------------------------------------------------------------------------
alter table public.fiches enable row level security;

-- Droits de base explicites : lecture pour tous, écriture pour les connectés
-- (les règles RLS ci-dessous restreignent ensuite au propriétaire).
revoke all on public.fiches from anon, authenticated;
grant select on public.fiches to anon, authenticated;
grant insert, update, delete on public.fiches to authenticated;

drop policy if exists "Lecture publique" on public.fiches;
create policy "Lecture publique"
  on public.fiches for select
  to anon, authenticated
  using (true);

drop policy if exists "Ajout par le propriétaire" on public.fiches;
create policy "Ajout par le propriétaire"
  on public.fiches for insert
  to authenticated
  with check (owner = (select auth.uid()));

drop policy if exists "Modification par le propriétaire" on public.fiches;
create policy "Modification par le propriétaire"
  on public.fiches for update
  to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

drop policy if exists "Suppression par le propriétaire" on public.fiches;
create policy "Suppression par le propriétaire"
  on public.fiches for delete
  to authenticated
  using (owner = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Images des fiches (Supabase Storage)
-- Bucket public « lineups » : chacun peut voir les images par leur URL publique,
-- seul le propriétaire écrit et supprime, dans son dossier <uid>/.
-- Les images sont compressées par l'app (WebP ou JPEG, 1600 px max) avant l'envoi.
-- La colonne fiches.images contient les chemins dans le bucket (ex. « <uid>/<uuid>.webp »).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lineups', 'lineups', true, 1048576, array['image/webp', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- La suppression par l'API demande aussi le droit de lecture sur l'objet.
drop policy if exists "Images : lecture par le propriétaire" on storage.objects;
create policy "Images : lecture par le propriétaire"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'lineups' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Images : ajout par le propriétaire" on storage.objects;
create policy "Images : ajout par le propriétaire"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'lineups' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Images : suppression par le propriétaire" on storage.objects;
create policy "Images : suppression par le propriétaire"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'lineups' and (storage.foldername(name))[1] = (select auth.uid())::text);
