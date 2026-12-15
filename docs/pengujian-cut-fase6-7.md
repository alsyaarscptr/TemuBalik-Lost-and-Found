# Pengujian Cut Fase 6–7

Tanggal: 14 Desember 2026  
Lingkungan: Windows, Node.js 24.21.0, Chrome 158.0.8127.109, Expo SDK 58.1.3, React Native 0.88.2  
Supabase uji: staging `riiuwlhssqmfxtwdhmwm`  
Supabase production: `scekfkpjiayzycuhqfbp` (tidak diubah)

## Status

- **Fase 6 lulus untuk build produksi lokal dan Preview lokal.**
- **Hosted Preview lulus acceptance penuh** di `https://temubalik-foundnlost--5ota90zvqq.expo.app`.
- **Production belum dideploy:** menunggu persetujuan tim, Redirect URLs hosted, dan policy tulis Storage production. Semua langkah yang tidak membutuhkan persetujuan produksi sudah diselesaikan.
- Uji perangkat native tetap tidak dapat dijalankan di mesin ini (tidak ada Android SDK/emulator/perangkat; iOS memerlukan macOS).

## Fase 6 — hasil build dan Preview lokal

Perintah yang dijalankan:

```sh
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform web
npx expo serve --port 8090
```

Hasil:

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript | Lulus |
| ESLint Expo | Lulus |
| Expo Doctor | 20/20 lulus |
| Export web (`web.output: "server"`) | Lulus; `dist/` berisi server render dan 23 bundle web |
| Preview lokal `http://localhost:8090` | Lulus |
| Env build | Hanya `https://riiuwlhssqmfxtwdhmwm.supabase.co`; tidak ada request ke Supabase production |
| Runtime | Tidak ada `pageerror` atau console error |

### Acceptance build/Preview

| Pemeriksaan | Hasil |
| --- | --- |
| Tamu membuka `/` | Dialihkan ke `/masuk` |
| FAQ publik `/bantuan` dan accordion | Tampil dan dapat dibuka tanpa login |
| Direct link privat `/pengaturan` dan `/barang/[id]` | Dialihkan ke `/masuk` |
| Respons server `/bantuan` | HTTP 200, `text/html`, memuat bundle Expo |
| `favicon.ico` dan bundle JS | Tersaji HTTP 200 |
| Login akun staging | Berhasil, lalu Beranda tampil |
| Profil | Nama akun sesuai setelah hidrasi |
| Deep link `/barang/[id]` + reload | Detail tetap tampil setelah refresh |
| `/hilang` | Daftar dan input pencarian tampil |
| `/laporan/saya` | Tampil |
| `/pesan` | Tampil |
| Preferensi foto | Switch mengubah kartu dan bertahan setelah reload |
| Logout | Sesi berakhir; `/profil` kembali dilindungi |
| Mobile 390 px | FAQ, Beranda, detail, dan Pengaturan tanpa overflow horizontal |
| Desktop 1280 px | Masuk, Beranda, dan Pengaturan tanpa overflow horizontal |

Bukti:

- `docs/bukti/cut67-preview-results.log`
- `docs/bukti/cut67-bantuan-mobile.png`
- `docs/bukti/cut67-beranda-mobile.png`
- `docs/bukti/cut67-detail-mobile.png`
- `docs/bukti/cut67-pengaturan-mobile.png`
- `docs/bukti/cut67-masuk-desktop.png`
- `docs/bukti/cut67-pengaturan-desktop.png`

Setelah pengujian, `.env.local` dipulihkan ke production (hash backup terverifikasi) dan server Preview 8090 dihentikan. `dist/` build staging dihapus agar bundle staging tidak keliru dipakai untuk deployment production; build harus dibuat ulang dari env yang sesuai.

## Hosted Preview Expo Hosting

Project EAS: `@alsyaariscaputris-team/temubalik`  
Project ID: `de9ff9ae-6d53-4393-a8ff-9b9d551e314e`  
Preview deployment: `https://temubalik-foundnlost--5ota90zvqq.expo.app` (deployment ID `5ota90zvqq`)  
Preview subdomain permanen: `temubalik-foundnlost` (nama pilihan pengguna dinormalisasi ke huruf kecil)  
Production URL yang akan tersedia setelah deploy: `https://temubalik-foundnlost.expo.app/`

Deployment dilakukan dari `dist/` build `server` dengan env **staging**, memakai:

```sh
npx eas-cli@latest init --account alsyaariscaputris-team --non-interactive
npx expo export --platform web
npx eas-cli@latest deploy --non-interactive --dev-domain temubalik-foundnlost
```

Acceptance hosted diulang penuh dan lulus: proteksi route tamu, FAQ publik, HTML server 200, aset, login staging, Profil, deep link detail setelah reload, `/hilang`, `/laporan/saya`, `/pesan`, preferensi foto, logout, layout 390/1280 px, tanpa overflow/pageerror, dan hanya mengakses Supabase staging. Bukti: `docs/bukti/cut67-hosted-results.log` serta `docs/bukti/cut67-hosted-*.png`.

Setelah deploy, env production dipulihkan kembali ke `scekfkpjiayzycuhqfbp` dan hash backup terverifikasi.

## Fase 7 — hosted Preview/Production

### Kondisi tersisa sebelum Production

1. Deployment production belum disetujui tim.
2. Redirect URLs Supabase production belum ditambahkan; URL Preview hosted juga perlu ditambahkan bila signup/konfirmasi email/reset sandi akan diuji.
3. Policy tulis Storage production `202612130002_add_foto_barang_write_policies.sql` belum diterapkan, sehingga unggah/ganti/hapus foto production belum siap.
4. Deployment production harus memakai env production, bukan staging, dan acceptance hosted diulang pada URL production.
5. Uji perangkat native masih terblokir oleh tidak adanya Android SDK/emulator/perangkat dan macOS untuk iOS.
6. `web.output: "server"` membutuhkan hosting dengan dukungan server rendering. **Expo Hosting adalah target resmi yang sesuai.** Konfigurasi SPA statis Vercel/Netlify (`vercel.json`, `netlify.toml`, `_redirects`) tidak ditambahkan karena tidak menyelesaikan kebutuhan output server dan berisiko merusak routing.

### Urutan deployment

Sudah dijalankan untuk Preview:

```sh
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest init --account alsyaariscaputris-team --non-interactive
npx expo export --platform web
npx eas-cli@latest deploy --non-interactive --dev-domain temubalik-foundnlost
```

Hasil:

- Preview: `https://temubalik-foundnlost--5ota90zvqq.expo.app/`
- Production URL yang disiapkan: `https://temubalik-foundnlost.expo.app/`

Production (hanya setelah persetujuan dan prasyarat Supabase production):

```sh
npx expo export --platform web
npx eas-cli@latest deploy --non-interactive --prod
```

Deployment Expo Hosting bersifat immutable. Simpan deployment ID agar rollback dapat memakai `eas deploy:alias --prod --id=<deploymentId>`.

### Environment dan Supabase

- Build web mengambil `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` saat `expo export`. Hanya publishable key yang boleh dipakai; jangan pernah menaruh password database atau service-role key di env publik, `dist`, atau commit.
- Hosted Preview harus memakai env staging. Build production baru dibuat setelah env production disetujui.
- Tambahkan URL berikut ke **Redirect URLs** project Supabase yang sesuai:
  - `http://localhost:8081/**` (pengembangan)
  - `http://localhost:8090/**` (Preview lokal)
  - `https://temubalik-foundnlost--*.expo.app/**` (Preview hosted)
  - `https://temubalik-foundnlost.expo.app/**` (Production)
  - `https://<custom-domain>/**` bila memakai domain kustom
- Login/password dan acceptance Preview hosted sudah lulus tanpa perubahan allow list. Signup, konfirmasi email, dan reset sandi hosted tetap memerlukan Redirect URLs di atas; akses dashboard Supabase belum tersedia pada sesi ini, jadi perubahan allow list harus dilakukan PIC Supabase.
- Untuk production, terapkan migrasi policy tulis Storage foto `supabase/migrations/202612130002_add_foto_barang_write_policies.sql` lebih dahulu dan verifikasi unggah/ganti/hapus foto. Jangan mengubah project production tanpa persetujuan tim.
- Acceptance hosted sudah dijalankan dengan `E2E_BASE_URL=https://temubalik-foundnlost--5ota90zvqq.expo.app`; log dan screenshot tersimpan di `docs/bukti/`.

### Handoff

- Ulil: Auth/layout dan redirect URL.
- Salsabila: Profil, Laporan Saya, Pesan/Chat.
- Rayyan/Alsya: daftar/filter serta detail/form/foto laporan.
- Cut: koordinasi acceptance, bukti, konfigurasi deployment, dan verifikasi URL hosted.

## Kesimpulan

Fase 6 selesai untuk build produksi lokal dan Preview lokal berbasis staging. Hosted Preview fase 7 juga sudah dideploy dan lulus acceptance penuh. Production belum boleh diklaim selesai sampai tim menyetujui, Redirect URLs hosted ditambahkan, dan policy tulis Storage production diterapkan. Tidak ada data production yang diubah.
