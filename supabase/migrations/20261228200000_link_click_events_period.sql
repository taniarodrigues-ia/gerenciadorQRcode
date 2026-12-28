-- Histórico de cliques por data (filtro na aba /cliques).

create table if not exists public.link_click_events (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null references public.links (id) on delete cascade,
  clicked_at timestamptz not null default now()
);

create index if not exists link_click_events_clicked_at_idx
  on public.link_click_events (clicked_at desc);

create index if not exists link_click_events_link_id_clicked_at_idx
  on public.link_click_events (link_id, clicked_at desc);

comment on table public.link_click_events is
  'Um registro por acesso ao /r/slug; usado para métricas por período na aba Cliques.';

alter table public.link_click_events enable row level security;

create policy "link_click_events_select_public"
  on public.link_click_events
  for select
  to anon, authenticated
  using (true);

create or replace function public.increment_link_click(p_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_link_id uuid;
begin
  update public.links
  set click_count = click_count + 1
  where slug = p_slug
  returning id into v_link_id;

  if v_link_id is not null then
    insert into public.link_click_events (link_id, clicked_at)
    values (v_link_id, now());
  end if;
end;
$$;

revoke all on function public.increment_link_click(text) from public;
grant execute on function public.increment_link_click(text) to anon, authenticated;

create or replace function public.dashboard_clicks_analytics(
  p_tags_limit integer default 12,
  p_links_limit integer default 10,
  p_from_date date default null,
  p_to_date date default null
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with params as (
    select
      p_from_date is not null
      and p_to_date is not null
      and p_from_date <= p_to_date as filter_by_period,
      p_from_date as from_date,
      p_to_date as to_date
  ),
  event_counts as (
    select
      e.link_id,
      count(*)::bigint as click_count
    from public.link_click_events e
    cross join params p
    where p.filter_by_period
      and e.clicked_at >= (p.from_date::timestamp at time zone 'America/Sao_Paulo')
      and e.clicked_at < ((p.to_date + 1)::timestamp at time zone 'America/Sao_Paulo')
    group by e.link_id
  ),
  link_base as (
    select
      l.id,
      l.slug,
      l.title,
      case
        when (select filter_by_period from params)
          then coalesce(ec.click_count, 0)
        else l.click_count
      end as click_count
    from public.links l
    cross join params p
    left join event_counts ec on ec.link_id = l.id
  ),
  totals as (
    select
      coalesce(sum(click_count), 0)::bigint as total_clicks,
      count(*)::bigint as total_links,
      count(*) filter (where click_count > 0)::bigint as links_with_clicks,
      count(*) filter (where click_count = 0)::bigint as links_without_clicks,
      coalesce(max(click_count), 0)::bigint as max_clicks
    from link_base
  ),
  top_link as (
    select slug, title
    from link_base
    order by click_count desc, slug asc
    limit 1
  ),
  by_tag as (
    select
      t.id as tag_id,
      t.name as tag_name,
      coalesce(sum(l.click_count), 0)::bigint as click_count,
      count(distinct l.id)::bigint as link_count
    from public.tags t
    inner join public.link_tags lt on lt.tag_id = t.id
    inner join link_base l on l.id = lt.link_id
    where l.click_count > 0
    group by t.id, t.name
    order by click_count desc, tag_name asc
    limit greatest(p_tags_limit, 1)
  ),
  untagged as (
    select
      coalesce(sum(l.click_count), 0)::bigint as click_count,
      count(*)::bigint as link_count
    from link_base l
    where l.click_count > 0
      and not exists (
        select 1 from public.link_tags lt where lt.link_id = l.id
      )
  ),
  top_links as (
    select id, slug, title, click_count
    from link_base
    where click_count > 0
    order by click_count desc, slug asc
    limit greatest(p_links_limit, 0)
  ),
  buckets as (
    select
      case
        when click_count = 0 then 'zero'
        when click_count <= 10 then '1-10'
        when click_count <= 100 then '11-100'
        else '100+'
      end as bucket_key,
      count(*)::bigint as link_count,
      coalesce(sum(click_count), 0)::bigint as click_count
    from link_base
    group by 1
  )
  select jsonb_build_object(
    'filter_by_period', (select filter_by_period from params),
    'totals', (
      select to_jsonb(resumo)
      from (
        select
          t.*,
          tl.slug as top_link_slug,
          tl.title as top_link_title
        from totals t
        left join top_link tl on true
      ) resumo
    ),
    'tags', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'tag_id', tag_id,
            'tag_name', tag_name,
            'click_count', click_count,
            'link_count', link_count
          )
          order by click_count desc, tag_name asc
        )
        from by_tag
      ),
      '[]'::jsonb
    ),
    'untagged', (select to_jsonb(u) from untagged u),
    'top_links', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', id,
            'slug', slug,
            'title', title,
            'click_count', click_count
          )
          order by click_count desc, slug asc
        )
        from top_links
      ),
      '[]'::jsonb
    ),
    'buckets', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'bucket_key', bucket_key,
            'link_count', link_count,
            'click_count', click_count
          )
        )
        from buckets
      ),
      '[]'::jsonb
    )
  );
$$;

grant execute on function public.dashboard_clicks_analytics(integer, integer, date, date)
  to anon, authenticated;