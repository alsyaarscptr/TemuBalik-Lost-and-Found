import { supabase } from '@/lib/supabase';
import type { Laporan } from '@/types/laporan';

const FOTO_BUCKET = 'foto-barang';
const SIGNED_URL_LIFETIME_SECONDS = 60 * 60 * 24;

type FotoRef = Pick<Laporan, 'id' | 'foto_path'>;

function getPublicFallbacks(client: NonNullable<typeof supabase>, entries: { id: string; path: string }[]) {
  return Object.fromEntries(entries.map(({ id, path }) => [
    id,
    client.storage.from(FOTO_BUCKET).getPublicUrl(path).data.publicUrl,
  ]));
}

function isFotoPathValid(path: string | null): path is string {
  if (!path?.trim() || path !== path.trim() || path.startsWith('/') || path.includes('\\') || path.includes(':')) {
    return false;
  }

  return !path.split('/').some((part) => part === '.' || part === '..' || !part);
}

/** Buat URL bertanda tangan tanpa membiarkan gangguan Storage merusak data daftar. */
export async function getFotoLaporanUrls(laporan: readonly FotoRef[], signal?: AbortSignal): Promise<Record<string, string>> {
  const entries = laporan
    .filter((item): item is FotoRef & { foto_path: string } => isFotoPathValid(item.foto_path))
    .map((item) => ({ id: item.id, path: item.foto_path }));
  const paths = [...new Set(entries.map((item) => item.path))];
  const client = supabase;
  if (!client || !paths.length || signal?.aborted) return {};

  try {
    const { data, error } = await client.storage.from(FOTO_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_LIFETIME_SECONDS);
    if (signal?.aborted) return {};
    if (error?.message.toLocaleLowerCase().includes('bucket not found')) return {};
    if (error || !data) return getPublicFallbacks(client, entries);

    const urls = new Map<string, string>();
    for (const item of data) {
      if (!item.error && item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
    }

    return Object.fromEntries(entries.flatMap(({ id, path }) => {
      // Public buckets can still serve reports if signing is restricted by their policy.
      const url = urls.get(path) ?? client.storage.from(FOTO_BUCKET).getPublicUrl(path).data.publicUrl;
      return url ? [[id, url]] : [];
    }));
  } catch {
    return {};
  }
}

export async function getFotoLaporanUrl(laporan: FotoRef, signal?: AbortSignal): Promise<string | null> {
  const urls = await getFotoLaporanUrls([laporan], signal);
  return urls[laporan.id] ?? null;
}
