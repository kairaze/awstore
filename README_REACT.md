# AWSTORE - Modern React.js Frontend & Decoupled Backend

Platform Top Up Game Growtopia Indonesia dengan **Frontend Modern React.js** dan **Decoupled Backend REST API**.

---

## 🔑 Akun Administrator (Siap Pakai)
* **Username**: `awshaf`
* **Password**: `admin123`
* **Role**: `admin` (Hak akses penuh ke Admin Panel: Verifikasi Pesanan, Kelola Katalog Produk & Metode Pembayaran)

---

## 🛠️ Fitur Panel Admin Tanpa Sentuh Server (Dynamic Management)
Admin sekarang dapat memperbarui seluruh isi website langsung melalui antarmuka visual Admin Panel:

1. **Kelola Produk (Katalog Items)**:
   * **Tambah Produk Baru**: Form input nama produk, harga (Rp), bonus token, serta opsi pilih gambar dari galeri yang sudah ada atau **langsung upload gambar baru (.png / .jpg)**.
   * **Edit Produk**: Perbarui harga, bonus token, atau nama paket yang sudah ada kapan saja.
   * **Hapus Produk**: Hapus item dari katalog secara aman dengan dialog konfirmasi.
   * Hasil perubahan langsung tampil di katalog halaman utama toko secara *real-time*.

2. **Kelola Metode Pembayaran**:
   * **Tambah Metode Pembayaran**: Form input nama metode (misal: Bank Mandiri, QRIS, DANA), nomor rekening / panduan transfer, pilih atau upload logo baru.
   * **Tombol Toggle Aktif/Nonaktif**: Satu klik tombol switch untuk mengaktifkan atau menonaktifkan metode pembayaran tanpa menghapusnya. Metode yang dinonaktifkan otomatis disembunyikan dari halaman checkout pelanggan.
   * **Edit & Hapus Metode**: Perbarui nomor rekening atau instruksi transfer tanpa perlu membuka file kodingan server.

3. **Verifikasi Transaksi & Redeem**:
   * Menyetujui atau menolak pesanan top up yang masuk (menyetujui otomatis mengkreditkan bonus token ke akun pengguna).
   * Menandai penukaran Diamond Lock (*Redeem*) sudah selesai dikirimkan ke world/donation box pemain.

---

## 🌟 Fitur Utama & Katalog yang Tampil di Frontend

### 1. Katalog Items & Paket Gems Growtopia
1. **Growpack - Chest of Gems** - Rp 15.000 (*+1 Token Loyalty*)
2. **Growpack - Gems Fountain** - Rp 30.000 (*+2 Token Loyalty*)
3. **Growpack - It's Raining Gems** - Rp 55.000 (*+4 Token Loyalty*)
4. **Growpack - Gem Bounty** - Rp 110.000 (*+8 Token Loyalty*)
5. **Growpack - Gem Abundance** - Rp 220.000 (*+16 Token Loyalty*)
6. **Royal Growpass Season** - Rp 160.000 (*+12 Token Loyalty*)
7. **Monthly Subscription** - Rp 135.000 (*+10 Token Loyalty*)

### 2. Metode Pembayaran yang Didukung
* **QRIS**: QRIS All Payment (Instan Scan)
* **Virtual Account Bank**:
  * BCA Virtual Account
  * BRI Virtual Account
  * BNI Virtual Account
  * Bank Mandiri
* **E-Wallet**:
  * DANA
  * GoPay
  * OVO
  * ShopeePay

Setiap pembayaran otomatis menghitung PPN 11%, menampilkan ringkasan tagihan, nomor rekening dengan tombol **1-Klik Salin**, dan pembuatan pesan bukti pembayaran ke **WhatsApp Admin**.

### 3. Fitur Hadiah & Tukar Token
* Pengguna mengumpulkan saldo Token dari setiap transaksi.
* Saldo dapat ditukarkan dengan **1 Diamond Lock (DL)** (biaya: 5 Token).
* Input nama World (Donation Box) & GrowID Owner, serta tombol otomatis konfirmasi klaim ke WhatsApp.

---

## 📁 Struktur Direktori Bersih (Decoupled Architecture)

Seluruh file lama PHP native yang tidak terpakai sudah dihapus. Struktur proyek saat ini:

```
c:\laragon\www\awstore\
├── app/                       # Build produksi React.js siap dibuka di browser
│   ├── index.html
│   ├── assets/
│   └── img/
├── frontend/                  # Source code React.js (Vite + Tailwind CSS + Lucide)
│   ├── src/
│   │   ├── components/        # Navbar, HeroBanner, TopUpSection, Modals, Admin, etc.
│   │   ├── context/           # AuthContext.jsx
│   │   ├── api.js             # Decoupled API client
│   │   ├── App.jsx            # Router & Layout
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Styling & glassmorphism
│   ├── package.json
│   └── vite.config.js
├── backend/                   # Framework Laravel API (Decoupled Backend)
│   ├── app/
│   │   ├── Http/Controllers/Api/  # Auth, Product, PaymentMethod, Order, Redeem, History, Admin
│   │   ├── Models/               # User, Product, PaymentMethod, Transaction, Reward, Redeem
│   │   └── Middleware/           # AuthenticateApiToken, EnsureAdmin
│   ├── routes/api.php         # Endpoint API Laravel
│   └── database/              # Migrations & Seeders
├── api/                       # Standalone PHP REST API (Kompatibel langsung dengan Apache Laragon)
│   ├── bootstrap.php
│   ├── auth.php
│   ├── products.php
│   ├── payment_methods.php
│   ├── order.php
│   ├── redeem.php
│   ├── history.php
│   ├── admin.php
│   └── status.php
├── img/                       # Aset gambar resmi produk dan logo bank/wallet
├── database.sql               # Skema & seed SQL (termasuk admin awshaf)
├── setup_db.php               # Skrip inisialisasi & seeder database otomatis
├── db.php                     # Konfigurasi koneksi MySQL
└── index.php                  # Entry point utama (otomatis redirect ke app/)
```

---

## 🚀 Cara Mengakses & Menjalankan Website

### 1. Akses Langsung via Laragon (Apache)
1. Buka Laragon dan klik **Start All** (Apache & MySQL aktif).
2. Buka browser ke:
   * **Website Utama**: [http://localhost/awstore/](http://localhost/awstore/) (otomatis mengarah ke aplikasi React modern di `app/`)
   * **URL Langsung Aplikasi**: [http://localhost/awstore/app/](http://localhost/awstore/app/)

### 2. Login ke Admin Panel
1. Buka website di atas.
2. Klik tombol **Masuk** di pojok kanan atas.
3. Masukkan:
   * **Username**: `awshaf`
   * **Password**: `admin123`
4. Menu **Admin Panel** akan otomatis muncul di Navbar. Klik untuk memverifikasi pesanan pending, melihat total omset, transaksi sukses, dan mengonfirmasi pengiriman hadiah penukaran Diamond Lock ke world pembeli.

### 3. Menjalankan Mode Development (Opsional)
Jika ingin mengedit tampilan React secara real-time:
```bash
cd frontend
npm run dev
```
Buka `http://localhost:5173`.
