import { StyleSheet, Text, type TextProps, type TextStyle, type StyleProp } from 'react-native';

import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

type MonoLabelProps = Omit<TextProps, 'style'> & {
  tone?: 'ink' | 'muted' | 'blue' | 'pink' | 'white';
  uppercase?: boolean;
  style?: StyleProp<TextStyle>;
};

const tones = {
  ink: colors.ink,
  muted: colors.inkMuted,
  blue: colors.brandBlue,
  pink: colors.brandPink,
  white: colors.white,
} as const;

export function MonoLabel({
  tone = 'muted',
  uppercase = true,
  style,
  children,
  ...props
}: MonoLabelProps) {
  return (
    <Text {...props} style={[styles.label, { color: tones[tone] }, uppercase && styles.uppercase, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamilies.mono,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  uppercase: {
    textTransform: 'uppercase',
  },
});
