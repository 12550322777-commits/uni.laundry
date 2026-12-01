UNI LAUNDRY - VERSI HTML + CSS + JAVASCRIPT

CARA MENJALANKAN
1. Ekstrak folder ini.
2. Klik dua kali index.html (dibuka di browser). Tidak perlu XAMPP, Apache, atau MySQL.

AKUN DEMO (password semua: password)
Admin     : admin@unilaundry.test
Pelanggan : pelanggan@unilaundry.test
Pemilik   : pemilik@unilaundry.test

STRUKTUR FILE
- index.html : kerangka halaman
- style.css  : tampilan
- app.js     : seluruh logika (login, peran, transaksi, pengaduan, laporan)

MANAGEMENT DASHBOARD (Tugas 12) - menu "Management Dashboard" (admin & pemilik)
- 5 summary card: Pendapatan, Jumlah Transaksi, Rata-rata Waktu Pengerjaan, Pengaduan Terbuka, Belum Dibayar
  (dibandingkan dengan periode sebelumnya / ambang yang ditetapkan pemilik)
- 3 grafik: Pendapatan Harian (garis), Layanan Terlaris (batang horizontal), Waktu Pengerjaan (batang + garis ambang)
- 1 tabel analisis kinerja harian
- Semua angka dihitung dari data transaksi/pengaduan di sistem (filter periode + ambang jam bisa diubah)
- Setiap kartu/grafik/tabel menampilkan keputusan manajerial yang didukung + tabel panduan di bagian bawah
- Skenario pengambilan keputusan dibuat otomatis dari data periode terpilih
- Waktu pengerjaan dihitung dari saat pesanan diterima sampai status diubah menjadi Selesai (field finished_at)
- Tombol "Tambah data contoh" untuk mengisi data 14 hari agar grafik terisi

FITUR (sama dengan versi PHP)
- Login 3 peran: admin, pelanggan, pemilik
- Data pelanggan, jenis layanan dan tarif
- Input transaksi, hitung total otomatis, update status cucian, konfirmasi pembayaran
- Pelanggan melihat pesanan dan mengajukan pengaduan (nomor tiket)
- Admin/pemilik memperbarui status pengaduan
- Laporan berdasarkan rentang tanggal + cetak

CATATAN PENTING
- Data disimpan di localStorage browser: hanya ada di browser dan perangkat yang sama,
  tidak dibagi antar komputer. Menghapus data browser akan menghapus data.
- Login hanya simulasi. Password tersimpan apa adanya di browser dan bisa dilihat lewat
  DevTools. Jangan dipakai untuk data sungguhan.
- Tombol "Reset semua data ke data demo" ada di halaman login.
- Harga layanan awal adalah data contoh, sesuaikan dengan tarif Uni Laundry.
