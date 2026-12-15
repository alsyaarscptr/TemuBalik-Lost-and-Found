import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

export default function NotFoundScreen() {
  return (
    <SafeAreaView testID="not-found-screen" style={styles.safeArea}>
      <PageContainer maxWidth={720} style={styles.content}>
        <BrandMark />
        <ZineCard tone="pink" style={styles.card}>
          <MonoLabel tone="pink">404 / Tidak Ditemukan</MonoLabel>
          <Text accessibilityRole="header" style={styles.title}>Halaman tidak ditemukan</Text>
          <Text style={styles.body}>
            Tautan yang kamu buka mungkin sudah berubah atau tidak lagi tersedia. Kembali ke Beranda
            untuk melanjutkan mencari laporan.
          </Text>
          <View style={styles.actions}>
            <AppButton title="Kembali ke Beranda" onPress={() => router.replace('/')} />
            <AppButton title="Buka Bantuan" variant="outline" onPress={() => router.replace('/bantuan')} />
          </View>
        </ZineCard>
      </PageContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'center', gap: 18, paddingVertical: 24 },
  card: { gap: 10, padding: 22 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  body: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  actions: { gap: 9, marginTop: 4 },
});
