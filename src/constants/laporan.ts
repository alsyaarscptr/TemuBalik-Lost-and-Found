import type { FilterLaporan } from '@/types/laporan';

export const KATEGORI_LAPORAN = [
  'Elektronik', 'Dokumen', 'Aksesori', 'Pakaian', 'Buku', 'Kunci', 'Tas', 'Lainnya',
] as const;

export const HOME_REPORT_LIMIT = 20;
export const LAPORAN_PAGE_SIZE = 20;
export const FILTER_LAPORAN_AWAL: FilterLaporan = { kategori: null, status: null };
