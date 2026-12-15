import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { FilterPanel } from '@/components/FilterPanel';
import { SearchBar } from '@/components/SearchBar';
import { LaporanGridCard } from '@/components/laporan/LaporanGridCard';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { usePreferensi } from '@/contexts/PreferensiContext';
import { useLaporanList } from '@/hooks/use-laporan-list';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { contentWidths, pageGutter, radii } from '@/theme/layout';
import type { JenisLaporan, Laporan } from '@/types/laporan';

type LaporanListScreenProps = { jenis: JenisLaporan };

export function LaporanListScreen({ jenis }: LaporanListScreenProps) {
  const { user } = useAuth();
  const { preferensi } = usePreferensi();
  const { width } = useWindowDimensions();
  const {
    status, result, fotoUrls, page, setPage, refresh, search, setSearch, submitSearch,
    filter, applyFilter, reset, isSearchPending,
  } = useLaporanList(jenis, user?.id);
  const [isFilterVisible, setFilterVisible] = useState(false);
  const list = useRef<FlatList<Laporan>>(null);
  const isLost = jenis === 'hilang';
  const isDesktop = width >= 1024;
  const columns = width >= 1200 ? 4 : width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const cardWidth = columns === 4 ? '23.5%' : columns === 3 ? '31.8%' : columns === 2 ? '48.5%' : '100%';
  const title = isLost ? 'Barang Hilang' : 'Barang Ditemukan';
  const isLoading = status === 'loading';
  const filterCount = Number(filter.kategori !== null) + Number(filter.status !== null);
  const hasCriteria = Boolean(search.trim()) || filterCount > 0;
  const scrollToTop = () => list.current?.scrollToOffset({ offset: 0, animated: false });
  const resetAll = () => {
    scrollToTop();
    reset();
  };
  const changePage = (nextPage: number) => {
    scrollToTop();
    setPage(nextPage);
  };

  return (
    <SafeAreaView testID={`laporan-list-${jenis}`} edges={['top', 'left', 'right']} style={styles.screen}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <FlatList
          key={`laporan-grid-${columns}`}
          ref={list}
          data={result?.laporan ?? []}
          keyExtractor={(item) => item.id}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? styles.row : undefined}
          renderItem={({ item }) => (
            <LaporanGridCard
              laporan={item}
              fotoUrl={fotoUrls[item.id]}
              showPhoto={preferensi.tampilkanFotoLaporan}
              onPress={(laporan) => router.push({ pathname: '/barang/[id]', params: { id: laporan.id } })}
              style={{ width: cardWidth }}
            />
          )}
          style={styles.flex}
          contentContainerStyle={[styles.content, { paddingHorizontal: pageGutter(width) }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={8}
          onRefresh={() => { void refresh(); }}
          refreshing={isLoading}
          ItemSeparatorComponent={Separator}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headingRow}>
                <View style={styles.headingCopy}>
                  <MonoLabel tone="muted">Koleksi Laporan</MonoLabel>
                  <Text accessibilityRole="header" style={[styles.title, isDesktop && styles.titleWide]}>{title}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Segarkan ${title.toLocaleLowerCase()}`}
                  accessibilityState={{ disabled: isLoading, busy: isLoading }}
                  disabled={isLoading}
                  onPress={() => { void refresh(); }}
                  style={styles.refresh}>
                  <Text style={styles.link}>{isLoading ? 'Memuat…' : 'Segarkan'}</Text>
                </Pressable>
              </View>
              <Text style={styles.description}>
                {isLost
                  ? 'Bantu temukan barang yang sedang dicari pemiliknya.'
                  : 'Ada barang yang kamu cari? Lihat laporan temuan di sini.'}
              </Text>

              <ZineCard tone="blue" style={styles.searchCard}>
                <SearchBar
                  value={search}
                  onChangeText={(value) => { scrollToTop(); setSearch(value); }}
                  onSubmit={() => { Keyboard.dismiss(); submitSearch(); }}
                />
              </ZineCard>

              <View style={styles.filterActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Buka filter"
                  aria-expanded={isFilterVisible}
                  onPress={() => { Keyboard.dismiss(); setFilterVisible(true); }}
                  style={[styles.filterButton, filterCount > 0 && styles.activeFilterButton]}>
                  <Text style={styles.filterButtonText}>{filterCount > 0 ? `Filter (${filterCount})` : 'Filter'}</Text>
                </Pressable>
                {hasCriteria ? (
                  <Pressable accessibilityRole="button" onPress={resetAll} style={styles.resetButton}>
                    <Text style={styles.link}>Reset semua</Text>
                  </Pressable>
                ) : null}
              </View>

              {filterCount > 0 ? (
                <View style={styles.activeFilters}>
                  {filter.kategori ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Hapus kategori ${filter.kategori}`}
                      onPress={() => { scrollToTop(); applyFilter({ ...filter, kategori: null }); }}
                      style={styles.filterChip}>
                      <Text style={styles.filterText}>Kategori: {filter.kategori} ×</Text>
                    </Pressable>
                  ) : null}
                  {filter.status ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Hapus status ${filter.status === 'aktif' ? 'Aktif' : 'Selesai'}`}
                      onPress={() => { scrollToTop(); applyFilter({ ...filter, status: null }); }}
                      style={styles.filterChip}>
                      <Text style={styles.filterText}>Status: {filter.status === 'aktif' ? 'Aktif' : 'Selesai'} ×</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.summary}>
                <View style={[styles.kind, isLost ? styles.lostKind : styles.foundKind]}>
                  <MonoLabel tone={isLost ? 'pink' : 'blue'} style={styles.kindText}>
                    {isLost ? 'Laporan kehilangan' : 'Laporan penemuan'}
                  </MonoLabel>
                </View>
                <Text accessibilityRole="status" aria-live="polite" style={styles.count}>
                  {status === 'ready'
                    ? `${result?.total ?? 0} ${hasCriteria ? 'hasil' : 'laporan'}`
                    : isLoading ? isSearchPending ? 'Mencari laporan…' : 'Memuat laporan…' : 'Belum dapat dimuat'}
                </Text>
              </View>
              <Text style={styles.hint}>
                Terbaru dahulu · {filter.kategori ?? 'Semua kategori'} · {filter.status === 'aktif' ? 'Aktif' : filter.status === 'selesai' ? 'Selesai' : 'Semua status'}
              </Text>
              {search.trim() ? <Text style={styles.hint}>Pencarian nama: “{search.trim()}”</Text> : null}
            </View>
          }
          ListEmptyComponent={
            <ZineCard tone={isLost ? 'pink' : 'blue'} style={styles.stateCard}>
              {isLoading ? (
                <>
                  <ActivityIndicator color={colors.brandBlue} />
                  <Text style={styles.stateTitle}>{isSearchPending ? 'Mencari laporan…' : 'Mengambil laporan…'}</Text>
                </>
              ) : status === 'error' ? (
                <>
                  <Text accessibilityRole="alert" style={styles.stateTitle}>Laporan belum dapat dimuat</Text>
                  <Text style={styles.stateBody}>Periksa koneksi internetmu, lalu coba lagi.</Text>
                  <AppButton title="Coba lagi" variant="outline" onPress={() => { void refresh(); }} />
                </>
              ) : hasCriteria ? (
                <>
                  <Text style={styles.stateTitle}>Tidak ada laporan yang cocok</Text>
                  <Text style={styles.stateBody}>Coba nama barang lain atau ubah pilihan kategori dan status.</Text>
                  <AppButton title="Tampilkan semua laporan" variant="outline" onPress={resetAll} />
                </>
              ) : (
                <>
                  <Text style={styles.stateTitle}>{isLost ? 'Belum ada laporan barang hilang' : 'Belum ada laporan barang ditemukan'}</Text>
                  <Text style={styles.stateBody}>Laporan akan muncul di sini setelah tersedia.</Text>
                </>
              )}
            </ZineCard>
          }
          ListFooterComponent={status === 'ready' && result && result.total > 0 ? (
            <View style={styles.footer}>
              <Text style={styles.hint}>
                Menampilkan {(page - 1) * result.pageSize + 1}–{(page - 1) * result.pageSize + result.laporan.length} dari {result.total} laporan
              </Text>
              {page > 1 || result.hasMore ? (
                <View style={styles.pageButtons}>
                  <AppButton title="Sebelumnya" variant="outline" disabled={page === 1} onPress={() => changePage(page - 1)} style={styles.pageButton} />
                  <AppButton title="Berikutnya" disabled={!result.hasMore} onPress={() => changePage(page + 1)} style={styles.pageButton} />
                </View>
              ) : null}
            </View>
          ) : undefined}
        />
      </KeyboardAvoidingView>
      <FilterPanel
        visible={isFilterVisible}
        value={filter}
        onApply={(nextFilter) => { scrollToTop(); applyFilter(nextFilter); }}
        onClose={() => setFilterVisible(false)}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: contentWidths.list,
    alignSelf: 'center',
    paddingTop: 18,
    paddingBottom: 28,
  },
  row: { gap: 16 },
  header: { gap: 13, paddingBottom: 20 },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  headingCopy: { flexShrink: 1, gap: 3 },
  title: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  titleWide: { fontSize: 34, lineHeight: 40, letterSpacing: -0.8 },
  refresh: { minHeight: 40, paddingHorizontal: 4, justifyContent: 'center' },
  link: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  description: {
    maxWidth: 560,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  searchCard: { padding: 14 },
  filterActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  filterButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  activeFilterButton: { backgroundColor: colors.brandBlueSoft },
  filterButtonText: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '800',
  },
  resetButton: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 4 },
  activeFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: {
    minHeight: 40,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.brandBlue,
    borderRadius: radii.pill,
    backgroundColor: colors.brandBlueSoft,
  },
  filterText: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
  },
  kind: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: colors.inkBorder,
    borderRadius: radii.pill,
  },
  lostKind: { backgroundColor: colors.brandPinkSoft },
  foundKind: { backgroundColor: colors.brandBlueSoft },
  kindText: { fontSize: 9, lineHeight: 12, letterSpacing: 0.6 },
  count: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '800',
  },
  hint: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '500',
  },
  separator: { height: 16 },
  stateCard: { alignItems: 'center', gap: 12, padding: 24 },
  stateTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  stateBody: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  footer: { alignItems: 'center', gap: 14, marginTop: 20 },
  pageButtons: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 420 },
  pageButton: { flex: 1, paddingHorizontal: 10 },
});
