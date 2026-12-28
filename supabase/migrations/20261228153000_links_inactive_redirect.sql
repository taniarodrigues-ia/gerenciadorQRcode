-- Estado ativo/inativo do link curto e URL opcional quando inativo.

alter table public.links
  add column if not exists is_active boolean not null default true,
  add column if not exists inactive_destination_url text null;

comment on column public.links.is_active is
  'Quando false, o redirecionamento público não envia para destination_url.';

comment on column public.links.inactive_destination_url is
  'URL de destino quando is_active é false; se nulo, o app usa a página /link-inativo.';

alter table public.links
  drop constraint if exists links_inactive_destination_url_length;

alter table public.links
  add constraint links_inactive_destination_url_length
  check (
    inactive_destination_url is null
    or char_length(inactive_destination_url) <= 2048
  );