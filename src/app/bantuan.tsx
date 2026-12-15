import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii } from '@/theme/layout';

const FAQ_ITEMS = [
  {
    id: 'lapor',
    question: 'Bagaimana cara membuat laporan barang hilang atau ditemukan?',
    answer: 'Dari Beranda, pilih Lapor Hilang atau Lapor Temuan. Isi nama barang, kategori, deskripsi, lokasi, dan tanggal kejadian. Tambahkan foto bila tersedia, lalu pilih Simpan laporan.',
  },
  {
    id: 'cari',
    question: 'Bagaimana cara mencari laporan barang?',
    answer: 'Buka tab Hilang atau Ditemukan. Gunakan kolom pencarian atau filter kategori dan status. Pilih kartu untuk melihat detail laporan.',
  },
  {
    id: 'kelola',
    question: 'Bagaimana cara mengubah atau menutup laporan saya?',
    answer: 'Buka Profil lalu Laporan Saya. Pilih Edit untuk memperbarui informasi, Tandai selesai setelah barang ditemukan atau dikembalikan, atau Hapus untuk menghapus laporan setelah mengonfirmasi tindakan.',
  },
  {
    id: 'chat',
    question: 'Bagaimana cara menghubungi pelapor atau penemu?',
    answer: 'Buka detail laporan milik pengguna lain lalu pilih Hubungi pelapor. Percakapan dapat dilihat kembali dari Profil lalu Pesan. Hanya anggota percakapan yang dapat membaca dan mengirim pesan di dalamnya.',
  },
  {
    id: 'foto',
    question: 'Foto seperti apa yang bisa dilampirkan?',
    answer: 'Gunakan foto JPG, PNG, atau WebP dengan ukuran maksimal 5 MB. Jika foto gagal diunggah, periksa koneksi dan ukuran file, lalu coba simpan kembali.',
  },
  {
    id: 'akun',
    question: 'Apa yang harus dilakukan jika saya tidak bisa masuk?',
    answer: 'Pastikan email dan kata sandi benar, lalu periksa koneksi internet. Jika pendaftaran meminta konfirmasi email, ikuti tautan konfirmasi terlebih dahulu. Gunakan Lupa kata sandi? bila perlu mengatur ulang kata sandi.',
  },
] as const;

export default function BantuanScreen() {
  const { session } = useAuth();
  const [openItem, setOpenItem] = useState<string | null>(FAQ_ITEMS[0].id);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(session ? '/profil' : '/masuk');
  };

  return (
    <SafeAreaView testID="bantuan-screen" style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer maxWidth={900} style={styles.topBarInner}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={goBack}
            style={styles.backButton}>
            <Text accessibilityElementsHidden style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PageContainer maxWidth={900} style={styles.content}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.icon}>
                <Text accessibilityElementsHidden style={styles.iconText}>?</Text>
              </View>
              <MonoLabel tone="pink">Pusat Bantuan</MonoLabel>
            </View>
            <Text accessibilityRole="header" style={styles.title}>Bantuan & FAQ</Text>
            <Text style={styles.description}>
              Temukan panduan singkat untuk memakai fitur TemuBalik.
            </Text>
          </View>

          <View style={styles.questions}>
            {FAQ_ITEMS.map((item, index) => {
              const expanded = openItem === item.id;
              return (
                <ZineCard
                  key={item.id}
                  tone={index % 2 === 0 ? 'blue' : 'pink'}
                  style={styles.questionCard}>
                  <Pressable
                    testID={`bantuan-item-${item.id}`}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    onPress={() => setOpenItem((current) => current === item.id ? null : item.id)}
                    style={({ pressed }) => [styles.questionButton, pressed && styles.pressed]}>
                    <View style={styles.questionNumber}>
                      <Text style={styles.questionNumberText}>{String(index + 1).padStart(2, '0')}</Text>
                    </View>
                    <Text style={styles.questionText}>{item.question}</Text>
                    <Text accessibilityElementsHidden style={styles.chevron}>{expanded ? '−' : '+'}</Text>
                  </Pressable>
                  {expanded ? (
                    <Text testID={`bantuan-jawaban-${item.id}`} style={styles.answer}>
                      {item.answer}
                    </Text>
                  ) : null}
                </ZineCard>
              );
            })}
          </View>

          <ZineCard tone="pink" style={styles.helpCard}>
            <View style={styles.helpCopy}>
              <Text style={styles.helpTitle}>Masih butuh bantuan?</Text>
              <Text style={styles.helpBody}>Kembali ke aplikasi dan coba langkah yang sesuai dengan kendalamu.</Text>
            </View>
            <AppButton
              title={session ? 'Ke Beranda' : 'Ke halaman masuk'}
              variant="outline"
              onPress={() => router.replace(session ? '/' : '/masuk')}
            />
          </ZineCard>
        </PageContainer>
      </ScrollView>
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
  scroll: { paddingBottom: 34 },
  content: { gap: 18, paddingTop: 18 },
  header: { gap: 7 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  icon: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.brandPinkSoft,
  },
  iconText: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 24,
    fontWeight: '800',
  },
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
  questions: { gap: 10 },
  questionCard: { overflow: 'hidden' },
  questionButton: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  pressed: { opacity: 0.82 },
  questionNumber: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
  },
  questionNumberText: {
    color: colors.brandPink,
    fontFamily: fontFamilies.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  questionText: {
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  chevron: {
    width: 22,
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 23,
    fontWeight: '800',
    textAlign: 'center',
  },
  answer: {
    paddingLeft: 63,
    paddingRight: 18,
    paddingBottom: 18,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  helpCard: { gap: 14, padding: 17 },
  helpCopy: { gap: 4 },
  helpTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '800',
  },
  helpBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
});
