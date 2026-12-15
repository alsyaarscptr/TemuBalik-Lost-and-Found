import 'expo-sqlite/localStorage/install';

export type PreferensiPengguna = {
  tampilkanFotoLaporan: boolean;
};

export const PREFERENSI_AWAL: PreferensiPengguna = {
  tampilkanFotoLaporan: true,
};

const VERSION = 1;

function keyFor(userId: string) {
  return `temubalik:preferensi:v${VERSION}:${encodeURIComponent(userId)}`;
}

export function bacaPreferensi(userId: string): PreferensiPengguna {
  const raw = localStorage.getItem(keyFor(userId));
  if (!raw) return PREFERENSI_AWAL;

  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === 'object' && value !== null && 'tampilkanFotoLaporan' in value
      && typeof value.tampilkanFotoLaporan === 'boolean') {
      return { tampilkanFotoLaporan: value.tampilkanFotoLaporan };
    }
  } catch {
    // Data yang rusak diperlakukan seperti preferensi awal dan dapat ditulis ulang.
  }

  return PREFERENSI_AWAL;
}

export function simpanPreferensi(userId: string, preferensi: PreferensiPengguna) {
  localStorage.setItem(keyFor(userId), JSON.stringify(preferensi));
}
