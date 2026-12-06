-- Índices para busca (ILIKE) e listagem em grande volume (~100k+ links).
-- Requer extensão pg_trgm (disponível no Supabase).

create extension if not exists pg_trgm;

create index if not exists links_created_at_id_desc_idx
  on public.links (created_at desc, id desc);

create index if not exists links_title_trgm_idx
  on public.links using gin (title gin_trgm_ops);

create index if not exists links_slug_trgm_idx
  on public.links using gin (slug gin_trgm_ops);

create index if not exists links_destination_url_trgm_idx
  on public.links using gin (destination_url gin_trgm_ops);

create index if not exists links_expires_at_null_idx
  on public.links (id)
  where expires_at is null;

create index if not exists tags_name_trgm_idx
  on public.tags using gin (name gin_trgm_ops);