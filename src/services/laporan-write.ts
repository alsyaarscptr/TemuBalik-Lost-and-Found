import { KATEGORI_LAPORAN } from '@/constants/laporan';
import { supabase } from '@/lib/supabase';
import type { JenisLaporan, Laporan } from '@/types/laporan';

const LAPORAN_COLUMNS = 'id, user_id, jenis, nama_barang, kategori, deskripsi, lokasi, tanggal_kejadian, foto_path, status, created_at';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type InputLaporan = {
  jenis: JenisLaporan;
  nama_barang: string;
  kategori: string;
  deskripsi: string;
  lokasi: string;
  tanggal_kejadian: string;
  foto_path?: string | null;
};

function getClient() {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  return supabase;
}

async function getPenggunaAktif() {
  const client = getClient();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Masuk untuk mengelola laporan.');
  return { client, user: data.user };
}

export function isTanggalKejadianValid(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= daysInMonth[month - 1];
}

function normalizeInput(input: InputLaporan): InputLaporan {
  if (input.jenis !== 'hilang' && input.jenis !== 'ditemukan') {
    throw new Error('Jenis laporan harus hilang atau ditemukan.');
  }

  const nama_barang = input.nama_barang.trim();
  const kategori = input.kategori.trim();
  const deskripsi = input.deskripsi.trim();
  const lokasi = input.lokasi.trim();
  if (!nama_barang || !deskripsi || !lokasi) {
    throw new Error('Nama barang, deskripsi, dan lokasi wajib diisi.');
  }
  if (!KATEGORI_LAPORAN.includes(kategori as (typeof KATEGORI_LAPORAN)[number])) {
    throw new Error('Pilih kategori laporan yang tersedia.');
  }
  if (!isTanggalKejadianValid(input.tanggal_kejadian)) {
    throw new Error('Tanggal kejadian harus memakai format YYYY-MM-DD yang valid.');
  }

  let foto_path: string | null | undefined;
  if (input.foto_path !== undefined) {
    if (input.foto_path === null) {
      foto_path = null;
    } else if (
      typeof input.foto_path !== 'string'
      || !input.foto_path.trim()
      || input.foto_path !== input.foto_path.trim()
      || input.foto_path.startsWith('/')
      || input.foto_path.includes('\\')
      || input.foto_path.includes(':')
      || input.foto_path.split('/').some((part) => !part || part === '.' || part === '..')
    ) {
      throw new Error('Path foto harus berupa path relatif di Storage.');
    } else {
      foto_path = input.foto_path;
    }
  }

  return { jenis: input.jenis, nama_barang, kategori, deskripsi, lokasi, tanggal_kejadian: input.tanggal_kejadian, foto_path };
}

function validateId(id: string) {
  if (!UUID_PATTERN.test(id)) throw new Error('ID laporan tidak valid.');
}

function throwNotOwned() {
  throw new Error('Laporan tidak ditemukan atau kamu tidak memiliki akses.');
}

export async function buatLaporan(input: InputLaporan): Promise<Laporan> {
  const normalized = normalizeInput(input);
  const { client, user } = await getPenggunaAktif();
  const { data, error } = await client.from('laporan')
    .insert({ ...normalized, foto_path: normalized.foto_path ?? null, user_id: user.id, status: 'aktif' })
    .select(LAPORAN_COLUMNS)
    .single();

  if (error) throw error;
  return data as Laporan;
}

export async function perbaruiLaporan(id: string, input: InputLaporan): Promise<Laporan> {
  validateId(id);
  const normalized = normalizeInput(input);
  const { client, user } = await getPenggunaAktif();
  const payload = { ...normalized };
  if (normalized.foto_path === undefined) delete payload.foto_path;

  const { data, error } = await client.from('laporan')
    .update(payload)
    .eq('id', id)
    .eq('user_id', user.id)
    .select(LAPORAN_COLUMNS)
    .maybeSingle();

  if (error) throw error;
  if (!data) throwNotOwned();
  return data as Laporan;
}

export async function tandaiLaporanSelesai(id: string): Promise<Laporan> {
  validateId(id);
  const { client, user } = await getPenggunaAktif();
  const { data, error } = await client.from('laporan')
    .update({ status: 'selesai' })
    .eq('id', id)
    .eq('user_id', user.id)
    .select(LAPORAN_COLUMNS)
    .maybeSingle();

  if (error) throw error;
  if (!data) throwNotOwned();
  return data as Laporan;
}

export async function hapusLaporan(id: string): Promise<Laporan> {
  validateId(id);
  const { client, user } = await getPenggunaAktif();
  const { data, error } = await client.from('laporan')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
    .select(LAPORAN_COLUMNS)
    .maybeSingle();

  if (error) throw error;
  if (!data) throwNotOwned();
  return data as Laporan;
}
