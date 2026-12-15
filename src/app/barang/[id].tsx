import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { FotoLaporan } from '@/components/laporan/FotoLaporan';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { StatusPill } from '@/components/ui/StatusPill';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { getPesanError } from '@/lib/error-message';
import { formatTanggalLaporan } from '@/lib/report-format';
import { hapusFotoLaporan } from '@/services/foto';
import { getDetailLaporan } from '@/services/laporan-read';
import { getFotoLaporanUrl } from '@/services/laporan-foto';
import { hapusLaporan, tandaiLaporanSelesai } from '@/services/laporan-write';
import { bukaPercakapanLaporan } from '@/services/pesan';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';
import type { Laporan } from '@/types/laporan';

type DetailData = {
  id: string;
  status: 'loading' | 'ready' | 'notFound' | 'error';
  laporan: Laporan | null;
  fotoUrl: string | null;
};

export default function BarangDetailScreen() {
  const { id: routeId, hasil: routeHasil } = useLocalSearchParams<{ id: string; hasil?: string }>();
  const id = typeof routeId === 'string' ? routeId : '';
  const hasil = typeof routeHasil === 'string' ? routeHasil : '';
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 1024;
  const [data, setData] = useState<DetailData>({ id, status: 'loading', laporan: null, fotoUrl: null });
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpeningChat, setIsOpeningChat] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);
  const current = data.id === id ? data : { id, status: 'loading' as const, laporan: null, fotoUrl: null };
  const isOwner = Boolean(current.laporan && user?.id === current.laporan.user_id);
  const savedNotice = isOwner
    ? hasil === 'dibuat'
      ? 'Laporan berhasil disimpan.'
      : hasil === 'diperbarui'
        ? 'Perubahan laporan berhasil disimpan.'
        : ''
    : '';

  const load = useCallback(async (signal: AbortSignal) => {
    if (!id) {
      setData({ id, status: 'notFound', laporan: null, fotoUrl: null });
      return;
    }

    setNotice('');
    setActionError('');
    setConfirmOpen(false);
    setDeleted(false);
    setData({ id, status: 'loading', laporan: null, fotoUrl: null });
    try {
      const laporan = await getDetailLaporan(id, signal);
      if (signal.aborted) return;
      if (!laporan) {
        setData({ id, status: 'notFound', laporan: null, fotoUrl: null });
        return;
      }

      const fotoUrl = await getFotoLaporanUrl(laporan, signal);
      if (signal.aborted) return;
      setData({ id, status: 'ready', laporan, fotoUrl });
    } catch {
      if (!signal.aborted) setData({ id, status: 'error', laporan: null, fotoUrl: null });
    }
  }, [id]);

  const retry = useCallback(() => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    void load(controller.signal);
  }, [load]);

  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    activeRequest.current = controller;
    void load(controller.signal);
    return () => {
      controller.abort();
      if (activeRequest.current === controller) activeRequest.current = null;
    };
  }, [load]));

  useEffect(() => {
    if (!confirmOpen || Platform.OS !== 'web') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) setConfirmOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirmOpen, isDeleting]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(current.laporan?.jenis === 'ditemukan' ? '/ditemukan' : '/hilang');
  };

  const closeConfirm = () => {
    if (!isDeleting) setConfirmOpen(false);
  };

  const handleTandaiSelesai = async () => {
    const laporan = current.laporan;
    if (!laporan || isUpdating || isDeleting) return;

    setNotice('');
    setActionError('');
    setIsUpdating(true);
    try {
      const diperbarui = await tandaiLaporanSelesai(laporan.id);
      setData((previous) => previous.id === id ? { ...previous, laporan: diperbarui } : previous);
      setNotice('Laporan berhasil ditandai selesai.');
    } catch (error) {
      setActionError(getPesanError(error, 'Laporan belum dapat ditandai selesai. Periksa koneksi lalu coba lagi.'));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleHubungiPelapor = async () => {
    const laporan = current.laporan;
    if (!laporan || isOpeningChat || isDeleting || isUpdating) return;

    setNotice('');
    setActionError('');
    setIsOpeningChat(true);
    try {
      const percakapanId = await bukaPercakapanLaporan(laporan.id);
      router.push({ pathname: '/pesan/[id]', params: { id: percakapanId } });
    } catch (error) {
      setActionError(getPesanError(error, 'Percakapan belum dapat dibuka. Periksa koneksi lalu coba lagi.'));
    } finally {
      setIsOpeningChat(false);
    }
  };

  const handleHapus = async () => {
    const laporan = current.laporan;
    if (!laporan || isDeleting || isUpdating) return;

    setActionError('');
    setIsDeleting(true);
    try {
      const dihapus = await hapusLaporan(laporan.id);
      if (dihapus.foto_path) await hapusFotoLaporan(dihapus.foto_path).catch(() => undefined);
      setConfirmOpen(false);
      setDeleted(true);
    } catch (error) {
      setConfirmOpen(false);
      setActionError(getPesanError(error, 'Laporan belum dapat dihapus. Periksa koneksi lalu coba lagi.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const currentLaporan = current.laporan;
  const isLost = currentLaporan?.jenis === 'hilang';
  const isDone = currentLaporan?.status === 'selesai';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer style={styles.topBarInner}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke daftar" onPress={goBack} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      {current.status === 'loading' ? (
        <PageContainer style={styles.statePage}>
          <ZineCard style={styles.stateCard}>
            <ActivityIndicator color={colors.brandBlue} />
            <Text accessibilityRole="status" style={styles.stateTitle}>Memuat detail laporan…</Text>
          </ZineCard>
        </PageContainer>
      ) : current.status === 'error' ? (
        <PageContainer style={styles.statePage}>
          <ZineCard tone="pink" style={styles.stateCard}>
            <Text accessibilityRole="alert" style={styles.stateTitle}>Detail laporan belum dapat dimuat</Text>
            <Text style={styles.body}>Periksa koneksi internetmu, lalu coba lagi.</Text>
            <AppButton title="Coba lagi" onPress={retry} />
            <AppButton title="Kembali" variant="outline" onPress={goBack} />
          </ZineCard>
        </PageContainer>
      ) : current.status === 'notFound' || !currentLaporan ? (
        <PageContainer style={styles.statePage}>
          <ZineCard style={styles.stateCard}>
            <Text accessibilityRole="header" style={styles.stateTitle}>Laporan tidak ditemukan</Text>
            <Text style={styles.body}>ID laporan tidak valid atau laporan sudah tidak tersedia.</Text>
            <AppButton title="Kembali ke daftar" variant="outline" onPress={goBack} />
          </ZineCard>
        </PageContainer>
      ) : deleted ? (
        <PageContainer style={styles.statePage}>
          <ZineCard tone="pink" style={styles.stateCard}>
            <Text accessibilityRole="header" style={styles.stateTitle}>Laporan berhasil dihapus</Text>
            <Text style={styles.body}>Laporan beserta fotonya sudah dihapus dari TemuBalik.</Text>
            <AppButton title="Kembali ke daftar" variant="outline" onPress={goBack} />
          </ZineCard>
        </PageContainer>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <PageContainer style={styles.content}>
            <View style={styles.headingRow}>
              <View style={styles.headingCopy}>
                <MonoLabel tone={isLost ? 'pink' : 'blue'}>
                  {isLost ? 'Laporan Kehilangan' : 'Laporan Penemuan'}
                </MonoLabel>
                <Text accessibilityRole="header" style={[styles.pageTitle, isWide && styles.pageTitleWide]}>
                  Detail laporan
                </Text>
              </View>
              <View style={styles.statusPills}>
                <StatusPill label={isLost ? 'Hilang' : 'Ditemukan'} tone={isLost ? 'lostSolid' : 'foundSolid'} />
                <StatusPill label={isDone ? 'Selesai' : 'Aktif'} tone={isDone ? 'doneSolid' : 'neutral'} />
              </View>
            </View>

            {savedNotice ? <Text accessibilityRole="status" style={styles.savedNotice}>{savedNotice}</Text> : null}

            <View style={[styles.detailGrid, isWide && styles.detailGridWide]}>
              <ZineCard tone={isLost ? 'pink' : 'blue'} style={[styles.visualCard, isWide && styles.visualCardWide]}>
                <View style={styles.photoFrame}>
                  <FotoLaporan
                    namaBarang={currentLaporan.nama_barang}
                    fotoUrl={current.fotoUrl}
                    style={styles.photo}
                  />
                </View>
                <View style={styles.visualBody}>
                  <MonoLabel tone={isLost ? 'pink' : 'blue'} style={styles.category}>{currentLaporan.kategori}</MonoLabel>
                  <Text accessibilityRole="header" style={styles.title}>{currentLaporan.nama_barang}</Text>
                  <Text style={styles.location}>◎ {currentLaporan.lokasi}</Text>
                  <Text style={styles.date}>
                    {isLost ? 'Hilang' : 'Ditemukan'} · {formatTanggalLaporan(currentLaporan.tanggal_kejadian)}
                  </Text>
                </View>
              </ZineCard>

              <View style={styles.infoColumn}>
                <ZineCard style={styles.infoCard}>
                  <Text style={styles.sectionTitle}>Deskripsi</Text>
                  <Text style={styles.description}>{currentLaporan.deskripsi}</Text>
                  <View style={styles.divider} />
                  <View style={styles.metaGrid}>
                    <DetailField
                      label={isLost ? 'Tanggal kehilangan' : 'Tanggal ditemukan'}
                      value={formatTanggalLaporan(currentLaporan.tanggal_kejadian)}
                    />
                    <DetailField label="Dilaporkan" value={formatTanggalLaporan(currentLaporan.created_at.slice(0, 10))} />
                  </View>
                </ZineCard>

                <ZineCard tone="ink" style={styles.actionCard}>
                  {notice ? <Text accessibilityRole="status" style={styles.notice}>{notice}</Text> : null}
                  {actionError ? <Text accessibilityRole="alert" style={styles.actionError}>{actionError}</Text> : null}
                  {isOwner ? (
                    <View style={styles.actions}>
                      <AppButton
                        title="Edit laporan"
                        variant="outline"
                        disabled={isUpdating || isDeleting}
                        onPress={() => {
                          if (currentLaporan) router.push({ pathname: '/laporan/edit/[id]', params: { id: currentLaporan.id } });
                        }}
                      />
                      {currentLaporan.status === 'aktif' ? (
                        <AppButton
                          title="Tandai selesai"
                          variant="success"
                          loading={isUpdating}
                          disabled={isDeleting}
                          onPress={handleTandaiSelesai}
                        />
                      ) : (
                        <Text style={styles.doneNote}>Laporan ini sudah selesai.</Text>
                      )}
                      <AppButton
                        title="Hapus laporan"
                        variant="danger"
                        disabled={isUpdating || isDeleting}
                        onPress={() => {
                          setActionError('');
                          setConfirmOpen(true);
                        }}
                      />
                    </View>
                  ) : (
                    <View style={styles.actions}>
                      <AppButton
                        title="Hubungi pelapor"
                        testID="hubungi-pelapor"
                        loading={isOpeningChat}
                        disabled={isDeleting || isUpdating}
                        onPress={() => { void handleHubungiPelapor(); }}
                      />
                      <Text style={styles.contactNote}>
                        Percakapan akan terhubung dengan laporan ini dan hanya dapat diakses olehmu serta pelapor.
                      </Text>
                    </View>
                  )}
                </ZineCard>
              </View>
            </View>
          </PageContainer>
        </ScrollView>
      )}

      <Modal
        visible={confirmOpen}
        transparent
        accessibilityLabel="Konfirmasi hapus laporan"
        animationType={Platform.OS === 'web' ? 'none' : 'fade'}
        onRequestClose={closeConfirm}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup konfirmasi hapus"
            onPress={closeConfirm}
            disabled={isDeleting}
            style={StyleSheet.absoluteFill}
          />
          <View accessibilityViewIsModal style={styles.modalCard}>
            <Text accessibilityRole="header" style={styles.modalTitle}>Hapus laporan?</Text>
            <Text style={styles.modalBody}>
              {`Laporan "${current.laporan?.nama_barang ?? ''}" dan fotonya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
            </Text>
            <View style={styles.modalActions}>
              <AppButton title="Batal" variant="outline" onPress={closeConfirm} disabled={isDeleting} style={styles.modalButton} />
              <AppButton title="Ya, hapus" variant="danger" onPress={handleHapus} loading={isDeleting} style={styles.modalButton} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <MonoLabel tone="muted" style={styles.fieldLabel}>{label}</MonoLabel>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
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
  scroll: { paddingBottom: 32 },
  content: { gap: 16, paddingTop: 18 },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  headingCopy: { gap: 3 },
  pageTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  pageTitleWide: { fontSize: 34, lineHeight: 40, letterSpacing: -0.8 },
  statusPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  savedNotice: {
    padding: 11,
    borderWidth: 1.5,
    borderColor: colors.brandBlue,
    borderRadius: radii.sm,
    backgroundColor: colors.brandBlueSoft,
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
  },
  detailGrid: { gap: 16 },
  detailGridWide: { flexDirection: 'row', alignItems: 'flex-start' },
  visualCard: { overflow: 'hidden' },
  visualCardWide: { flex: 0.92 },
  photoFrame: {
    width: '100%',
    overflow: 'hidden',
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    borderTopLeftRadius: radii.lg - 2,
    borderTopRightRadius: radii.lg - 2,
  },
  photo: { width: '100%', aspectRatio: 16 / 11, borderRadius: 0 },
  visualBody: { gap: 6, padding: 16 },
  category: { fontSize: 10, lineHeight: 13, letterSpacing: 0.8 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  location: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  date: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
  },
  infoColumn: { flex: 1, gap: 16 },
  infoCard: { gap: 10, padding: 16 },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  description: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 21,
    fontWeight: '500',
  },
  divider: { height: 1, backgroundColor: colors.border },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  field: { flexGrow: 1, flexBasis: 180, gap: 3 },
  fieldLabel: { fontSize: 9, lineHeight: 12, letterSpacing: 0.8 },
  fieldValue: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  actionCard: { gap: 10, padding: 16 },
  actions: { gap: 10 },
  notice: { color: colors.brandBlueDark, fontFamily: fontFamilies.sans, fontSize: 12, fontWeight: '600', lineHeight: 18 },
  actionError: { color: colors.brandPinkDark, fontFamily: fontFamilies.sans, fontSize: 12, fontWeight: '600', lineHeight: 18 },
  doneNote: { color: colors.inkMuted, fontFamily: fontFamilies.sans, fontSize: 12, lineHeight: 18 },
  contactNote: { color: colors.inkMuted, fontFamily: fontFamilies.sans, fontSize: 11, lineHeight: 17 },
  statePage: { flex: 1, justifyContent: 'center', paddingVertical: 28 },
  stateCard: { alignItems: 'center', gap: 12, padding: 24 },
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
    fontWeight: '500',
    textAlign: 'center',
  },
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
