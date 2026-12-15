import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoutDialog } from '@/components/auth/LogoutDialog';
import { LaporanGridCard } from '@/components/laporan/LaporanGridCard';
import { DotGridBackground } from '@/components/ui/DotGridBackground';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { useAuth } from '@/contexts/AuthContext';
import { usePreferensi } from '@/contexts/PreferensiContext';
import { useHomeReports } from '@/hooks/use-home-reports';
import { getAuthErrorMessage } from '@/lib/auth-feedback';
import { HOME_REPORT_LIMIT } from '@/lib/reports';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';

const statLabels = [
  { key: 'hilang', label: 'Barang Hilang', color: colors.brandPink },
  { key: 'ditemukan', label: 'Ditemukan', color: colors.brandBlue },
  { key: 'selesai', label: 'Selesai', color: colors.emerald },
] as const;

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLogoutDialogVisible, setIsLogoutDialogVisible] = useState(false);
  const signingOut = useRef(false);
  const { width } = useWindowDimensions();
  const { user, signOut } = useAuth();
  const { preferensi } = usePreferensi();
  const { reports, fotoUrls, statistics, status: dataStatus, refresh } = useHomeReports(user?.id);
  const rawName = user?.user_metadata?.full_name;
  const displayName =
    typeof rawName === 'string' && rawName.trim()
      ? rawName.trim().split(/\s+/)[0]
      : user?.email?.split('@')[0] ?? 'pengguna';

  const columns = width >= 1200 ? 4 : width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const cardWidth = columns === 4 ? '23.5%' : columns === 3 ? '31.8%' : columns === 2 ? '48.5%' : '100%';
  const isDesktop = width >= 1024;
  const isReady = dataStatus === 'ready';
  const hasSearch = Boolean(search.trim());

  const filteredReports = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return reports;

    return reports.filter((report) =>
      [report.nama_barang, report.kategori, report.deskripsi, report.lokasi]
        .some((value) => value.toLocaleLowerCase().includes(query)),
    );
  }, [reports, search]);

  const handleSignOut = async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    setIsSigningOut(true);
    setLogoutError('');
    try {
      await signOut();
      setIsLogoutDialogVisible(false);
    } catch (error) {
      setLogoutError(getAuthErrorMessage(error, 'Gagal keluar dari akun. Silakan coba lagi.'));
    } finally {
      signingOut.current = false;
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={
            <RefreshControl
              refreshing={dataStatus === 'loading'}
              onRefresh={() => { void refresh(); }}
              colors={[colors.brandBlue]}
              tintColor={colors.brandBlue}
            />
          }>
          <PageContainer style={styles.content}>
            <View style={styles.accountRow}>
              <View style={styles.greetingBlock}>
                <MonoLabel tone="muted">Papan Kampus</MonoLabel>
                <Text style={styles.greeting}>Halo, {displayName}!</Text>
                <Text numberOfLines={1} style={styles.email}>{user?.email}</Text>
              </View>
              <View style={styles.accountActions}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{displayName.slice(0, 1).toLocaleUpperCase()}</Text>
                </View>
                <Pressable
                  testID="home-open-logout"
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSigningOut, busy: isSigningOut }}
                  disabled={isSigningOut}
                  onPress={() => {
                    setLogoutError('');
                    setIsLogoutDialogVisible(true);
                  }}
                  style={styles.logoutLink}>
                  <Text style={styles.logoutLinkText}>Keluar</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.hero}>
              <DotGridBackground color={colors.white} opacity={0.28} />
              <View style={styles.heroContent}>
                <View style={styles.heroBadge}>
                  <View style={styles.heroBadgeDot} />
                  <MonoLabel tone="ink" style={styles.heroBadgeText}>
                    Papan Informasi Lost &amp; Found Kampus
                  </MonoLabel>
                </View>
                <Text style={[styles.heroTitle, isDesktop && styles.heroTitleWide]}>
                  TemuBalik — Bantu Barang Kampus Pulang ke Pemiliknya.
                </Text>
                <Text style={styles.heroBody}>
                  Laporkan barang tertinggal atau temuan di sekitar kampus, lengkap dengan foto dan detail lokasi.
                </Text>

                <View style={styles.heroActions}>
                  <AppButton
                    title="Lapor Hilang"
                    variant="accent"
                    style={styles.heroAction}
                    onPress={() => router.push({ pathname: '/laporan/buat', params: { jenis: 'hilang' } })}
                  />
                  <AppButton
                    title="Lapor Temuan"
                    variant="primary"
                    style={styles.heroAction}
                    onPress={() => router.push({ pathname: '/laporan/buat', params: { jenis: 'ditemukan' } })}
                  />
                </View>

                <View style={styles.statsRow}>
                  {statLabels.map((stat) => (
                    <View key={stat.label} style={styles.statPill}>
                      <Text style={[styles.statValue, { color: stat.color }]}>
                        {isReady ? statistics?.[stat.key] ?? 0 : '—'}
                      </Text>
                      <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <ZineCard tone="blue" style={styles.searchCard}>
              <AppInput
                label="Cari barang"
                value={search}
                onChangeText={setSearch}
                placeholder="Nama, kategori, deskripsi, atau lokasi"
                returnKeyType="search"
                onSubmitEditing={Keyboard.dismiss}
                autoCorrect={false}
                autoCapitalize="none"
              />
              <View style={styles.searchHintRow}>
                <Text style={styles.searchHint}>Pencarian pada {HOME_REPORT_LIMIT} laporan terbaru.</Text>
                {search ? (
                  <Pressable accessibilityRole="button" onPress={() => setSearch('')} style={styles.clearSearch}>
                    <Text style={styles.linkText}>Hapus pencarian</Text>
                  </Pressable>
                ) : null}
              </View>
            </ZineCard>

            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleBlock}>
                <Text style={styles.sectionTitle}>Laporan Terbaru</Text>
                {isReady ? (
                  <MonoLabel tone="muted">
                    {hasSearch ? `${filteredReports.length} dari ${reports.length} laporan` : `${reports.length} laporan dimuat`}
                  </MonoLabel>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: dataStatus === 'loading' }}
                disabled={dataStatus === 'loading'}
                onPress={() => { void refresh(); }}
                style={styles.refreshButton}>
                <Text style={styles.linkText}>{dataStatus === 'loading' ? 'Memuat…' : 'Segarkan'}</Text>
              </Pressable>
            </View>

            {dataStatus === 'loading' ? (
              <ZineCard style={styles.stateCard}>
                <ActivityIndicator color={colors.brandBlue} />
                <Text style={styles.stateTitle}>Memuat laporan…</Text>
                <Text style={styles.stateBody}>Mengambil laporan terbaru dari Supabase.</Text>
              </ZineCard>
            ) : null}
            {dataStatus === 'error' ? (
              <ZineCard tone="pink" style={styles.stateCard}>
                <Text style={styles.stateTitle}>Laporan belum dapat dimuat</Text>
                <Text style={styles.stateBody}>Periksa koneksi atau konfigurasi Supabase, lalu coba lagi.</Text>
                <AppButton title="Coba lagi" variant="outline" onPress={() => { void refresh(); }} />
              </ZineCard>
            ) : null}
            {isReady && reports.length === 0 ? (
              <ZineCard style={styles.stateCard}>
                <Text style={styles.stateTitle}>Belum ada laporan</Text>
                <Text style={styles.stateBody}>Laporan terbaru akan muncul di sini setelah tersedia.</Text>
              </ZineCard>
            ) : null}
            {isReady && reports.length > 0 && filteredReports.length === 0 ? (
              <ZineCard style={styles.stateCard}>
                <Text style={styles.stateTitle}>Laporan tidak ditemukan</Text>
                <Text style={styles.stateBody}>Coba kata kunci nama barang, kategori, deskripsi, atau lokasi.</Text>
              </ZineCard>
            ) : null}

            {isReady ? (
              <View style={styles.grid}>
                {filteredReports.map((report) => (
                  <LaporanGridCard
                    key={report.id}
                    laporan={report}
                    fotoUrl={fotoUrls[report.id]}
                    showPhoto={preferensi.tampilkanFotoLaporan}
                    onPress={(laporan) => router.push({ pathname: '/barang/[id]', params: { id: laporan.id } })}
                    style={{ width: cardWidth }}
                  />
                ))}
              </View>
            ) : null}
          </PageContainer>
        </ScrollView>
      </KeyboardAvoidingView>
      <LogoutDialog
        visible={isLogoutDialogVisible}
        loading={isSigningOut}
        error={logoutError}
        onCancel={() => {
          if (signingOut.current) return;
          setIsLogoutDialogVisible(false);
          setLogoutError('');
        }}
        onConfirm={() => { void handleSignOut(); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { paddingBottom: 28 },
  content: { gap: 20, paddingTop: 18 },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  greetingBlock: { flexShrink: 1, gap: 2 },
  greeting: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  email: {
    maxWidth: 340,
    color: colors.inkMuted,
    fontFamily: fontFamilies.mono,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
  },
  accountActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: 20,
    backgroundColor: colors.brandPinkSoft,
  },
  avatarText: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    fontWeight: '800',
  },
  logoutLink: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
  },
  logoutLinkText: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
  },
  hero: {
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.xl,
    backgroundColor: colors.brandBlue,
    ...zineShadow('pink', 'lg'),
  },
  heroContent: { gap: 12, padding: 20 },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  heroBadgeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.brandPink },
  heroBadgeText: { fontSize: 9, lineHeight: 12, letterSpacing: 0.7 },
  heroTitle: {
    maxWidth: 760,
    color: colors.white,
    fontFamily: fontFamilies.sans,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  heroTitleWide: { fontSize: 38, lineHeight: 44, letterSpacing: -0.9 },
  heroBody: {
    maxWidth: 680,
    color: colors.brandBlueSoft,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
  heroAction: { flexGrow: 1, minWidth: 145 },
  statsRow: { maxWidth: 580, flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  statPill: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
  },
  statValue: {
    fontFamily: fontFamilies.mono,
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '600',
  },
  searchCard: { gap: 8, padding: 14 },
  searchHintRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  searchHint: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '500',
  },
  clearSearch: { minHeight: 30, justifyContent: 'center', paddingHorizontal: 4 },
  linkText: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  sectionTitleBlock: { gap: 3 },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  refreshButton: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 },
  stateCard: { alignItems: 'center', gap: 7, padding: 18 },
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
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch', gap: 16 },
});
