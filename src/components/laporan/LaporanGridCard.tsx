import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { FotoLaporan } from '@/components/laporan/FotoLaporan';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { StatusPill } from '@/components/ui/StatusPill';
import { ZineCard } from '@/components/ui/ZineCard';
import { formatTanggalLaporan } from '@/lib/report-format';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii } from '@/theme/layout';
import type { Laporan } from '@/types/laporan';

type LaporanGridCardProps = {
  laporan: Laporan;
  fotoUrl?: string | null;
  showPhoto?: boolean;
  onPress?: (laporan: Laporan) => void;
  style?: StyleProp<ViewStyle>;
};

export function LaporanGridCard({
  laporan,
  fotoUrl,
  showPhoto = true,
  onPress,
  style,
}: LaporanGridCardProps) {
  const isLost = laporan.jenis === 'hilang';
  const isDone = laporan.status === 'selesai';
  const statusTone = isDone ? 'doneSolid' : isLost ? 'lostSolid' : 'foundSolid';
  const statusLabel = isDone ? 'Selesai' : isLost ? 'Hilang' : 'Ditemukan';

  return (
    <ZineCard
      testID="laporan-grid-card"
      tone={isLost ? 'pink' : 'blue'}
      onPress={onPress ? () => onPress(laporan) : undefined}
      accessibilityLabel={`Lihat detail ${laporan.nama_barang}`}
      style={[styles.card, style]}>
      {showPhoto ? (
        <View style={styles.photoWrap}>
          <FotoLaporan
            namaBarang={laporan.nama_barang}
            fotoUrl={fotoUrl}
            style={styles.photo}
          />
          <View style={styles.photoTopRow}>
            <StatusPill label={statusLabel} tone={statusTone} />
            <View style={styles.dateChip}>
              <MonoLabel tone="ink" style={styles.dateText}>
                {formatTanggalLaporan(laporan.tanggal_kejadian)}
              </MonoLabel>
            </View>
          </View>
          <View style={styles.locationChip}>
            <MonoLabel tone="white" numberOfLines={1} style={styles.locationChipText}>
              LOKASI // {laporan.lokasi}
            </MonoLabel>
          </View>
        </View>
      ) : null}

      <View style={styles.copy}>
        <View style={styles.metaRow}>
          <MonoLabel tone={isLost ? 'pink' : 'blue'} style={styles.category}>
            {laporan.kategori}
          </MonoLabel>
          {!showPhoto ? <StatusPill label={statusLabel} tone={statusTone} /> : null}
        </View>
        <Text numberOfLines={2} style={styles.title}>{laporan.nama_barang}</Text>
        <Text numberOfLines={2} style={styles.description}>{laporan.deskripsi}</Text>
      </View>

      <View style={styles.footer}>
        <Text numberOfLines={1} style={styles.footerLocation}>◎ {laporan.lokasi}</Text>
        {onPress ? <MonoLabel tone="blue" style={styles.detail}>Detail →</MonoLabel> : null}
      </View>
    </ZineCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: colors.surface,
  },
  photoWrap: {
    position: 'relative',
    overflow: 'hidden',
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    borderTopLeftRadius: radii.lg - 2,
    borderTopRightRadius: radii.lg - 2,
  },
  photo: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: 0,
  },
  photoTopRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateChip: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: 7,
    backgroundColor: colors.surface,
  },
  dateText: { fontSize: 9, lineHeight: 11, letterSpacing: 0.2 },
  locationChip: {
    position: 'absolute',
    left: 10,
    bottom: 8,
    maxWidth: '75%',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: colors.ink,
  },
  locationChipText: { fontSize: 9, lineHeight: 11, letterSpacing: 0.2 },
  copy: { gap: 6, paddingHorizontal: 14, paddingTop: 13 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  category: { fontSize: 10, lineHeight: 13, letterSpacing: 0.8 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  description: {
    minHeight: 36,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerLocation: {
    flex: 1,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '600',
  },
  detail: { fontSize: 10, lineHeight: 13 },
});
