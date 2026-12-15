insert into storage.buckets (id, name, public)
values ('foto-barang', 'foto-barang', false)
on conflict (id) do nothing;

create policy "Authenticated users can read TemuBalik report photos"
  on storage.objects for select to "authenticated"
  using (bucket_id = 'foto-barang');
