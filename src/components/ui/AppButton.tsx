import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

import { TactileButton } from '@/components/ui/TactileButton';

export type AppButtonVariant = 'primary' | 'accent' | 'danger' | 'success' | 'outline';

type AppButtonProps = {
  title: string;
  onPress?: PressableProps['onPress'];
  loading?: boolean;
  disabled?: boolean;
  variant?: AppButtonVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

export function AppButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  accessibilityLabel,
  testID,
}: AppButtonProps) {
  return (
    <TactileButton
      title={title}
      onPress={onPress}
      loading={loading}
      disabled={disabled}
      variant={variant}
      style={style}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    />
  );
}
