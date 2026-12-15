import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import { FotoLaporan } from '@/components/laporan/FotoLaporan';
import { formatTanggalLaporan } from '@/lib/report-format';
import { colors } from '@/theme/colors';
import type { Laporan } from '@/types/laporan';

type BarangCardProps = {
  laporan: Laporan;
  fotoUrl?: string | null;
  showPhoto?: boolean;
  onPress?: (laporan: Laporan) => void;
};

export function BarangCard({ laporan, fotoUrl, onPress, showPhoto = true }: BarangCardProps) {
  const content = (
    <>
      {showPhoto ? <FotoLaporan namaBarang={laporan.nama_barang} fotoUrl={fotoUrl} style={styles.photo} /> : null}
      <View style={styles.copy}>
        <StatusBadge jenis={laporan.jenis} status={laporan.status} />
        <Text numberOfLines={2} style={styles.title}>{laporan.nama_barang}</Text>
        <Text numberOfLines={1} style={styles.category}>{laporan.kategori}</Text>
        <Text numberOfLines={2} style={styles.location}>{laporan.lokasi}</Text>
        <Text style={styles.date}>
          {laporan.jenis === 'hilang' ? 'Hilang' : 'Ditemukan'} · {formatTanggalLaporan(laporan.tanggal_kejadian)}
        </Text>
      </View>
      {onPress ? <Text accessibilityElementsHidden style={styles.chevron}>›</Text> : null}
    </>
  );

  if (!onPress) return <View style={styles.card}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Lihat detail ${laporan.nama_barang}`}
      onPress={() => onPress(laporan)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
    borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  photo: { width: 78, height: 90, borderRadius: 12 },
  copy: { flex: 1, minWidth: 0, gap: 5 },
  title: { color: colors.text, fontSize: 16, fontWeight: '800' },
  category: { color: colors.skyDeep, fontSize: 11, fontWeight: '600' },
  location: { color: colors.text, fontSize: 12, lineHeight: 17 },
  date: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  chevron: { color: colors.muted, fontSize: 25 },
});
