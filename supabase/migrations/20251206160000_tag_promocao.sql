-- Nova tag para classificação de links

insert into public.tags (name)
values ('Promoção')
on conflict (name) do nothing;