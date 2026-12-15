import type { MiddlewareFunction } from 'expo-router/server';

import { AUTH_COOKIE_NAME } from '@/lib/auth-cookie-name';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

export const unstable_settings = {
  matcher: {
    methods: ['GET'],
    patterns: [
      '/',
      '/hilang',
      '/ditemukan',
      '/profil',
      '/barang/[id]',
      '/laporan/buat',
      '/laporan/saya',
      '/laporan/edit/[id]',
      '/pengaturan',
      '/pesan',
      '/pesan/[id]',
    ],
  },
};

function getCookie(cookieHeader: string | null, name: string) {
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(';')) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName !== name) continue;

    const rawValue = rest.join('=');
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return null;
}

async function hasValidSession(token: string) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;

  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });
    return response.ok;
  } catch {
    return false;
  }
}

function redirectToLogin(requestUrl: string) {
  const loginUrl = new URL('/masuk', requestUrl);
  return new Response(null, {
    status: 302,
    headers: {
      Location: loginUrl.toString(),
      'Cache-Control': 'no-store',
    },
  });
}

const middleware: MiddlewareFunction = async (request) => {
  const token = getCookie(request.headers.get('cookie'), AUTH_COOKIE_NAME);
  if (token && (await hasValidSession(token))) return;

  return redirectToLogin(request.url);
};

export default middleware;
