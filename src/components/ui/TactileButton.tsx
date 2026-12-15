import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { controlSizes, radii, zineShadow } from '@/theme/layout';

type TactileButtonVariant = 'primary' | 'accent' | 'success' | 'danger' | 'outline' | 'ghost';

type TactileButtonProps = {
  title: string;
  onPress?: PressableProps['onPress'];
  loading?: boolean;
  disabled?: boolean;
  variant?: TactileButtonVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

const variantStyles: Record<TactileButtonVariant, ViewStyle> = {
  primary: { backgroundColor: colors.brandBlue },
  accent: { backgroundColor: colors.brandPink },
  success: { backgroundColor: colors.brandBlue },
  danger: { backgroundColor: colors.brandPink },
  outline: { backgroundColor: colors.surface },
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
};

const variantTextColors: Record<TactileButtonVariant, string> = {
  primary: colors.white,
  accent: colors.white,
  success: colors.white,
  danger: colors.white,
  outline: colors.ink,
  ghost: colors.skyDeep,
};

export function TactileButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  accessibilityLabel,
  testID,
}: TactileButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyles[variant],
        variant !== 'ghost' && zineShadow('ink', 'sm'),
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={isDisabled ? colors.inkMuted : variantTextColors[variant]} size="small" />
      ) : (
        <Text style={[styles.title, { color: isDisabled ? colors.inkMuted : variantTextColors[variant] }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: controlSizes.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
  },
  title: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  disabled: {
    borderColor: colors.border,
    backgroundColor: colors.surfaceTint,
    shadowOpacity: 0,
    elevation: 0,
  },
  pressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
});
