import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoutDialog } from '@/components/auth/LogoutDialog';
import { BrandMark } from '@/components/navigation/BrandMark';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { usePreferensi } from '@/contexts/PreferensiContext';
import { getAuthErrorMessage } from '@/lib/auth-feedback';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

export default function PengaturanScreen() {
  const { signOut } = useAuth();
  const { preferensi, status, error: preferensiError, setTampilkanFotoLaporan } = usePreferensi();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const keluar = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setLogoutError('');
    try {
      await signOut();
      setDialogVisible(false);
    } catch (cause) {
      setLogoutError(getAuthErrorMessage(cause, 'Gagal keluar dari akun. Silakan coba lagi.'));
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView testID="pengaturan-screen" style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer maxWidth={900} style={styles.topBarInner}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali ke Profil"
            onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/profil'); }}
            style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <PageContainer maxWidth={820} style={styles.content}>
          <View style={styles.header}>
            <MonoLabel tone="muted">Preferensi Akun</MonoLabel>
            <Text accessibilityRole="header" style={styles.title}>Pengaturan</Text>
            <Text style={styles.description}>Atur tampilan TemuBalik pada perangkat ini.</Text>
          </View>

          <ZineCard tone="blue" style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Tampilan</Text>
            {status === 'loading' ? (
              <Text accessibilityRole="status" style={styles.helper}>Memuat pengaturan…</Text>
            ) : null}
            <View style={styles.preferenceRow}>
              <View style={styles.preferenceCopy}>
                <Text style={styles.preferenceTitle}>Tampilkan foto laporan</Text>
                <Text style={styles.helper}>
                  Foto ditampilkan pada kartu laporan di Beranda, Barang Hilang, dan Barang Ditemukan.
                </Text>
              </View>
              <Switch
                testID="pengaturan-foto-switch"
                accessibilityLabel="Tampilkan foto laporan"
                value={preferensi.tampilkanFotoLaporan}
                disabled={status === 'loading'}
                onValueChange={setTampilkanFotoLaporan}
                trackColor={{ false: colors.border, true: colors.brandBlue }}
                thumbColor={colors.white}
              />
            </View>
            <Text style={styles.helper}>
              Disimpan pada perangkat ini dan dipisahkan untuk setiap akun. Nilai awal: aktif.
            </Text>
            {preferensiError ? <Text accessibilityRole="alert" style={styles.error}>{preferensiError}</Text> : null}
          </ZineCard>

          <ZineCard tone="pink" style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Bantuan</Text>
            <Pressable
              testID="pengaturan-bantuan"
              accessibilityRole="link"
              onPress={() => router.push('/bantuan')}
              style={styles.linkRow}>
              <View style={styles.preferenceCopy}>
                <Text style={styles.preferenceTitle}>Bantuan & FAQ</Text>
                <Text style={styles.helper}>Panduan menggunakan fitur TemuBalik.</Text>
              </View>
              <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
            </Pressable>
          </ZineCard>

          <View style={styles.logoutSection}>
            <MonoLabel tone="muted">Sesi Perangkat</MonoLabel>
            <AppButton
              testID="pengaturan-keluar"
              title="Keluar dari akun"
              variant="danger"
              onPress={() => { setLogoutError(''); setDialogVisible(true); }}
            />
          </View>
        </PageContainer>
      </ScrollView>

      <LogoutDialog
        visible={dialogVisible}
        loading={isSigningOut}
        error={logoutError}
        onCancel={() => setDialogVisible(false)}
        onConfirm={() => { void keluar(); }}
      />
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
  scroll: { paddingBottom: 36 },
  content: { gap: 16, paddingTop: 18 },
  header: { gap: 4 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  description: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  section: { gap: 12, padding: 17 },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  preferenceRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  preferenceCopy: { flex: 1, minWidth: 0, gap: 4 },
  preferenceTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '700',
  },
  helper: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  error: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  linkRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chevron: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 24,
    fontWeight: '600',
  },
  logoutSection: { gap: 8, marginTop: 2 },
});
