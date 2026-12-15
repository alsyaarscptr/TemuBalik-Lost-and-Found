import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';

import { ResponsiveTabBar } from '@/components/navigation/ResponsiveTabBar';
import { colors } from '@/theme/colors';
import { isDesktopWidth } from '@/theme/layout';

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const desktop = isDesktopWidth(width);

  return (
    <Tabs
      tabBar={(props) => <ResponsiveTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarPosition: desktop ? 'top' : 'bottom',
        tabBarHideOnKeyboard: !desktop,
        sceneStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Beranda', tabBarAccessibilityLabel: 'Beranda' }}
      />
      <Tabs.Screen
        name="hilang"
        options={{ title: 'Hilang', tabBarAccessibilityLabel: 'Barang Hilang' }}
      />
      <Tabs.Screen
        name="ditemukan"
        options={{ title: 'Ditemukan', tabBarAccessibilityLabel: 'Barang Ditemukan' }}
      />
      <Tabs.Screen
        name="profil"
        options={{ title: 'Profil', tabBarAccessibilityLabel: 'Profil' }}
      />
    </Tabs>
  );
}
