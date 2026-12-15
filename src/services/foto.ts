import { supabase } from '@/lib/supabase';

const FOTO_BUCKET = 'foto-barang';
export const MAX_FOTO_BYTES = 5 * 1024 * 1024;

const FOTO_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export type FotoPilihan = {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  file?: Blob | null;
};

type FotoTervalidasi = {
  mimeType: string;
  extension: string;
};

function getClient() {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  return supabase;
}

function isFotoPathValid(path: string | null | undefined): path is string {
  if (!path?.trim() || path !== path.trim() || path.startsWith('/') || path.includes('\\') || path.includes(':')) {
    return false;
  }
  return !path.split('/').some((part) => !part || part === '.' || part === '..');
}

export function validateFoto(foto: FotoPilihan): FotoTervalidasi {
  const mimeType = foto.mimeType?.toLowerCase().trim() ?? '';
  const extension = FOTO_MIME_EXTENSIONS[mimeType];
  if (!extension) throw new Error('Format foto harus JPG, PNG, atau WebP.');
  if (foto.fileSize != null && foto.fileSize > MAX_FOTO_BYTES) {
    throw new Error('Ukuran foto maksimal 5 MB.');
  }
  return { mimeType, extension };
}

async function getFotoBody(foto: FotoPilihan): Promise<Blob | ArrayBuffer> {
  if (foto.file) {
    if (foto.file.size > MAX_FOTO_BYTES) throw new Error('Ukuran foto maksimal 5 MB.');
    if (foto.file.size === 0) throw new Error('Foto yang dipilih kosong.');
    return foto.file;
  }

  const response = await fetch(foto.uri);
  if (!response.ok) throw new Error('Foto yang dipilih tidak dapat dibaca.');
  const body = await response.arrayBuffer();
  if (body.byteLength === 0) throw new Error('Foto yang dipilih kosong.');
  if (body.byteLength > MAX_FOTO_BYTES) throw new Error('Ukuran foto maksimal 5 MB.');
  return body;
}

function buatNamaUnik(extension: string) {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;
}

export async function uploadFotoLaporan(foto: FotoPilihan): Promise<string> {
  const client = getClient();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Masuk untuk mengunggah foto.');

  const { mimeType, extension } = validateFoto(foto);
  const body = await getFotoBody(foto);
  const path = `${data.user.id}/${buatNamaUnik(extension)}`;
  const { error: uploadError } = await client.storage.from(FOTO_BUCKET).upload(path, body, {
    contentType: mimeType,
    cacheControl: '3600',
    upsert: false,
  });
  if (uploadError) throw uploadError;
  return path;
}

export async function hapusFotoLaporan(path: string | null | undefined): Promise<void> {
  if (!isFotoPathValid(path)) return;

  const client = getClient();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user || !path.startsWith(`${data.user.id}/`)) return;

  const { error: removeError } = await client.storage.from(FOTO_BUCKET).remove([path]);
  if (removeError) throw removeError;
}
