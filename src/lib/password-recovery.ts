import * as Linking from 'expo-linking';

import { supabase } from '@/lib/supabase';

function getClient() {
  if (!supabase) {
    throw new Error('Pemulihan akun belum tersedia. Konfigurasi Supabase perlu diperiksa.');
  }

  return supabase;
}

export async function requestPasswordReset(email: string) {
  const client = getClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: Linking.createURL('atur-ulang-kata-sandi'),
  });

  if (error) {
    if (error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit') {
      throw new Error('Terlalu banyak permintaan. Tunggu beberapa saat sebelum meminta tautan lagi.');
    }

    throw error;
  }
}

export async function restorePasswordRecoverySession(url: string | null): Promise<boolean> {
  if (!url) return false;

  const parsed = new URL(url);
  const params = new URLSearchParams(parsed.search);
  new URLSearchParams(parsed.hash.slice(1)).forEach((value, key) => params.set(key, value));

  if (params.has('error') || params.has('error_code') || params.has('error_description')) {
    throw new Error('Tautan pemulihan tidak berlaku atau sudah kedaluwarsa. Minta tautan baru.');
  }

  const code = params.get('code');
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');

  if (!code && !accessToken && !refreshToken && !params.has('type')) return false;

  const client = getClient();

  if (code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (error) throw new Error('Tautan pemulihan gagal diverifikasi. Minta tautan baru.');
    return true;
  }

  if (params.get('type') !== 'recovery' || !accessToken || !refreshToken) {
    throw new Error('Tautan pemulihan tidak lengkap. Buka kembali tautan dari email terbaru.');
  }

  const { error } = await client.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (error) throw new Error('Tautan pemulihan gagal diverifikasi. Minta tautan baru.');
  return true;
}

export async function updateRecoveredPassword(password: string) {
  if (password.length < 6) {
    throw new Error('Kata sandi baru minimal 6 karakter.');
  }

  const client = getClient();
  const { error } = await client.auth.updateUser({ password });

  if (error) {
    if (error.code === 'same_password') {
      throw new Error('Gunakan kata sandi baru yang berbeda dari kata sandi sebelumnya.');
    }

    if (error.code === 'weak_password') {
      throw new Error('Kata sandi belum memenuhi persyaratan. Gunakan kata sandi yang lebih kuat.');
    }

    throw error;
  }
}
