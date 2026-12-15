export type JenisLaporan = 'hilang' | 'ditemukan';
export type StatusLaporan = 'aktif' | 'selesai';

export type Laporan = {
  id: string;
  user_id: string;
  jenis: JenisLaporan;
  nama_barang: string;
  kategori: string;
  deskripsi: string;
  lokasi: string;
  tanggal_kejadian: string;
  foto_path: string | null;
  status: StatusLaporan;
  created_at: string;
};

export type StatistikLaporan = {
  hilang: number;
  ditemukan: number;
  selesai: number;
};

export type FilterLaporan = {
  kategori: string | null;
  status: StatusLaporan | null;
};
