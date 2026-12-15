import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { ZineCard } from '@/components/ui/ZineCard';
import { KATEGORI_LAPORAN } from '@/constants/laporan';
import { getPesanError } from '@/lib/error-message';
import { hapusFotoLaporan, MAX_FOTO_BYTES, uploadFotoLaporan, validateFoto } from '@/services/foto';
import { getFotoLaporanUrl } from '@/services/laporan-foto';
import { buatLaporan, isTanggalKejadianValid, perbaruiLaporan, type InputLaporan } from '@/services/laporan-write';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { radii, zineShadow } from '@/theme/layout';
import type { JenisLaporan, Laporan } from '@/types/laporan';

type FormLaporanProps = {
  mode: 'buat' | 'edit';
  jenisAwal?: JenisLaporan;
  laporan?: Laporan;
};

type FormErrors = Partial<Record<'nama_barang' | 'kategori' | 'deskripsi' | 'lokasi' | 'tanggal_kejadian', string>>;

const JENIS_OPTIONS = [
  { value: 'hilang', title: 'Barang Hilang', body: 'Saya kehilangan barang' },
  { value: 'ditemukan', title: 'Barang Temuan', body: 'Saya menemukan barang' },
] as const;

export function FormLaporan({ mode, jenisAwal = 'hilang', laporan }: FormLaporanProps) {
  const [jenis, setJenis] = useState<JenisLaporan>(laporan?.jenis ?? jenisAwal);
  const [namaBarang, setNamaBarang] = useState(laporan?.nama_barang ?? '');
  const [kategori, setKategori] = useState(laporan?.kategori ?? '');
  const [deskripsi, setDeskripsi] = useState(laporan?.deskripsi ?? '');
  const [lokasi, setLokasi] = useState(laporan?.lokasi ?? '');
  const [tanggal, setTanggal] = useState(laporan?.tanggal_kejadian ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [fotoBaru, setFotoBaru] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [fotoDihapus, setFotoDihapus] = useState(false);
  const [fotoLamaUrl, setFotoLamaUrl] = useState<string | null>(null);
  const [fotoError, setFotoError] = useState('');
  const [isPicking, setIsPicking] = useState(false);

  useEffect(() => {
    if (mode !== 'edit' || !laporan?.foto_path) return;
    const controller = new AbortController();
    void getFotoLaporanUrl(laporan, controller.signal).then((url) => {
      if (!controller.signal.aborted) setFotoLamaUrl(url);
    });
    return () => controller.abort();
  }, [mode, laporan]);

  const jenisHilang = jenis === 'hilang';
  const hasFotoLama = Boolean(laporan?.foto_path);
  const previewUri = fotoBaru?.uri ?? (fotoDihapus ? null : fotoLamaUrl);

  const clearError = (key: keyof FormErrors) => {
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(jenisHilang ? '/hilang' : '/ditemukan');
  };

  const pilihFoto = async () => {
    if (isSaving || isPicking) return;
    setFotoError('');
    setIsPicking(true);
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) throw new Error('Izin akses foto diperlukan untuk memilih gambar.');
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
        selectionLimit: 1,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      validateFoto({ uri: asset.uri, mimeType: asset.mimeType, fileSize: asset.fileSize, file: asset.file });
      setFotoBaru(asset);
      setFotoDihapus(false);
    } catch (error) {
      setFotoError(getPesanError(error, 'Foto belum dapat dipilih. Coba lagi.'));
    } finally {
      setIsPicking(false);
    }
  };

  const handleSubmit = async () => {
    if (isSaving) return;

    const nextErrors: FormErrors = {};
    if (!namaBarang.trim()) nextErrors.nama_barang = 'Nama barang wajib diisi.';
    if (!kategori) nextErrors.kategori = 'Pilih kategori laporan.';
    if (!deskripsi.trim()) nextErrors.deskripsi = 'Deskripsi wajib diisi.';
    if (!lokasi.trim()) nextErrors.lokasi = 'Lokasi wajib diisi.';
    if (!isTanggalKejadianValid(tanggal)) {
      nextErrors.tanggal_kejadian = 'Gunakan format YYYY-MM-DD yang valid, misalnya 2026-12-13.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setSubmitError('Periksa kembali isian yang ditandai.');
      return;
    }

    setSubmitError('');
    setIsSaving(true);
    let uploadedPath: string | null = null;

    try {
      if (fotoBaru) uploadedPath = await uploadFotoLaporan(fotoBaru);

      const input: InputLaporan = {
        jenis,
        nama_barang: namaBarang,
        kategori,
        deskripsi,
        lokasi,
        tanggal_kejadian: tanggal,
      };

      if (mode === 'buat') {
        const dibuat = await buatLaporan({ ...input, foto_path: uploadedPath });
        router.replace({ pathname: '/barang/[id]', params: { id: dibuat.id, hasil: 'dibuat' } });
        return;
      }

      if (!laporan) throw new Error('Laporan yang akan diedit tidak ditemukan.');
      const payload: InputLaporan = { ...input };
      if (uploadedPath) payload.foto_path = uploadedPath;
      else if (fotoDihapus) payload.foto_path = null;

      const diperbarui = await perbaruiLaporan(laporan.id, payload);
      if (laporan.foto_path && laporan.foto_path !== diperbarui.foto_path) {
        await hapusFotoLaporan(laporan.foto_path).catch(() => undefined);
      }

      router.dismissTo({ pathname: '/barang/[id]', params: { id: diperbarui.id, hasil: 'diperbarui' } });
    } catch (error) {
      if (uploadedPath) await hapusFotoLaporan(uploadedPath).catch(() => undefined);
      setSubmitError(getPesanError(error, 'Laporan belum dapat disimpan. Periksa koneksi lalu coba lagi.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.topBar}>
          <PageContainer maxWidth={900} style={styles.topBarInner}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mode === 'buat' ? 'Batal membuat laporan' : 'Batal mengedit laporan'}
              onPress={goBack}
              disabled={isSaving}
              style={styles.backButton}>
              <Text style={styles.backArrow}>‹</Text>
              <Text style={styles.backText}>Kembali</Text>
            </Pressable>
            <BrandMark />
          </PageContainer>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          <PageContainer maxWidth={900} style={styles.content}>
            <View style={styles.heading}>
              <MonoLabel tone="pink">{mode === 'buat' ? 'Laporan Baru' : 'Perbarui Laporan'}</MonoLabel>
              <Text accessibilityRole="header" style={styles.pageTitle}>
                {mode === 'buat' ? (jenisHilang ? 'Lapor barang hilang' : 'Lapor barang temuan') : 'Edit laporan'}
              </Text>
              <Text style={styles.description}>
                {mode === 'buat'
                  ? 'Isi ciri barang dan lokasi agar pemilik atau penemu dapat menghubungimu.'
                  : 'Perbarui data laporan milikmu. Perubahan langsung tersimpan setelah tombol simpan ditekan.'}
              </Text>
            </View>

            <ZineCard tone="blue" style={styles.card}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Jenis laporan</Text>
                <View style={styles.options}>
                  {JENIS_OPTIONS.map((option) => {
                    const selected = jenis === option.value;
                    return (
                      <Pressable
                        key={option.value}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected, disabled: isSaving }}
                        aria-checked={selected}
                        disabled={isSaving}
                        onPress={() => setJenis(option.value)}
                        style={[styles.option, selected && styles.optionSelected]}>
                        <View style={styles.optionTop}>
                          <View style={[styles.radioDot, selected && styles.radioDotSelected]}>
                            {selected ? <View style={styles.radioDotInner} /> : null}
                          </View>
                          <Text style={[styles.optionTitle, selected && styles.optionTitleSelected]}>{option.title}</Text>
                        </View>
                        <Text style={[styles.optionBody, selected && styles.optionBodySelected]}>{option.body}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <AppInput
                label="Nama barang"
                value={namaBarang}
                onChangeText={(value) => { setNamaBarang(value); if (errors.nama_barang) clearError('nama_barang'); }}
                placeholder="Contoh: Dompet kulit hitam"
                error={errors.nama_barang}
                maxLength={120}
                editable={!isSaving}
              />

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Kategori</Text>
                <View style={styles.chips}>
                  {KATEGORI_LAPORAN.map((item) => {
                    const selected = kategori === item;
                    return (
                      <Pressable
                        key={item}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected, disabled: isSaving }}
                        aria-checked={selected}
                        disabled={isSaving}
                        onPress={() => { setKategori(item); if (errors.kategori) clearError('kategori'); }}
                        style={[styles.chip, selected && styles.chipSelected]}>
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{item}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {errors.kategori ? <Text accessibilityRole="alert" style={styles.errorText}>{errors.kategori}</Text> : null}
              </View>

              <AppInput
                label="Deskripsi"
                value={deskripsi}
                onChangeText={(value) => { setDeskripsi(value); if (errors.deskripsi) clearError('deskripsi'); }}
                placeholder="Ciri-ciri, warna, merek, atau tanda khusus barang"
                error={errors.deskripsi}
                maxLength={2000}
                multiline
                inputStyle={styles.multiline}
                editable={!isSaving}
              />

              <AppInput
                label={jenisHilang ? 'Lokasi terakhir terlihat' : 'Lokasi ditemukan'}
                value={lokasi}
                onChangeText={(value) => { setLokasi(value); if (errors.lokasi) clearError('lokasi'); }}
                placeholder={jenisHilang ? 'Contoh: Kantin Fakultas Teknik' : 'Contoh: Perpustakaan lantai 2'}
                error={errors.lokasi}
                maxLength={200}
                editable={!isSaving}
              />

              <View style={styles.field}>
                <AppInput
                  label={jenisHilang ? 'Tanggal kehilangan' : 'Tanggal ditemukan'}
                  value={tanggal}
                  onChangeText={(value) => { setTanggal(value); if (errors.tanggal_kejadian) clearError('tanggal_kejadian'); }}
                  placeholder="YYYY-MM-DD"
                  error={errors.tanggal_kejadian}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={10}
                  editable={!isSaving}
                />
                <Text style={styles.helper}>Contoh: 2026-12-13</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Foto barang (opsional)</Text>
                <View style={styles.photoFrame}>
                  {previewUri ? (
                    <Image
                      source={{ uri: previewUri }}
                      contentFit="cover"
                      style={styles.photoImage}
                      accessibilityLabel="Pratinjau foto barang"
                    />
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <MonoLabel tone="muted" style={styles.photoPlaceholderLabel}>Belum ada foto</MonoLabel>
                      <Text style={styles.photoPlaceholderText}>Tambahkan foto agar barang lebih mudah dikenali.</Text>
                    </View>
                  )}
                </View>
                <View style={styles.photoActions}>
                  <AppButton
                    title={previewUri ? 'Ganti foto' : 'Pilih foto'}
                    variant="outline"
                    onPress={pilihFoto}
                    loading={isPicking}
                    disabled={isSaving}
                    style={styles.photoButton}
                  />
                  {fotoBaru ? (
                    <AppButton
                      title="Batalkan foto baru"
                      variant="outline"
                      onPress={() => setFotoBaru(null)}
                      disabled={isSaving}
                      style={styles.photoButton}
                    />
                  ) : fotoDihapus && hasFotoLama ? (
                    <AppButton
                      title="Batalkan hapus foto"
                      variant="outline"
                      onPress={() => setFotoDihapus(false)}
                      disabled={isSaving}
                      style={styles.photoButton}
                    />
                  ) : !fotoDihapus && hasFotoLama ? (
                    <AppButton
                      title="Hapus foto"
                      variant="outline"
                      onPress={() => setFotoDihapus(true)}
                      disabled={isSaving}
                      style={styles.photoButton}
                    />
                  ) : null}
                </View>
                <Text style={[styles.helper, styles.photoHelper]}>
                  JPG, PNG, atau WebP · maksimal {MAX_FOTO_BYTES / (1024 * 1024)} MB.
                </Text>
                {fotoError ? <Text accessibilityRole="alert" style={[styles.errorText, styles.photoHelper]}>{fotoError}</Text> : null}
              </View>

              {submitError ? <Text accessibilityRole="alert" style={styles.submitError}>{submitError}</Text> : null}

              <View style={styles.submitRow}>
                <AppButton
                  title={mode === 'buat' ? 'Simpan laporan' : 'Simpan perubahan'}
                  onPress={handleSubmit}
                  loading={isSaving}
                  disabled={isPicking}
                  style={styles.submitButton}
                />
              </View>
            </ZineCard>
          </PageContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  topBar: {
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    backgroundColor: colors.surface,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  backButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 12 },
  backArrow: { color: colors.brandBlueDark, fontFamily: fontFamilies.sans, fontSize: 30, lineHeight: 34 },
  backText: { color: colors.brandBlueDark, fontFamily: fontFamilies.sans, fontSize: 13, fontWeight: '800' },
  scroll: { paddingBottom: 32 },
  content: { gap: 16, paddingTop: 18 },
  heading: { gap: 4 },
  pageTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  description: {
    maxWidth: 600,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  card: { gap: 16, padding: 18 },
  field: { gap: 7 },
  fieldLabel: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '800',
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: {
    flexGrow: 1,
    flexBasis: 220,
    gap: 6,
    padding: 13,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceTint,
  },
  optionSelected: {
    borderColor: colors.brandBlue,
    backgroundColor: colors.brandBlueSoft,
    ...zineShadow('blue', 'sm'),
  },
  optionTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioDot: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: 9,
    backgroundColor: colors.surface,
  },
  radioDotSelected: { borderColor: colors.brandBlue },
  radioDotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brandBlue },
  optionTitle: {
    flexShrink: 1,
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '800',
  },
  optionTitleSelected: { color: colors.brandBlueDark },
  optionBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
  },
  optionBodySelected: { color: colors.brandBlueDark },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceTint,
  },
  chipSelected: { borderColor: colors.brandBlue, backgroundColor: colors.brandBlueSoft },
  chipText: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
  },
  chipTextSelected: { color: colors.brandBlueDark },
  multiline: { minHeight: 112, paddingTop: 12, textAlignVertical: 'top' },
  helper: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
  },
  photoFrame: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    aspectRatio: 16 / 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.lg,
    backgroundColor: colors.brandBlueSoft,
  },
  photoImage: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 18 },
  photoPlaceholderLabel: { fontSize: 10, lineHeight: 13, letterSpacing: 0.6 },
  photoPlaceholderText: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  photoActions: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photoHelper: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  photoButton: { flexGrow: 1, flexBasis: 160, paddingHorizontal: 12 },
  errorText: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  submitError: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  submitRow: { marginTop: 2 },
  submitButton: { minHeight: 52 },
});
