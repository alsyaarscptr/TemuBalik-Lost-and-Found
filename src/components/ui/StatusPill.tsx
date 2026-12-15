import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii } from '@/theme/layout';

export type StatusPillTone =
  | 'lost'
  | 'found'
  | 'done'
  | 'neutral'
  | 'lostSolid'
  | 'foundSolid'
  | 'doneSolid';

type StatusPillProps = {
  label: string;
  tone?: StatusPillTone;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const tones: Record<StatusPillTone, { backgroundColor: string; borderColor: string; color: string }> = {
  lost: { backgroundColor: colors.brandPinkSoft, borderColor: colors.brandPink, color: colors.brandPinkDark },
  found: { backgroundColor: colors.brandBlueSoft, borderColor: colors.brandBlue, color: colors.brandBlueDark },
  done: { backgroundColor: colors.emeraldSoft, borderColor: colors.emerald, color: colors.emerald },
  neutral: { backgroundColor: colors.surfaceTint, borderColor: colors.border, color: colors.inkMuted },
  lostSolid: { backgroundColor: colors.brandPink, borderColor: colors.inkBorder, color: colors.white },
  foundSolid: { backgroundColor: colors.brandBlue, borderColor: colors.inkBorder, color: colors.white },
  doneSolid: { backgroundColor: colors.emerald, borderColor: colors.inkBorder, color: colors.white },
};

export function StatusPill({ label, tone = 'neutral', style, testID }: StatusPillProps) {
  const palette = tones[tone];

  return (
    <View
      testID={testID}
      style={[
        styles.pill,
        { backgroundColor: palette.backgroundColor, borderColor: palette.borderColor },
        style,
      ]}>
      <Text style={[styles.label, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderRadius: radii.pill,
  },
  label: {
    fontFamily: fontFamilies.mono,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
