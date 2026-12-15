import { supabase } from '@/lib/supabase';
import type {
  DetailPercakapan,
  HalamanPesan,
  PercakapanRingkas,
  PesanChat,
} from '@/types/pesan';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PESAN_COLUMNS = 'id, percakapan_id, pengirim_id, isi, created_at';
export const MAKS_PESAN = 2000;

function getClient() {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  return supabase;
}

function validateId(id: string, label = 'Percakapan') {
  if (!UUID_PATTERN.test(id)) throw new Error(`ID ${label.toLocaleLowerCase()} tidak valid.`);
}

export async function bukaPercakapanLaporan(laporanId: string): Promise<string> {
  if (!UUID_PATTERN.test(laporanId)) throw new Error('ID laporan tidak valid.');

  const { data, error } = await getClient().rpc('buka_percakapan', { p_laporan_id: laporanId }).single();
  if (error) throw error;
  if (typeof data !== 'string' || !UUID_PATTERN.test(data)) {
    throw new Error('Percakapan belum dapat dibuka. Silakan coba lagi.');
  }
  return data;
}

export async function getDaftarPercakapan(signal?: AbortSignal): Promise<PercakapanRingkas[]> {
  let query = getClient().rpc('daftar_percakapan');
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as PercakapanRingkas[];
}

export async function getDetailPercakapan(id: string, signal?: AbortSignal): Promise<DetailPercakapan | null> {
  if (!UUID_PATTERN.test(id)) return null;

  let query = getClient().rpc('detail_percakapan', { p_percakapan_id: id });
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data as DetailPercakapan | null;
}

export async function getPesan(
  percakapanId: string,
  options: { limit?: number; before?: string } = {},
  signal?: AbortSignal,
): Promise<HalamanPesan> {
  validateId(percakapanId);
  const limit = options.limit ?? 50;
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('Jumlah pesan harus 1–100.');
  }

  let query = getClient().from('pesan')
    .select(PESAN_COLUMNS)
    .eq('percakapan_id', percakapanId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit + 1);
  if (options.before) query = query.lt('created_at', options.before);
  if (signal) query = query.abortSignal(signal);

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as PesanChat[];
  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  return { pesan: page.reverse(), hasMore };
}

export async function kirimPesan(percakapanId: string, isi: string): Promise<PesanChat> {
  validateId(percakapanId);
  const teks = isi.trim();
  if (!teks) throw new Error('Tulis pesan terlebih dahulu.');
  if (teks.length > MAKS_PESAN) throw new Error(`Pesan maksimal ${MAKS_PESAN} karakter.`);

  const client = getClient();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('Masuk untuk mengirim pesan.');

  const { data, error } = await client.from('pesan')
    .insert({ percakapan_id: percakapanId, pengirim_id: userData.user.id, isi: teks })
    .select(PESAN_COLUMNS)
    .single();
  if (error) throw error;
  return data as PesanChat;
}

export function subscribePesan(
  percakapanId: string,
  onPesan: (pesan: PesanChat) => void,
  onStatus?: (status: string) => void,
): () => void {
  if (!UUID_PATTERN.test(percakapanId)) return () => undefined;
  const client = getClient();

  const channel = client
    .channel(`percakapan-${percakapanId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'pesan', filter: `percakapan_id=eq.${percakapanId}` },
      (payload) => {
        const pesan = payload.new as PesanChat;
        if (pesan?.id && pesan.percakapan_id === percakapanId) onPesan(pesan);
      },
    )
    .subscribe((status) => {
      onStatus?.(status);
    });

  return () => {
    void client.removeChannel(channel);
  };
}
