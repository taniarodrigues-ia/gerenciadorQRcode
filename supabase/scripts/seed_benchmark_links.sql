-- Dados fictícios para teste de busca e paginação (5000 links).
-- Slugs: b000001 … b005000. Remover: delete from public.links where slug ~ '^b[0-9]{6}$';

insert into public.links (slug, title, destination_url, created_at, expires_at)
select
  'b' || lpad(i::text, 6, '0') as slug,
  case
    when i % 100 = 0 then 'Google campanha benchmark ' || i::text
    when i % 37 = 0 then 'Landing produto ' || i::text
    when i % 13 = 0 then 'QR evento ' || i::text
    else 'Link benchmark ' || i::text
  end as title,
  'https://example.com/bench/' || i::text as destination_url,
  timestamptz '2025-06-01 03:00:00+00'
    + ((i % 365) || ' days')::interval
    + ((i % 1440) || ' minutes')::interval as created_at,
  case
    when i % 5 = 0 then null
    else timestamptz '2026-12-31 23:59:59+00'
  end as expires_at
from generate_series(1, 5000) as i
on conflict (slug) do nothing;