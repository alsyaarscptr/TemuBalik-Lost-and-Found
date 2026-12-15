import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { radii, zineShadow } from '@/theme/layout';

type ZineCardProps = {
  children: ReactNode;
  tone?: 'blue' | 'pink' | 'ink';
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function ZineCard({
  children,
  tone = 'blue',
  onPress,
  accessibilityLabel,
  style,
  testID,
}: ZineCardProps) {
  const cardStyle = [styles.card, zineShadow(tone), style];

  if (!onPress) {
    return (
      <View testID={testID} style={cardStyle}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
});
