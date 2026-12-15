import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProfilAvatar } from '@/components/profil/ProfilAvatar';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { getPesanError } from '@/lib/error-message';
import { getNamaTampilan, sinkronkanProfil } from '@/services/profil';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii } from '@/theme/layout';
import type { Profil } from '@/types/profil';

type ProfilData = {
  userId: string | undefined;
  status: 'loading' | 'ready' | 'error';
  profil: Profil | null;
  error: string;
};

const LINKS = [
  {
    id: 'laporan-saya',
    testID: 'profil-laporan-saya',
    label: 'Buka Laporan Saya',
    title: 'Laporan Saya',
    body: 'Lihat, ubah, dan kelola laporan milikmu.',
    icon: '▤',
    tone: 'blue' as const,
    href: '/laporan/saya' as const,
  },
  {
    id: 'pesan',
    testID: 'profil-pesan',
    label: 'Buka Pesan',
    title: 'Pesan',
    body: 'Lihat percakapan dengan pelapor atau penemu.',
    icon: '✉',
    tone: 'pink' as const,
    href: '/pesan' as const,
  },
  {
    id: 'pengaturan',
    testID: 'profil-pengaturan',
    label: 'Buka Pengaturan',
    title: 'Pengaturan',
    body: 'Atur tampilan aplikasi dan akunmu.',
    icon: '⚙',
    tone: 'pink' as const,
    href: '/pengaturan' as const,
  },
  {
    id: 'bantuan',
    testID: 'profil-bantuan',
    label: 'Buka Bantuan dan FAQ',
    title: 'Bantuan & FAQ',
    body: 'Panduan menggunakan fitur TemuBalik.',
    icon: '?',
    tone: 'blue' as const,
    href: '/bantuan' as const,
  },
] as const;

export default function ProfilScreen() {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const twoColumns = width >= 768;
  const [data, setData] = useState<ProfilData>({ userId: user?.id, status: 'loading', profil: null, error: '' });

  const load = useCallback(async (signal: AbortSignal) => {
    if (!user) return;
    setData({ userId: user.id, status: 'loading', profil: null, error: '' });
    try {
      const profil = await sinkronkanProfil(user, signal);
      if (signal.aborted) return;
      setData({ userId: user.id, status: 'ready', profil, error: '' });
    } catch (error) {
      if (signal.aborted) return;
      setData({
        userId: user.id,
        status: 'error',
        profil: null,
        error: getPesanError(error, 'Profil belum dapat dimuat. Periksa koneksi lalu coba lagi.'),
      });
    }
  }, [user]);

  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]));

  const current: ProfilData = data.userId === user?.id
    ? data
    : { userId: user?.id, status: 'loading', profil: null, error: '' };
  const nama = current.profil?.nama_tampilan ?? getNamaTampilan(user);
  const initialsName = nama || 'Pengguna TemuBalik';

  return (
    <SafeAreaView testID="profil-screen" style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <PageContainer maxWidth={1000} style={styles.content}>
          <View style={styles.header}>
            <MonoLabel tone="muted">Akun Kampus</MonoLabel>
            <Text accessibilityRole="header" style={styles.title}>Profil</Text>
            <Text style={styles.description}>
              Informasi akun yang sedang masuk dan akses cepat ke laporan serta percakapanmu.
            </Text>
          </View>

          <ZineCard tone="pink" style={styles.profileCard}>
            <ProfilAvatar nama={initialsName} avatarUrl={current.profil?.avatar_url} size={84} />
            <View style={styles.identity}>
              <MonoLabel tone="blue" style={styles.identityLabel}>Anggota TemuBalik</MonoLabel>
              <Text testID="profil-nama" style={styles.name} numberOfLines={2}>
                {current.status === 'loading' ? 'Memuat profil…' : nama}
              </Text>
              <Text testID="profil-email" style={styles.email} numberOfLines={2}>
                {user?.email ?? 'Email belum tersedia'}
              </Text>
              <View style={styles.accountBadge}>
                <View style={styles.accountDot} />
                <Text style={styles.accountBadgeText}>Akun aktif</Text>
              </View>
            </View>
          </ZineCard>

          {current.status === 'error' ? (
            <ZineCard tone="pink" style={styles.errorCard}>
              <Text accessibilityRole="alert" style={styles.errorTitle}>Profil belum dapat dimuat</Text>
              <Text style={styles.errorBody}>{current.error}</Text>
              <AppButton
                title="Coba lagi"
                variant="outline"
                onPress={() => {
                  const controller = new AbortController();
                  void load(controller.signal);
                }}
              />
            </ZineCard>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Akses cepat</Text>
            <MonoLabel tone="muted">4 tujuan</MonoLabel>
          </View>

          <View style={styles.links}>
            {LINKS.map((link) => (
              <ZineCard
                key={link.id}
                testID={link.testID}
                tone={link.tone}
                onPress={() => router.push(link.href)}
                accessibilityLabel={link.label}
                style={[styles.linkCard, { width: twoColumns ? '48.5%' : '100%' }]}>
                <View style={styles.linkIcon}>
                  <Text style={styles.linkIconText}>{link.icon}</Text>
                </View>
                <View style={styles.linkCopy}>
                  <Text style={styles.linkTitle}>{link.title}</Text>
                  <Text style={styles.linkBody}>{link.body}</Text>
                </View>
                <Text accessibilityElementsHidden style={styles.chevron}>›</Text>
              </ZineCard>
            ))}
          </View>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 28 },
  content: { gap: 18, paddingTop: 18 },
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
    maxWidth: 580,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
  },
  identity: { flex: 1, minWidth: 0, gap: 4 },
  identityLabel: { fontSize: 9, lineHeight: 12, letterSpacing: 0.9 },
  name: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  email: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.mono,
    fontSize: 11,
    lineHeight: 16,
  },
  accountBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  accountDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.emerald },
  accountBadgeText: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '700',
  },
  errorCard: { gap: 10, padding: 16 },
  errorTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '800',
  },
  errorBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
  },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  linkCard: {
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  linkIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.sm,
    backgroundColor: colors.brandBlueSoft,
  },
  linkIconText: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 19,
    fontWeight: '800',
  },
  linkCopy: { flex: 1, minWidth: 0, gap: 3 },
  linkTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '800',
  },
  linkBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  chevron: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 25,
    fontWeight: '600',
  },
});
