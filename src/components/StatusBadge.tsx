import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import type { JenisLaporan, StatusLaporan } from '@/types/laporan';

type StatusBadgeProps = {
  jenis?: JenisLaporan;
  status?: StatusLaporan;
};

export function StatusBadge({ jenis, status }: StatusBadgeProps) {
  return (
    <View style={styles.row}>
      {jenis ? (
        <View style={[styles.badge, jenis === 'hilang' ? styles.lost : styles.found]}>
          <Text style={[styles.label, { color: jenis === 'hilang' ? colors.hotPink : colors.skyDeep }]}>
            {jenis === 'hilang' ? 'Hilang' : 'Ditemukan'}
          </Text>
        </View>
      ) : null}
      {status ? (
        <View style={[styles.badge, status === 'selesai' ? styles.done : styles.found]}>
          <Text style={[styles.label, { color: status === 'selesai' ? colors.muted : colors.skyDeep }]}>
            {status === 'selesai' ? 'Selesai' : 'Aktif'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 },
  label: { fontSize: 11, fontWeight: '700' },
  lost: { backgroundColor: colors.softPink },
  found: { backgroundColor: colors.softBlue },
  done: { backgroundColor: '#EEF3F6' },
});
