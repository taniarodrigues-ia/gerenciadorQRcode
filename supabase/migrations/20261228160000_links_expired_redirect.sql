alter table public.links
  add column if not exists expired_destination_url text null;

comment on column public.links.expired_destination_url is
  'URL de destino quando o link expirou; se nulo, o app usa a página /link-expirado.';

alter table public.links
  drop constraint if exists links_expired_destination_url_length;

alter table public.links
  add constraint links_expired_destination_url_length
  check (
    expired_destination_url is null
    or char_length(expired_destination_url) <= 2048
  );