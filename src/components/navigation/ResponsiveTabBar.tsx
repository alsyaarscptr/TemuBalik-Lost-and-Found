import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Tabs, router } from 'expo-router';

import { BrandMark } from '@/components/navigation/BrandMark';
import { PageContainer } from '@/components/ui/PageContainer';
import { TactileButton } from '@/components/ui/TactileButton';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { isDesktopWidth, radii, zineShadow } from '@/theme/layout';

type AppTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_META: Record<string, { label: string; accessibilityLabel: string; icon: string }> = {
  index: { label: 'Beranda', accessibilityLabel: 'Beranda', icon: '⌂' },
  hilang: { label: 'Hilang', accessibilityLabel: 'Barang Hilang', icon: '?' },
  ditemukan: { label: 'Ditemukan', accessibilityLabel: 'Barang Ditemukan', icon: '✓' },
  profil: { label: 'Profil', accessibilityLabel: 'Profil', icon: '◎' },
};

function useTabMeta(props: AppTabBarProps) {
  return props.state.routes.map((route) => {
    const options = props.descriptors[route.key]?.options;
    const meta = TAB_META[route.name] ?? {
      label: typeof options?.title === 'string' ? options.title : route.name,
      accessibilityLabel:
        options?.tabBarAccessibilityLabel ??
        (typeof options?.title === 'string' ? options.title : route.name),
      icon: '•',
    };
    return { route, meta };
  });
}

function DesktopHeader(props: AppTabBarProps) {
  const tabs = useTabMeta(props);

  return (
    <View testID="desktop-tab-bar" style={[styles.header, { paddingTop: Math.max(props.insets.top, 12) }]}>
      <PageContainer style={styles.headerInner}>
        <BrandMark />
        <View accessibilityRole="tablist" style={styles.desktopNav}>
          {tabs.map(({ route, meta }, index) => {
            const focused = props.state.index === index;
            return (
              <Pressable
                key={route.key}
                testID={`tab-${route.name}`}
                accessibilityRole="tab"
                accessibilityLabel={meta.accessibilityLabel}
                accessibilityState={{ selected: focused }}
                onPress={() => props.navigateToTab(route.key)}
                style={[styles.desktopNavItem, focused && styles.desktopNavItemActive]}>
                <Text style={[styles.desktopNavText, focused && styles.desktopNavTextActive]}>
                  {meta.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <TactileButton
          title="+ Lapor"
          variant="accent"
          accessibilityLabel="Buat laporan baru"
          onPress={() => router.push('/laporan/buat')}
          style={styles.desktopReportButton}
        />
      </PageContainer>
    </View>
  );
}

function MobileBar(props: AppTabBarProps) {
  const tabs = useTabMeta(props);
  const left = tabs.slice(0, 2);
  const right = tabs.slice(2);

  const renderTab = ({ route, meta }: (typeof tabs)[number]) => {
    const focused = props.state.index === tabs.findIndex((item) => item.route.key === route.key);
    const color = focused ? colors.brandBlue : colors.inkMuted;

    return (
      <Pressable
        key={route.key}
        testID={`tab-${route.name}`}
        accessibilityRole="tab"
        accessibilityLabel={meta.accessibilityLabel}
        accessibilityState={{ selected: focused }}
        onPress={() => props.navigateToTab(route.key)}
        style={styles.mobileTab}>
        <Text style={[styles.mobileIcon, { color }]}>{meta.icon}</Text>
        <Text style={[styles.mobileLabel, { color }, focused && styles.mobileLabelActive]}>
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View testID="mobile-tab-bar" style={[styles.mobileBar, { paddingBottom: Math.max(props.insets.bottom, 8) }]}>
      {left.map(renderTab)}
      <View style={styles.reportSlot}>
        <TactileButton
          title="+ Lapor"
          variant="accent"
          accessibilityLabel="Buat laporan baru"
          onPress={() => router.push('/laporan/buat')}
          style={styles.mobileReportButton}
        />
      </View>
      {right.map(renderTab)}
    </View>
  );
}

export function ResponsiveTabBar(props: AppTabBarProps) {
  const { width } = useWindowDimensions();
  return isDesktopWidth(width) ? <DesktopHeader {...props} /> : <MobileBar {...props} />;
}

const styles = StyleSheet.create({
  header: {
    zIndex: 20,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    backgroundColor: colors.surface,
  },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
  },
  desktopNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexShrink: 1,
  },
  desktopNavItem: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: radii.sm,
  },
  desktopNavItemActive: {
    borderColor: colors.inkBorder,
    backgroundColor: colors.brandBlueSoft,
    ...zineShadow('blue', 'sm'),
  },
  desktopNavText: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '700',
  },
  desktopNavTextActive: {
    color: colors.brandBlueDark,
    fontWeight: '800',
  },
  desktopReportButton: {
    minHeight: 42,
    paddingHorizontal: 13,
  },
  mobileBar: {
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 8,
    paddingHorizontal: 8,
    gap: 2,
    borderTopWidth: 2,
    borderTopColor: colors.inkBorder,
    backgroundColor: colors.surface,
  },
  mobileTab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  mobileIcon: {
    fontFamily: fontFamilies.sans,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '800',
  },
  mobileLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '600',
  },
  mobileLabelActive: { fontWeight: '800' },
  reportSlot: {
    width: 88,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    zIndex: 2,
  },
  mobileReportButton: {
    width: 88,
    minHeight: 46,
    paddingHorizontal: 6,
  },
});
