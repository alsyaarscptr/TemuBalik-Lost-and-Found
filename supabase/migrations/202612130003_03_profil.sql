create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nama_tampilan text not null check (char_length(btrim(nama_tampilan)) between 1 and 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

grant select, insert, update on public.profiles to authenticated;

create policy "Authenticated users can read profiles"
  on public.profiles for select to authenticated
  using (true);

create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

revoke all on function public.set_profiles_updated_at() from public;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_profiles_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_nama text;
begin
  v_nama := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '');

  if v_nama is null then
    v_nama := nullif(split_part(coalesce(new.email, ''), '@', 1), '');
  end if;

  if v_nama is null then
    v_nama := 'Pengguna TemuBalik';
  end if;

  insert into public.profiles (id, nama_tampilan)
  values (new.id, left(v_nama, 80))
  on conflict (id) do nothing;

  return new;
end;
$function$;

revoke all on function public.handle_new_user_profile() from public;

drop trigger if exists on_auth_user_created_profile on auth.users;

create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

insert into public.profiles (id, nama_tampilan)
select
  u.id,
  left(
    coalesce(
      nullif(btrim(coalesce(u.raw_user_meta_data ->> 'full_name', '')), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      'Pengguna TemuBalik'
    ),
    80
  )
from auth.users u
on conflict (id) do nothing;

notify pgrst, 'reload schema';
