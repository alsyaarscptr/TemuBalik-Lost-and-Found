import { useLocalSearchParams } from 'expo-router';

import { FormLaporan } from '@/components/laporan/FormLaporan';
import type { JenisLaporan } from '@/types/laporan';

export default function BuatLaporanScreen() {
  const { jenis } = useLocalSearchParams<{ jenis?: string }>();
  const jenisAwal: JenisLaporan = jenis === 'ditemukan' ? 'ditemukan' : 'hilang';

  return <FormLaporan key={jenisAwal} mode="buat" jenisAwal={jenisAwal} />;
}
