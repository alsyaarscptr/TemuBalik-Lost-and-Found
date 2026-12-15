import type { JenisLaporan, StatusLaporan } from '@/types/laporan';

export type PercakapanRingkas = {
  id: string;
  laporan_id: string;
  nama_barang: string;
  jenis: JenisLaporan;
  lawan_id: string;
  lawan_nama: string;
  lawan_avatar_url: string | null;
  pesan_terakhir: string | null;
  pesan_terakhir_at: string | null;
  updated_at: string;
};

export type DetailPercakapan = {
  id: string;
  laporan_id: string;
  nama_barang: string;
  jenis: JenisLaporan;
  status: StatusLaporan;
  lawan_id: string;
  lawan_nama: string;
  lawan_avatar_url: string | null;
  created_at: string;
};

export type PesanChat = {
  id: string;
  percakapan_id: string;
  pengirim_id: string;
  isi: string;
  created_at: string;
};

export type HalamanPesan = {
  pesan: PesanChat[];
  hasMore: boolean;
};
