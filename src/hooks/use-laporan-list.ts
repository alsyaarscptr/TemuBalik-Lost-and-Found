import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AppState } from 'react-native';

import { FILTER_LAPORAN_AWAL } from '@/constants/laporan';
import { getDaftarLaporan, type HalamanLaporan } from '@/services/laporan-read';
import { getFotoLaporanUrls } from '@/services/laporan-foto';
import type { FilterLaporan, JenisLaporan } from '@/types/laporan';

type ListQuery = FilterLaporan & { search: string; page: number };

type ListData = {
  key: string;
  status: 'loading' | 'ready' | 'error';
  result: HalamanLaporan | null;
  fotoUrls: Record<string, string>;
};

export function useLaporanList(jenis: JenisLaporan, userId: string | undefined) {
  const [search, setSearchInput] = useState('');
  const [query, setQuery] = useState<ListQuery>({ ...FILTER_LAPORAN_AWAL, search: '', page: 1 });
  const { kategori, status: filterStatus, search: appliedSearch, page } = query;
  const searchTerm = search.trim();
  const isSearchPending = searchTerm !== appliedSearch;
  const key = JSON.stringify([userId, jenis, kategori, filterStatus, appliedSearch, page]);
  const [data, setData] = useState<ListData>({ key, status: 'loading', result: null, fotoUrls: {} });
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!isSearchPending) return;
    const timeout = setTimeout(() => {
      setQuery((current) => ({ ...current, search: searchTerm, page: 1 }));
    }, 300);
    return () => clearTimeout(timeout);
  }, [isSearchPending, searchTerm]);

  const setSearch = useCallback((value: string) => {
    setSearchInput(value);
    if (!value.trim()) {
      setQuery((current) => current.search ? { ...current, search: '', page: 1 } : current);
    }
  }, []);

  const submitSearch = useCallback(() => {
    setQuery((current) => ({ ...current, search: searchTerm, page: 1 }));
  }, [searchTerm]);

  const applyFilter = useCallback((filter: FilterLaporan) => {
    setQuery({ ...filter, search: searchTerm, page: 1 });
  }, [searchTerm]);

  const reset = useCallback(() => {
    setSearchInput('');
    setQuery({ ...FILTER_LAPORAN_AWAL, search: '', page: 1 });
  }, []);

  const setPage = useCallback((nextPage: number) => {
    setQuery((current) => ({ ...current, page: nextPage }));
  }, []);

  const load = useCallback(async () => {
    activeRequest.current?.abort();
    if (!userId || isSearchPending) return;

    const controller = new AbortController();
    activeRequest.current = controller;
    setData({ key, status: 'loading', result: null, fotoUrls: {} });
    try {
      const result = await getDaftarLaporan({ jenis, kategori, status: filterStatus, search: appliedSearch, page }, controller.signal);
      if (controller.signal.aborted) return;
      const lastPage = Math.max(1, Math.ceil(result.total / result.pageSize));
      if (page > lastPage) {
        setPage(lastPage);
        return;
      }
      setData({ key, status: 'ready', result, fotoUrls: {} });
      void getFotoLaporanUrls(result.laporan, controller.signal).then((fotoUrls) => {
        if (controller.signal.aborted) return;
        setData((current) => current.key === key ? { ...current, fotoUrls } : current);
      });
    } catch {
      if (controller.signal.aborted) return;
      setData({ key, status: 'error', result: null, fotoUrls: {} });
    }
  }, [jenis, kategori, filterStatus, appliedSearch, key, page, userId, isSearchPending, setPage]);

  useFocusEffect(useCallback(() => {
    void load();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void load();
    });
    return () => {
      activeRequest.current?.abort();
      subscription.remove();
    };
  }, [load]));

  const refresh = useCallback(async () => {
    if (isSearchPending) {
      submitSearch();
      return;
    }
    await load();
  }, [isSearchPending, load, submitSearch]);

  const currentData: ListData = data.key === key && !isSearchPending
    ? data
    : { key, status: 'loading', result: null, fotoUrls: {} };
  return {
    ...currentData, page, setPage, refresh, search, setSearch, submitSearch,
    filter: { kategori, status: filterStatus }, applyFilter, reset, isSearchPending,
  };
}
