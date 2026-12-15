import { AUTH_COOKIE_NAME } from '@/lib/auth-cookie-name';

function hasBrowserDocument() {
  return typeof document !== 'undefined' && typeof window !== 'undefined';
}

export function syncWebAuthCookie(accessToken: string | null | undefined) {
  if (!hasBrowserDocument()) return;

  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  if (accessToken) {
    document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(accessToken)}; Path=/; SameSite=Lax; Max-Age=3600${secure}`;
    return;
  }

  document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; SameSite=Lax; Max-Age=0${secure}`;
}
