-- Gerenciador de links curtos para QR Code (sem autenticação)

create table public.links (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  destination_url text not null,
  created_at timestamptz not null default now(),
  constraint links_slug_format check (slug ~ '^[a-zA-Z0-9_-]{6,32}$'),
  constraint links_destination_url_length check (char_length(destination_url) <= 2048)
);

create unique index links_slug_key on public.links (slug);

alter table public.links enable row level security;

-- Sem login: leitura pública (redirecionamento e listagem futura)
create policy "links_select_public"
  on public.links
  for select
  to anon, authenticated
  using (true);

-- Sem login: qualquer visitante pode criar um link
create policy "links_insert_public"
  on public.links
  for insert
  to anon, authenticated
  with check (
  char_length(trim(title)) >= 1
  and char_length(trim(title)) <= 120
  and destination_url ~ '^https?://'
);