import { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/theme/colors';

type DotGridBackgroundProps = {
  color?: string;
  size?: number;
  dotRadius?: number;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
};

export function DotGridBackground({
  color = colors.brandBlue,
  size = 18,
  dotRadius = 1.35,
  opacity = 0.22,
  style,
}: DotGridBackgroundProps) {
  const rawId = useId();
  const patternId = `dot-grid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const center = dotRadius + 1;

  return (
    <View pointerEvents="none" style={[styles.layer, { opacity }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={patternId} width={size} height={size} patternUnits="userSpaceOnUse">
            <Circle cx={center} cy={center} r={dotRadius} fill={color} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
});
