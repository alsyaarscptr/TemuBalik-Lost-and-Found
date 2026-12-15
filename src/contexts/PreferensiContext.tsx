import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import { bacaPreferensi, PREFERENSI_AWAL, simpanPreferensi, type PreferensiPengguna } from '@/services/preferensi';

type StatusPreferensi = 'loading' | 'ready' | 'error';

type PreferensiContextValue = {
  preferensi: PreferensiPengguna;
  status: StatusPreferensi;
  error: string;
  setTampilkanFotoLaporan: (value: boolean) => void;
};

const PreferensiContext = createContext<PreferensiContextValue | null>(null);

export function PreferensiProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <PreferensiAkunProvider key={user?.id ?? 'tamu'} userId={user?.id} >{children}</PreferensiAkunProvider>;
}

function PreferensiAkunProvider({ children, userId }: { children: ReactNode; userId?: string }) {
  const [snapshot, setSnapshot] = useState<{ preferensi: PreferensiPengguna; status: StatusPreferensi; error: string }>(() => {
    if (!userId) return { preferensi: PREFERENSI_AWAL, status: 'ready', error: '' };

    try {
      return { preferensi: bacaPreferensi(userId), status: 'ready', error: '' };
    } catch {
      return {
        preferensi: PREFERENSI_AWAL,
        status: 'error',
        error: 'Pengaturan belum dapat dibaca dari perangkat ini.',
      };
    }
  });

  const setTampilkanFotoLaporan = useCallback((value: boolean) => {
    if (!userId) return;
    const preferensi = { ...snapshot.preferensi, tampilkanFotoLaporan: value };
    try {
      simpanPreferensi(userId, preferensi);
      setSnapshot({ preferensi, status: 'ready', error: '' });
    } catch {
      setSnapshot((current) => ({ ...current, error: 'Pengaturan belum berhasil disimpan. Coba lagi.' }));
    }
  }, [snapshot, userId]);

  const value = useMemo(() => ({
    preferensi: snapshot.preferensi,
    status: snapshot.status,
    error: snapshot.error,
    setTampilkanFotoLaporan,
  }), [snapshot, setTampilkanFotoLaporan]);

  return <PreferensiContext.Provider value={value}>{children}</PreferensiContext.Provider>;
}

export function usePreferensi() {
  const context = useContext(PreferensiContext);
  if (!context) throw new Error('usePreferensi harus digunakan di dalam PreferensiProvider.');
  return context;
}
