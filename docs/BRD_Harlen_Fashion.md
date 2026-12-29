# Business Requirements Document (BRD) — Harlen Fashion

## 1. Informasi Dokumen
- **Nama Proyek**: Harlen Fashion — Platform E-Commerce Knitwear Perempuan
- **Konteks**: Proyek Tugas Ujian Akhir Semester (UAS) — Simulasi End-to-End dengan Data Dummy
- **Mata Kuliah / Dosen**: `[perlu diisi: Nama Mata Kuliah & Dosen Pengampu]`
- **Tanggal Sidang / Pengumpulan UAS**: `[perlu diisi: Tanggal Sidang/Deadline UAS]`
- **Penulis / Mahasiswa**: `[perlu diisi: Nama & NIM Mahasiswa]`
- **Versi**: 1.0 (Baseline Perencanaan)

## 2. Latar Belakang & Peluang Bisnis
Pasar fesyen perempuan muda di Indonesia—khususnya segmen **Gen Z dan mahasiswi**—memiliki permintaan tinggi terhadap busana rajut (*knitwear*) bergaya *Korean feminine* dan *soft coquette* yang nyaman dipakai di kampus, kafe, maupun acara kasual. Namun, banyak toko online kecil masih mengandalkan pemesanan manual via chat (WhatsApp/DM Instagram) yang rentan terhadap kesalahan pencatatan stok varian (warna/ukuran), perhitungan ongkos kirim manual, dan tidak adanya riwayat transaksi terpusat.

**Harlen Fashion** hadir sebagai simulasi platform e-commerce terintegrasi yang menghadirkan pengalaman belanja editorial yang estetik dengan harga terjangkau (**Rp100.000 – Rp300.000**), sekaligus menyediakan panel admin untuk mengelola katalog SKU, voucher promo, dan siklus pesanan secara sistematis.

## 3. Tujuan Bisnis
1. Menyediakan storefront e-commerce khusus knitwear perempuan dengan pengalaman pengguna yang cepat, responsif (mobile 375px & desktop 1440px), dan mencerminkan identitas visual *Soft Coquette × Korean Feminine Knitwear*.
2. Menjamin akurasi stok varian (warna & ukuran) dan perhitungan harga/voucher di sisi server melalui transaksi database atomik (`prisma.$transaction()`).
3. Mensimulasikan alur transaksi end-to-end mulai dari penemuan produk, keranjang, checkout, ongkos kirim, pembayaran digital/COD, pelacakan resi, hingga ulasan terverifikasi.
4. Memberikan visibilitas operasional kepada admin melalui dashboard KPI, grafik pendapatan, serta CRUD katalog dan pemrosesan pesanan.

## 4. Ruang Lingkup Proyek (Scope)
### In Scope (Termasuk dalam Simulasi UAS)
- **Storefront Publik**: Beranda editorial, katalog 6 kategori (28 produk, 70+ SKU varian), filter & pencarian, detail produk dengan *size guide* dan ulasan.
- **Autentikasi & RBAC**: Registrasi, login, logout, dan proteksi peran `customer` dan `admin` menggunakan Better Auth.
- **Transaksi Belanja**: Keranjang persisten, validasi voucher (`HARLENMHS`, `WELCOME10`, `FREESHIP`), buku alamat, simulasi tarif ongkir (JNE, J&T, SiCepat), dan checkout atomik.
- **Simulasi Pembayaran**: Mock payment gateway untuk QRIS, Virtual Account (BCA/BRI), E-Wallet (GoPay), dan COD.
- **Pascabelanja**: Riwayat pesanan, pembatalan pesanan (dengan pengembalian stok otomatis), simulasi pelacakan resi, wishlist, dan ulasan produk (khusus status `completed`).
- **Panel Admin**: Dashboard KPI & grafik `recharts`, CRUD kategori, produk, varian SKU, voucher, serta manajemen status pesanan dan nomor resi.

### Out of Scope (Di Luar Lingkup Simulasi UAS)
- Integrasi *payment gateway* produksi berbayar (Midtrans/Xendit live API) — digantikan oleh service mock terisolasi yang siap ditukar.
- Integrasi API kurir eksternal berbayar (RajaOngkir/Biteship live API) — digantikan oleh kalkulator simulasi berdasarkan kota/kurir.
- Pengiriman email/WhatsApp OTP nyata atau notifikasi push eksternal.
- Manajemen multi-gudang, akuntansi pajak faktur, atau aplikasi mobile native (iOS/Android).

## 5. Stakeholder
| Stakeholder | Peran | Kepentingan Utama |
|---|---|---|
| **Pembeli (`customer`)** | Mahasiswi / Gen Z perempuan Indonesia | Menemukan knitwear estetik sesuai ukuran/warna, klaim voucher mahasiswa, checkout mudah, dan melacak pesanan. |
| **Admin Toko (`admin`)** | Pengelola operasional Harlen Fashion | Mengelola stok per SKU varian, membuat promo voucher, memantau omzet, dan memperbarui status pengiriman/resi. |
| **Penguji / Dosen UAS** | Evaluator proyek akademik | Memverifikasi kelengkapan alur bisnis, integritas basis data (normalisasi & atomisitas), keamanan RBAC, dan kualitas UI/UX. |

## 6. Business Requirements (`BR-01` – `BR-08`)
| ID | Kebutuhan Bisnis | Deskripsi & Aturan Utama |
|---|---|---|
| **BR-01** | **Identitas Brand & Katalog Knitwear Terkurasi** | Platform menampilkan 6 kategori knitwear perempuan (28 produk) dengan rentang harga Rp100.000–Rp299.000 dan estetika *Soft Coquette × Korean Feminine*. |
| **BR-02** | **Manajemen Stok Berbasis Varian SKU** | Setiap produk memiliki kombinasi varian warna dan ukuran; stok, keranjang, dan pesanan wajib merujuk ke SKU varian spesifik (`product_variants.id`) agar tidak terjadi *overselling*. |
| **BR-03** | **Integritas Harga & Transaksi Atomik** | Seluruh harga dalam integer Rupiah. Validasi harga, kuota/syarat voucher, dan pengurangan stok wajib dieksekusi di server dalam satu `prisma.$transaction()`. |
| **BR-04** | **Simulasi Pengiriman & Pembayaran Fleksibel** | Pembeli dapat memilih kurir simulasi (JNE, J&T, SiCepat) dan metode pembayaran simulasi (QRIS, VA BCA/BRI, E-Wallet GoPay, COD) dengan perubahan status pesanan yang jelas. |
| **BR-05** | **Kontrol Akses Berbasis Peran (RBAC)** | Pemisahan ketat antara peran `customer` dan `admin`. Area `/admin/*` dan `/api/admin/*` tertutup bagi `customer` maupun tamu anonim. |
| **BR-06** | **Kepercayaan Pembeli Melalui Ulasan Terverifikasi** | Hanya `customer` yang memiliki pesanan berstatus `completed` untuk produk terkait yang dapat memberikan rating dan ulasan. |
| **BR-07** | **Retensi Pelanggan (Wishlist & Buku Alamat)** | Pembeli dapat menyimpan produk favorit ke wishlist dan menyimpan beberapa alamat pengiriman untuk mempercepat checkout berulang. |
| **BR-08** | **Visibilitas Operasional Admin** | Admin memiliki dashboard KPI, grafik tren penjualan, dan antarmuka CRUD penuh untuk katalog, varian, voucher, dan pemrosesan pesanan. |

## 7. Asumsi, Risiko & Mitigasi
### Asumsi
- Proyek dijalankan secara lokal pada lingkungan Windows + VS Code menggunakan database SQLite (`file:./dev.db`).
- Data produk, pengguna demo, dan transaksi awal disediakan melalui skrip `prisma/seed.ts`.
- Gambar produk menggunakan aset lokal + fallback SVG pastel agar bebas *broken image* saat demo offline.

### Risiko & Mitigasi
| Risiko | Dampak | Mitigasi |
|---|---|---|
| **Race condition / stok minus saat checkout** | Stok tidak akurat saat dua request bersamaan | Gunakan `prisma.$transaction()` dengan pengecekan kondisional `stock >= quantity` sebelum decrement. |
| **Manipulasi harga/voucher di sisi client** | Kerugian finansial simulasi | Hitung ulang seluruh subtotal, diskon voucher, ongkir, dan total akhir secara eksklusif di server (`pricing.ts`). |
| **Broken image saat presentasi UAS** | Tampilan storefront rusak | Gunakan fallback SVG pastel lokal untuk semua produk, kategori, dan banner. |
| **Akses ilegal ke panel admin** | Kebocoran data & modifikasi katalog | Terapkan validasi session & `role === "admin"` di layout `/admin` dan seluruh handler `/api/admin/*`. |

## 8. Key Performance Indicators (KPI) Simulasi
1. **Tingkat Keberhasilan Alur End-to-End**: 100% skenario normal dan *edge case* pada `TESTING_AND_DEMO.md` lulus tanpa error server (`500`).
2. **Integritas Data**: 0 ketidaksesuaian antara total pesanan, subtotal item, diskon voucher, dan stok varian setelah checkout atau pembatalan.
3. **Responsivitas UI**: 0 *horizontal overflow* pada viewport mobile `375px` maupun desktop `1440px`.
4. **Kecepatan & Kebersihan Build**: `rtk npx tsc --noEmit` dan `rtk npm run build` lulus dengan 0 error.

## 9. Timeline 4 Tahap (Milestone)
| Tahap | Fokus Pekerjaan | Target |
|---|---|---|
| **Tahap 0** | Struktur folder, 11 dokumen spesifikasi, cek RTK CLI, seleksi skill | `[perlu diisi: Tanggal Tahap 0]` |
| **Milestone 1** | Setup Next.js, Tailwind, Prisma SQLite (14+3 tabel), SVG fallback, Seed 28 produk, Better Auth | `[perlu diisi: Tanggal Milestone 1]` |
| **Milestone 2** | Storefront publik: Beranda editorial, Katalog + filter/search, Detail Produk + varian | `[perlu diisi: Tanggal Milestone 2]` |
| **Milestone 3** | Cart drawer, Voucher, Checkout atomik, Mock Payment, Akun Customer, Orders & Reviews | `[perlu diisi: Tanggal Milestone 3]` |
| **Milestone 4** | Admin Dashboard (`recharts`), CRUD Katalog/Voucher, Manajemen Pesanan, QA & Demo UAS | `[perlu diisi: Tanggal Milestone 4]` |
