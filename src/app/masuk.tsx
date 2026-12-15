import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { useAuth } from '@/contexts/AuthContext';
import { getAuthErrorMessage, isValidEmail } from '@/lib/auth-feedback';
import { isSupabaseConfigured } from '@/lib/supabase';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

export default function MasukScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const { signIn } = useAuth();

  const handleSignIn = async () => {
    if (submitting.current || !isSupabaseConfigured || !email.trim() || !password) return;
    if (!isValidEmail(email)) {
      setNotice('Masukkan alamat email yang valid.');
      return;
    }

    submitting.current = true;
    setNotice('');
    setIsSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (error) {
      setNotice(getAuthErrorMessage(error, 'Gagal masuk. Silakan coba lagi.'));
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="SENANG MELIHATMU LAGI"
      title="Masuk ke TemuBalik"
      description="Masuk untuk melihat dan mengelola laporan barang."
      artEyebrow="TEMUKAN · KEMBALIKAN · HUBUNGKAN"
      artTitle={'Yang hilang,\nbisa ditemukan.'}
      artCaption="Setiap laporan kecil bisa menjadi awal dari cerita barang yang kembali pulang."
      footer={
        <View style={styles.footer}>
          <Text style={styles.footerText}>Belum punya akun?</Text>
          <Link href="/register" asChild>
            <Pressable accessibilityRole="link">
              <Text style={styles.link}>Daftar sekarang</Text>
            </Pressable>
          </Link>
        </View>
      }>
      <View style={styles.fields}>
        {!isSupabaseConfigured ? (
          <Text style={styles.configNotice}>
            Autentikasi belum aktif. Tambahkan URL proyek dan publishable key Supabase di .env.local.
          </Text>
        ) : null}
        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="nama@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          editable={!isSubmitting}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
        />
        <AppInput
          ref={passwordInput}
          label="Kata sandi"
          value={password}
          onChangeText={setPassword}
          placeholder="Masukkan kata sandi"
          secureTextEntry
          autoComplete="password"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          returnKeyType="go"
          onSubmitEditing={handleSignIn}
        />
        <AppButton
          title="Masuk ke akun"
          variant="accent"
          disabled={!isSupabaseConfigured || !email.trim() || !password}
          loading={isSubmitting}
          onPress={handleSignIn}
        />
        {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
        <Link href={{ pathname: '/lupa-kata-sandi', params: { email: email.trim() } }} asChild>
          <Pressable accessibilityRole="link" style={styles.recoveryLink}>
            <Text style={styles.link}>Lupa kata sandi?</Text>
          </Pressable>
        </Link>
        <Link href="/bantuan" asChild>
          <Pressable accessibilityRole="link" style={styles.helpLink}>
            <Text style={styles.helpLinkText}>Bantuan & FAQ</Text>
          </Pressable>
        </Link>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 16, marginTop: 8 },
  notice: { color: colors.brandPinkDark, fontFamily: fontFamilies.sans, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  configNotice: { color: colors.inkMuted, fontFamily: fontFamilies.sans, fontSize: 12, lineHeight: 18 },
  recoveryLink: { alignSelf: 'center', paddingVertical: 10 },
  helpLink: { alignSelf: 'center', minHeight: 40, justifyContent: 'center', paddingHorizontal: 12 },
  helpLinkText: { color: colors.brandBlueDark, fontFamily: fontFamilies.sans, fontSize: 13, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 8 },
  footerText: { color: colors.inkMuted, fontFamily: fontFamilies.sans, fontSize: 13 },
  link: { color: colors.brandPink, fontFamily: fontFamilies.sans, fontSize: 13, fontWeight: '800' },
});
