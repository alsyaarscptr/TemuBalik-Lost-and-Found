import type { TextStyle } from 'react-native';

import { fontFamilies } from '@/theme/fonts';

export const typography = {
  display: {
    fontFamily: fontFamilies.sans,
    fontSize: 36,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  h1: {
    fontFamily: fontFamilies.sans,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: fontFamilies.sans,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  h3: {
    fontFamily: fontFamilies.sans,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  bodyStrong: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
  },
  caption: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  label: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  mono: {
    fontFamily: fontFamilies.mono,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  monoStrong: {
    fontFamily: fontFamilies.mono,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
} satisfies Record<string, TextStyle>;
