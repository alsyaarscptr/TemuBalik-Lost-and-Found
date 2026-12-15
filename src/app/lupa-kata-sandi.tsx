import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { requestPasswordReset } from '@/lib/password-recovery';
import { isSupabaseConfigured } from '@/lib/supabase';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

export default function LupaKataSandiScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleRequestReset = async () => {
    if (!emailIsValid || isSubmitting || isSent) return;

    setNotice('');
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setIsSent(true);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Tautan belum berhasil dikirim. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="PULIHKAN AKUNMU"
      title="Lupa kata sandi?"
      description="Masukkan email akun TemuBalik untuk meminta tautan pengaturan ulang kata sandi."
      artEyebrow="TEMUKAN · KEMBALIKAN · HUBUNGKAN"
      artTitle={'Kembali masuk,\nlanjut membantu.'}
      artCaption="Pulihkan akses ke akunmu dan lanjutkan mencari barang yang hilang."
      footer={
        <Link href="/masuk" asChild>
          <Pressable accessibilityRole="link" style={styles.backLink}>
            <Text style={styles.link}>Kembali ke masuk</Text>
          </Pressable>
        </Link>
      }>
      <View style={styles.fields}>
        <AppInput
          label="Email akun"
          value={email}
          onChangeText={setEmail}
          placeholder="nama@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          editable={!isSubmitting && !isSent}
        />
        <AppButton
          title={isSent ? 'Permintaan sudah dikirim' : 'Kirim tautan pemulihan'}
          variant="accent"
          disabled={!isSupabaseConfigured || !emailIsValid || isSent}
          loading={isSubmitting}
          onPress={handleRequestReset}
        />
        {isSent ? (
          <Text accessibilityLiveRegion="polite" style={styles.notice}>
            Jika email tersebut terdaftar, tautan pemulihan akan dikirim ke kotak masukmu. Periksa juga
            folder Spam, lalu buka tautan terbaru untuk membuat kata sandi baru.
          </Text>
        ) : null}
        {notice ? <Text accessibilityRole="alert" style={styles.error}>{notice}</Text> : null}
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 16, marginTop: 8 },
  notice: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  error: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
  backLink: { alignSelf: 'center', paddingVertical: 10 },
  link: {
    color: colors.brandPink,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '800',
  },
});
