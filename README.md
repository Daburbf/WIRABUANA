# Wirabuana Balikpapan

Situs profil dan layanan Wirabuana Balikpapan berbasis Vue 3, Vue Router, Node.js TypeScript, SQLite, dan Sharp. Pengunjung tidak perlu membuat akun. Admin mengelola permintaan, dokumentasi, produk, dan penjadwalan Instagram dari satu panel.

- [Panduan admin](PANDUAN.md)
- [Catatan sumber dan aset](SUMBER.md)

## Menjalankan situs

Gunakan Node.js 24 LTS atau lebih baru, npm, dan fon Arial atau pengganti yang kompatibel (seperti Liberation Sans) untuk rendering Sharp. Jalankan dari direktori proyek:

1. Salin `.env.example` ke `.env`, lalu sesuaikan `PORT` dan `ORIGIN` sesuai alamat situs tanpa garis miring terakhir. Biarkan `IG_LIVE=false` selama belum terhubung ke akun Instagram produksi.
2. Jalankan:

```sh
npm install
npm run build
npm run admin
npm start
```

3. Buka [situs](http://127.0.0.1:3030/) dan [halaman masuk admin](http://127.0.0.1:3030/admin/masuk). Perintah `npm run admin` membuat atau mengganti kata sandi admin operasional — simpan di pengelola sandi dan mulai ulang layanan setelah rotasi.
4. Basis data berada di `data/site.db`. Tabel dibuat dari `001.sql` dan data awal diisi hanya saat basis data masih kosong.

## Penerapan produksi

- Jalankan satu proses Node di belakang proksi balik HTTPS yang meneruskan `Origin` dan `Cookie` ke `127.0.0.1` pada `PORT`.
- Batasi ukuran badan permintaan sekitar 9 MB dan atur pembatasan laju permintaan per IP di proksi.
- Hindari pencatatan isi permintaan, kode akses, serta alamat sementara `/feed/`.
- Jangan menayangkan direktori proyek, `data/`, atau berkas basis data secara statis.
- Periksa kembali daftar layanan, produk, harga, kebijakan, izin foto, alamat, nomor WhatsApp, jam buka, dan petunjuk pembayaran bersama pemilik sebelum peluncuran.

## Penyimpanan dan cadangan

- SQLite menyimpan seluruh rekaman berdasarkan jenis (`Profil`, `Identitas`, `Layanan`, `Produk`, `Proyek`, `Kemitraan`, `Berita`, `Panduan`, `Sekolah`, `Angkatan`, `Gelombang`, `Album`, `Foto`, `Tiket`, `Jadwal`).
- Foto publik disandikan ulang menjadi WebP tanpa metadata. Berkas asli dan bukti pengajuan hanya bisa diakses oleh admin.
- Hentikan layanan sebelum menyalin seluruh folder `data/` (termasuk berkas WAL bila ada) sebagai cadangan. Pulihkan ke folder kosong dengan proses berhenti lalu periksa `PRAGMA integrity_check;`.

## Instagram

Penjadwal berjalan di dalam proses server setiap 30 detik (tanpa cron). Waktu masukan menggunakan WITA (`Asia/Makassar`) dan disimpan sebagai UTC. Komposisi gambar dibuat dengan SVG dan Sharp (`social.ts`), ukuran bawaan 1080 x 1350 piksel (`IG_WIDTH`, `IG_HEIGHT`).

Untuk publikasi langsung, siapkan akun Instagram profesional, aplikasi Meta dengan izin `instagram_business_basic` dan `instagram_business_content_publish`, lalu isi `IG_TOKEN`, `IG_ID`, `IG_VERSION`, dan `IG_LIVE=true` pada `.env`. Pastikan URL `ORIGIN/feed/...` dapat diakses publik melalui HTTPS oleh Meta.

## Pemeriksaan

```sh
npm run lint
npm run check
npm test
npm run build
```

`npm test` memakai direktori sementara `.test*` terisolasi yang dihapus otomatis setelah selesai.
