# Rencana Fase Cut Ismaton Nufus

## Tujuan

Menuntaskan skrin 15–18 dari `Pembagian_Tugas_dan_Panduan_TemuBalik_Kelompok_4.docx`: Bantuan/FAQ, konfirmasi keluar, Pengaturan, dan perilaku keyboard. Cut juga mengoordinasikan QA lintas anggota dan menyiapkan dokumentasi/build/deployment bersama tim.

Panduan kelompok menyebut pembagian skrin sebagai tugas utama. Detail database, preferensi lintas perangkat, hosting, dan urutan fase di dokumen ini adalah rencana implementasi yang perlu disesuaikan dengan Figma dan keputusan kelompok.

## Kondisi proyek saat ini

- `src/contexts/AuthContext.tsx` sudah menyediakan `signOut()` dengan scope lokal. Navigasi terlindungi oleh `Stack.Protected` di `src/app/_layout.tsx`.
- Beranda (`src/app/(tabs)/index.tsx`) sudah punya tautan **Keluar** yang memanggil `signOut()` langsung, beserta status loading dan pesan gagal. Dialog konfirmasi belum ada.
- Route Bantuan dan Pengaturan belum dibuat. Profil saat ini hanya memberi catatan bahwa pengaturan akun/keluar dikelola di bagian pengaturan.
- `AuthShell`, form laporan, daftar, filter, dan chat sudah memakai beberapa pola keyboard/scroll. Perlu audit dan uji perangkat; jangan menganggap dukungan dasar itu sudah lulus di HP.
- `app.json` memakai `web.output: "server"`. Berkas `vercel.json`, `netlify.toml`, dan `public/_redirects` belum ada. Tentukan konfigurasi hosting berdasarkan output Expo dan SDK 58 yang sedang dipakai; jangan mengganti ke output statis tanpa uji kompatibilitas.
- `README.md` punya perintah typecheck/lint/doctor/export, tetapi deployment Vercel/Netlify belum disiapkan.

## Keputusan yang perlu ditetapkan di Fase 0

1. Cocokkan posisi/menu FAQ, konfirmasi keluar, dan Pengaturan dengan Figma skrin 15–18.
2. Daftar pertanyaan FAQ dan jawaban yang sesuai fitur TemuBalik. FAQ dapat memakai konten tetap.
3. Pilih preferensi Pengaturan yang benar-benar berdampak. Jangan menambahkan switch yang tidak mengubah perilaku aplikasi.
4. Tentukan cakupan penyimpanan preferensi: lokal per akun/per perangkat, atau Supabase agar tersinkron lintas perangkat. Jika lintas perangkat, perlu tabel dan RLS; jika lokal, data harus dipisahkan berdasarkan `user.id`.
5. Pastikan apakah Bantuan dapat dibuka sebelum login; Pengaturan dan Keluar hanya tersedia bagi pengguna yang masuk.
6. Konfirmasi target hosting yang diminta kelompok dan status environment Supabase untuk Preview/Production.

Jika Figma belum tersedia, implementasi boleh lanjut dengan asumsi sementara: FAQ statis, tombol konfirmasi keluar di Beranda/Pengaturan, Pengaturan berisi hanya preferensi yang disepakati, dan route privat untuk Pengaturan. Tulis asumsi itu di catatan sebelum coding.

## Fase pengerjaan

| Fase | Fokus | Hasil/checkpoint |
| --- | --- | --- |
| 0 | Audit desain, API, Auth, keyboard, dan rilis | Acceptance skrin 15–18, FAQ, preferensi, penyimpanan, dan target hosting disepakati; perubahan layout dikoordinasikan dengan Ulil. |
| 1 | Bantuan/FAQ | Route `/bantuan`, navigasi masuk akal dari aplikasi, FAQ mudah dibaca di HP/desktop, link/jawaban tidak mengarah ke fitur yang belum tersedia. |
| 2 | Konfirmasi keluar | Komponen `LogoutDialog`; Batal menutup dialog tanpa mengubah sesi; konfirmasi memanggil `useAuth().signOut()`; status proses, error, dan redirect ke `/masuk` benar. |
| 3 | Pengaturan dan preferensi | Route `/pengaturan`, preferensi yang dipilih bekerja dan bertahan setelah reload; tidak tertukar antar akun; RLS/migrasi ditambahkan hanya bila memakai Supabase. |
| 4 | Keyboard dan fokus | Login/daftar, pencarian/filter, form laporan, Laporan Saya, dan chat dapat digunakan dengan keyboard nyata; input/tombol tidak tertutup, daftar dapat digulir, dan tombol kirim tetap terjangkau. |
| 5 | Integrasi dan QA A/B/C | FAQ, pembatalan/konfirmasi keluar, persistensi preferensi, perlindungan sesi, isolasi antar akun, error jaringan, dan regresi fitur anggota lain lulus. |
| 6 | Build dan hosting Preview | `tsc`, lint, Expo Doctor, export web; konfigurasi Vercel/Netlify sesuai mode output yang teruji; environment variable dan deep link/refresh route diverifikasi. |
| 7 | Acceptance akhir, bukti, dan handoff | Uji browser/HP, catatan bug dengan PIC, README/panduan demo, bukti Preview/Production/Netlify jika dipakai; production hanya setelah tim menyetujui rilis. |

## Rincian fase dan pemeriksaan

### Fase 0 — Audit dan kontrak

- Baca Figma skrin 15–18 dan catat elemen, navigasi, serta perilaku yang diminta.
- Baca instruksi repo dan dokumentasi Expo SDK 58 sebelum perubahan API Expo/EAS/React Native.
- Sepakati daftar FAQ serta satu atau lebih preferensi dengan efek yang nyata.
- Tentukan cakupan persistensi. Untuk sinkron antar perangkat, rancang migration RLS dengan kolom `user_id` dan uji menggunakan A/B. Untuk lokal, verifikasi data dipisah per akun dan tidak tertinggal setelah logout/pergantian akun.
- Buat tabel acceptance dan tentukan siapa yang menguji Auth, Chat, Profil, Laporan Saya, dan deployment.

**Lulus jika:** keputusan desain/persistensi/hosting tertulis dan tidak ada konflik perubahan `src/app/_layout.tsx` atau `(tabs)/_layout.tsx` dengan Ulil/Salsabila.

### Fase 1 — Bantuan/FAQ

- Buat layar `/bantuan` dengan konten statis yang menjawab: membuat laporan, mencari/filter, mengedit/menyelesaikan laporan, memakai foto, memulai chat, dan privasi dasar.
- Tambahkan navigasi sesuai Figma, misalnya dari Pengaturan atau Profil. Gunakan label aksesibilitas, urutan judul yang jelas, dan layout yang tetap terbaca pada lebar HP.
- Hindari menjanjikan fitur yang belum aktif seperti push notification atau pemulihan barang otomatis.

**Lulus jika:** FAQ dapat dibuka dari alur yang disepakati, setiap pertanyaan/jawaban tampil, navigasi kembali bekerja, dan halaman tidak overflow pada HP/desktop.

### Fase 2 — Dialog konfirmasi keluar

- Pertahankan `signOut()` yang sudah ada dari `AuthContext`; pindahkan pemicunya ke dialog konfirmasi yang konsisten dengan desain.
- **Batal** menutup dialog dan mempertahankan sesi. **Keluar** menonaktifkan aksi berulang, menampilkan proses, memanggil signOut, lalu memastikan route privat mengarah ke `/masuk`.
- Jika signOut gagal, tampilkan error yang bisa dipahami dan jangan menampilkan status seolah pengguna sudah keluar.
- Pertimbangkan akses dari Beranda dan Pengaturan sesuai Figma; jangan membuat dua implementasi signOut berbeda.

**Lulus jika:** Batal tidak mengubah sesi; Keluar membersihkan sesi lokal dan melindungi route; login kembali memulihkan data akun baru tanpa sisa data layar akun sebelumnya.

### Fase 3 — Pengaturan dan persistensi

- Implementasikan hanya preferensi yang disepakati dan memiliki dampak terukur.
- Bila data harus lintas perangkat, buat migration berurutan, service `src/services/preferensi.ts`, kebijakan RLS berdasarkan `auth.uid()`, dan uji A tidak dapat membaca/mengubah preferensi B.
- Bila hanya perlu tersimpan di perangkat, gunakan penyimpanan lintas platform yang cocok dengan dependency proyek; kunci data dengan ID pengguna, pulihkan saat akun yang sama masuk, dan bersihkan/isolasi saat ganti akun.
- Sediakan keadaan loading, kosong/default, gagal, dan penyimpanan berhasil. Jelaskan pilihan yang belum didukung.

**Lulus jika:** nilai preferensi yang dipilih benar-benar memengaruhi aplikasi dan bertahan sesuai cakupan yang disepakati, termasuk setelah logout/login dan pergantian akun.

### Fase 4 — Keyboard dan fokus

- Audit `AuthShell`, `FormLaporan`, Beranda/list/filter, Laporan Saya, serta thread chat yang sudah memiliki pola keyboard dasar.
- Uji Android, iOS bila tersedia, dan browser: fokus input, tombol submit, scroll ke field terakhir, area aman, keyboard membuka/menutup, dan tombol kembali.
- Periksa composer chat saat keyboard terbuka, pencarian saat mengetik, modal/filter, serta tombol aksi bagian bawah form. Ubah hanya lokasi yang gagal.
- Gunakan dokumentasi Expo SDK 58/React Native yang sesuai sebelum mengubah komponen atau konfigurasi native.

**Lulus jika:** pengguna dapat mencapai setiap field dan aksi dengan keyboard terbuka; tidak ada teks/input tertutup permanen atau kehilangan fokus yang menghambat alur.

### Fase 5 — QA integrasi A/B/C

- Akun A: FAQ dan pengaturan; batal keluar; konfirmasi keluar; login kembali; verifikasi preferensi.
- Akun B: verifikasi nilai pengaturan B tidak sama dengan A bila preferensi per akun.
- Akun C: route privat meminta login; tidak dapat membaca data preferensi akun lain jika memakai database.
- Jalankan regresi: login/daftar, pencarian/filter, buat/edit/hapus laporan (gunakan data sintetis), foto, chat realtime, refresh, dan kondisi gagal.
- Catat browser/perangkat, langkah, hasil, screenshot/log, PIC perbaikan, dan hasil retest. Jangan mengubah data production saat acceptance.

**Lulus jika:** setiap checkpoint punya bukti, bug ada pemiliknya, dan regresi yang terdampak diuji ulang.

### Fase 6 — Build dan hosting Preview

- Jalankan `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor`, dan `npx expo export --platform web`.
- Baca dokumentasi Expo SDK 58 untuk `web.output: "server"` saat ini dan persyaratan target Vercel/Netlify. Uji route dinamis, refresh deep link, auth redirect, aset, dan environment variable pada Preview.
- Tambahkan `vercel.json`, `netlify.toml`, atau `public/_redirects` hanya bila diperlukan oleh mode output yang dipilih; jangan menyalin konfigurasi statis dari panduan tanpa memastikan kecocokannya.
- Gunakan publishable key melalui environment variable publik yang disediakan; jangan masukkan password database atau service-role key ke bundle/commit.

**Lulus jika:** build produksi lokal dan Preview berjalan, route tetap bekerja saat refresh, dan auth memakai project environment yang benar.

### Fase 7 — Acceptance akhir dan serah-terima

- Jalankan matriks acceptance skrin 15–18 di browser dan HP yang tersedia.
- Verifikasi Vercel Preview/Production dan Netlify jika keduanya memang diwajibkan kelompok; cocokkan Redirect URLs Supabase dengan domain yang dipakai.
- Perbarui README dan panduan demo; kumpulkan tautan repo/deployment serta bukti pengujian nyata.
- Handoff: Ulil untuk Auth/layout; Salsabila untuk Profil/Chat; seluruh PIC untuk regresi fitur masing-masing. Cut mengoordinasikan temuan dan konfigurasi deployment, bukan mengambil alih perbaikan modul anggota lain.

**Lulus jika:** acceptance tercatat, perubahan siap ditinjau, bukti rilis ada, dan deployment production dilakukan setelah keputusan tim.

## Catatan pelaksanaan Fase 0–5 (14 Desember 2026)

- **Fase 0–2 selesai.** `/bantuan` memuat FAQ statis yang dapat dibuka tanpa login; tautan tersedia dari Profil dan Pengaturan. `LogoutDialog` dipakai dari Beranda dan Pengaturan; Batal/Escape/back mempertahankan sesi, sedangkan konfirmasi memanggil `signOut()` lokal. Acceptance fase 0–2 lulus.
- **Fase 3 selesai dengan preferensi perangkat per akun.** Preferensi yang dipilih adalah **Tampilkan foto laporan** dan berdampak pada kartu Beranda/Hilang/Ditemukan. Nilai disimpan di `localStorage` dengan kunci `temubalik:preferensi:v1:<user id>` melalui `src/services/preferensi.ts` dan `src/contexts/PreferensiContext.tsx`; default aktif. Tidak ada tabel/migration karena cakupan perangkat. Gagal baca/simpan menampilkan pesan dan nilai lama dipertahankan.
- **Fase 4 selesai untuk browser.** Fokus berurutan di Masuk/Daftar, Enter mengirim dari field terakhir, `KeyboardAvoidingView` padding, dan tutup keyboard saat gulir diterapkan pada form laporan, chat, daftar, dan pencarian. Form dapat diselesaikan pada tinggi 420 px. Implementasi sudah dicocokkan dengan panduan keyboard Expo SDK 58 (padding pada kedua platform; `tabBarHideOnKeyboard` aktif). Uji Android/iOS belum dapat dijalankan karena mesin ini tidak memiliki Android SDK/emulator ataupun perangkat, dan iOS memerlukan macOS; checklist perangkat ada di `docs/pengujian-cut-fase3-5.md`. Fase ini belum boleh diklaim lulus untuk native.
- **Fase 5 lulus di Chrome staging.** Checkpoint: proteksi route Pengaturan untuk tamu, FAQ publik, fokus/Enter auth, pendaftaran nyata dengan konfirmasi email lalu login dan sesi bertahan setelah reload, preferensi bertahan setelah reload, foto kartu mengikuti switch, Space mengubah switch, Batal/Escape keluar, kegagalan `localStorage.setItem`, isolasi A/B, default akun C, pencarian/filter, error 503 + retry, form 420 px, serta lebar 390/1280 px tanpa overflow/pageerror. Bukti lengkap: `docs/pengujian-cut-fase3-5.md` dan `docs/bukti/`.
- **Regresi lulus.** Fase 3–6 (buat/edit/tandai selesai/hapus + foto), pendaftaran/login, chat API/UI, isolasi A/B/C, dan Realtime diuji ulang di staging. Setelah uji, akun B/C, akun pendaftaran, percakapan/pesan, serta laporan/foto sintetis dibersihkan; staging kembali ke 22 laporan, 1 foto, 1 akun, dan 0 data chat. `npx tsc --noEmit` dan `npx expo lint` lulus.
- **Fase 6 selesai untuk build produksi lokal/Preview lokal.** Lihat catatan Fase 6–7 di bawah. `.env.local` dipulihkan ke production setelah pengujian.

## Catatan pelaksanaan Fase 6–7 (14 Desember 2026)

- **Fase 6 lulus di lingkungan lokal.** `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` (20/20), dan `npx expo export --platform web` lulus. `npx expo serve --port 8090` menyajikan build `server`; tamu terlindungi, FAQ publik, aset, login/profil, deep link `/barang/[id]` setelah reload, daftar, Laporan Saya, Pesan, preferensi foto, logout, serta layout 390/1280 px lulus tanpa overflow/pageerror. Request hanya menuju staging `riiuwlhssqmfxtwdhmwm`, bukan production.
- **Bukti fase 6:** `docs/pengujian-cut-fase6-7.md`, `docs/bukti/cut67-preview-results.log`, dan screenshot `docs/bukti/cut67-*.png`. Setelah uji, `.env.local` production dipulihkan (hash terverifikasi) dan server 8090 dihentikan.
- **Hosted Preview fase 7 selesai.** Project EAS `@alsyaariscaputris-team/temubalik` (`de9ff9ae-6d53-4393-a8ff-9b9d551e314e`), preview subdomain `temubalik-foundnlost`, deployment `https://temubalik-foundnlost--5ota90zvqq.expo.app`. Acceptance hosted penuh lulus dengan env staging, hanya mengakses Supabase staging, tanpa overflow/pageerror. Bukti: `docs/bukti/cut67-hosted-results.log` dan `docs/bukti/cut67-hosted-*.png`.
- **Production belum dideploy.** Menunggu persetujuan tim, Redirect URLs Supabase hosted, dan policy tulis Storage production. Konfigurasi SPA statis Vercel/Netlify sengaja tidak ditambahkan karena output `server`; Expo Hosting adalah target resmi. Runbook ada di `docs/pengujian-cut-fase6-7.md`.
- **Tetap terblokir:** acceptance perangkat native (tidak ada Android SDK/emulator/perangkat; iOS memerlukan macOS).

## Berkas kandidat

- `src/app/bantuan.tsx`
- `src/app/pengaturan.tsx`
- `src/components/auth/LogoutDialog.tsx`
- `src/services/preferensi.ts` bila perlu service tersendiri
- `supabase/migrations/202612130005_05_preferensi.sql` hanya bila preferensi disimpan di Supabase
- `README.md`, `docs/pengujian.md`, konfigurasi hosting yang dipilih, serta bukti rilis

## Cara melanjutkan

Mulai dengan instruksi seperti **“Lanjutkan Fase 0 Cut dari `RENCANA-CUT.md`; cek Figma skrin 15–18 dan tetapkan preferensi sebelum coding.”** Setelah checkpoint satu fase lulus, lanjutkan dengan **“Lanjutkan Fase 1 Cut.”**
