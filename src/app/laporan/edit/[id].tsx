import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { FormLaporan } from '@/components/laporan/FormLaporan';
import { AppButton } from '@/components/ui/AppButton';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { getDetailLaporan } from '@/services/laporan-read';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import type { Laporan } from '@/types/laporan';

type EditState = {
  id: string;
  status: 'loading' | 'ready' | 'notFound' | 'forbidden' | 'error';
  laporan: Laporan | null;
};

export default function EditLaporanScreen() {
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = typeof routeId === 'string' ? routeId : '';
  const { user } = useAuth();
  const [data, setData] = useState<EditState>({ id, status: id ? 'loading' : 'notFound', laporan: null });
  const [attempt, setAttempt] = useState(0);
  const current: EditState = data.id === id ? data : { id, status: id ? 'loading' : 'notFound', laporan: null };

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    getDetailLaporan(id, controller.signal)
      .then((laporan) => {
        if (controller.signal.aborted) return;
        if (!laporan) {
          setData({ id, status: 'notFound', laporan: null });
          return;
        }
        if (!user || laporan.user_id !== user.id) {
          setData({ id, status: 'forbidden', laporan: null });
          return;
        }
        setData({ id, status: 'ready', laporan });
      })
      .catch(() => {
        if (!controller.signal.aborted) setData({ id, status: 'error', laporan: null });
      });

    return () => controller.abort();
  }, [id, user, attempt]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace({ pathname: '/barang/[id]', params: { id } });
  };

  const retry = () => {
    setData({ id, status: 'loading', laporan: null });
    setAttempt((value) => value + 1);
  };

  if (current.status === 'ready' && current.laporan) {
    return <FormLaporan key={current.laporan.id} mode="edit" laporan={current.laporan} />;
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer maxWidth={900} style={styles.topBarInner}>
          <Pressable accessibilityRole="button" accessibilityLabel="Batal mengedit laporan" onPress={goBack} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      <PageContainer maxWidth={900} style={styles.statePage}>
        <ZineCard style={styles.stateCard}>
          {current.status === 'loading' ? (
            <>
              <ActivityIndicator color={colors.brandBlue} />
              <Text accessibilityRole="status" style={styles.stateTitle}>Memuat laporan…</Text>
            </>
          ) : current.status === 'error' ? (
            <>
              <Text accessibilityRole="alert" style={styles.stateTitle}>Laporan belum dapat dimuat</Text>
              <Text style={styles.body}>Periksa koneksi internetmu, lalu coba lagi.</Text>
              <AppButton title="Coba lagi" onPress={retry} />
              <AppButton title="Kembali" variant="outline" onPress={goBack} />
            </>
          ) : current.status === 'forbidden' ? (
            <>
              <Text accessibilityRole="header" style={styles.stateTitle}>Laporan ini bukan milikmu</Text>
              <Text style={styles.body}>Hanya pemilik laporan yang dapat mengubah isi laporan.</Text>
              <AppButton title="Kembali" variant="outline" onPress={goBack} />
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.stateTitle}>Laporan tidak ditemukan</Text>
              <Text style={styles.body}>ID laporan tidak valid atau laporan sudah tidak tersedia.</Text>
              <AppButton title="Kembali" variant="outline" onPress={goBack} />
            </>
          )}
        </ZineCard>
      </PageContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  topBar: {
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    backgroundColor: colors.surface,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  backButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 12 },
  backArrow: { color: colors.brandBlueDark, fontFamily: fontFamilies.sans, fontSize: 30, lineHeight: 34 },
  backText: { color: colors.brandBlueDark, fontFamily: fontFamilies.sans, fontSize: 13, fontWeight: '800' },
  statePage: { flex: 1, justifyContent: 'center', paddingVertical: 28 },
  stateCard: { alignItems: 'center', gap: 14, padding: 24 },
  stateTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    textAlign: 'center',
  },
  body: {
    maxWidth: 400,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});
