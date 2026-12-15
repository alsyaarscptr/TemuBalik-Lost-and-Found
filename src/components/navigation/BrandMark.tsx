import { StyleSheet, Text, View } from 'react-native';

import { MonoLabel } from '@/components/ui/MonoLabel';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';

type BrandMarkProps = {
  light?: boolean;
};

export function BrandMark({ light = false }: BrandMarkProps) {
  return (
    <View style={styles.row} accessibilityRole="header">
      <View style={[styles.mark, light && styles.markLight]}>
        <Text style={[styles.markText, light && styles.markTextLight]}>TB</Text>
      </View>
      <View style={styles.copy}>
        <Text style={[styles.name, light && styles.nameLight]}>TemuBalik</Text>
        <MonoLabel tone={light ? 'white' : 'muted'} style={styles.edition}>Campus Edition</MonoLabel>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.sm,
    backgroundColor: colors.brandBlue,
    ...zineShadow('pink', 'sm'),
  },
  markLight: { backgroundColor: colors.white },
  markText: {
    color: colors.white,
    fontFamily: fontFamilies.mono,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  markTextLight: { color: colors.brandBlueDark },
  copy: { gap: 1 },
  name: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  nameLight: { color: colors.white },
  edition: { fontSize: 9, lineHeight: 12, letterSpacing: 1.1 },
});
