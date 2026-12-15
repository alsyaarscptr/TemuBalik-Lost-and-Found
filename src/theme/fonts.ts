import { useFonts, type FontFamilyDefinition } from 'expo-font';

export const fontFamilies = {
  sans: 'PlusJakartaSans',
  mono: 'JetBrainsMono',
} as const;

const fontDefinitions: FontFamilyDefinition[] = [
  {
    fontFamily: fontFamilies.sans,
    fontDefinitions: [
      {
        path: require('@expo-google-fonts/plus-jakarta-sans/500Medium/PlusJakartaSans_500Medium.ttf'),
        weight: 500,
      },
      {
        path: require('@expo-google-fonts/plus-jakarta-sans/600SemiBold/PlusJakartaSans_600SemiBold.ttf'),
        weight: 600,
      },
      {
        path: require('@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf'),
        weight: 700,
      },
      {
        path: require('@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf'),
        weight: 800,
      },
    ],
  },
  {
    fontFamily: fontFamilies.mono,
    fontDefinitions: [
      {
        path: require('@expo-google-fonts/jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf'),
        weight: 500,
      },
      {
        path: require('@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf'),
        weight: 700,
      },
      {
        path: require('@expo-google-fonts/jetbrains-mono/800ExtraBold/JetBrainsMono_800ExtraBold.ttf'),
        weight: 800,
      },
    ],
  },
];

export function useAppFonts() {
  return useFonts(fontDefinitions);
}
