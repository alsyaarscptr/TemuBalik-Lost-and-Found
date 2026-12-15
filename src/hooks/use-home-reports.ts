import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AppState } from 'react-native';

import { getLaporanTerbaru, getStatistikLaporan, type Laporan, type StatistikLaporan } from '@/lib/reports';
import { getFotoLaporanUrls } from '@/services/laporan-foto';

type HomeData = {
  userId: string | undefined;
  status: 'loading' | 'ready' | 'error';
  reports: Laporan[];
  statistics: StatistikLaporan | null;
  fotoUrls: Record<string, string>;
};

export function useHomeReports(userId: string | undefined) {
  const [data, setData] = useState<HomeData>({ userId, status: 'loading', reports: [], statistics: null, fotoUrls: {} });
  const activeRequest = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    activeRequest.current?.abort();
    if (!userId) return;

    const controller = new AbortController();
    activeRequest.current = controller;
    setData({ userId, status: 'loading', reports: [], statistics: null, fotoUrls: {} });

    try {
      const [reports, statistics] = await Promise.all([
        getLaporanTerbaru(undefined, controller.signal),
        getStatistikLaporan(controller.signal),
      ]);
      if (controller.signal.aborted) return;
      setData({ userId, status: 'ready', reports, statistics, fotoUrls: {} });
      void getFotoLaporanUrls(reports, controller.signal).then((fotoUrls) => {
        if (controller.signal.aborted) return;
        setData((current) => current.userId === userId ? { ...current, fotoUrls } : current);
      });
    } catch {
      if (controller.signal.aborted) return;
      setData({ userId, status: 'error', reports: [], statistics: null, fotoUrls: {} });
    }
  }, [userId]);

  useFocusEffect(useCallback(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });

    return () => {
      activeRequest.current?.abort();
      subscription.remove();
    };
  }, [refresh]));

  const currentData: HomeData = data.userId === userId
    ? data
    : { userId, status: 'loading', reports: [], statistics: null, fotoUrls: {} };

  return { ...currentData, refresh };
}
