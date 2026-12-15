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

export default function DaftarScreen() {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const submitting = useRef(false);
  const emailInput = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmInput = useRef<ComponentRef<typeof TextInput>>(null);
  const { signUp } = useAuth();

  const handleSignUp = async () => {
    if (submitting.current || confirmationSent || !isSupabaseConfigured || !nama.trim()
      || !email.trim() || password.length < 6 || password !== confirmPassword) return;
    if (!isValidEmail(email)) {
      setNotice('Masukkan alamat email yang valid.');
      return;
    }

    submitting.current = true;
    setNotice('');
    setIsSubmitting(true);
    try {
      const result = await signUp(nama, email.trim(), password);
      if (result.requiresEmailConfirmation) {
        setNotice('Akun berhasil dibuat. Periksa email untuk mengonfirmasi akun sebelum masuk.');
        setPassword('');
        setConfirmPassword('');
        setConfirmationSent(true);
      } else {
        router.replace('/');
      }
    } catch (error) {
      setNotice(getAuthErrorMessage(error, 'Pendaftaran gagal. Silakan coba lagi.'));
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="MULAI PERJALANANMU"
      title="Gabung TemuBalik"
      description="Buat akun dan bantu barang kembali ke pemiliknya."
      artEyebrow="SEBUAH KOMUNITAS YANG PEDULI"
      artTitle={'Satu akun,\nbanyak kebaikan.'}
      artCaption="Temukan, laporkan, dan hubungkan kembali barang dengan orang yang mencarinya."
      footer={
        <View style={styles.footer}>
          <Text style={styles.footerText}>Sudah punya akun?</Text>
          <Link href="/masuk" asChild>
            <Pressable accessibilityRole="link">
              <Text style={styles.link}>Masuk</Text>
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
        {confirmationSent ? (
          <>
            <Text accessibilityRole="status" style={styles.notice}>{notice}</Text>
            <AppButton title="Kembali ke masuk" variant="accent" onPress={() => router.replace('/masuk')} />
          </>
        ) : (
          <>
            <AppInput label="Nama lengkap" value={nama} onChangeText={setNama} placeholder="Nama kamu" autoComplete="name" editable={!isSubmitting} returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => emailInput.current?.focus()} />
            <AppInput
              ref={emailInput}
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="nama@email.com"
              keyboardType="email-address"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordInput.current?.focus()}
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              editable={!isSubmitting}
            />
            <AppInput
              ref={passwordInput}
              label="Kata sandi"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => confirmInput.current?.focus()}
              value={password}
              onChangeText={setPassword}
              placeholder="Minimal 6 karakter"
              secureTextEntry
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
            />
            <AppInput
              ref={confirmInput}
              label="Ulangi kata sandi"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Ketik ulang kata sandi"
              secureTextEntry
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
              returnKeyType="go"
              onSubmitEditing={handleSignUp}
              error={confirmPassword && password !== confirmPassword ? 'Kata sandi belum sama.' : undefined}
            />
            <AppButton
              title="Buat akun TemuBalik"
              variant="accent"
              disabled={!isSupabaseConfigured || !nama.trim() || !email.trim() || password.length < 6 || password !== confirmPassword}
              loading={isSubmitting}
              onPress={handleSignUp}
            />
            {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
          </>
        )}
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 13, marginTop: 7 },
  notice: { color: colors.brandPinkDark, fontFamily: fontFamilies.sans, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  configNotice: { color: colors.inkMuted, fontFamily: fontFamilies.sans, fontSize: 12, lineHeight: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 8 },
  footerText: { color: colors.inkMuted, fontFamily: fontFamilies.sans, fontSize: 13 },
  link: { color: colors.brandPink, fontFamily: fontFamilies.sans, fontSize: 13, fontWeight: '800' },
});
