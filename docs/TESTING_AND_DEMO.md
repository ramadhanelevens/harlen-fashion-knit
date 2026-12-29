# Rencana Pengujian & Skrip Demo UAS — Harlen Fashion

## 1. Checklist QA End-to-End (Alur Normal)
| No | Skenario | Langkah Uji | Hasil Diharapkan | Status |
|---|---|---|---|---|
| **QA-01** | Beranda & Aset Visual | Buka `/` pada desktop `1440px` & mobile `375px` | Hero, 6 kategori, produk unggulan tampil rapi tanpa *broken image* dan tanpa *horizontal scroll*. | [ ] |
| **QA-02** | Katalog, Filter & Search | Buka `/products`, cari `"cardigan"`, filter kategori/harga/ukuran/warna | Daftar produk terfilter akurat, format harga `RpXXX.XXX`. | [ ] |
| **QA-03** | Detail Produk & Varian | Buka `/products/[slug]`, pilih warna & ukuran berbeda, buka *Size Guide* | Harga & stok berubah sesuai SKU varian (`product_variants.id`), modal size guide terbuka. | [ ] |
| **QA-04** | Auth Customer | Login dengan `naya@harlen.id` / `Password123!` | Berhasil masuk, session aktif, nama user tampil di Navbar. | [ ] |
| **QA-05** | Cart Drawer & Voucher | Tambah produk ke keranjang, ubah qty, lanjut ke `/checkout`, masukkan `HARLENMHS` | Diskon 15% (maks Rp35.000) terhitung benar jika subtotal >= Rp150.000. | [ ] |
| **QA-06** | Checkout & Mock Payment | Pilih alamat, kurir JNE/J&T/SiCepat, metode QRIS, klik Buat Pesanan, lalu klik Simulasi Bayar | Order tercipta, stok varian berkurang, keranjang kosong, status berubah `pending_payment` → `paid`. | [ ] |
| **QA-07** | Admin Manajemen Pesanan | Login `admin@harlen.id` / `Admin123!`, buka `/admin/orders`, ubah status `paid` → `processing` → `shipped` (isi resi) → `completed` | Status & nomor resi tersimpan; KPI & grafik `/admin` terupdate. | [ ] |
| **QA-08** | Ulasan Terverifikasi | Login kembali sebagai `naya@harlen.id`, buka `/orders/[id]` yang berstatus `completed`, kirim ulasan | Ulasan tersimpan dan tampil di halaman detail produk. | [ ] |

## 2. Checklist QA Edge Cases & Keamanan
| No | Skenario Edge Case | Langkah Uji | Hasil Diharapkan | Status |
|---|---|---|---|---|
| **EC-01** | Stok Habis / Qty Melebihi Stok | Coba tambah varian dengan `stock = 0` atau ubah qty di cart melebihi `variant.stock` | Server menolak (`400`) dengan pesan Bahasa Indonesia ("Stok varian tidak mencukupi"); tombol tambah non-aktif saat stok 0. | [ ] |
| **EC-02** | Voucher Tidak Memenuhi Syarat | Gunakan `HARLENMHS` dengan subtotal < Rp150.000 atau kode acak `INVALID99` | Server menolak (`400`) dengan pesan syarat minimum belanja atau kode tidak ditemukan. | [ ] |
| **EC-03** | RBAC Proteksi Admin | Login sebagai `naya@harlen.id` (`customer`), akses `/admin` atau panggil `GET /api/admin/analytics` | Halaman `/admin` redirect ke `/` atau tampil 403; API mengembalikan HTTP `403`. | [ ] |
| **EC-04** | Batal Pesanan Mengembalikan Stok | Buat order baru (stok varian berkurang), lalu klik Batalkan Pesanan di `/orders/[id]` | Status menjadi `cancelled` dan stok `product_variants` kembali ke angka semula. | [ ] |
| **EC-05** | Ulasan Ditolak Sebelum `completed` | Coba `POST /api/reviews` untuk order berstatus `paid` atau `shipped` | Server menolak (`403`) dengan pesan bahwa ulasan hanya untuk pesanan selesai. | [ ] |
| **EC-06** | Uji Responsif `375px` & `1440px` | Uji semua halaman utama (`/`, `/products`, `/products/[slug]`, `/checkout`, `/admin`) pada `375px` dan `1440px` | Tidak ada teks terpotong, tombol bertumpuk, atau *horizontal overflow*. | [ ] |

---

## 3. Skrip Demo Presentasi UAS (5 Menit)
- **Menit 0:00 – 0:45 (Pembukaan & Konsep)**:
  - Perkenalkan **Harlen Fashion**, e-commerce knitwear perempuan bergaya *Soft Coquette × Korean Feminine Knitwear* untuk segmen mahasiswi/Gen Z (Rp100.000–Rp299.000).
  - Tunjukkan Beranda (`/`) di desktop & preview responsif mobile (`375px`), sorot 6 kategori dan 28 produk tanpa *broken image*.
- **Menit 0:45 – 1:45 (Katalog, Varian SKU & Keranjang)**:
  - Buka `/products`, demonstrasikan filter kategori/harga dan pencarian.
  - Masuk ke `/products/[slug]`, pilih warna & ukuran (tunjukkan perubahan stok per SKU), buka *Size Guide*, lalu tambahkan ke *Cart Drawer*.
- **Menit 1:45 – 3:00 (Checkout Atomik & Mock Payment)**:
  - Login sebagai `naya@harlen.id`, lanjut ke `/checkout`.
  - Pilih alamat, kurir (mis. SiCepat), masukkan kode voucher `HARLENMHS`, tunjukkan perhitungan diskon otomatis.
  - Buat pesanan → masuk ke `/checkout/payment/[orderId]` → klik simulasi bayar QRIS → status berubah menjadi `paid`.
- **Menit 3:00 – 4:15 (Panel Admin & Siklus Pesanan)**:
  - Login sebagai `admin@harlen.id`, buka `/admin` untuk menunjukkan KPI & grafik `recharts`.
  - Buka `/admin/orders`, ubah status pesanan Naya menjadi `shipped` dengan input nomor resi, lalu `completed`.
- **Menit 4:15 – 5:00 (Ulasan Terverifikasi & Penutup)**:
  - Kembali ke akun Naya (`/orders`), tunjukkan nomor resi dan kirim ulasan pada pesanan `completed`.
  - Tutup dengan ringkasan arsitektur (Next.js App Router, Prisma `$transaction`, Better Auth RBAC, SQLite).
