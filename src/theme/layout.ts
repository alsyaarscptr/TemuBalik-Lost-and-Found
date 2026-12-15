import type { ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

export const breakpoints = {
  tablet: 600,
  desktop: 1024,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const controlSizes = {
  sm: 40,
  md: 48,
  lg: 54,
} as const;

export const contentWidths = {
  page: 1200,
  list: 1200,
  form: 760,
  auth: 1120,
} as const;

export function pageGutter(width: number) {
  if (width >= breakpoints.desktop) return 32;
  if (width >= breakpoints.tablet) return 24;
  return 16;
}

export function isDesktopWidth(width: number) {
  return width >= breakpoints.desktop;
}

export function isTabletWidth(width: number) {
  return width >= breakpoints.tablet && width < breakpoints.desktop;
}

export function zineShadow(
  tone: 'blue' | 'pink' | 'ink' = 'blue',
  size: 'sm' | 'md' | 'lg' = 'md',
): ViewStyle {
  const shadowColor =
    tone === 'pink' ? colors.brandPink : tone === 'ink' ? colors.inkBorder : colors.brandBlue;
  const offset = size === 'sm' ? 3 : size === 'lg' ? 6 : 4;

  return {
    shadowColor,
    shadowOffset: { width: offset, height: offset },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: size === 'lg' ? 8 : 4,
  };
}
