import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii } from '@/theme/layout';

type AppInputProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function AppInput({
  label,
  error,
  containerStyle,
  inputStyle,
  accessibilityLabel,
  placeholderTextColor = colors.muted,
  onFocus,
  onBlur,
  ...inputProps
}: AppInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel ?? label}
        placeholderTextColor={placeholderTextColor}
        selectionColor={colors.brandBlue}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...inputProps}
        style={[
          styles.input,
          focused && styles.inputFocused,
          error ? styles.inputError : undefined,
          inputStyle,
        ]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
  },
  label: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceTint,
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '500',
  },
  inputFocused: {
    borderColor: colors.brandBlue,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.brandPink,
  },
  error: {
    color: colors.brandPink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
  },
});
