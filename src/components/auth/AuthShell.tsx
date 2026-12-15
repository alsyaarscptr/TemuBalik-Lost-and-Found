import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { DotGridBackground } from '@/components/ui/DotGridBackground';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  artEyebrow: string;
  artTitle: string;
  artCaption: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  description,
  artEyebrow,
  artTitle,
  artCaption,
  children,
  footer,
}: AuthShellProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={[styles.page, isWide && styles.pageWide]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <View style={[styles.shell, isWide && styles.shellWide]}>
            <View style={[styles.artPanel, isWide && styles.artPanelWide]}>
              <DotGridBackground color={colors.white} opacity={0.28} />
              <View style={[styles.artContent, isWide && styles.artContentWide]}>
                <BrandMark light />

                <View style={styles.artCopy}>
                  <MonoLabel tone="white" style={styles.artEyebrow}>{artEyebrow}</MonoLabel>
                  <Text style={[styles.artTitle, isWide && styles.artTitleWide]}>{artTitle}</Text>
                  <Text style={[styles.artCaption, isWide && styles.artCaptionWide]}>{artCaption}</Text>
                </View>

                {isWide ? (
                  <View style={styles.floatingCard}>
                    <View style={styles.itemGlyph}>
                      <Text style={styles.itemGlyphText}>✦</Text>
                    </View>
                    <View style={styles.itemCopy}>
                      <Text style={styles.itemTitle}>Dompet cokelat</Text>
                      <Text style={styles.itemMeta}>Ditemukan · 2 menit lalu</Text>
                    </View>
                    <View style={styles.checkBadge}>
                      <Text style={styles.checkBadgeText}>✓</Text>
                    </View>
                  </View>
                ) : null}

                <View style={styles.kindnessPill}>
                  <MonoLabel tone="white" style={styles.kindnessText}>Kebaikan kecil, arti besar</MonoLabel>
                </View>
              </View>
            </View>

            <View style={[styles.formPanel, isWide && styles.formPanelWide]}>
              <View style={styles.formEyebrowRow}>
                <View style={styles.pinkDot} />
                <MonoLabel tone="pink" style={styles.formEyebrow}>{eyebrow}</MonoLabel>
              </View>
              <Text accessibilityRole="header" style={styles.formTitle}>{title}</Text>
              <Text style={styles.formDescription}>{description}</Text>
              <View style={styles.pinkRule} />
              {children}
              {footer}
              <Text style={styles.privacyNote}>TemuBalik · Saling bantu menemukan kembali</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: { flex: 1 },
  page: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 14,
  },
  pageWide: { padding: 32 },
  shell: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    ...zineShadow('blue', 'lg'),
  },
  shellWide: {
    minHeight: 680,
    flexDirection: 'row',
  },
  artPanel: {
    minHeight: 260,
    overflow: 'hidden',
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    backgroundColor: colors.brandBlue,
  },
  artPanelWide: {
    flex: 1.02,
    minHeight: 680,
    borderBottomWidth: 0,
  },
  artContent: {
    flex: 1,
    minHeight: 260,
    padding: 22,
    paddingBottom: 52,
    justifyContent: 'flex-start',
    gap: 18,
  },
  artContentWide: {
    minHeight: 680,
    padding: 28,
    justifyContent: 'space-between',
  },
  artCopy: { gap: 8 },
  artEyebrow: { fontSize: 9, lineHeight: 12, letterSpacing: 1.5 },
  artTitle: {
    maxWidth: 520,
    color: colors.white,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  artTitleWide: {
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -0.9,
  },
  artCaption: {
    maxWidth: 480,
    color: colors.brandBlueSoft,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  artCaptionWide: { fontSize: 14, lineHeight: 22 },
  floatingCard: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    ...zineShadow('pink', 'sm'),
  },
  itemGlyph: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
    backgroundColor: colors.brandPinkSoft,
  },
  itemGlyphText: {
    color: colors.brandPink,
    fontFamily: fontFamilies.sans,
    fontSize: 19,
    fontWeight: '800',
  },
  itemCopy: { gap: 2 },
  itemTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  itemMeta: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '500',
  },
  checkBadge: {
    width: 22,
    height: 22,
    marginLeft: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.emeraldSoft,
  },
  checkBadgeText: {
    color: colors.emerald,
    fontSize: 13,
    fontWeight: '900',
  },
  kindnessPill: {
    position: 'absolute',
    right: 18,
    bottom: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.pill,
    backgroundColor: colors.brandPink,
    transform: [{ rotate: '4deg' }],
  },
  kindnessText: { fontSize: 9, lineHeight: 10, letterSpacing: 0.4 },
  formPanel: {
    padding: 22,
    gap: 10,
    backgroundColor: colors.surface,
  },
  formPanelWide: {
    flex: 0.98,
    justifyContent: 'center',
    paddingHorizontal: 48,
    paddingVertical: 38,
    borderLeftWidth: 2,
    borderLeftColor: colors.inkBorder,
  },
  formEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pinkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brandPink,
  },
  formEyebrow: { fontSize: 9, lineHeight: 12, letterSpacing: 1.4 },
  formTitle: {
    marginTop: 4,
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  formDescription: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  pinkRule: {
    width: 44,
    height: 4,
    marginTop: 2,
    marginBottom: 2,
    borderRadius: 3,
    backgroundColor: colors.brandPink,
  },
  privacyNote: {
    marginTop: 8,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
});
