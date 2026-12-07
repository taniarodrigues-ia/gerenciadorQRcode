-- Exclusão pública de links (mesmo modelo sem login do app)

create policy "links_delete_public"
  on public.links
  for delete
  to anon, authenticated
  using (true);