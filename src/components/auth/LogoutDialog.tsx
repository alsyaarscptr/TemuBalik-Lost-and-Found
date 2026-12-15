import { Modal, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';

type LogoutDialogProps = {
  visible: boolean;
  loading: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function LogoutDialog({ visible, loading, error, onCancel, onConfirm }: LogoutDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType={Platform.OS === 'web' ? 'none' : 'fade'}
      onRequestClose={() => { if (!loading) onCancel(); }}>
      <View style={styles.overlay}>
        <View
          testID="logout-dialog"
          accessibilityViewIsModal
          accessibilityLabel="Konfirmasi keluar dari akun"
          style={styles.card}>
          <View style={styles.icon}>
            <Text accessibilityElementsHidden style={styles.iconText}>↗</Text>
          </View>
          <Text accessibilityRole="header" style={styles.title}>Keluar dari akun?</Text>
          <Text style={styles.description}>
            Kamu perlu masuk kembali untuk melihat dan mengelola laporan.
          </Text>
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <AppButton
              testID="logout-cancel"
              title="Batal"
              variant="outline"
              disabled={loading}
              onPress={onCancel}
              style={styles.actionButton}
            />
            <AppButton
              testID="logout-confirm"
              title="Keluar"
              variant="danger"
              loading={loading}
              onPress={onConfirm}
              style={styles.actionButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    gap: 12,
    padding: 22,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    backgroundColor: colors.surface,
    ...zineShadow('pink', 'md'),
  },
  icon: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.brandPinkSoft,
  },
  iconText: {
    color: colors.brandPink,
    fontFamily: fontFamilies.sans,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '800',
  },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '800',
  },
  description: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 21,
  },
  error: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  actionButton: { flex: 1 },
});
