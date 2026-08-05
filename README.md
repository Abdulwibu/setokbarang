# 📦 Stokify - Sistem Manajemen Stok & Peminjaman Barang

Aplikasi Web Manajemen Inventaris Stok Barang modern berbasis Next.js 14, React, Tailwind CSS, Prisma ORM, dan Barcode Scanner Kamera.

---

## 🌟 Fitur Utama

1. **Import Stok dari PDF**:
   - Membaca file PDF laporan/invoice stok barang secara otomatis.
   - Fitur pratinjau tabel & pemilihan barang sebelum disimpan ke database.

2. **Barcode Generator & Printable Label Sheet**:
   - Setiap barang memiliki kode barcode unik bertipe `CODE128`.
   - Mengunduh gambar barcode (PNG) dan fitur cetak label siap tempel.
   - Cetak massal (batch print) lembar barcode inventaris.

3. **Peminjaman & Pengembalian via Scan Barcode Kamera**:
   - Pemindaian barcode langsung menggunakan kamera HP (Android/iOS) atau webcam PC (`html5-qrcode`).
   - Efek suara beep saat barcode berhasil terbaca.
   - Pilihan cepat Peminjaman (Pinjam) / Pengembalian (Kembali).
   - Pengurangan & penambahan stok otomatis secara real-time.

4. **Multi-Database (SQLite & PostgreSQL)**:
   - **SQLite**: Siap pakai untuk pengembangan lokal tanpa perlu install server database (zero config).
   - **PostgreSQL**: Kompatibel dengan Supabase, Neon, atau Render untuk deployment online.

5. **Antarmuka Responsive (Mobile & Desktop)**:
   - UI Glassmorphism modern dengan statistik visual.
   - Alert peringatan jika stok barang menipis (≤ 2 unit).
   - Riwayat transaksi peminjaman lengkap dengan fitur cetak laporan PDF.

---

## 🚀 Panduan Instalasi & Jalankan di Komputer Lokal

### Syarat Perangkat Lunak:
- Node.js versi 18 ke atas (Direkomendasikan Node 20+)
- Browser modern (Chrome, Edge, Safari, Firefox)

### Langkah-langkah Instalasi:

1. **Buka Terminal / Command Prompt** dan masuk ke direktori proyek:
   ```bash
   cd inventory-management-app
   ```

2. **Install Dependensi Proyek**:
   ```bash
   npm install
   ```

3. **Inisialisasi Database SQLite & Seed Data Contoh**:
   ```bash
   npx prisma db push
   node prisma/seed.mjs
   ```

4. **Jalankan Server Lokal**:
   ```bash
   npm run dev
   ```

5. **Buka Aplikasi di Browser**:
   Buka URL: `http://localhost:3000`

---

## ⚙️ Konfigurasi Database

Proyek ini menggunakan **Prisma ORM**. Konfigurasi koneksi database diatur pada file `.env`:

### 1. Database Lokal (SQLite - Default):
```env
DATABASE_URL="file:./dev.db"
```

### 2. Database Online (PostgreSQL - Supabase / Neon / Render):
Ubah provider pada `prisma/schema.prisma` dari `sqlite` menjadi `postgresql`, lalu atur variabel environment `.env`:
```env
DATABASE_URL="postgresql://username:password@hostname:5432/dbname?schema=public"
```

---

## 🌐 Cara Deploy ke Cloud / Internet secara 100% GRATIS

Anda bisa memublikasikan aplikasi ini ke internet secara gratis menggunakan kombinasi **Vercel** (Hosting Web) dan **Supabase / Neon** (Database Cloud PostgreSQL).

### OPSI 1: Deploy ke Vercel + Supabase / Neon (Sangat Direkomendasikan)

#### Langkah 1: Buat Database PostgreSQL Gratis di Supabase / Neon
1. Buka [Supabase.com](https://supabase.com) atau [Neon.tech](https://neon.tech) lalu daftar akun gratis.
2. Buat proyek database baru (pilih region terdekat, e.g. Singapore).
3. Setelah database dibuat, salin **Database Connection String (URI)** PostgreSQL.
   - Contoh Connection String: `postgresql://postgres:password123@db.xxx.supabase.co:5432/postgres`

#### Langkah 2: Sesuaikan Provider Prisma untuk PostgreSQL
1. Pada file `prisma/schema.prisma`, ubah baris datasource:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

#### Langkah 3: Upload Kode ke GitHub
1. Buat repository baru di [GitHub.com](https://github.com).
2. Upload kode proyek ke repository GitHub Anda:
   ```bash
   git init
   git add .
   git commit -m "Initial commit Stokify"
   git branch -M main
   git remote add origin https://github.com/username/stokify-app.git
   git push -u origin main
   ```

#### Langkah 4: Deploy ke Vercel
1. Buka [Vercel.com](https://vercel.com) dan login menggunakan akun GitHub Anda.
2. Klik tombol **"Add New Project"** dan pilih repository GitHub `stokify-app`.
3. Pada bagian **Environment Variables**, tambahkan:
   - **Key**: `DATABASE_URL`
   - **Value**: Connection String PostgreSQL dari Supabase / Neon tadi.
4. Klik **"Deploy"**.
5. Tunggu 1–2 menit hingga proses build selesai. Vercel akan memberikan domain HTTPS gratis (contoh: `https://stokify-app.vercel.app`).
6. Buka URL domain tersebut dari browser HP atau PC Anda! Pemindaian kamera HP akan langsung aktif (karena Vercel mendukung HTTPS otomatis).

---

### OPSI 2: Deploy ke Render.com (Gratis)
1. Buat akun di [Render.com](https://render.com).
2. Buat **New Web Service** terhubung ke repository GitHub Anda.
3. Set Build Command: `npm install && npx prisma generate && npm run build`
4. Set Start Command: `npm start`
5. Tambahkan Environment Variable `DATABASE_URL`.
6. Klik **Create Web Service**.

---

## 📱 Menggunakan Kamera HP untuk Scan Barcode

1. Akses URL website yang sudah di-deploy (atau localhost IP jika dalam 1 jaringan Wi-Fi) dari browser smartphone (Chrome/Safari).
2. Tekan menu **"Scan Peminjaman"**.
3. Izinkan akses kamera (**Allow Camera Access**).
4. Arahkan kamera ke barcode barang. Sistem akan otomatis mendeteksi barcode, membunyikan suara beep, dan menampilkan form peminjaman/pengembalian!
