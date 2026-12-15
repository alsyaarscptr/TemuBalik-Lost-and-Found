import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as Linking from 'expo-linking';
import { AppState, Platform } from 'react-native';
import type { Session, User } from '@supabase/supabase-js';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { syncWebAuthCookie } from '@/lib/web-auth-cookie';

type SignUpResult = {
  requiresEmailConfirmation: boolean;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

function getSupabaseClient() {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY pada .env.local.',
    );
  }

  return supabase;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      return;
    }
    const client = supabase;

    let isMounted = true;
    let receivedAuthEvent = false;
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      receivedAuthEvent = true;
      syncWebAuthCookie(nextSession?.access_token);
      setSession(nextSession);
      setIsLoading(false);
    });
    const updateAutoRefresh = (state: string | null | undefined) => {
      if (state === 'active') {
        client.auth.startAutoRefresh();
      } else {
        client.auth.stopAutoRefresh();
      }
    };
    // Supabase already handles tab visibility in the browser.
    const appStateSubscription = Platform.OS !== 'web'
      ? AppState.addEventListener('change', updateAutoRefresh)
      : undefined;

    if (Platform.OS !== 'web') updateAutoRefresh(AppState.currentState);

    client.auth
      .getSession()
      .then(({ data: sessionData }) => {
        if (isMounted && !receivedAuthEvent) {
          syncWebAuthCookie(sessionData.session?.access_token);
          setSession(sessionData.session);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
      data.subscription.unsubscribe();
      appStateSubscription?.remove();
      if (Platform.OS !== 'web') client.auth.stopAutoRefresh();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const client = getSupabaseClient();
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (fullName: string, email: string, password: string) => {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: Linking.createURL('masuk'),
      },
    });
    if (error) throw error;

    return { requiresEmailConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) throw error;
    syncWebAuthCookie(null);
  }, []);

  const value = useMemo(
    () => ({ session, user: session?.user ?? null, isLoading, signIn, signUp, signOut }),
    [session, isLoading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }

  return context;
}
