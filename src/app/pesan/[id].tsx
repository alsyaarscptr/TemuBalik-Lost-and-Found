import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/navigation/BrandMark';
import { ProfilAvatar } from '@/components/profil/ProfilAvatar';
import { AppButton } from '@/components/ui/AppButton';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { PageContainer } from '@/components/ui/PageContainer';
import { StatusPill } from '@/components/ui/StatusPill';
import { ZineCard } from '@/components/ui/ZineCard';
import { useAuth } from '@/contexts/AuthContext';
import { getPesanError } from '@/lib/error-message';
import { formatWaktuPesan } from '@/lib/pesan-format';
import {
  getDetailPercakapan,
  getPesan,
  kirimPesan,
  MAKS_PESAN,
  subscribePesan,
} from '@/services/pesan';
import { colors } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { pageGutter, radii, zineShadow } from '@/theme/layout';
import type { DetailPercakapan, PesanChat } from '@/types/pesan';

type ThreadData = {
  id: string;
  status: 'loading' | 'ready' | 'notFound' | 'error';
  detail: DetailPercakapan | null;
};

export default function PesanThreadScreen() {
  const { id: routeId } = useLocalSearchParams<{ id: string }>();
  const id = typeof routeId === 'string' ? routeId : '';
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const [data, setData] = useState<ThreadData>({ id, status: 'loading', detail: null });
  const [messages, setMessages] = useState<PesanChat[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const list = useRef<FlatList<PesanChat>>(null);
  const current: ThreadData = data.id === id ? data : { id, status: 'loading', detail: null };
  const lastMessageId = messages[messages.length - 1]?.id;

  useFocusEffect(useCallback(() => {
    let active = true;
    const controller = new AbortController();
    let unsubscribe: (() => void) | undefined;

    setData({ id, status: 'loading', detail: null });
    setMessages([]);
    setHasMore(false);
    setFormError('');

    const run = async (token: number) => {
      try {
        const detail = await getDetailPercakapan(id, controller.signal);
        if (!active || controller.signal.aborted || token !== reloadKey) return;
        if (!detail) {
          setData({ id, status: 'notFound', detail: null });
          return;
        }

        const page = await getPesan(detail.id, { limit: 50 }, controller.signal);
        if (!active || controller.signal.aborted || token !== reloadKey) return;

        setData({ id, status: 'ready', detail });
        setMessages(page.pesan);
        setHasMore(page.hasMore);
        unsubscribe = subscribePesan(detail.id, (pesan) => {
          if (!active) return;
          setMessages((currentMessages) => (
            currentMessages.some((item) => item.id === pesan.id)
              ? currentMessages
              : [...currentMessages, pesan]
          ));
        });
      } catch {
        if (!active || controller.signal.aborted) return;
        setData({ id, status: 'error', detail: null });
      }
    };

    void run(reloadKey);

    return () => {
      active = false;
      controller.abort();
      unsubscribe?.();
    };
  }, [id, reloadKey]));

  useEffect(() => {
    if (!lastMessageId) return;
    const frame = requestAnimationFrame(() => {
      list.current?.scrollToEnd({ animated: false });
    });
    return () => cancelAnimationFrame(frame);
  }, [lastMessageId]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/pesan');
  };

  const retry = () => {
    setReloadKey((currentKey) => currentKey + 1);
  };

  const loadOlder = async () => {
    const detail = current.detail;
    const first = messages[0];
    if (!detail || !first || isLoadingOlder) return;

    setIsLoadingOlder(true);
    setFormError('');
    try {
      const page = await getPesan(detail.id, { before: first.created_at, limit: 50 });
      setMessages((currentMessages) => {
        const known = new Set(currentMessages.map((item) => item.id));
        const older = page.pesan.filter((item) => !known.has(item.id));
        return [...older, ...currentMessages];
      });
      setHasMore(page.hasMore);
    } catch (error) {
      setFormError(getPesanError(error, 'Pesan sebelumnya belum dapat dimuat.'));
    } finally {
      setIsLoadingOlder(false);
    }
  };

  const kirim = async () => {
    const detail = current.detail;
    if (!detail || isSending) return;
    const teks = draft.trim();
    if (!teks) {
      setFormError('Tulis pesan terlebih dahulu.');
      return;
    }

    setIsSending(true);
    setFormError('');
    try {
      const pesan = await kirimPesan(detail.id, teks);
      setMessages((currentMessages) => (
        currentMessages.some((item) => item.id === pesan.id)
          ? currentMessages
          : [...currentMessages, pesan]
      ));
      setDraft('');
    } catch (error) {
      setFormError(getPesanError(error, 'Pesan belum dapat dikirim. Silakan coba lagi.'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <SafeAreaView testID="pesan-thread-screen" style={styles.safeArea}>
      <View style={styles.topBar}>
        <PageContainer maxWidth={900} style={styles.topBarInner}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke daftar pesan" onPress={goBack} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backText}>Kembali</Text>
          </Pressable>
          <BrandMark />
        </PageContainer>
      </View>

      {current.status === 'loading' ? (
        <PageContainer maxWidth={900} style={styles.statePage}>
          <ZineCard style={styles.stateCard}>
            <MonoLabel tone="blue">Memuat</MonoLabel>
            <Text accessibilityRole="status" style={styles.stateTitle}>Memuat percakapan…</Text>
            <Text style={styles.stateBody}>Mengambil riwayat pesan dari server.</Text>
          </ZineCard>
        </PageContainer>
      ) : current.status === 'error' ? (
        <PageContainer maxWidth={900} style={styles.statePage}>
          <ZineCard tone="pink" style={styles.stateCard}>
            <Text accessibilityRole="alert" style={styles.stateTitle}>Percakapan belum dapat dimuat</Text>
            <Text style={styles.stateBody}>Periksa koneksi internetmu, lalu coba lagi.</Text>
            <AppButton title="Coba lagi" onPress={retry} />
            <AppButton title="Kembali ke daftar pesan" variant="outline" onPress={goBack} />
          </ZineCard>
        </PageContainer>
      ) : current.status === 'notFound' || !current.detail ? (
        <PageContainer maxWidth={900} style={styles.statePage}>
          <ZineCard style={styles.stateCard}>
            <Text accessibilityRole="header" style={styles.stateTitle}>Percakapan tidak ditemukan</Text>
            <Text style={styles.stateBody}>Percakapan ini tidak tersedia atau kamu bukan anggotanya.</Text>
            <AppButton title="Kembali ke daftar pesan" variant="outline" onPress={goBack} />
          </ZineCard>
        </PageContainer>
      ) : (
        <>
          <View style={styles.conversationHeaderBar}>
            <PageContainer maxWidth={900} style={styles.conversationHeader}>
              <ProfilAvatar
                nama={current.detail.lawan_nama}
                avatarUrl={current.detail.lawan_avatar_url}
                size={46}
              />
              <View style={styles.conversationCopy}>
                <Text testID="pesan-thread-nama" style={styles.conversationName} numberOfLines={1}>
                  {current.detail.lawan_nama}
                </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`Lihat laporan ${current.detail.nama_barang}`}
                  onPress={() => router.push({ pathname: '/barang/[id]', params: { id: current.detail!.laporan_id } })}
                  style={styles.reportLink}>
                  <Text numberOfLines={1} style={styles.reportLinkText}>
                    {current.detail.jenis === 'hilang' ? 'Hilang' : 'Ditemukan'} · {current.detail.nama_barang}
                  </Text>
                </Pressable>
              </View>
              <StatusPill
                label={current.detail.status === 'selesai' ? 'Selesai' : 'Aktif'}
                tone={current.detail.status === 'selesai' ? 'doneSolid' : 'neutral'}
              />
            </PageContainer>
          </View>

          <KeyboardAvoidingView style={styles.conversation} behavior="padding">
            <FlatList
              ref={list}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isMine = item.pengirim_id === user?.id;
                return (
                  <View
                    testID={`pesan-bubble-${item.id}`}
                    style={[styles.messageRow, isMine ? styles.messageRowMine : styles.messageRowOther]}>
                    <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
                      <Text style={[styles.messageText, isMine && styles.messageTextMine]}>{item.isi}</Text>
                      <Text style={[styles.messageTime, isMine && styles.messageTimeMine]}>
                        {formatWaktuPesan(item.created_at)}
                      </Text>
                    </View>
                  </View>
                );
              }}
              style={styles.messageList}
              contentContainerStyle={[styles.messageContent, { paddingHorizontal: pageGutter(width) }]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              ListHeaderComponent={
                hasMore || messages.length === 0 ? (
                  <View style={styles.listHeader}>
                    {hasMore ? (
                      <AppButton
                        title={isLoadingOlder ? 'Memuat…' : 'Muat pesan sebelumnya'}
                        variant="outline"
                        loading={isLoadingOlder}
                        onPress={() => { void loadOlder(); }}
                      />
                    ) : null}
                    {messages.length === 0 ? (
                      <Text style={styles.emptyText}>
                        Belum ada pesan. Sapa {current.detail!.lawan_nama} untuk memulai percakapan.
                      </Text>
                    ) : null}
                  </View>
                ) : undefined
              }
            />

            <View style={styles.composerWrap}>
              <PageContainer maxWidth={900} style={styles.composer}>
                {formError ? <Text accessibilityRole="alert" style={styles.formError}>{formError}</Text> : null}
                <View style={styles.composerRow}>
                  <TextInput
                    testID="pesan-input"
                    accessibilityLabel="Tulis pesan"
                    value={draft}
                    onChangeText={(value) => { setDraft(value); if (formError) setFormError(''); }}
                    placeholder="Tulis pesan…"
                    placeholderTextColor={colors.inkMuted}
                    multiline
                    maxLength={MAKS_PESAN}
                    editable={!isSending}
                    style={styles.input}
                  />
                  <Pressable
                    testID="pesan-kirim"
                    accessibilityRole="button"
                    accessibilityLabel="Kirim pesan"
                    accessibilityState={{ disabled: isSending || !draft.trim(), busy: isSending }}
                    disabled={isSending || !draft.trim()}
                    onPress={() => { void kirim(); }}
                    style={({ pressed }) => [
                      styles.sendButton,
                      (isSending || !draft.trim()) && styles.sendButtonDisabled,
                      pressed && !isSending && draft.trim() && styles.sendButtonPressed,
                    ]}>
                    <Text style={styles.sendButtonText}>{isSending ? '…' : 'Kirim'}</Text>
                  </Pressable>
                </View>
              </PageContainer>
            </View>
          </KeyboardAvoidingView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  statePage: { flex: 1, justifyContent: 'center', paddingVertical: 24 },
  stateCard: { alignItems: 'center', gap: 12, padding: 24, maxWidth: 460, alignSelf: 'center' },
  stateTitle: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  stateBody: {
    maxWidth: 420,
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  conversationHeaderBar: {
    borderBottomWidth: 2,
    borderBottomColor: colors.inkBorder,
    backgroundColor: colors.surface,
  },
  conversationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 12,
  },
  conversationCopy: { flex: 1, minWidth: 0, gap: 3 },
  conversationName: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '800',
  },
  reportLink: { minHeight: 24, justifyContent: 'center' },
  reportLinkText: {
    color: colors.brandBlueDark,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    fontWeight: '600',
  },
  conversation: { flex: 1, width: '100%' },
  messageList: { flex: 1, width: '100%', maxWidth: 900, alignSelf: 'center' },
  messageContent: { paddingTop: 16, paddingBottom: 16, gap: 10 },
  listHeader: { gap: 12, paddingBottom: 8 },
  emptyText: {
    color: colors.inkMuted,
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  messageRow: { flexDirection: 'row' },
  messageRowMine: { justifyContent: 'flex-end' },
  messageRowOther: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '82%',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: 14,
  },
  bubbleMine: {
    backgroundColor: colors.brandBlue,
    borderBottomRightRadius: 4,
    ...zineShadow('blue', 'sm'),
  },
  bubbleOther: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  messageTextMine: { color: colors.white },
  messageTime: {
    alignSelf: 'flex-end',
    color: colors.inkMuted,
    fontFamily: fontFamilies.mono,
    fontSize: 8,
    lineHeight: 12,
  },
  messageTimeMine: { color: '#D8F2FC' },
  composerWrap: {
    borderTopWidth: 2,
    borderTopColor: colors.inkBorder,
    backgroundColor: colors.surface,
  },
  composer: { gap: 7, paddingVertical: 10 },
  formError: {
    color: colors.brandPinkDark,
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  composerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 11,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceTint,
    color: colors.ink,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  sendButton: {
    minWidth: 72,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: colors.inkBorder,
    borderRadius: radii.md,
    backgroundColor: colors.brandPink,
    ...zineShadow('ink', 'sm'),
  },
  sendButtonDisabled: { opacity: 0.45, shadowOpacity: 0, elevation: 0 },
  sendButtonPressed: { opacity: 0.82 },
  sendButtonText: {
    color: colors.white,
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '800',
  },
});
