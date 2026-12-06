-- Desempate estável para paginação por cursor (substitui índice só em created_at se existir).

drop index if exists public.links_created_at_desc_idx;

create index if not exists links_created_at_id_desc_idx
  on public.links (created_at desc, id desc);