# TemuBalik

Aplikasi barang hilang dan ditemukan Kelompok 4, menggunakan Expo SDK 58, Expo Router, dan Supabase. Proyek memuat pekerjaan Ulil untuk autentikasi/Beranda, Fase 1–5 Rayyan untuk komponen, daftar, pencarian, serta filter laporan, pekerjaan Alsya untuk detail/form/tindakan laporan dan Storage foto, serta pekerjaan Salsabila untuk Profil, Laporan Saya, dan Pesan/Chat.

## Menjalankan proyek

Gunakan Node.js 22.13 atau lebih baru dan npm.

1. Jalankan `npm ci` dari folder proyek.
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan publishable key proyek Supabase kelompok.
3. Jalankan `npx expo start`, lalu buka web lewat tombol `w` atau `http://localhost:8081`.

`.env.local` diabaikan Git. Gunakan publishable key pada aplikasi; password database dan secret/service-role key tidak digunakan di klien.

```sh
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export -p web
npx expo serve dist --port 8090
```

Build saat ini menggunakan `web.output: "server"`. Hosting memakai **Expo Hosting** (mendukung server rendering). Hosted Preview desain baru: https://temubalik-foundnlost--75xneaoiby.expo.app. Project EAS: `@alsyaariscaputris-team/temubalik` (`de9ff9ae-6d53-4393-a8ff-9b9d551e314e`). Production belum dideploy dan menunggu persetujuan tim serta prasyarat Supabase production; lihat `docs/pengujian-cut-fase6-7.md`.

## Kontrak autentikasi

Semua layar memakai `useAuth()` dari `src/contexts/AuthContext.tsx`, di dalam `AuthProvider` pada root layout.

```tsx
const { session, user, isLoading, signIn, signUp, signOut } = useAuth();
```

- `signIn(email, password)` masuk ke akun. `signUp(fullName, email, password)` mengembalikan `{ requiresEmailConfirmation }`; jangan menganggap pendaftaran selalu langsung menghasilkan sesi.
- Nama lengkap disimpan pada `user.user_metadata.full_name`. Setiap penulisan laporan menggunakan `user.id` dari akun aktif.
- `isLoading` menandakan pemulihan sesi awal. Beranda dilindungi `Stack.Protected`; sesudah keluar atau sesi hilang, pengguna diarahkan ke `/masuk`.
- `signOut()` memakai scope `local` untuk keluar dari sesi perangkat ini. SDK menghapus sesi lokal sebelum meminta pencabutan refresh token di server.
- Sesi disimpan melalui storage Supabase dan dipulihkan ketika halaman dimuat ulang. Auto-refresh native mengikuti `AppState`; web mengikuti pengelolaan visibilitas bawaan Supabase.

Route Auth: `/masuk`, `/daftar`, alias `/register`, `/lupa-kata-sandi`, dan `/atur-ulang-kata-sandi`. Pengguna yang sudah masuk diarahkan dari halaman masuk/daftar ke Beranda. Kedua halaman pemulihan tetap dapat diakses agar tautan email bisa diselesaikan.

Pemulihan memakai `resetPasswordForEmail` dengan tujuan `Linking.createURL('atur-ulang-kata-sandi')`. Supabase perlu mengizinkan origin aplikasi pada Redirect URLs; pengembangan saat ini memakai `http://localhost:8081/**`. Halaman reset memverifikasi sesi dari parameter tautan, membersihkan parameter sensitif, lalu menyimpan sandi lewat `updateUser`.

## Data Beranda dan integrasi tim

`src/lib/reports.ts` menyediakan tipe `Laporan`, `JenisLaporan`, `StatusLaporan`, `StatistikLaporan`, serta:

- `getLaporanTerbaru(limit = 20, signal?)`: 11 kolom laporan, urutan `created_at` terbaru kemudian `id`. Parameter `signal` opsional membatalkan permintaan saat layar ditinggalkan.
- `getStatistikLaporan(signal?)`: `{ hilang, ditemukan, selesai }` melalui hitungan database. Hilang/ditemukan mencakup semua status pada jenis tersebut; selesai menghitung `status = 'selesai'`.

Pencarian Beranda menyaring maksimal 20 laporan terbaru yang telah dimuat, berdasarkan nama, kategori, deskripsi, atau lokasi. Pencarian tidak membedakan huruf besar/kecil. Tombol Segarkan, fokus ulang layar, dan aplikasi kembali aktif memuat ulang laporan/statistik. Permintaan lama dibatalkan dan data dibatasi per akun agar tidak menimpa akun berikutnya.

Tabel bersama: `public.laporan`, dengan kolom `id`, `user_id`, `jenis`, `nama_barang`, `kategori`, `deskripsi`, `lokasi`, `tanggal_kejadian`, `foto_path`, `status`, dan `created_at`. `jenis` berisi `hilang|ditemukan`; `status` berisi `aktif|selesai`. Migrasi skema/RLS tersedia di `supabase/migrations/202612120001_create_laporan.sql`. Tabel sudah ada pada proyek kelompok; periksa keadaan database sebelum menerapkan migrasi pada proyek yang sama.

Tombol Lapor Hilang/Temuan di Beranda membuka `/laporan/buat`, dan detail laporan milik pengguna menyediakan tombol Edit menuju `/laporan/edit/[id]`. Profil, Laporan Saya, dan Pesan/Chat dijelaskan pada bagian Salsabila di bawah.

## Rayyan: daftar dan layanan baca

Tab **Hilang** (`/hilang`) dan **Ditemukan** (`/ditemukan`) berada dalam kelompok privat yang sama dengan Beranda. Keduanya memakai `LaporanListScreen` dengan query `jenis` yang sesuai, urutan terbaru, keadaan memuat/kosong/error, retry, serta tombol Segarkan. Daftar memuat 20 baris per halaman dengan tombol Sebelumnya/Berikutnya dan hitungan total dari database; fokus ulang layar mengambil ulang data.

Kategori yang disepakati: **Elektronik, Dokumen, Aksesori, Pakaian, Buku, Kunci, Tas, Lainnya**. Nilainya disimpan pada `src/constants/laporan.ts` untuk dipakai juga oleh form laporan. Jenis/status/11 kolom laporan tetap mengikuti kontrak tabel yang ada.

Komponen bersama tersedia di `src/components/`: `BarangCard`, `SearchBar`, `StatusBadge`, dan `FilterPanel`. Kartu menerima `laporan`, `fotoUrl` opsional, serta `onPress` opsional. Tanpa foto atau saat foto gagal, kartu menampilkan pengganti. Panel filter menerima nilai kategori/status, menyimpan pilihan sementara, serta menyediakan batal/reset/terapkan. Pilihan radio memakai `aria-checked` dan kelompok bernama agar statusnya tersedia untuk teknologi bantu. Panel web langsung aktif ketika dibuka sehingga Escape dapat menutupnya; native memakai animasi fade.

Fase 5 menghubungkan `SearchBar` dan `FilterPanel` ke kedua tab. Pencarian nama tidak membedakan huruf besar/kecil dan memakai query database sebelum pembagian halaman. Pengetikan menunggu 300 ms; Enter langsung menerapkan kata kunci. Spasi di awal/akhir diabaikan, dan teks kosong menghapus pembatasan nama. Nama, kategori, status, dan jenis diterapkan bersamaan. Pilihan panel baru berlaku setelah Terapkan filter; Batal, Escape di web, atau kembali di Android membuang perubahan sementara. Reset filter dalam panel mereset pilihan sementara kategori/status, lalu Terapkan filter menyimpannya.

Filter aktif tampil sebagai tombol yang dapat dihapus satu per satu. Hapus pencarian mempertahankan kategori/status; Reset semua dan Tampilkan semua laporan membersihkan seluruh kriteria. Perubahan kriteria kembali ke halaman pertama, sedangkan refresh/pagination mempertahankan kriteria. Setiap tab menyimpan pencarian dan filternya sendiri selama sesi layar, dan keluar akun membersihkannya. `useLaporanList` membatalkan permintaan lama serta memisahkan hasil berdasarkan akun, jenis, kriteria, dan halaman. Hasil nihil memiliki penjelasan dan tombol pemulihan; kegagalan permintaan tetap dibedakan dari nol hasil.

`src/services/laporan-read.ts` menjadi sumber pembacaan bersama:

| Fungsi | Hasil |
| --- | --- |
| `getDaftarLaporan(options?, signal?)` | `{ laporan, total, page, pageSize, hasMore }`; opsi `jenis`, `kategori`, `status`, `search`, `page`, `pageSize`. Pencarian nama memakai `ilike`. |
| `getDetailLaporan(id, signal?)` | Satu `Laporan` atau `null` untuk ID tidak valid/tidak ditemukan. |
| `getLaporanSaya(options?, signal?)` | Hasil halaman untuk `user.id` yang diverifikasi melalui Supabase Auth. |
| `getLaporanTerbaru(limit?, signal?)` | Laporan terbaru untuk Beranda. |
| `getStatistikLaporan(signal?)` | `{ hilang, ditemukan, selesai }` sesuai definisi statistik sebelumnya. |

Tipe ada pada `src/types/laporan.ts`. Semua fungsi melempar error bila permintaan gagal dan menerima `AbortSignal` opsional. `src/lib/reports.ts` mengekspor ulang fungsi/tipe lama agar Beranda tetap memakai sumber yang sama. Filter kategori memakai kecocokan nilai tersimpan; kontrak kategori harus sama dengan form.

### Alsya: kontrak tulis laporan (Fase 0–2)

`src/services/laporan-write.ts` mengekspor `buatLaporan`, `perbaruiLaporan`, `tandaiLaporanSelesai`, dan `hapusLaporan`. Input memakai kontrak kolom di atas; kategori divalidasi terhadap `KATEGORI_LAPORAN`, tanggal memakai `YYYY-MM-DD`, dan status awal selalu `aktif`. Setiap mutasi memverifikasi pengguna dengan `auth.getUser()`, tidak menerima `user_id` dari form, serta membatasi update/delete dengan `id` dan `user_id`. Laporan yang tidak ditemukan atau bukan milik pengguna menghasilkan error yang sama. `hapusLaporan` mengembalikan laporan terhapus, termasuk `foto_path`, agar tahap Storage dapat membersihkan foto setelah penghapusan database berhasil.

Migration RLS `202612120001_create_laporan.sql` sudah ada dan terverifikasi pada project production: baca untuk pengguna login, insert hanya dengan `user_id = auth.uid()`, dan update/delete hanya ketika pemiliknya sama. Migration tidak dijalankan ulang pada production.

Policy tulis Storage ditambahkan di `202612130002_add_foto_barang_write_policies.sql` dan diterapkan ke staging: insert/update/delete hanya untuk path dengan folder pertama `auth.uid()`. Uji staging memakai transaksi yang di-rollback: pemilik berhasil update dan insert laporan; pengguna lain mendapat 0 baris untuk update/delete dan insert laporan ditolak `42501`. Storage: insert ke folder sendiri berhasil, insert ke folder pengguna lain ditolak `42501`. Simulasi delete langsung lewat SQL diblokir proteksi Storage Supabase; penggantian foto kemudian diverifikasi melalui Storage API pada uji Fase 4. Production tidak diubah pada fase ini.

### Alsya: form laporan dan foto (Fase 3–4)

`FormLaporan` pada `src/components/laporan/FormLaporan.tsx` dipakai oleh `/laporan/buat` dan `/laporan/edit/[id]`. Form mendukung jenis hilang/temuan, validasi wajib nama/kategori/deskripsi/lokasi/tanggal `YYYY-MM-DD`, serta mempertahankan isian bila unggah atau penyimpanan gagal. Pembuatan laporan diarahkan ke detail dengan pesan "Laporan berhasil disimpan."; penyimpanan edit kembali ke detail yang sama melalui `router.dismissTo` dan menampilkan "Perubahan laporan berhasil disimpan." tanpa menduplikasi layar. Tombol simpan dikunci selama proses berjalan sehingga klik ganda tidak mengirim form dua kali. Tombol Edit hanya tampil untuk pemilik laporan, dan route edit memeriksa kepemilikan sebelum menampilkan form.

`src/services/foto.ts` memvalidasi JPG/PNG/WebP maksimal 5 MB, mengunggah ke bucket privat `foto-barang` pada folder `user.id` dengan nama unik, dan menghapus foto best-effort. Saat edit, foto baru diunggah sebelum update; bila update gagal, foto baru dibersihkan. Setelah update berhasil, foto lama dihapus, sedangkan penghapusan foto tanpa pengganti mengosongkan `foto_path`. Pemilih foto memakai `expo-image-picker`; plugin `app.json` mengatur izin galeri berbahasa Indonesia dan mematikan izin mikrofon. Modul ini sudah tersedia di Expo Go, sedangkan build native memakai konfigurasi plugin tersebut.

Halaman privat `laporan/buat` dan `laporan/edit/[id]` terdaftar pada `Stack.Protected`. Pengujian end-to-end staging memakai Chrome: login akun uji, membuka form Temuan dengan jenis awal yang benar, validasi form kosong, buat laporan + foto, detail menampilkan nama/lokasi/foto, edit nama/lokasi, ganti foto (foto lama terhapus dari Storage), hapus foto tanpa pengganti (`foto_path` menjadi null), laporan teredit tampil di Beranda, lalu laporan/foto uji dibersihkan. Staging kembali ke 22 laporan dan 1 objek foto sintetis. `.env.local` dipulihkan ke production setelah uji; tidak ada data production yang diubah. Policy tulis Storage production belum diterapkan dan perlu dijalankan sebelum unggah foto dirilis.

### Alsya: tindakan laporan dan pengujian akhir (Fase 5–6)

Detail laporan menampilkan aksi hanya untuk pemilik: Edit, Tandai selesai saat status masih aktif, dan Hapus laporan. Tandai selesai memanggil `tandaiLaporanSelesai`, memperbarui badge tanpa memuat ulang halaman, dan menampilkan pesan sukses; laporan selesai menampilkan catatan "Laporan ini sudah selesai." sebagai ganti tombol.

Hapus laporan membuka dialog konfirmasi yang dapat ditutup dengan Batal, Escape di web, atau tombol kembali Android. Konfirmasi memanggil `hapusLaporan`, lalu menghapus foto melalui Storage API secara best-effort. Setelah berhasil, layar menampilkan "Laporan berhasil dihapus" dan tombol kembali ke daftar; Beranda dan daftar memuat ulang saat fokus sehingga kartu serta statistik ikut memperbarui. Kegagalan tindakan ditampilkan sebagai pesan error di detail tanpa menghapus data.

Pengujian end-to-end staging memakai Chrome mencakup: membuat laporan + foto, pesan sukses pembuatan, edit nama/lokasi dengan pesan sukses dan tanpa layar ganda, aksi pemilik tampil, tandai selesai (status DB `selesai` dan badge Beranda), batal hapus, Escape, konfirmasi hapus (baris dan foto Storage hilang), halaman sukses, dan laporan tidak tampil lagi di Beranda. Uji acceptance terpisah memverifikasi klik ganda hanya membuat satu laporan, laporan/foto tetap tampil setelah refresh (termasuk setelah edit), unggah yang gagal menampilkan pesan tanpa menghapus isian, dan kegagalan simpan setelah unggah membersihkan foto sementara. Laporan/foto uji dibersihkan; staging kembali 22 laporan dan 1 objek foto; production tidak diubah.

### Hasil uji kepemilikan laporan dan foto (akun A/B, staging)

Akun B sementara dibuat di staging, dikonfirmasi untuk login, lalu dihapus kembali setelah pengujian. Semua permintaan memakai REST/Storage API Supabase dengan access token akun masing-masing, bukan simulasi RLS di SQL.

| Percobaan akun B terhadap data akun A | Hasil |
| --- | --- |
| Update laporan A | HTTP 200 dengan 0 baris berubah; isi laporan A tetap |
| Hapus laporan A | HTTP 200 dengan 0 baris terhapus; laporan A tetap ada |
| Insert laporan dengan `user_id` akun A | HTTP 403, ditolak kebijakan RLS |
| Unggah foto ke folder akun A | HTTP 400, ditolak kebijakan Storage |
| Ganti/upsert foto akun A | HTTP 400; foto A tetap identik |
| Hapus foto akun A | HTTP 200 dengan daftar kosong; foto A tetap dapat diunduh |
| Update laporan sendiri oleh akun A | Berhasil sebagai kontrol positif |

Percobaan hapus foto oleh B memakai endpoint Storage API mengembalikan 200 tanpa menghapus objek, sehingga hasil diverifikasi ulang dengan mengunduh foto A dan membandingkan hash-nya, bukan hanya status HTTP. Foto A juga berhasil diunduh melalui signed URL dari klien HTTP terpisah. Setelah pengujian, akun B dihapus dan staging kembali ke 1 akun, 22 laporan, dan 1 objek foto.

Integrasi detail dan Storage (fase proyek 6–7) telah selesai. Beranda dan daftar Hilang/Ditemukan memuat URL bertanda tangan dari bucket privat `foto-barang`, menampilkan pengganti bila foto tidak tersedia, dan membuka detail melalui `/barang/[id]`. Detail menangani status memuat/error/tidak ditemukan, menampilkan foto dan informasi laporan, serta memuat ulang saat layar mendapat fokus. Project production sudah diverifikasi tanpa menulis data: tabel `laporan` memakai RLS, bucket foto privat tersedia, dan pengguna terautentikasi dapat membaca foto.

### Salsabila: Profil, Laporan Saya, dan Pesan/Chat (skrin 12–14)

Tab Profil (`/profil`) menampilkan nama tampilan, avatar atau inisial, email, serta pintasan ke `/laporan/saya` dan `/pesan`. Nama profil dibuat dari metadata Auth saat akun baru dibuat dan disinkronkan oleh service profil; `perbaruiProfil` tersedia untuk pembaruan data profil. Layar menampilkan informasi akun dan pintasan, tanpa editor profil.

Laporan Saya hanya mengambil baris dengan `user.id` akun aktif, menggunakan halaman 20 item, memuat URL foto privat, dan menyediakan Edit, Tandai selesai, serta Hapus dengan konfirmasi. Tombol tindakan tidak dijalankan saat acceptance agar 22 laporan staging tetap utuh.

Pesan memakai migrasi `202612130004_04_chat.sql` dengan tabel `percakapan`, `anggota_percakapan`, dan `pesan`; migrasi `202612130003_03_profil.sql` menyiapkan profil, RLS, trigger pembuatan profil, serta backfill. `buka_percakapan(p_laporan_id)` memastikan satu percakapan per laporan dan akun pemulai; pemilik tidak dapat memulai percakapan pada laporannya sendiri. RPC daftar/detail membatasi hasil ke anggota. Kebijakan pesan memeriksa keanggotaan dan identitas pengirim; pesan dibatasi 1–2000 karakter. `public.pesan` terdaftar pada publication `supabase_realtime`.

Daftar `/pesan` menampilkan nama lawan bicara, laporan, dan pesan terakhir. Thread `/pesan/[id]` memuat riwayat terakhir, mendukung pemuatan pesan lama, menjaga agar event Realtime dan hasil kirim tidak menggandakan pesan, serta menautkan kembali ke detail laporan. Tombol **Hubungi pelapor** di `/barang/[id]` hanya tampil untuk pengguna selain pemilik laporan dan membuka percakapan yang sama bila ditekan ulang. Cakupan ini belum mencakup indikator pesan belum dibaca, push notification, edit/hapus pesan, atau form edit profil.

Migration profil dan chat diterapkan pada staging `temubalik-e2e-test` (`riiuwlhssqmfxtwdhmwm`) saja. Uji staging memakai akun A/B/C sementara melalui REST API dan Chrome:

| Pemeriksaan | Hasil |
| --- | --- |
| Profil akun A menampilkan nama dan email | Lulus |
| Laporan Saya menampilkan laporan A dan aksi pemilik | Lulus; aksi mutasi tidak dijalankan |
| B membuka percakapan A dan mengulang RPC | Lulus; ID percakapan tetap sama |
| A dan B mengirim/membaca pesan, daftar dan detail menunjukkan lawan yang benar | Lulus |
| Pemilik mencoba membuka chat laporannya sendiri; akses anonim | Ditolak |
| C membaca thread/anggota/pesan atau mengirim pesan; spoof `pengirim_id` | Ditolak atau hasil RLS kosong |
| Insert langsung percakapan/anggota serta update/delete pesan | Tidak ada baris yang berubah |
| Isi pesan kosong atau lebih dari 2000 karakter | Ditolak |
| Realtime A→B dan B→A serta deduplikasi | Lulus; kedua layar menerima pesan tanpa refresh |
| Hubungi pelapor untuk B; tombol pada detail milik A | B membuka thread yang sama; tombol disembunyikan dari A |

Setelah acceptance, akun B/C, profil, percakapan, anggota, dan pesan uji dibersihkan. Staging kembali ke 1 akun, 1 profil, 22 laporan, 0 percakapan, 0 anggota, dan 0 pesan; 1 objek foto sintetis tetap tersedia. `.env.local` dipulihkan identik dengan hash sebelum pengujian. Production tidak diubah.

Pemeriksaan akhir setelah penambahan Salsabila: `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` (20/20), dan `npx expo export --platform web` lulus. Uji perangkat native dan deployment production tetap bagian tahap rilis.

### Cut: Bantuan, konfirmasi keluar, Pengaturan, dan keyboard (skrin 15–18)

`/bantuan` dapat dibuka tanpa login dan memuat FAQ statis berbentuk accordion tentang membuat/mencari/menyelesaikan laporan, foto, chat, dan privasi. Tautan tersedia dari Profil dan Pengaturan; kembali dari Pengaturan menuju Profil. `LogoutDialog` yang sama dipakai dari Beranda dan Pengaturan: Batal, Escape di web, atau tombol kembali Android menutup dialog tanpa mengubah sesi; konfirmasi memakai `signOut()` lokal, menonaktifkan tombol selama proses, dan route privat mengarah ke `/masuk` bila gagal atau berhasil.

`/pengaturan` adalah route privat. Preferensi **Tampilkan foto laporan** memengaruhi kartu di Beranda, Hilang, dan Ditemukan. Nilai disimpan di perangkat, dipisahkan per akun dengan kunci `temubalik:preferensi:v1:<user id>`; nilai awal aktif, dibaca ulang saat layar dimuat, akun berbeda memakai nilainya masing-masing, dan akun baru kembali ke default. Gagal membaca/menyimpan menampilkan pesan yang dapat dipahami dan mempertahankan nilai lama. Karena cakupan penyimpanan perangkat, tidak ada tabel atau migration preferensi.

Keyboard dan fokus diperbaiki pada alur yang diaudit: Enter memindahkan fokus berurutan di Masuk/Daftar dan mengirim dari field terakhir; form laporan, chat, daftar, dan pencarian memakai `KeyboardAvoidingView` padding serta menutup keyboard saat daftar digulir. Uji browser memakai tinggi 420 px untuk memastikan field dan tombol simpan tetap terjangkau. Uji perangkat native belum dilakukan dan tetap menjadi bagian tahap rilis.

### Hasil uji Cut fase 0–5 (Chrome, staging)

| Pemeriksaan | Hasil |
| --- | --- |
| Tamu membuka `/pengaturan`; FAQ tetap publik | Dialihkan ke `/masuk`; FAQ tampil |
| Fokus berurutan Daftar/Masuk, Enter mengirim login | Lulus |
| Preferensi foto A bertahan setelah reload dan mengubah kartu Beranda | Lulus; tanpa foto memakai pengganti |
| Space mengubah switch; FAQ kembali; Batal/Escape keluar | Lulus; sesi tetap saat dibatalkan |
| `localStorage.setItem` gagal saat menyimpan | Alert tampil; nilai lama dipertahankan |
| Preferensi A/B terpisah; akun C baru memakai default | Lulus; A pulih setelah logout/login |
| Pendaftaran nyata: konfirmasi email, login, Profil, reload | Lulus; akun uji dihapus |
| Pencarian/filter, error 503 + Coba lagi, form pada tinggi 420 px | Lulus |
| Lebar 390 px dan 1280 px | Tanpa overflow horizontal atau page error |

Regresi fase 3–6, pendaftaran/login, chat API/UI, dan Realtime dijalankan ulang di staging dan lulus. Setelah pengujian, akun B/C, akun pendaftaran, percakapan, anggota, pesan, serta laporan/foto sintetis uji dibersihkan; staging kembali ke 22 laporan, 1 foto, 1 akun, dan 0 data chat. `npx tsc --noEmit` dan `npx expo lint` lulus. Detail langkah, hasil, dan batasan ada di `docs/pengujian-cut-fase3-5.md` dengan log/screenshot di `docs/bukti/`. Uji native belum dijalankan karena mesin ini tidak memiliki Android SDK/emulator atau perangkat; checklist perangkat tersedia di dokumen bukti. Build produksi lokal dan Preview lokal fase 6 lulus; hosted Preview/Production fase 7 menunggu login Expo/EAS dan persetujuan tim.

## Verifikasi yang sudah dilakukan

- Pengguna berhasil memulihkan akun, masuk, dan melihat statistik `0/0/0` yang sesuai database kosong.
- TypeScript, lint, export web, dan Expo Doctor lulus; Expo Doctor memeriksa 20/20 item.
- Hasil build web diuji di Chrome terpisah memakai respons Supabase simulasi: validasi/error login, pendaftaran dengan konfirmasi email, sesi setelah reload, proteksi URL, logout saat server gagal, kartu/statistik `2/1/1`, pencarian/reset, refresh/error/retry, kondisi kosong, dan pemulihan sandi termasuk tautan kedaluwarsa serta simpan sandi.
- Lebar browser 1440, 390, dan 320 piksel diperiksa untuk Beranda/Auth. Pengujian browser simulasi tidak mengirim email, mengubah akun, atau menulis laporan pada database kelompok.
- Fase 1–4 Rayyan diuji memakai SDK Supabase asli dengan transport simulasi: filter query, batas halaman, detail tidak ditemukan, laporan akun terverifikasi, abort/error, dan kompatibilitas fungsi Beranda.
- Browser memverifikasi tab privat Hilang/Ditemukan, pemisahan jenis dan urutan laporan, status/foto pengganti, reload sesi, refresh/error/retry/kosong, halaman 1–20 dan 21–23, serta lebar 1440/390/320 piksel. Pengujian Auth/Beranda sebelumnya dijalankan ulang dan lulus.
- Fase 5 diuji pada hasil build web dengan respons Supabase simulasi: jeda pengetikan, pencarian nama lintas halaman, kombinasi kategori/status/jenis, teks kosong, karakter `%`/`_` literal, batal/reset/hapus kriteria, hasil nihil, error/retry, pagination, refresh, respons terlambat, perpindahan tab, serta pembersihan kriteria setelah keluar akun. Pilihan radio dan dialog diuji lewat browser; tindakan panel tetap terlihat pada lebar 1440/390/320 piksel. Pemeriksaan struktur aksesibilitas Chrome dan render komponen juga lulus.
- Fase 6–7 diuji end-to-end pada project Supabase staging terpisah dengan akun, foto, dan laporan sintetis: foto kartu/detail, navigasi kembali, refresh, dan pagination berhasil. Satu laporan uji sementara dibersihkan; laporan sintetis tetap tersedia di staging. Project production diverifikasi read-only dan saat ini belum memiliki laporan, sehingga tidak ada data production yang diubah.
- Fase 3–4 diuji end-to-end di staging memakai Chrome: form Temuan dengan jenis awal yang benar, validasi form kosong, unggah foto saat membuat laporan, tampilan detail, edit nama/lokasi, penggantian foto beserta penghapusan objek lama, penghapusan foto tanpa pengganti, dan kemunculan laporan teredit di Beranda. Laporan/foto uji dibersihkan; jumlah staging kembali 22 laporan dan 1 objek foto. TypeScript dan lint lulus.
- Fase 5–6 diuji end-to-end di staging: aksi pemilik (edit/tandai selesai/hapus), status selesai tersimpan dan tampil di Beranda, Batal serta Escape mempertahankan laporan, konfirmasi hapus membersihkan baris dan foto Storage, halaman sukses tampil, dan laporan terhapus hilang dari Beranda. Laporan/foto uji dibersihkan; staging tetap 22 laporan dan 1 objek foto. TypeScript, lint, dan export web lulus.
- Acceptance skrin 07–11 diuji ulang di staging: pesan sukses buat/edit tampil setelah database menyimpan, halaman detail tetap utuh setelah refresh, klik ganda hanya menghasilkan satu laporan, unggah gagal menampilkan pesan dan mempertahankan seluruh isian, serta kegagalan simpan setelah unggah tidak meninggalkan objek foto. Staging kembali ke 22 laporan dan 1 objek foto.
- Kepemilikan laporan/foto diuji lewat REST/Storage API dengan akun B sementara: update/delete laporan A tidak mengubah baris, insert atas nama A ditolak 403, unggah/ganti foto A ditolak, dan hapus foto A tidak menghapus objek (diverifikasi dengan unduhan hash). Kontrol positif pemilik berhasil. Akun B dihapus dan staging kembali ke 1 akun, 22 laporan, dan 1 objek foto.

- Cut fase 3–5 diuji end-to-end di Chrome pada staging: proteksi route Pengaturan untuk tamu, fokus berurutan Daftar/Masuk, Enter mengirim login, pendaftaran nyata dengan konfirmasi email lalu login dan sesi bertahan setelah reload, preferensi foto bertahan setelah reload dan benar-benar menyembunyikan/menampilkan foto kartu, Space mengubah switch, FAQ kembali dengan benar, Batal/Escape mempertahankan sesi, kegagalan penyimpanan menampilkan error tanpa mengubah nilai lama, isolasi preferensi A/B, default akun C, pencarian/filter, pemulihan error 503, form pada tinggi 420 px, serta lebar 390/1280 px tanpa overflow atau page error. Bukti langkah/hasil ada di `docs/pengujian-cut-fase3-5.md`; log dan screenshot ada di `docs/bukti/`.
- Regresi Cut: buat/edit/tandai selesai/hapus laporan dengan foto, penggantian dan penghapusan foto, chat API/UI, isolasi A/B/C, dan Realtime diuji ulang di staging dan lulus. Akun B/C, akun pendaftaran, percakapan, pesan, laporan/foto uji dibersihkan; staging kembali ke 22 laporan, 1 objek foto, 1 akun, dan 0 data chat. TypeScript dan lint lulus. Uji native belum dijalankan karena tidak ada Android SDK/emulator atau perangkat di mesin pengujian; checklist perangkat ada di dokumen bukti.
- Cut fase 6 lulus: `tsc`, lint, Expo Doctor (20/20), export web `server`, serta Preview lokal `localhost:8090` dengan env staging. Tamu terlindungi, FAQ publik, aset tersaji, login/profil, deep link detail setelah reload, daftar, Laporan Saya, Pesan, preferensi foto, logout, dan layout 390/1280 px lulus tanpa overflow/pageerror. Build hanya mengakses staging. Bukti: `docs/pengujian-cut-fase6-7.md` dan `docs/bukti/cut67-*`.
- Hosted Preview fase 7 sudah dideploy ke Expo Hosting: `https://temubalik-foundnlost--5ota90zvqq.expo.app`. Acceptance hosted penuh lulus dengan env staging, hanya mengakses Supabase staging, tanpa pageerror. Project EAS `@alsyaariscaputris-team/temubalik` dan preview subdomain `temubalik-foundnlost` sudah dibuat. Bukti: `docs/bukti/cut67-hosted-results.log` dan `docs/bukti/cut67-hosted-*.png`.
- Production belum dideploy: menunggu persetujuan tim, Redirect URLs hosted, dan policy tulis Storage production. Signup/konfirmasi email/reset sandi hosted juga memerlukan Redirect URLs Supabase. Konfigurasi SPA statis Vercel/Netlify tidak ditambahkan karena output `server`; runbook ada di `docs/pengujian-cut-fase6-7.md`.

Tugas Alsya pada skrin 07–11, integrasi Salsabila pada skrin 12–14, serta Cut fase 0–6 pada skrin 15–18 telah selesai dan diuji di staging/build lokal. Cut fase 7 sudah memiliki hosted Preview yang lulus acceptance; production menunggu persetujuan tim dan prasyarat Supabase production. Pengujian perangkat native masih menunggu tahap rilis. Policy tulis Storage production belum diterapkan; terapkan migrasi Storage sebelum mengaktifkan unggah foto di production. Project production saat ini belum memiliki baris laporan.
