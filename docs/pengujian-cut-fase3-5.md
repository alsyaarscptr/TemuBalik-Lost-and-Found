# Bukti Pengujian Cut Fase 3–5

Tanggal: 14 Desember 2026. Penguji: Cut. Lingkungan: Chrome 158.0.8127.109 headless, Node.js 24.21.0, Expo SDK 58.1.3, React Native 0.88.2, Playwright 1.66.0, Windows. Server uji: Expo web `localhost:8083` dengan `.env.local` sementara ke staging `riiuwlhssqmfxtwdhmwm`. Production tidak diubah.

Akun: A (akun uji tetap), B/C sintetis via SQL, dan akun pendaftaran sintetis. Seluruh akun/data uji dihapus setelah pengujian.

## Matriks hasil

| Checkpoint | Langkah ringkas | Hasil | Bukti |
| --- | --- | --- | --- |
| Proteksi route | Tamu membuka `/pengaturan`; membuka `/bantuan` | Dialihkan ke `/masuk`; FAQ tetap publik | `cut35-results.log` |
| FAQ | Buka FAQ dari Pengaturan, buka/tutup pertanyaan, kembali | Konten tampil; kembali ke Profil benar | `cut35-results.log` |
| Konfirmasi keluar | Batal dan Escape; lalu konfirmasi keluar | Sesi tetap saat dibatalkan; keluar mengarah ke `/masuk` | `cut35-results.log` |
| Login | Enter dari email → sandi → kirim | Fokus berpindah berurutan; login berhasil | `cut35-results.log` |
| Daftar | Enter antarfield; viewport 390×420 | Semua field dan tombol terjangkau; tanpa fokus macet | `cut35-results.log` |
| Pendaftaran nyata | Isi form daftar, kirim, konfirmasi email via SQL, login, buka Profil, reload | Konfirmasi email muncul; login dan sesi setelah reload benar; profil baru benar | `cut35-daftar.png`, `cut35-daftar-login.png` |
| Preferensi awal | Buka Pengaturan akun A | Switch aktif; kartu Beranda menampilkan foto | `cut35-results.log` |
| Preferensi foto | Matikan switch, buka Beranda/Hilang/Ditemukan, reload | Foto kartu hilang; nilai bertahan setelah reload | `cut35-results.log` |
| Switch keyboard | Fokus switch, tekan Space | Nilai berubah dan foto kartu tampil kembali | `cut35-results.log` |
| Gagal simpan | Ganti `localStorage.setItem` agar melempar error, ubah switch | Alert tampil; nilai lama tetap dipakai | `cut35-results.log` |
| Isolasi akun | A mati, B mati, C default, kembali ke A | Nilai A/B terpisah; C default aktif; A pulih setelah login | `cut35-results.log` |
| Pencarian/filter | Ketik, Enter, buka Terapkan filter, hapus pencarian | Hasil dan fokus benar | `cut35-results.log` |
| Error jaringan | Blokir REST laporan dengan 503, tekan Coba lagi | Pesan error tampil; daftar pulih setelah retry | `cut35-results.log` |
| Form laporan | Viewport 390×420: tanggal, deskripsi multiline, simpan, validasi | Field dan tombol terjangkau; validasi tampil | `cut35-results.log` |
| Layout | Screenshot 390 px dan 1280 px | Tanpa overflow horizontal atau page error | `cut35-pengaturan.png`, `cut35-pengaturan-desktop.png` |
| Regresi fase 3–6 | Buat/edit/tandai selesai/hapus laporan + foto; ganti/hapus foto | Lulus; data dan objek Storage uji dibersihkan | Log sesi pengujian |
| Regresi chat | Chat API/UI, isolasi A/B/C, Realtime dua arah, deduplikasi | Lulus; akun dan data chat uji dibersihkan | Log sesi pengujian |

Pemeriksaan akhir: `npx tsc --noEmit` dan `npx expo lint` lulus. Staging kembali ke 22 laporan, 1 objek foto, 1 akun, 1 profil, 0 percakapan/anggota/pesan. `.env.local` dipulihkan ke production dan hash-nya cocok dengan backup; server uji dihentikan.

## Temuan dan perbaikan

Tidak ada bug aplikasi yang terbuka. Perbaikan selama QA:

1. Deteksi status switch web: react-native-web merender `input[type=checkbox]`; asersi diubah dari `aria-checked` ke properti `checked`.
2. Asersi foto kartu sempat berjalan sebelum daftar selesai dimuat; tes menunggu kartu pertama.
3. `FotoLaporan` memakai placeholder saat tanpa foto; `testID` ditambahkan agar asersi hitungan tetap stabil.
4. Metro kehabisan heap 4 GB saat bundling berulang; server uji dijalankan ulang dengan `--max-old-space-size=6144`.

## Batasan lingkungan

Uji native Android/iOS belum dijalankan: mesin ini tidak memiliki Android SDK/emulator maupun perangkat USB, dan iOS memerlukan macOS. Implementasi mengikuti panduan Expo SDK 58 untuk keyboard (`KeyboardAvoidingView` dengan `behavior="padding"` pada kedua platform, `tabBarHideOnKeyboard` aktif), tetapi perilaku keyboard/back native tetap harus diverifikasi pada perangkat sebelum rilis.

Checklist native yang tersisa:

1. Android Expo Go: login/daftar, buka keyboard di setiap field, gulir form, pastikan tombol kirim/simpan tidak tertutup.
2. Form laporan: field tanggal, deskripsi multiline, validasi, dan tombol simpan saat keyboard terbuka.
3. Chat: composer dan pesan terakhir tetap terlihat; tab bar tersembunyi saat keyboard terbuka.
4. Pencarian/filter dan Pengaturan; tombol back menutup dialog/filter dengan benar.
5. Ulangi pada iOS bila perangkat/Mac tersedia.

Fase 6–7 (build/hosting Preview dan acceptance/handoff) berada di luar lingkup fase 3–5 dan belum dikerjakan.
