alter table public.links
  add column if not exists expires_at timestamptz null;

comment on column public.links.expires_at is
  'Quando definido, o redirecionamento público deixa de funcionar após este instante.';