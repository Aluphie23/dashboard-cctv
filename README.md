# Dashboard CCTV

Dasbor pemantauan CCTV berbasis Next.js 16, Better Auth, dan SQLite (Drizzle ORM).

- `/`: grid kamera publik dengan live stream HLS
- `/map`: peta lokasi kamera
- `/login`: masuk untuk petugas
- `/admin`: grid kamera untuk petugas, aktif/nonaktifkan kamera, cek status stream
- `/admin/map`: peta lokasi kamera untuk petugas
- `/admin/logs`: riwayat perubahan status dengan filter kamera, status, dan tanggal

## Menjalankan secara lokal

Butuh Node.js 22 atau lebih baru.

```bash
npm install
cp .env.example .env   # lalu isi BETTER_AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:push        # membuat tabel di sqlite.db
npm run db:seed        # mengisi 3 kamera contoh (menghapus kamera & log yang ada)
npm run db:seed-user   # membuat akun petugas dari ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev
```

Buka http://localhost:3000.

**Punya `sqlite.db` lama?** Jalankan `npm run db:push`, lalu perbaiki waktu log lama
(dulu tersimpan dalam milidetik sehingga tampil sebagai tahun 58000-an):

```bash
sqlite3 sqlite.db "UPDATE status_log SET createdAt = createdAt / 1000 WHERE createdAt > 100000000000;"
```

Atau cukup jalankan `npm run db:seed` jika data log lama tidak perlu disimpan.

## Akun petugas

Pendaftaran akun lewat web dimatikan. Akun petugas hanya dibuat dengan `npm run db:seed-user`.
Menjalankan perintah yang sama dengan email yang sudah ada akan **mengganti password-nya**
dan mengeluarkan semua sesi login lama.

## Cek status kamera

Tombol **Cek Status** di `/admin` mengambil playlist HLS setiap kamera (batas waktu 5 detik):

| Hasil                                      | Status    |
| ------------------------------------------ | --------- |
| Playlist valid (`#EXTM3U`)                 | `online`  |
| Server menjawab, tetapi bukan playlist HLS | `error`   |
| Tidak ada jawaban                          | `offline` |

Hanya kamera yang statusnya berubah yang dicatat di log.

Pengecekan juga bisa berjalan otomatis. Isi `STATUS_CHECK_INTERVAL_SECONDS` di `.env`
(misalnya `60`), lalu jalankan ulang server. Kosong atau `0` berarti mati.
Catatan: pengecekan otomatis menimpa status yang diubah manual lewat tombol aktif/nonaktif.

## Perintah lain

```bash
npm run lint
npm test     # tes pengecekan stream
npm run build && npm start
```

## Catatan keamanan

- `sqlite.db` dan `.env` tidak boleh masuk git (sudah ada di `.gitignore`).
- `BETTER_AUTH_SECRET` wajib diisi di production.
- URL stream (`urlHls`) bisa dilihat publik lewat `/api/cameras`, karena dasbor publik
  memutarnya langsung di browser. Jangan memakai URL yang berisi username/password.
