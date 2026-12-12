# EZWOXELF

Office serba mudah — **Dokumen (Word) • Lembar Hitung (Excel) • Presentasi (PPT) • PDF** dalam satu aplikasi yang sangat simpel.
Tersedia untuk **Android (APK)** dan **Windows (EXE)**, dibangun otomatis oleh GitHub Actions.

## Unduh
Buka tab **Releases** di repo ini → unduh:
- `EZWOXELF.apk` — Android
- `EZWOXELF-Setup-x.y.z.exe` — Windows (installer)
- `EZWOXELF-Portable-x.y.z.exe` — Windows tanpa instal

## Fitur utama
**Dokumen**
- Tombol 1 klik: Judul/BAB, Sub Judul (1.1), Sub-sub Judul (1.1.1) dengan penomoran otomatis.
- Daftar Isi otomatis lengkap dengan nomor halaman (selalu ter-update).
- Footer/nomor halaman otomatis di setiap halaman (romawi untuk halaman awal, angka untuk isi).
- Tabel siap pakai, gambar, keterangan Tabel/Gambar otomatis, tanda tangan.
- Font laporan profesional (Times New Roman, Arial, Calibri, Cambria, Georgia, Garamond, dll) + ukuran rekomendasi.
- Tambah/hapus halaman kosong 1 klik. Tombol "Gaya Laporan" (TNR 12, spasi 1,5, margin 4-4-3-3).
- Simpan ke **Word (.docx)** dan **PDF**, buka file Word.

**Lembar Hitung**
- Blok angka → tekan **+ × − ÷ rata-rata, max, min, %** → hasil langsung muncul di sel sebelahnya.
- Total Kolom, Isi ke Bawah, No. Urut, puluhan rumus (SUM, IF, VLOOKUP, TERBILANG, ...), grafik.
- Simpan ke **Excel (.xlsx)**, CSV, PDF.

**Presentasi**
- Tambah slide, ganti latar & tema 1 klik, 27 transisi + 13 animasi (termasuk efek yang tidak ada di PowerPoint), tombol navigasi slide.
- Simpan ke **PowerPoint (.pptx)** dan PDF.

**PDF**: buat PDF, gabung PDF, gambar → PDF, ambil halaman, PDF → dokumen, Word → PDF.

**Template**: 1000+ template siap edit (Laporan PKL semua jurusan SMK, proposal & jurnal PKL, UKK, skripsi, magang, makalah, praktikum, laporan keuangan, surat, CV, presentasi, lembar hitung).

## Token (berbayar)
- Masuk aplikasi butuh token. Tanpa token bisa **Coba Demo** (tidak bisa menyimpan).
- Jenis token: `EZWW-…` Mingguan (7 hari), `EZWM-…` Bulanan (30 hari), `EZWY-…` Tahunan (365 hari).
- Masa aktif dihitung **sejak token pertama kali dimasukkan**. Token yang belum dipakai tidak kedaluwarsa. Saat habis → otomatis keluar.
- Aplikasi hanya menyimpan *hash* token (`www/js/tokendb.js`), bukan token aslinya.
- Daftar token asli disimpan **terenkripsi** (AES-256-GCM + scrypt) di `tokens/tokens.enc`. Hanya pemilik password yang bisa membukanya:

```bash
npm run tokens:read            # minta password, lalu tampilkan CSV
```

Membuat ulang semua token (token lama jadi tidak berlaku):
```bash
EZW_PASS="password-panjang-minimal-16-karakter" npm run tokens
```

## Tanda tangan APK (penting)
Agar setiap APK baru bisa meng-update aplikasi lama, isi 4 GitHub Secrets di
**Settings → Secrets and variables → Actions**:
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Jika belum diisi, APK ditandatangani dengan kunci sementara (tetap bisa dipasang).

## Menjalankan sendiri
```bash
npm ci
npm run serve        # versi web: http://localhost:8080
npm start            # versi desktop (Electron)
npm run dist:win     # buat EXE (di Windows)
```
