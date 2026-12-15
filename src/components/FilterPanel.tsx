import { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { FILTER_LAPORAN_AWAL, KATEGORI_LAPORAN } from '@/constants/laporan';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';
import type { FilterLaporan, StatusLaporan } from '@/types/laporan';

type FilterPanelProps = {
  visible: boolean;
  value: FilterLaporan;
  onApply: (filter: FilterLaporan) => void;
  onClose: () => void;
  categories?: readonly string[];
};

const statusOptions: { label: string; value: StatusLaporan | null }[] = [
  { label: 'Semua status', value: null },
  { label: 'Aktif', value: 'aktif' },
  { label: 'Selesai', value: 'selesai' },
];

function FilterContent({ value, onApply, onClose, categories = KATEGORI_LAPORAN }: Omit<FilterPanelProps, 'visible'>) {
  const [draft, setDraft] = useState<FilterLaporan>(value);
  const insets = useSafeAreaInsets();
  const categoryOptions = [...new Set([...categories, ...(value.kategori ? [value.kategori] : [])])];

  return (
    <View style={styles.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel="Tutup filter" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={[styles.panel, { paddingBottom: Math.max(20, insets.bottom) }]}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>Filter barang</Text>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
            <Text style={styles.link}>Batal</Text>
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.fields}>
          <Text style={styles.label}>Kategori</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Kategori" style={styles.options}>
            {[null, ...categoryOptions].map((category) => (
              <Pressable
                key={category ?? 'semua'}
                accessibilityRole="radio"
                aria-checked={draft.kategori === category}
                onPress={() => setDraft((current) => ({ ...current, kategori: category }))}
                style={[styles.chip, draft.kategori === category && styles.selected]}>
                <Text style={[styles.chipText, draft.kategori === category && styles.selectedText]}>
                  {category ?? 'Semua kategori'}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.label}>Status laporan</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Status laporan" style={styles.options}>
            {statusOptions.map((option) => (
              <Pressable
                key={option.label}
                accessibilityRole="radio"
                aria-checked={draft.status === option.value}
                onPress={() => setDraft((current) => ({ ...current, status: option.value }))}
                style={[styles.chip, draft.status === option.value && styles.selected]}>
                <Text style={[styles.chipText, draft.status === option.value && styles.selectedText]}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
        <View style={styles.actions}>
          <AppButton title="Reset filter" variant="outline" onPress={() => setDraft({ ...FILTER_LAPORAN_AWAL })} style={styles.button} />
          <AppButton title="Terapkan filter" onPress={() => { onApply(draft); onClose(); }} style={styles.button} />
        </View>
      </View>
    </View>
  );
}

export function FilterPanel({ visible, ...props }: FilterPanelProps) {
  return (
    <Modal
      visible={visible}
      transparent
      accessibilityLabel="Filter barang"
      animationType={Platform.OS === 'web' ? 'none' : 'fade'}
      onRequestClose={props.onClose}>
      {visible ? <FilterContent {...props} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(15,23,42,0.58)',
  },
  panel: {
    width: '100%',
    maxWidth: 620,
    maxHeight: '85%',
    gap: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    ...zineShadow('blue', 'lg'),
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  close: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 },
  link: {
    color: colors.brandPink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  fields: { gap: 14, paddingBottom: 4 },
  label: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '800',
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 13,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.brandBlueSoft, borderColor: colors.brandBlue },
  chipText: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '600',
  },
  selectedText: { color: colors.brandBlueDark, fontWeight: '800' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  button: { flex: 1, minWidth: 120, paddingHorizontal: 10 },
});
