alter table public.links
  add column if not exists click_count bigint not null default 0;

comment on column public.links.click_count is
  'Total de acessos ao link curto (/r/slug), incluindo redirecionamentos para páginas de inativo ou expirado.';

alter table public.links
  drop constraint if exists links_click_count_nonneg;

alter table public.links
  add constraint links_click_count_nonneg
  check (click_count >= 0);

create or replace function public.increment_link_click(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.links
  set click_count = click_count + 1
  where slug = p_slug;
$$;

revoke all on function public.increment_link_click(text) from public;
grant execute on function public.increment_link_click(text) to anon, authenticated;