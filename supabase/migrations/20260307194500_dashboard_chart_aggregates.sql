-- Agregações para gráficos do dashboard (security invoker + RLS nas tabelas base).

create or replace function public.dashboard_links_created_daily(p_days integer default 30)
returns table (day date, link_count bigint)
language sql
stable
security invoker
set search_path = public
as $$
  with bounds as (
    select (timezone('utc', now())::date - (greatest(p_days, 1) - 1)) as start_day
  ),
  days as (
    select generate_series(
      (select start_day from bounds),
      timezone('utc', now())::date,
      interval '1 day'
    )::date as day
  ),
  counts as (
    select (created_at at time zone 'utc')::date as day, count(*)::bigint as link_count
    from public.links
    where created_at >= (select start_day from bounds)
    group by 1
  )
  select d.day, coalesce(c.link_count, 0)::bigint as link_count
  from days d
  left join counts c on c.day = d.day
  order by d.day;
$$;

grant execute on function public.dashboard_links_created_daily(integer) to anon, authenticated;

create or replace function public.dashboard_top_tags(p_limit integer default 8)
returns table (tag_name text, link_count bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select t.name as tag_name, count(lt.link_id)::bigint as link_count
  from public.link_tags lt
  inner join public.tags t on t.id = lt.tag_id
  group by t.id, t.name
  order by link_count desc, t.name asc
  limit greatest(p_limit, 1);
$$;

grant execute on function public.dashboard_top_tags(integer) to anon, authenticated;