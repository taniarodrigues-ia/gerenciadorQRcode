-- Gerenciamento público de tags (mesmo modelo sem login do app):
-- criar, renomear e excluir. Ao excluir uma tag, as associações em
-- link_tags são removidas junto (os links continuam existindo).

alter table public.link_tags
  drop constraint link_tags_tag_id_fkey,
  add constraint link_tags_tag_id_fkey
    foreign key (tag_id) references public.tags (id) on delete cascade;

create policy "tags_insert_public"
  on public.tags
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) >= 1
    and char_length(trim(name)) <= 64
  );

create policy "tags_update_public"
  on public.tags
  for update
  to anon, authenticated
  using (true)
  with check (
    char_length(trim(name)) >= 1
    and char_length(trim(name)) <= 64
  );

create policy "tags_delete_public"
  on public.tags
  for delete
  to anon, authenticated
  using (true);
