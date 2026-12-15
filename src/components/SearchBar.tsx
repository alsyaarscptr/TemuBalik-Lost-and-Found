import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppInput } from '@/components/ui/AppInput';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit?: () => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
};

export function SearchBar({
  value, onChangeText, onSubmit, label = 'Cari nama barang',
  placeholder = 'Contoh: dompet, kunci, atau buku', disabled = false,
}: SearchBarProps) {
  return (
    <View style={styles.container}>
      <AppInput
        label={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        editable={!disabled}
        onSubmitEditing={onSubmit}
        containerStyle={styles.input}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          disabled={disabled}
          onPress={() => onChangeText('')}
          style={styles.clear}>
          <Text style={styles.clearText}>Hapus</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: { flex: 1, minWidth: 0 },
  clear: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 10 },
  clearText: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
});
