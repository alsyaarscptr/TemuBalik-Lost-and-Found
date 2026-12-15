import { useCallback, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { LaporanGridCard } from '@/components/laporan/LaporanGridCard';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { getPesanError } from '@/lib/error-message';
import { hapusFotoLaporan } from '@/services/foto';
import { getFotoLaporanUrls } from '@/services/laporan-foto';
import { getLaporanSaya } from '@/services/laporan-read';
import { hapusLaporan, tandaiLaporanSelesai } from '@/services/laporan-write';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { contentWidths, pageGutter, radii, zineShadow } from '@/theme/layout';
import type { Laporan } from '@/types/laporan';

type DaftarSaya = {
  page: number;
  total: number;
  laporan: Laporan[];
  hasMore: boolean;
  fotoUrls: Record<string, string>;
  status: 'loading' | 'ready' | 'error';
};

const PAGE_SIZE = 20;

export default function LaporanSayaScreen() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<DaftarSaya>({
    page: 1, total: 0, laporan: [], hasMore: false, fotoUrls: {}, status: 'loading',
  });
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Laporan | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const list = useRef<FlatList<Laporan>>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const { width } = useWindowDimensions();
  const columns = width >= 1200 ? 4 : width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const cardWidth = columns === 4 ? '23.5%' : columns === 3 ? '31.8%' : columns === 2 ? '48.5%' : '100%';

  const load = useCallback(async (nextPage: number, signal: AbortSignal) => {
    setData((current) => ({ ...current, page: nextPage, status: 'loading' }));
    try {
      const result = await getLaporanSaya({ page: nextPage, pageSize: PAGE_SIZE }, signal);
      if (signal.aborted) return;
      const lastPage = Math.max(1, Math.ceil(result.total / result.pageSize));
      if (nextPage > lastPage) {
        setPage(lastPage);
        return;
      }
      setData({
        page: nextPage,
        total: result.total,
        laporan: result.laporan,
        hasMore: result.hasMore,
        fotoUrls: {},
        status: 'ready',
      });
      void getFotoLaporanUrls(result.laporan, signal).then((fotoUrls) => {
        if (signal.aborted) return;
        setData((current) => current.page === nextPage ? { ...current, fotoUrls } : current);
      });
    } catch {
      if (signal.aborted) return;
      setData((current) => ({ ...current, page: nextPage, status: 'error' }));
    }
  }, []);

  useFocusEffect(useCallback(() => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setNotice('');
    setActionError('');
    void load(page, controller.signal);
    return () => {
      controller.abort();
      if (activeRequest.current === controller) activeRequest.current = null;
    };
  }, [load, page]));

  const refresh = useCallback(() => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    void load(page, controller.signal);
  }, [load, page]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/profil');
  };

  const changePage = (nextPage: number) => {
    if (nextPage < 1 || nextPage === page) return;
    setNotice('');
    setActionError('');
    list.current?.scrollToOffset({ offset: 0, animated: false });
    setPage(nextPage);
  };

  const handleTandaiSelesai = async (laporan: Laporan) => {
    if (busyId || isDeleting) return;
    setNotice('');
    setActionError('');
    setBusyId(laporan.id);
    try {
      const diperbarui = await tandaiLaporanSelesai(laporan.id);
      setData((current) => ({
        ...current,
        laporan: current.laporan.map((item) => item.id === diperbarui.id ? diperbarui : item),
      }));
      setNotice(`Laporan "${diperbarui.nama_barang}" berhasil ditandai selesai.`);
    } catch (error) {
      setActionError(getPesanError(error, 'Laporan belum dapat ditandai selesai. Silakan coba lagi.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleHapus = async () => {
    if (!deleteTarget || isDeleting) return;
    setActionError('');
    setIsDeleting(true);
    try {
      const dihapus = await hapusLaporan(deleteTarget.id);
      if (dihapus.foto_path) await hapusFotoLaporan(dihapus.foto_path).catch(() => undefined);

      const remaining = data.laporan.filter((item) => item.id !== dihapus.id);
      setDeleteTarget(null);
      setNotice(`Laporan "${dihapus.nama_barang}" berhasil dihapus.`);
      setData((current) => ({
        ...current,
        total: Math.max(0, current.total - 1),
        laporan: current.laporan.filter((item) => item.id !== dihapus.id),
      }));

      if (remaining.length === 0 && page > 1) {
        setPage(page - 1);
      } else if (remaining.length === 0) {
        refresh();
      }
    } catch (error) {
      setDeleteTarget(null);
      setActionError(getPesanError(error, 'Laporan belum dapat dihapus. Silakan coba lagi.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SafeAreaView testID="laporan-saya-screen" style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer maxWidth={contentWidths.page} style={styles.topBarInner}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke profil" onPress={goBack} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      <FlatList
        key={`laporan-saya-grid-${columns}`}
        ref={list}
        data={data.laporan}
        keyExtractor={(item) => item.id}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.row : undefined}
        renderItem={({ item }) => (
          <View testID={`laporan-saya-item-${item.id}`} style={[styles.item, { width: cardWidth }]}>
            <LaporanGridCard
              laporan={item}
              fotoUrl={data.fotoUrls[item.id]}
              onPress={(laporan) => router.push({ pathname: '/barang/[id]', params: { id: laporan.id } })}
              style={styles.itemCard}
            />
            <View style={styles.cardActions}>
              <AppButton
                title="Edit"
                variant="outline"
                disabled={Boolean(busyId) || isDeleting}
                onPress={() => router.push({ pathname: '/laporan/edit/[id]', params: { id: item.id } })}
                style={styles.cardAction}
              />
              {item.status === 'aktif' ? (
                <AppButton
                  title="Selesai"
                  accessibilityLabel="Tandai selesai"
                  variant="success"
                  loading={busyId === item.id}
                  disabled={Boolean(busyId) || isDeleting}
                  onPress={() => { void handleTandaiSelesai(item); }}
                  style={styles.cardAction}
                />
              ) : (
                <View accessibilityLabel="Sudah selesai" style={[styles.cardAction, styles.donePill]}>
                  <Text style={styles.donePillText}>Selesai</Text>
                </View>
              )}
              <AppButton
                title="Hapus"
                variant="danger"
                disabled={Boolean(busyId) || isDeleting}
                onPress={() => {
                  setActionError('');
                  setDeleteTarget(item);
                }}
                style={styles.cardAction}
              />
            </View>
          </View>
        )}
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingHorizontal: pageGutter(width) }]}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={8}
        onRefresh={refresh}
        refreshing={data.status === 'loading'}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={
          <View style={styles.header}>
            <MonoLabel tone="muted">Koleksi Pribadi</MonoLabel>
            <Text accessibilityRole="header" style={styles.title}>Laporan Saya</Text>
            <Text style={styles.description}>
              Hanya laporan milik akun ini. Kamu dapat mengubah, menandai selesai, atau menghapusnya.
            </Text>
            <View style={styles.summaryRow}>
              <Text accessibilityRole="status" aria-live="polite" style={styles.count}>
                {data.status === 'ready' ? `${data.total} laporan` : data.status === 'error' ? 'Belum dapat dimuat' : 'Memuat laporan…'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: data.status === 'loading' }}
                disabled={data.status === 'loading'}
                onPress={refresh}
                style={styles.refresh}>
                <Text style={styles.link}>{data.status === 'loading' ? 'Memuat…' : 'Segarkan'}</Text>
              </Pressable>
            </View>
            {notice ? <Text accessibilityRole="status" style={styles.notice}>{notice}</Text> : null}
            {actionError ? <Text accessibilityRole="alert" style={styles.actionError}>{actionError}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <ZineCard tone="blue" style={styles.stateCard}>
            {data.status === 'loading' ? (
              <>
                <Text style={styles.stateTitle}>Mengambil laporanmu…</Text>
                <Text style={styles.stateBody}>Daftar laporan akan muncul sebentar lagi.</Text>
              </>
            ) : data.status === 'error' ? (
              <>
                <Text accessibilityRole="alert" style={styles.stateTitle}>Laporan belum dapat dimuat</Text>
                <Text style={styles.stateBody}>Periksa koneksi internetmu, lalu coba lagi.</Text>
                <AppButton title="Coba lagi" variant="outline" onPress={refresh} />
              </>
            ) : (
              <>
                <Text style={styles.stateTitle}>Belum ada laporan</Text>
                <Text style={styles.stateBody}>Laporan yang kamu buat akan muncul di sini.</Text>
                <AppButton
                  title="Buat laporan"
                  onPress={() => router.push({ pathname: '/laporan/buat', params: { jenis: 'hilang' } })}
                />
              </>
            )}
          </ZineCard>
        }
        ListFooterComponent={data.status === 'ready' && data.total > 0 ? (
          <View style={styles.footer}>
            <Text style={styles.hint}>
              Menampilkan {(page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + data.laporan.length} dari {data.total} laporan
            </Text>
            {page > 1 || data.hasMore ? (
              <View style={styles.pageButtons}>
                <AppButton title="Sebelumnya" variant="outline" disabled={page === 1} onPress={() => changePage(page - 1)} style={styles.pageButton} />
                <AppButton title="Berikutnya" disabled={!data.hasMore} onPress={() => changePage(page + 1)} style={styles.pageButton} />
              </View>
            ) : null}
          </View>
        ) : undefined}
      />

      <Modal
        visible={Boolean(deleteTarget)}
        transparent
        accessibilityLabel="Konfirmasi hapus laporan"
        animationType={Platform.OS === 'web' ? 'none' : 'fade'}
        onRequestClose={() => { if (!isDeleting) setDeleteTarget(null); }}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup konfirmasi hapus"
            onPress={() => { if (!isDeleting) setDeleteTarget(null); }}
            disabled={isDeleting}
            style={StyleSheet.absoluteFill}
          />
          <View accessibilityViewIsModal style={styles.modalCard}>
            <Text accessibilityRole="header" style={styles.modalTitle}>Hapus laporan?</Text>
            <Text style={styles.modalBody}>
              {`Laporan "${deleteTarget?.nama_barang ?? ''}" dan fotonya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
            </Text>
            <View style={styles.modalActions}>
              <AppButton
                title="Batal"
                variant="outline"
                onPress={() => setDeleteTarget(null)}
                disabled={isDeleting}
                style={styles.modalButton}
              />
              <AppButton
                title="Ya, hapus"
                variant="danger"
                onPress={() => { void handleHapus(); }}
                loading={isDeleting}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    maxWidth: contentWidths.list,
    alignSelf: 'center',
    paddingTop: 18,
    paddingBottom: 30,
  },
  row: { gap: 16 },
  header: { gap: 9, paddingBottom: 18 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  description: {
    maxWidth: 580,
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
    marginTop: 3,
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
  notice: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  actionError: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  item: { gap: 8 },
  itemCard: { flex: 1 },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cardAction: { flexGrow: 1, flexBasis: 80, paddingHorizontal: 6 },
  donePill: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.brandBlue,
    borderRadius: radii.md,
    backgroundColor: colors.brandBlueSoft,
  },
  donePillText: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  separator: { height: 16 },
  stateCard: { alignItems: 'center', gap: 12, padding: 24 },
  stateTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 20,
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
  footer: { alignItems: 'center', gap: 14, marginTop: 20 },
  hint: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
  },
  pageButtons: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 420 },
  pageButton: { flex: 1, paddingHorizontal: 10 },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(15,23,42,0.58)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    gap: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    ...zineShadow('pink', 'md'),
  },
  modalTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '800',
  },
  modalBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  modalButton: { flex: 1 },
});
