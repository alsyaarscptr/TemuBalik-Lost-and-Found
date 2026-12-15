# Rencana dan Status Implementasi Salsabila

## Tujuan

Menyelesaikan skrin 12–14 pada `Pembagian_Tugas_dan_Panduan_TemuBalik_Kelompok_4.docx`: Profil, Laporan Saya, dan Pesan/Chat. Integrasi menggunakan sesi Auth dan tabel `laporan` yang sudah tersedia, menjaga pembatasan kepemilikan di database, dan diuji terhadap staging tanpa mengubah production.

## Keputusan implementasi

- Profil dibuat otomatis saat akun Auth baru dibuat, disertai backfill akun yang sudah ada. Nama tampilan disinkronkan dari metadata Auth dan memiliki fallback yang aman.
- Avatar menampilkan URL bila tersedia dan inisial sebagai fallback. Layar Profil menunjukkan identitas akun dan pintasan; form ubah profil tidak termasuk cakupan layar ini.
- Chat privat menggunakan satu percakapan per pasangan `(laporan_id, pembuat_id)`. Pemilik laporan menjadi anggota otomatis, tetapi tidak dapat memulai percakapan pada laporannya sendiri.
- Percakapan hanya dapat dibaca anggotanya. Pesan hanya dapat dibaca anggota dan hanya bisa disisipkan dengan `pengirim_id` milik sesi aktif. RPC security definer menjadi satu-satunya jalan untuk membuat percakapan/keanggotaan.
- Pesan berisi 1–2000 karakter setelah trim. Daftar percakapan menampilkan pesan terakhir; thread memuat 50 pesan terakhir dan dapat memuat halaman lama.
- Realtime memakai Postgres Changes pada `public.pesan`; UI menggabungkan event dan hasil insert berdasarkan ID agar satu pesan tidak tampil dua kali.
- Cakupan ini tidak menambahkan read/unread, push notification, edit/hapus pesan, atau editor profil.

## Pelaksanaan fase

| Fase | Isi | Status |
| --- | --- | --- |
| 0 | Telaah Auth, kontrak laporan, navigasi, gaya UI, serta staging | Selesai |
| 1 | Migration profil, RLS, trigger pembuatan profil, dan backfill | Selesai; diterapkan di staging |
| 2 | Tipe/service profil, avatar, layar Profil, tab dan pintasan | Selesai |
| 3 | Laporan Saya, pagination, foto, dan aksi pemilik | Selesai |
| 4 | Migration percakapan/anggota/pesan, RLS, RPC, trigger, Realtime | Selesai; diterapkan di staging |
| 5 | Tipe/service chat, riwayat, pengiriman pesan, dan subscription | Selesai |
| 6 | Daftar percakapan, thread chat, dan integrasi Hubungi pelapor | Selesai |
| 7 | Uji API/UI A/B/C, cleanup staging, lint/typecheck/build, dokumentasi | Selesai |

## Skema dan file utama

- `supabase/migrations/202612130003_03_profil.sql`: `profiles`, kebijakan RLS, trigger/Auth profile, backfill.
- `supabase/migrations/202612130004_04_chat.sql`: `percakapan`, `anggota_percakapan`, `pesan`, RLS, RPC, indeks, trigger `updated_at`, serta publication Realtime.
- `src/services/profil.ts`, `src/types/profil.ts`: akses dan sinkronisasi profil.
- `src/services/pesan.ts`, `src/types/pesan.ts`, `src/lib/pesan-format.ts`: RPC, riwayat, insert, subscription, dan format waktu.
- `src/components/profil/ProfilAvatar.tsx`, `src/app/(tabs)/profil.tsx`: avatar dan Profil.
- `src/app/laporan/saya.tsx`: daftar laporan pemilik, halaman 20 item, edit/status/hapus dengan konfirmasi.
- `src/app/pesan/index.tsx`, `src/app/pesan/[id].tsx`: daftar dan thread percakapan.
- `src/app/barang/[id].tsx`: tombol `Hubungi pelapor`, hanya untuk non-pemilik.
- `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`: route privat dan tab Profil.

## Hasil acceptance staging

API menggunakan pengguna A/B/C sementara dan Chrome menggunakan browser terpisah untuk akun masing-masing.

- Profil A menampilkan nama tampilan dan email; Laporan Saya menampilkan laporan A beserta aksi pemilik.
- B dapat membuka thread dua kali dan menerima ID percakapan yang sama; A dan B dapat membaca/mengirim pesan, serta detail/daftar menunjukkan lawan dan pesan terakhir yang tepat.
- A ditolak saat mencoba memulai chat pada laporan sendiri; RPC tanpa sesi ditolak.
- C tidak dapat membaca percakapan, anggota, atau pesan A–B; RPC detail/daftar tidak membocorkan percakapan. Kirim pesan oleh C serta spoof pengirim A ditolak.
- Insert langsung tabel percakapan/anggota tidak tersedia bagi klien. Update/delete pesan B tidak mengubah baris. Pesan kosong dan pesan 2001 karakter ditolak.
- Tombol Hubungi pelapor ditampilkan untuk B, membuka thread yang sama, dan tidak tampil pada detail laporan milik A.
- Pesan baru A→B dan B→A tampil pada halaman lawan tanpa refresh; setiap pesan hanya muncul satu kali.
- Refresh thread mempertahankan riwayat; pengguna C yang membuka URL thread A–B melihat keadaan tidak tersedia dan tidak mendapat composer.

Akun B/C, profilnya, percakapan, keanggotaan, dan pesan uji dihapus setelah acceptance. Verifikasi staging setelah cleanup: 1 akun, 1 profil, 22 laporan, 1 objek foto sintetis, 0 percakapan, 0 anggota, dan 0 pesan.

## Pemeriksaan akhir

- `npx tsc --noEmit` — lulus.
- `npx expo lint` — lulus.
- `npx expo-doctor` — 20/20 pemeriksaan lulus.
- `npx expo export --platform web` — lulus.
- `.env.local` dipulihkan dari salinan byte-identik setelah uji; hash production sebelum dan sesudah sama. Tidak ada perubahan data production.

## Sisa pekerjaan rilis

- Review/handoff dengan Ulil untuk integrasi Auth/profile trigger dan dengan Cut untuk keyboard/settings.
- Cocokkan tampilan terhadap Figma bila berkas desain tersedia; uji pada perangkat native.
- Jadwalkan penerapan migration profil/chat ke production bersama tim dan pastikan migration Storage write policies production diterapkan sebelum fitur unggah foto dirilis.
- Belum dilakukan deployment hosting production.
