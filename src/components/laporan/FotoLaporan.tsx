import { useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

type FotoLaporanProps = {
  namaBarang: string;
  fotoUrl?: string | null;
  style?: StyleProp<ViewStyle>;
};

export function FotoLaporan({ namaBarang, fotoUrl, style }: FotoLaporanProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(fotoUrl && fotoUrl !== failedUrl);

  return (
    <View testID="foto-laporan" style={[styles.frame, style]}>
      {showImage ? (
        <Image
          source={{ uri: fotoUrl! }}
          accessibilityLabel={`Foto ${namaBarang}`}
          contentFit="cover"
          style={styles.image}
          recyclingKey={fotoUrl}
          onError={() => setFailedUrl(fotoUrl ?? null)}
        />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.initial}>{namaBarang.trim().charAt(0).toLocaleUpperCase()}</Text>
          <Text style={styles.label}>{fotoUrl ? 'Foto tidak tersedia' : 'Tanpa foto'}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 4 / 3, overflow: 'hidden', borderRadius: 16, backgroundColor: colors.softBlue },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 18 },
  initial: { color: colors.skyDeep, fontSize: 48, fontWeight: '800' },
  label: { color: colors.muted, fontSize: 12, textAlign: 'center' },
});
