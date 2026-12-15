import { useEffect } from 'react';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

import { BrandMark } from '@/components/navigation/BrandMark';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { PreferensiProvider } from '@/contexts/PreferensiContext';
import { colors } from '@/theme/colors';
import { fontFamilies, useAppFonts } from '@/theme/fonts';

if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync().catch(() => {});
}

function RootNavigator() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <BrandMark />
        <ActivityIndicator color={colors.brandBlue} />
        <Text accessibilityRole="status" style={styles.loadingText}>Memeriksa sesi akun…</Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={Boolean(session)} redirectTo="masuk">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="barang/[id]" />
        <Stack.Screen name="laporan/buat" />
        <Stack.Screen name="laporan/edit/[id]" />
        <Stack.Screen name="laporan/saya" />
        <Stack.Screen name="pengaturan" />
        <Stack.Screen name="pesan/index" />
        <Stack.Screen name="pesan/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!session} redirectTo="(tabs)">
        <Stack.Screen name="masuk" />
        <Stack.Screen name="daftar" />
        <Stack.Screen name="register" />
      </Stack.Protected>
      <Stack.Screen name="lupa-kata-sandi" />
      <Stack.Screen name="atur-ulang-kata-sandi" />
      <Stack.Screen name="bantuan" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useAppFonts();

  useEffect(() => {
    if (Platform.OS !== 'web' && (fontsLoaded || fontError)) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={DefaultTheme}>
      <AuthProvider>
        <PreferensiProvider>
          <RootNavigator />
        </PreferensiProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: colors.background,
  },
  loadingText: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '500',
  },
});
