-- Edição pública de links (mesmo modelo sem login do app)

create policy "links_update_public"
  on public.links
  for update
  to anon, authenticated
  using (true)
  with check (
    char_length(trim(title)) >= 1
    and char_length(trim(title)) <= 120
    and destination_url ~ '^https?://'
  );

create policy "link_tags_delete_public"
  on public.link_tags
  for delete
  to anon, authenticated
  using (
    exists (
      select 1
      from public.links l
      where l.id = link_id
    )
  );