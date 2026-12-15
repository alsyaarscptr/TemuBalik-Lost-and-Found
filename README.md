# TemuBalik

TemuBalik adalah aplikasi barang hilang dan ditemukan berbasis web dan mobile yang membantu civitas kampus melaporkan barang yang hilang, mengumumkan barang temuan, serta menghubungi pelapor secara langsung. Aplikasi ini menyediakan pencarian dan filter laporan, unggah foto, manajemen laporan milik sendiri, dan chat real-time dalam satu tempat.

## Tech Stack & Fitur Utama

**Tech Stack**

- **Bahasa:** TypeScript
- **Framework:** Expo SDK 58, React Native 0.88, React 19, Expo Router
- **Database & Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime)
- **UI & Tools:** Expo Image, Expo Image Picker, React Native SVG, ESLint, EAS/Expo Hosting

**Fitur Utama**

1. **Autentikasi** — daftar, masuk, lupa kata sandi, pemulihan sesi, dan proteksi halaman privat (middleware web + protected route + RLS).
2. **Laporan Hilang & Ditemukan** — buat laporan dengan foto, pencarian nama barang, filter kategori/status, dan paginasi.
3. **Detail & Aksi Pemilik** — lihat detail laporan, edit, tandai selesai, dan hapus laporan milik sendiri.
4. **Chat Real-time** — tombol **Hubungi pelapor** membuka percakapan dengan pemilik laporan dan pesan diperbarui tanpa refresh.
5. **Profil & Pengaturan** — ringkasan akun, Laporan Saya, preferensi tampilan foto, FAQ, dan konfirmasi keluar.

## Prasyarat & Instalasi

**Prasyarat**

- Node.js **22.13+** dan npm
- Git
- Akun/proyek Supabase (untuk database, autentikasi, storage, dan chat)
- Expo Go di perangkat mobile (opsional) atau browser untuk mode web

**Langkah instalasi**

1. Clone repository dan masuk ke folder proyek:

```bash
git clone https://github.com/alsyaarscptr/TemuBalik-Lost-and-Found.git
cd TemuBalik-Lost-and-Found
```

2. Pasang dependency:

```bash
npm ci
```

3. Salin file environment lalu isi kredensial proyek Supabase kamu:

```powershell
Copy-Item .env.example .env.local
```

```bash
# macOS/Linux
cp .env.example .env.local
```

Isi `.env.local`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

> Gunakan **publishable key** pada aplikasi. Jangan menaruh password database atau secret/service-role key di `.env.local` atau kode klien.

4. Siapkan database Supabase (lewati jika proyek Supabase tujuan sudah memiliki skema):

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Migrasi di `supabase/migrations/` membuat tabel laporan, profil, chat, bucket foto privat, serta kebijakan RLS/Storage.

5. Jalankan aplikasi:

```bash
npx expo start
```

Tekan `w` untuk membuka versi web di `http://localhost:8081`, atau scan QR code dengan Expo Go. Kamu juga bisa langsung menjalankan target tertentu:

```bash
npx expo start --web
npx expo start --android
npx expo start --ios
```

**Perintah pengecekan**

```bash
npx tsc --noEmit
npm run lint
npx expo-doctor
npx expo export -p web
npx expo serve dist --port 8090
```

## Cara Menjalankan & Contoh Penggunaan

### Menjalankan

```bash
npx expo start
```

- Web lokal: buka `http://localhost:8081`
- Preview online: **https://temubalik-foundnlost--f3lmt33a2s.expo.app**

### Kredensial Uji Coba

Tidak ada akun uji bawaan di repository. Buat akun melalui halaman **Daftar** (`/daftar`), lalu masuk melalui `/masuk`. Jika proyek Supabase yang dipakai mengaktifkan konfirmasi email, buka inbox dan klik tautan konfirmasi sebelum masuk.

### Contoh Alur Penggunaan

1. Buka aplikasi dan pilih **Daftar** untuk membuat akun, atau **Masuk** jika sudah punya akun.
2. Di Beranda, pilih **Lapor Hilang** atau **Lapor Temuan**.
3. Isi formulir laporan, contohnya:

   | Field | Contoh isian |
   | --- | --- |
   | Jenis | Hilang |
   | Nama barang | Dompet kulit |
   | Kategori | Tas |
   | Lokasi | Perpustakaan Pusat |
   | Tanggal kejadian | 2026-12-15 |
   | Deskripsi | Dompet warna cokelat berisi kartu identitas |
   | Foto | foto-dompet.jpg |

4. Simpan laporan. Laporan akan tampil di Beranda dan tab **Hilang** (atau **Ditemukan** untuk laporan temuan).
5. Gunakan kolom pencarian dan filter kategori/status untuk menemukan laporan. Klik kartu untuk membuka detail laporan.
6. Pada laporan milik sendiri, gunakan tombol **Edit**, **Tandai selesai**, atau **Hapus**. Laporan milik orang lain memiliki tombol **Hubungi pelapor** untuk memulai chat.
7. Buka tab **Profil** untuk melihat akun, membuka **Laporan Saya**, membuka **Pesan**, mengatur preferensi tampilan foto, atau membaca **Bantuan**.

## Struktur Folder

```text
TemuBalik-Lost-and-Found/
├── src/
│   ├── app/                     # Route Expo Router / halaman aplikasi
│   │   ├── +middleware.ts       # Middleware autentikasi web
│   │   ├── (tabs)/              # Beranda, Hilang, Ditemukan, Profil
│   │   ├── barang/[id].tsx      # Detail laporan
│   │   ├── laporan/             # Buat, edit, dan Laporan Saya
│   │   ├── pesan/               # Daftar percakapan dan thread chat
│   │   ├── masuk.tsx            # Halaman login
│   │   ├── daftar.tsx           # Halaman pendaftaran
│   │   ├── pengaturan.tsx       # Pengaturan preferensi
│   │   └── bantuan.tsx          # FAQ
│   ├── components/              # Komponen UI, form, navigasi, dan kartu laporan
│   ├── contexts/                # Context autentikasi dan preferensi
│   ├── services/                # Akses Supabase: laporan, foto, chat, profil
│   ├── hooks/                   # Custom hooks pengambilan data
│   ├── lib/                     # Helper format, error, dan feedback auth
│   ├── constants/               # Konstanta kategori dan tema
│   ├── theme/                   # Token warna, font, layout, tipografi
│   └── types/                   # Definisi tipe TypeScript
├── supabase/
│   └── migrations/              # Skema database, RLS, Storage, dan chat
├── assets/                      # Ikon, gambar, dan aset aplikasi
├── scripts/                     # Skrip utilitas proyek
├── .env.example                 # Contoh variabel environment
├── app.json                     # Konfigurasi Expo
├── package.json                 # Dependency dan script npm
├── tsconfig.json                # Konfigurasi TypeScript
└── README.md
```
