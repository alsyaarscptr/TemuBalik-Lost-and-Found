create table public.laporan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  jenis text not null check (jenis in ('hilang', 'ditemukan')),
  nama_barang text not null check (length(trim(nama_barang)) > 0),
  kategori text not null check (length(trim(kategori)) > 0),
  deskripsi text not null check (length(trim(deskripsi)) > 0),
  lokasi text not null check (length(trim(lokasi)) > 0),
  tanggal_kejadian date not null,
  foto_path text,
  status text not null default 'aktif' check (status in ('aktif', 'selesai')),
  created_at timestamptz not null default now()
);

create index laporan_created_at_idx on public.laporan (created_at desc);
create index laporan_jenis_status_idx on public.laporan (jenis, status);

alter table public.laporan enable row level security;

grant select, insert, update, delete on public.laporan to authenticated;

create policy "Authenticated users can read reports"
  on public.laporan for select to authenticated
  using (true);

create policy "Users can create their own reports"
  on public.laporan for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own reports"
  on public.laporan for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own reports"
  on public.laporan for delete to authenticated
  using (auth.uid() = user_id);
