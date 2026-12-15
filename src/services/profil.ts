import type { User } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { Profil } from '@/types/profil';

const PROFIL_COLUMNS = 'id, nama_tampilan, avatar_url, created_at, updated_at';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getClient() {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  return supabase;
}

export function getNamaTampilan(user: User | null | undefined): string {
  const rawName = user?.user_metadata?.full_name;
  if (typeof rawName === 'string' && rawName.trim()) return rawName.trim();
  return user?.email?.split('@')[0] ?? 'Pengguna TemuBalik';
}

function normalizeNama(value: string): string {
  const nama = value.trim();
  if (!nama) throw new Error('Nama tampilan wajib diisi.');
  if (nama.length > 80) throw new Error('Nama tampilan maksimal 80 karakter.');
  return nama;
}

function normalizeAvatar(value: string | null | undefined): string | null {
  if (value == null) return null;
  const avatar = value.trim();
  if (!avatar) return null;
  if (avatar.length > 2048 || !/^https?:\/\//i.test(avatar)) {
    throw new Error('URL avatar harus diawali http:// atau https://.');
  }
  return avatar;
}

export async function getProfil(id: string, signal?: AbortSignal): Promise<Profil | null> {
  if (!UUID_PATTERN.test(id)) return null;
  let query = getClient().from('profiles').select(PROFIL_COLUMNS).eq('id', id);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data as Profil | null;
}

export async function getProfilSaya(signal?: AbortSignal): Promise<Profil | null> {
  const { data, error } = await getClient().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Masuk untuk melihat profil.');
  return getProfil(data.user.id, signal);
}

export async function sinkronkanProfil(user: User, signal?: AbortSignal): Promise<Profil> {
  const existing = await getProfil(user.id, signal);
  if (existing) return existing;
  if (signal?.aborted) throw new Error('Permintaan dibatalkan.');

  const { data, error } = await getClient().from('profiles')
    .insert({ id: user.id, nama_tampilan: normalizeNama(getNamaTampilan(user)) })
    .select(PROFIL_COLUMNS)
    .single();

  if (error) {
    if (error.code === '23505') {
      const profile = await getProfil(user.id, signal);
      if (profile) return profile;
    }
    throw error;
  }

  return data as Profil;
}

export async function perbaruiProfil(input: { nama_tampilan: string; avatar_url?: string | null }): Promise<Profil> {
  const { data: userData, error: userError } = await getClient().auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('Masuk untuk mengubah profil.');

  const payload: { nama_tampilan: string; avatar_url?: string | null } = {
    nama_tampilan: normalizeNama(input.nama_tampilan),
  };
  if (input.avatar_url !== undefined) payload.avatar_url = normalizeAvatar(input.avatar_url);

  const { data, error } = await getClient().from('profiles')
    .update(payload)
    .eq('id', userData.user.id)
    .select(PROFIL_COLUMNS)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Profil tidak ditemukan atau kamu tidak memiliki akses.');
  return data as Profil;
}
