-- Filtro cruzado do dashboard (clique nos gráficos, estilo Power BI).
--
-- Três dimensões de filtro: dia de criação (UTC), status de expiração e tag.
-- Dentro de uma dimensão os valores somam (OU); entre dimensões, restringem (E).
-- Cada gráfico é filtrado pelas OUTRAS dimensões, não pela própria, para o
-- gráfico clicado continuar mostrando todas as opções (as escolhidas ficam
-- destacadas na tela). Cartões de totais e links recentes usam todos os filtros.
--
-- Vazio ou nulo = sem filtro naquela dimensão. Só leitura (security invoker + RLS).

create or replace function public.dashboard_filtered_stats(
  p_days integer default 14,
  p_filter_days date[] default null,
  p_statuses text[] default null,
  p_tag_ids uuid[] default null,
  p_tags_limit integer default 8,
  p_recent_limit integer default 5
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with bounds as (
    select timezone('utc', now())::date - (greatest(p_days, 1) - 1) as start_day,
           timezone('utc', now())::date as end_day
  ),
  base as (
    select
      l.id,
      l.slug,
      l.title,
      l.destination_url,
      l.created_at,
      l.expires_at,
      (l.created_at at time zone 'utc')::date as day,
      case
        when l.expires_at is null then 'sem_expiracao'
        when l.expires_at < now() then 'expirado'
        else 'ativo'
      end as status,
      (
        coalesce(cardinality(p_tag_ids), 0) = 0
        or exists (
          select 1
          from public.link_tags lt
          where lt.link_id = l.id
            and lt.tag_id = any (p_tag_ids)
        )
      ) as tag_ok
    from public.links l
  ),
  f as (
    select
      b.*,
      (coalesce(cardinality(p_filter_days), 0) = 0 or b.day = any (p_filter_days)) as day_ok,
      (coalesce(cardinality(p_statuses), 0) = 0 or b.status = any (p_statuses)) as status_ok
    from base b
  ),
  days as (
    select generate_series(
      (select start_day from bounds),
      (select end_day from bounds),
      interval '1 day'
    )::date as day
  ),
  daily as (
    select d.day, count(f.id)::bigint as link_count
    from days d
    left join f on f.day = d.day and f.status_ok and f.tag_ok
    group by d.day
    order by d.day
  ),
  statuses as (
    select status, count(*)::bigint as link_count
    from f
    where day_ok and tag_ok
    group by status
  ),
  tags as (
    select t.id as tag_id, t.name as tag_name, count(*)::bigint as link_count
    from public.link_tags lt
    inner join public.tags t on t.id = lt.tag_id
    inner join f on f.id = lt.link_id and f.day_ok and f.status_ok
    group by t.id, t.name
    order by link_count desc, t.name asc
    limit greatest(p_tags_limit, 1)
  ),
  matched as (
    select * from f where day_ok and status_ok and tag_ok
  ),
  recent as (
    select m.*
    from matched m
    order by m.created_at desc, m.id desc
    limit greatest(p_recent_limit, 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from matched),
    'with_expiration', (select count(*) from matched where expires_at is not null),
    'expired', (select count(*) from matched where status = 'expirado'),
    'daily', coalesce(
      (select jsonb_agg(jsonb_build_object('day', day, 'count', link_count) order by day) from daily),
      '[]'::jsonb
    ),
    'statuses', coalesce(
      (select jsonb_agg(jsonb_build_object('status', status, 'count', link_count)) from statuses),
      '[]'::jsonb
    ),
    'tags', coalesce(
      (select jsonb_agg(
         jsonb_build_object('tag_id', tag_id, 'tag_name', tag_name, 'count', link_count)
         order by link_count desc, tag_name asc
       ) from tags),
      '[]'::jsonb
    ),
    'recent', coalesce(
      (select jsonb_agg(
         jsonb_build_object(
           'id', r.id,
           'slug', r.slug,
           'title', r.title,
           'destination_url', r.destination_url,
           'created_at', r.created_at,
           'expires_at', r.expires_at,
           'tags', coalesce(
             (select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name) order by t.name)
              from public.link_tags lt
              inner join public.tags t on t.id = lt.tag_id
              where lt.link_id = r.id),
             '[]'::jsonb
           )
         )
         order by r.created_at desc, r.id desc
       ) from recent r),
      '[]'::jsonb
    )
  );
$$;

grant execute on function public.dashboard_filtered_stats(integer, date[], text[], uuid[], integer, integer)
  to anon, authenticated;
