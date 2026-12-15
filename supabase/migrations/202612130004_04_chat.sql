create table public.percakapan (
  id uuid primary key default gen_random_uuid(),
  laporan_id uuid not null references public.laporan (id) on delete cascade,
  pembuat_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (laporan_id, pembuat_id)
);

create table public.anggota_percakapan (
  percakapan_id uuid not null references public.percakapan (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  bergabung_pada timestamptz not null default now(),
  primary key (percakapan_id, user_id)
);

create table public.pesan (
  id uuid primary key default gen_random_uuid(),
  percakapan_id uuid not null references public.percakapan (id) on delete cascade,
  pengirim_id uuid not null references auth.users (id) on delete cascade,
  isi text not null check (char_length(btrim(isi)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index percakapan_laporan_idx on public.percakapan (laporan_id, updated_at desc);
create index anggota_percakapan_user_idx on public.anggota_percakapan (user_id);
create index pesan_percakapan_created_idx on public.pesan (percakapan_id, created_at, id);

alter table public.percakapan enable row level security;
alter table public.anggota_percakapan enable row level security;
alter table public.pesan enable row level security;

grant select on public.percakapan to authenticated;
grant select on public.anggota_percakapan to authenticated;
grant select, insert on public.pesan to authenticated;

create or replace function public.apakah_anggota_percakapan(p_percakapan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.anggota_percakapan
    where percakapan_id = p_percakapan_id
      and user_id = auth.uid()
  );
$function$;

revoke all on function public.apakah_anggota_percakapan(uuid) from public;
grant execute on function public.apakah_anggota_percakapan(uuid) to authenticated;

create policy "Anggota dapat membaca percakapan"
  on public.percakapan for select to authenticated
  using (public.apakah_anggota_percakapan(id));

create policy "Anggota dapat membaca anggota percakapan"
  on public.anggota_percakapan for select to authenticated
  using (public.apakah_anggota_percakapan(percakapan_id));

create policy "Anggota dapat membaca pesan"
  on public.pesan for select to authenticated
  using (public.apakah_anggota_percakapan(percakapan_id));

create policy "Anggota dapat mengirim pesan sebagai dirinya"
  on public.pesan for insert to authenticated
  with check (
    pengirim_id = auth.uid()
    and public.apakah_anggota_percakapan(percakapan_id)
  );

create or replace function public.buka_percakapan(p_laporan_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_pengguna_id uuid := auth.uid();
  v_pemilik_id uuid;
  v_percakapan_id uuid;
begin
  if v_pengguna_id is null then
    raise exception 'Masuk untuk memulai percakapan.' using errcode = '28000';
  end if;

  select l.user_id into v_pemilik_id
  from public.laporan l
  where l.id = p_laporan_id;

  if not found then
    raise exception 'Laporan tidak ditemukan.' using errcode = 'P0002';
  end if;

  if v_pemilik_id = v_pengguna_id then
    raise exception 'Tidak dapat memulai percakapan pada laporan sendiri.' using errcode = '22023';
  end if;

  insert into public.percakapan (laporan_id, pembuat_id)
  values (p_laporan_id, v_pengguna_id)
  on conflict (laporan_id, pembuat_id) do update
    set pembuat_id = excluded.pembuat_id
  returning id into v_percakapan_id;

  insert into public.anggota_percakapan (percakapan_id, user_id)
  values (v_percakapan_id, v_pemilik_id), (v_percakapan_id, v_pengguna_id)
  on conflict do nothing;

  return v_percakapan_id;
end;
$function$;

revoke all on function public.buka_percakapan(uuid) from public;
grant execute on function public.buka_percakapan(uuid) to authenticated;

create or replace function public.detail_percakapan(p_percakapan_id uuid)
returns table (
  id uuid,
  laporan_id uuid,
  nama_barang text,
  jenis text,
  status text,
  lawan_id uuid,
  lawan_nama text,
  lawan_avatar_url text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    p.id,
    p.laporan_id,
    l.nama_barang,
    l.jenis,
    l.status,
    lawan.user_id,
    coalesce(nullif(btrim(pr.nama_tampilan), ''), 'Pengguna TemuBalik') as lawan_nama,
    pr.avatar_url,
    p.created_at
  from public.percakapan p
  join public.anggota_percakapan saya
    on saya.percakapan_id = p.id
   and saya.user_id = auth.uid()
  join public.laporan l on l.id = p.laporan_id
  join lateral (
    select a.user_id
    from public.anggota_percakapan a
    where a.percakapan_id = p.id
      and a.user_id <> auth.uid()
    order by a.bergabung_pada, a.user_id
    limit 1
  ) lawan on true
  left join public.profiles pr on pr.id = lawan.user_id
  where p.id = p_percakapan_id;
$function$;

revoke all on function public.detail_percakapan(uuid) from public;
grant execute on function public.detail_percakapan(uuid) to authenticated;

create or replace function public.daftar_percakapan()
returns table (
  id uuid,
  laporan_id uuid,
  nama_barang text,
  jenis text,
  lawan_id uuid,
  lawan_nama text,
  lawan_avatar_url text,
  pesan_terakhir text,
  pesan_terakhir_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    p.id,
    p.laporan_id,
    l.nama_barang,
    l.jenis,
    lawan.user_id,
    coalesce(nullif(btrim(pr.nama_tampilan), ''), 'Pengguna TemuBalik') as lawan_nama,
    pr.avatar_url,
    terakhir.isi,
    terakhir.created_at,
    coalesce(terakhir.created_at, p.updated_at) as updated_at
  from public.percakapan p
  join public.anggota_percakapan saya
    on saya.percakapan_id = p.id
   and saya.user_id = auth.uid()
  join public.laporan l on l.id = p.laporan_id
  join lateral (
    select a.user_id
    from public.anggota_percakapan a
    where a.percakapan_id = p.id
      and a.user_id <> auth.uid()
    order by a.bergabung_pada, a.user_id
    limit 1
  ) lawan on true
  left join public.profiles pr on pr.id = lawan.user_id
  left join lateral (
    select m.isi, m.created_at
    from public.pesan m
    where m.percakapan_id = p.id
    order by m.created_at desc, m.id desc
    limit 1
  ) terakhir on true
  order by coalesce(terakhir.created_at, p.updated_at) desc, p.id desc;
$function$;

revoke all on function public.daftar_percakapan() from public;
grant execute on function public.daftar_percakapan() to authenticated;

create or replace function public.perbarui_percakapan_setelah_pesan()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  update public.percakapan
  set updated_at = now()
  where id = new.percakapan_id;
  return new;
end;
$function$;

revoke all on function public.perbarui_percakapan_setelah_pesan() from public;

create trigger pesan_perbarui_percakapan
  after insert on public.pesan
  for each row execute function public.perbarui_percakapan_setelah_pesan();

do $do$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'pesan'
  ) then
    alter publication supabase_realtime add table public.pesan;
  end if;
end;
$do$;

notify pgrst, 'reload schema';
