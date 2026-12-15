import { useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { zineShadow } from '@/theme/layout';

type ProfilAvatarProps = {
  nama: string;
  avatarUrl?: string | null;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function getInisial(nama: string) {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'TB';
  return parts.slice(0, 2).map((part) => part.charAt(0).toLocaleUpperCase()).join('');
}

export function ProfilAvatar({ nama, avatarUrl, size = 56, style }: ProfilAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const validUrl = avatarUrl && /^https?:\/\//i.test(avatarUrl) ? avatarUrl : null;
  const showImage = Boolean(validUrl && validUrl !== failedUrl);

  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius: size / 2 }, style]}>
      {showImage ? (
        <Image
          source={{ uri: validUrl! }}
          accessibilityLabel={`Avatar ${nama}`}
          contentFit="cover"
          style={styles.image}
          recyclingKey={validUrl}
          onError={() => setFailedUrl(validUrl)}
        />
      ) : (
        <Text style={[styles.initial, { fontSize: Math.max(14, size * 0.32) }]}>
          {getInisial(nama)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.brandBlueSoft,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    ...zineShadow('blue', 'sm'),
  },
  image: { width: '100%', height: '100%' },
  initial: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontWeight: '800',
  },
});
