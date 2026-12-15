import { HOME_REPORT_LIMIT, LAPORAN_PAGE_SIZE } from '@/constants/laporan';
import { supabase } from '@/lib/supabase';
import type { JenisLaporan, Laporan, StatistikLaporan, StatusLaporan } from '@/types/laporan';

const LAPORAN_COLUMNS = 'id, user_id, jenis, nama_barang, kategori, deskripsi, lokasi, tanggal_kejadian, foto_path, status, created_at';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type OpsiDaftarLaporan = {
  jenis?: JenisLaporan;
  kategori?: string | null;
  status?: StatusLaporan | null;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type HalamanLaporan = {
  laporan: Laporan[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};

function getClient() {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  return supabase;
}

function validatePage(page: number, pageSize: number) {
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize)
    || pageSize < 1 || pageSize > 100 || !Number.isSafeInteger(page * pageSize)) {
    throw new Error('Halaman harus dimulai dari 1 dengan ukuran 1–100 laporan.');
  }
}

async function readPage(options: OpsiDaftarLaporan, signal?: AbortSignal, userId?: string): Promise<HalamanLaporan> {
  const { page = 1, pageSize = LAPORAN_PAGE_SIZE, jenis, kategori, status, search } = options;
  validatePage(page, pageSize);
  const offset = (page - 1) * pageSize;
  let query = getClient().from('laporan').select(LAPORAN_COLUMNS, { count: 'exact' });

  if (jenis) query = query.eq('jenis', jenis);
  if (kategori?.trim()) query = query.eq('kategori', kategori.trim());
  if (status) query = query.eq('status', status);
  if (userId) query = query.eq('user_id', userId);
  if (search?.trim()) {
    const pattern = search.trim().replace(/[\\%_]/g, '\\$&');
    query = query.ilike('nama_barang', `%${pattern}%`);
  }

  query = query.order('created_at', { ascending: false }).order('id', { ascending: false })
    .range(offset, offset + pageSize - 1);
  if (signal) query = query.abortSignal(signal);

  const { data, count, error } = await query;
  if (error) throw error;
  if (count === null) throw new Error('Jumlah laporan belum dapat dibaca. Silakan coba lagi.');

  return {
    laporan: (data ?? []) as Laporan[], total: count, page, pageSize,
    hasMore: offset + (data?.length ?? 0) < count,
  };
}

export function getDaftarLaporan(options: OpsiDaftarLaporan = {}, signal?: AbortSignal) {
  return readPage(options, signal);
}

export async function getDetailLaporan(id: string, signal?: AbortSignal): Promise<Laporan | null> {
  if (!UUID_PATTERN.test(id)) return null;

  let query = getClient().from('laporan').select(LAPORAN_COLUMNS).eq('id', id);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data as Laporan | null;
}

export async function getLaporanSaya(options: OpsiDaftarLaporan = {}, signal?: AbortSignal) {
  const { data, error } = await getClient().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Masuk untuk melihat laporan milikmu.');
  return readPage(options, signal, data.user.id);
}

export async function getLaporanTerbaru(limit = HOME_REPORT_LIMIT, signal?: AbortSignal): Promise<Laporan[]> {
  validatePage(1, limit);
  let query = getClient().from('laporan').select(LAPORAN_COLUMNS)
    .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(limit);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Laporan[];
}

async function countLaporan(field: 'jenis' | 'status', value: JenisLaporan | StatusLaporan, signal?: AbortSignal) {
  let query = getClient().from('laporan').select('id', { count: 'exact', head: true }).eq(field, value);
  if (signal) query = query.abortSignal(signal);
  const { count, error } = await query;
  if (error) throw error;
  if (count === null) throw new Error('Statistik laporan belum dapat dibaca. Silakan coba lagi.');
  return count;
}

export async function getStatistikLaporan(signal?: AbortSignal): Promise<StatistikLaporan> {
  const [hilang, ditemukan, selesai] = await Promise.all([
    countLaporan('jenis', 'hilang', signal),
    countLaporan('jenis', 'ditemukan', signal),
    countLaporan('status', 'selesai', signal),
  ]);
  return { hilang, ditemukan, selesai };
}
