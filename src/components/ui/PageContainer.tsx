import type { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { contentWidths, pageGutter } from '@/theme/layout';

type PageContainerProps = {
  children: ReactNode;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
};

export function PageContainer({ children, maxWidth = contentWidths.page, style }: PageContainerProps) {
  const { width } = useWindowDimensions();

  return (
    <View style={[styles.container, { maxWidth, paddingHorizontal: pageGutter(width) }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
});
