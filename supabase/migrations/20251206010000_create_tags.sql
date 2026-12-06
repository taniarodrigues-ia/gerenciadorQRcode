-- Tags para classificar links (multiseleção opcional)

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  constraint tags_name_length check (
    char_length(trim(name)) >= 1
    and char_length(trim(name)) <= 64
  )
);

create unique index tags_name_key on public.tags (name);

create table public.link_tags (
  link_id uuid not null references public.links (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (link_id, tag_id)
);

create index link_tags_tag_id_idx on public.link_tags (tag_id);

alter table public.tags enable row level security;
alter table public.link_tags enable row level security;

create policy "tags_select_public"
  on public.tags
  for select
  to anon, authenticated
  using (true);

create policy "link_tags_select_public"
  on public.link_tags
  for select
  to anon, authenticated
  using (true);

create policy "link_tags_insert_public"
  on public.link_tags
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.links l
      where l.id = link_id
    )
    and exists (
      select 1
      from public.tags t
      where t.id = tag_id
    )
  );

insert into public.tags (name)
values
  ('Eventos'),
  ('Marketing'),
  ('Vendas');