import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { Link, router, useLocalSearchParams } from 'expo-router';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { useAuth } from '@/contexts/AuthContext';
import { restorePasswordRecoverySession, updateRecoveredPassword } from '@/lib/password-recovery';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

type LinkStatus = 'checking' | 'checked' | 'error';

function clearRecoveryUrl() {
  if (typeof window !== 'undefined' && window.history) {
    window.history.replaceState(window.history.state, '', window.location.pathname);
    router.setParams({
      '#': undefined,
      code: undefined,
      type: undefined,
      access_token: undefined,
      refresh_token: undefined,
      error: undefined,
      error_code: undefined,
      error_description: undefined,
    });
  }
}

export default function AturUlangKataSandiScreen() {
  const linkingUrl = Linking.useLinkingURL();
  const params = useLocalSearchParams();
  const recoveryParams = new URLSearchParams();
  for (const key of ['code', 'type', 'access_token', 'refresh_token', 'error', 'error_code', 'error_description']) {
    if (typeof params[key] === 'string') recoveryParams.set(key, params[key]);
  }
  if (typeof params['#'] === 'string') {
    new URLSearchParams(params['#']).forEach((value, key) => recoveryParams.set(key, value));
  }
  const recoveryQuery = recoveryParams.toString();
  const { session, isLoading } = useAuth();
  const [linkStatus, setLinkStatus] = useState<LinkStatus>('checking');
  const [notice, setNotice] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const attempt = useRef<{ url: string | null; promise: Promise<boolean> } | null>(null);

  useEffect(() => {
    // Router owns web query/hash changes. Keep the result after clearing sensitive URL parameters.
    if (Platform.OS === 'web' && !recoveryQuery && attempt.current) return;
    const url = recoveryQuery
      ? `temubalik://atur-ulang-kata-sandi?${recoveryQuery}`
      : Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.href : linkingUrl;

    let isMounted = true;
    // Reuse the exchange if React runs the effect again while the link is being verified.
    if (!attempt.current || attempt.current.url !== url) {
      attempt.current = { url, promise: restorePasswordRecoverySession(url) };
    }

    attempt.current.promise
      .then((restored) => {
        if (!isMounted) return;
        if (restored) clearRecoveryUrl();
        setNotice('');
        setLinkStatus('checked');
      })
      .catch((error: unknown) => {
        if (!isMounted) return;
        clearRecoveryUrl();
        setNotice(error instanceof Error ? error.message : 'Tautan pemulihan gagal diverifikasi.');
        setLinkStatus('error');
      });

    return () => { isMounted = false; };
  }, [linkingUrl, recoveryQuery]);

  const isChecking = linkStatus === 'checking' || isLoading;
  const canUpdate = linkStatus === 'checked' && !isLoading && Boolean(session);
  const passwordsMatch = password === confirmPassword;

  const handleUpdatePassword = async () => {
    if (!canUpdate || isSubmitting || password.length < 6 || !passwordsMatch) return;

    setNotice('');
    setIsSubmitting(true);
    try {
      await updateRecoveredPassword(password);
      setPassword('');
      setConfirmPassword('');
      setIsSaved(true);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Kata sandi belum berhasil diperbarui.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="PULIHKAN AKUNMU"
      title={isSaved ? 'Kata sandi diperbarui' : 'Buat kata sandi baru'}
      description={isSaved
        ? 'Akses akunmu sudah dipulihkan. Simpan kata sandi baru ini di pengelola sandimu.'
        : 'Gunakan kata sandi baru untuk akun TemuBalik yang sama.'}
      artEyebrow="TEMUKAN · KEMBALIKAN · HUBUNGKAN"
      artTitle={'Akunmu kembali,\nsiap membantu lagi.'}
      artCaption="Laporan dan informasi akunmu tetap terhubung dengan akun yang sama."
      footer={
        <Link href="/masuk" asChild>
          <Pressable accessibilityRole="link" style={styles.backLink}>
            <Text style={styles.link}>Kembali ke masuk</Text>
          </Pressable>
        </Link>
      }>
      <View style={styles.fields}>
        {isSaved ? (
          <AppButton title="Lanjut ke Beranda" variant="accent" onPress={() => router.replace('/')} />
        ) : isChecking ? (
          <View style={styles.checking}>
            <ActivityIndicator color={colors.brandBlue} />
            <Text style={styles.notice}>Memeriksa tautan pemulihan…</Text>
          </View>
        ) : canUpdate ? (
          <>
            <AppInput
              label="Kata sandi baru"
              value={password}
              onChangeText={setPassword}
              placeholder="Minimal 6 karakter"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!isSubmitting}
            />
            <AppInput
              label="Ulangi kata sandi baru"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Ketik ulang kata sandi baru"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!isSubmitting}
              error={confirmPassword && !passwordsMatch ? 'Kata sandi belum sama.' : undefined}
            />
            <AppButton
              title="Simpan kata sandi baru"
              variant="accent"
              disabled={password.length < 6 || !confirmPassword || !passwordsMatch}
              loading={isSubmitting}
              onPress={handleUpdatePassword}
            />
          </>
        ) : (
          <>
            {linkStatus !== 'error' ? (
              <Text style={styles.notice}>
                Buka halaman ini melalui tautan pemulihan dari email untuk membuat kata sandi baru.
              </Text>
            ) : null}
            <AppButton
              title="Minta tautan pemulihan baru"
              variant="accent"
              onPress={() => router.replace('/lupa-kata-sandi')}
            />
          </>
        )}
        {notice ? <Text accessibilityRole="alert" style={styles.error}>{notice}</Text> : null}
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 16, marginTop: 8 },
  checking: { alignItems: 'center', gap: 12, paddingVertical: 16 },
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
