-- Título opcional (como na aula) e slug no padrão minúsculas, números e hífens

alter table public.links
  alter column title drop not null,
  alter column title set default '';

alter table public.links
  drop constraint if exists links_slug_format;

alter table public.links
  add constraint links_slug_format
  check (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    and char_length(slug) >= 3
    and char_length(slug) <= 32
  );

drop policy if exists "links_insert_public" on public.links;

create policy "links_insert_public"
  on public.links
  for insert
  to anon, authenticated
  with check (
  char_length(trim(coalesce(title, ''))) <= 120
  and destination_url ~ '^https?://'
);