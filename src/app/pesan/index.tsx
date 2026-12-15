import { useCallback, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { ProfilAvatar } from '@/components/profil/ProfilAvatar';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { StatusPill } from '@/components/ui/StatusPill';
import { ZineCard } from '@/components/ui/ZineCard';
import { getPesanError } from '@/lib/error-message';
import { formatWaktuPesan } from '@/lib/pesan-format';
import { getDaftarPercakapan } from '@/services/pesan';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { pageGutter } from '@/theme/layout';
import type { PercakapanRingkas } from '@/types/pesan';

type StatusDaftar = 'loading' | 'ready' | 'error';

export default function PesanListScreen() {
  const { width } = useWindowDimensions();
  const [items, setItems] = useState<PercakapanRingkas[]>([]);
  const [status, setStatus] = useState<StatusDaftar>('loading');
  const [error, setError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);

  const load = useCallback(async (mode: 'initial' | 'refresh', signal: AbortSignal) => {
    if (mode === 'initial') setStatus('loading');
    else setIsRefreshing(true);
    setError('');
    try {
      const daftar = await getDaftarPercakapan(signal);
      if (signal.aborted) return;
      setItems(daftar);
      setStatus('ready');
    } catch (caught) {
      if (signal.aborted) return;
      setError(getPesanError(caught, 'Percakapan belum dapat dimuat. Periksa koneksi lalu coba lagi.'));
      setStatus((current) => current === 'loading' ? 'error' : current);
    } finally {
      if (!signal.aborted) setIsRefreshing(false);
    }
  }, []);

  const startLoad = useCallback((mode: 'initial' | 'refresh') => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    void load(mode, controller.signal);
  }, [load]);

  useFocusEffect(useCallback(() => {
    startLoad('initial');
    return () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [startLoad]));

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/profil');
  };

  return (
    <SafeAreaView testID="pesan-list-screen" style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer maxWidth={900} style={styles.topBarInner}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke profil" onPress={goBack} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ZineCard
            testID={`pesan-item-${item.id}`}
            tone={item.jenis === 'hilang' ? 'pink' : 'blue'}
            onPress={() => router.push({ pathname: '/pesan/[id]', params: { id: item.id } })}
            accessibilityLabel={`Buka percakapan dengan ${item.lawan_nama} tentang ${item.nama_barang}`}
            style={styles.card}>
            <ProfilAvatar nama={item.lawan_nama} avatarUrl={item.lawan_avatar_url} size={50} />
            <View style={styles.cardCopy}>
              <View style={styles.cardTop}>
                <Text numberOfLines={1} style={styles.name}>{item.lawan_nama}</Text>
                <Text style={styles.time}>{formatWaktuPesan(item.pesan_terakhir_at ?? item.updated_at)}</Text>
              </View>
              <View style={styles.reportRow}>
                <StatusPill label={item.jenis === 'hilang' ? 'Hilang' : 'Ditemukan'} tone={item.jenis === 'hilang' ? 'lostSolid' : 'foundSolid'} />
                <Text numberOfLines={1} style={styles.reportName}>{item.nama_barang}</Text>
              </View>
              <Text numberOfLines={2} style={[styles.preview, !item.pesan_terakhir && styles.previewEmpty]}>
                {item.pesan_terakhir ?? 'Belum ada pesan. Mulai percakapan dari sini.'}
              </Text>
            </View>
            <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
          </ZineCard>
        )}
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingHorizontal: pageGutter(width) }]}
        onRefresh={() => startLoad('refresh')}
        refreshing={isRefreshing}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View style={styles.header}>
            <MonoLabel tone="muted">Kotak Masuk</MonoLabel>
            <Text accessibilityRole="header" style={styles.title}>Pesan</Text>
            <Text style={styles.description}>
              Percakapanmu dengan pelapor atau penemu barang. Pilih percakapan untuk membalas.
            </Text>
            <View style={styles.summaryRow}>
              <Text accessibilityRole="status" aria-live="polite" style={styles.count}>
                {status === 'ready' ? `${items.length} percakapan` : status === 'error' ? 'Belum dapat dimuat' : 'Memuat percakapan…'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: status === 'loading' }}
                disabled={status === 'loading'}
                onPress={() => startLoad('refresh')}
                style={styles.refresh}>
                <Text style={styles.link}>{status === 'loading' || isRefreshing ? 'Memuat…' : 'Segarkan'}</Text>
              </Pressable>
            </View>
            {error && status === 'ready' ? <Text accessibilityRole="alert" style={styles.inlineError}>{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <ZineCard tone="blue" style={styles.stateCard}>
            {status === 'loading' ? (
              <>
                <ActivityIndicator color={colors.brandBlue} />
                <Text style={styles.stateTitle}>Mengambil percakapan…</Text>
                <Text style={styles.stateBody}>Percakapan akan muncul di sini.</Text>
              </>
            ) : status === 'error' ? (
              <>
                <Text accessibilityRole="alert" style={styles.stateTitle}>Percakapan belum dapat dimuat</Text>
                <Text style={styles.stateBody}>{error || 'Periksa koneksi internetmu, lalu coba lagi.'}</Text>
                <AppButton title="Coba lagi" variant="outline" onPress={() => startLoad('initial')} />
              </>
            ) : (
              <>
                <Text style={styles.stateTitle}>Belum ada percakapan</Text>
                <Text style={styles.stateBody}>
                  Buka detail laporan lalu tekan Hubungi pelapor untuk memulai percakapan.
                </Text>
                <AppButton title="Cari laporan" onPress={() => router.push('/hilang')} />
              </>
            )}
          </ZineCard>
        }
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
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
  list: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingTop: 18,
    paddingBottom: 30,
  },
  header: { gap: 8, paddingBottom: 18 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  description: {
    maxWidth: 620,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  count: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '800',
  },
  refresh: { minHeight: 40, paddingHorizontal: 8, justifyContent: 'center' },
  link: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  inlineError: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  cardCopy: { flex: 1, minWidth: 0, gap: 5 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '800',
  },
  time: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.mono,
    fontSize: 9,
    fontWeight: '600',
  },
  reportRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 },
  reportName: {
    flex: 1,
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '600',
  },
  preview: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
  previewEmpty: { color: colors.inkMuted, fontStyle: 'italic' },
  chevron: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 24,
    fontWeight: '600',
  },
  separator: { height: 10 },
  stateCard: { alignItems: 'center', gap: 12, padding: 24 },
  stateTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  stateBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
});
