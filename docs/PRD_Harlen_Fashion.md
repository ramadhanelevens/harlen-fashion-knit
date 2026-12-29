# Product Requirements Document (PRD) — Harlen Fashion

## 1. Persona Pengguna
1. **Naya (20 tahun, Mahasiswi — `customer`)**
   - **Profil**: Aktif di kampus, suka gaya *Korean feminine* & *soft coquette*, anggaran belanja Rp100.000–Rp250.000 per item.
   - **Kebutuhan**: Memilih warna & ukuran knitwear dengan panduan ukuran yang jelas, memakai kode voucher mahasiswa (`HARLENMHS`), membayar lewat QRIS/E-Wallet, dan melacak resi pengiriman.
2. **Rani (24 tahun, Admin & Pemilik Toko — `admin`)**
   - **Profil**: Mengelola stok rajutan musiman, promo bulanan, dan pemenuhan pesanan.
   - **Kebutuhan**: Melihat ringkasan omzet harian/mingguan, menambah varian ukuran/warna baru, membuat voucher promo, serta memperbarui status pesanan dari `paid` hingga `shipped` beserta nomor resi.

## 2. User Stories & Kebutuhan Fungsional (`FR-01` – `FR-17`)

| ID | Fitur & Prioritas (MoSCoW) | Traceability BR | User Story | Acceptance Criteria Teruji |
|---|---|---|---|---|
| **FR-01** | **Beranda Editorial** (`Must`) | `BR-01` | Sebagai pengunjung, saya ingin melihat beranda yang menampilkan identitas merek, promo, kategori, dan produk unggulan. | Hero banner tampil dengan CTA ke `/products`; menampilkan 6 kartu kategori, produk unggulan, section nilai merek/lookbook, tanpa *broken image*. |
| **FR-02** | **Katalog Produk, Filter & Search** (`Must`) | `BR-01` | Sebagai pembeli, saya ingin mencari dan memfilter 28 produk berdasarkan kategori, harga, ukuran, dan warna. | `/products` mendukung query `q`, `category`, `minPrice`, `maxPrice`, `size`, `color`, `sort`; menampilkan jumlah hasil dan *empty state* Bahasa Indonesia jika kosong. |
| **FR-03** | **Detail Produk Multi-Varian & Size Guide** (`Must`) | `BR-01`, `BR-02` | Sebagai pembeli, saya ingin memilih warna dan ukuran spesifik serta melihat panduan ukuran sebelum membeli. | `/products/[slug]` menampilkan galeri, pemilih warna & ukuran terikat ke `product_variants.id`, stok varian real-time, tombol *Size Guide* (modal tabel ukuran), dan deskripsi bahan rajut. |
| **FR-04** | **Cart Drawer Persisten** (`Must`) | `BR-02`, `BR-03` | Sebagai pembeli, saya ingin menambah, mengubah jumlah, atau menghapus item di keranjang tanpa kehilangan data. | *Cart drawer* tersinkron ke DB (`carts`, `cart_items`) untuk user login; menolak qty > stok varian atau stok = 0; menampilkan subtotal integer Rupiah. |
| **FR-05** | **Validasi Kode Voucher** (`Must`) | `BR-03` | Sebagai pembeli, saya ingin memasukkan kode voucher (`HARLENMHS`, `WELCOME10`, `FREESHIP`) dan melihat potongan harga. | `/api/vouchers/validate` memverifikasi status aktif, periode berlaku, kuota, dan `minPurchase`; mengembalikan nominal diskon atau pesan error spesifik Bahasa Indonesia. |
| **FR-06** | **Checkout & Simulasi Ongkir** (`Must`) | `BR-03`, `BR-04` | Sebagai pembeli, saya ingin memilih alamat pengiriman, kurir (JNE/J&T/SiCepat), dan membuat pesanan secara aman. | `/checkout` menghitung ongkir via `shipping.ts`, lalu `POST /api/orders` menjalankan `prisma.$transaction()` untuk memvalidasi stok/voucher, membuat `orders` + `order_items` (dengan snapshot) + `payments`, mengurangi stok varian, dan mengosongkan keranjang. |
| **FR-07** | **Simulasi Pembayaran (Mock Payment)** (`Must`) | `BR-04` | Sebagai pembeli, saya ingin mensimulasikan pembayaran QRIS, Virtual Account, E-Wallet, atau COD. | `/checkout/payment/[orderId]` menampilkan instruksi sesuai metode (`qris`, `va_bca`, `va_bri`, `ewallet_gopay`, `cod`) dan tombol simulasi "Bayar Sekarang" yang memperbarui `payments.status = "paid"` dan `orders.status = "paid"`. |
| **FR-08** | **Autentikasi & RBAC** (`Must`) | `BR-05` | Sebagai pengguna, saya ingin mendaftar, login, dan memiliki hak akses sesuai peran (`customer` atau `admin`). | Better Auth menangani `/login`, `/register`, logout; `customer` yang mengakses `/admin/*` atau `/api/admin/*` ditolak (`403` / redirect). |
| **FR-09** | **Buku Alamat Customer** (`Should`) | `BR-07` | Sebagai pembeli, saya ingin menyimpan dan memilih alamat pengiriman utama. | `/account/addresses` mendukung tambah, edit, hapus, dan set alamat default (`isDefault`) milik user yang login. |
| **FR-10** | **Wishlist Produk** (`Should`) | `BR-07` | Sebagai pembeli, saya ingin menyimpan produk favorit ke daftar keinginan. | Ikon hati pada kartu/detail produk memanggil `/api/wishlist` (toggle); `/wishlist` menampilkan daftar produk tersimpan milik user. |
| **FR-11** | **Riwayat Pesanan & Lacak Resi** (`Must`) | `BR-04` | Sebagai pembeli, saya ingin melihat daftar pesanan, status terkini, dan melacak nomor resi simulasi. | `/orders` dan `/orders/[id]` menampilkan timeline status (`pending_payment` → `paid` → `processing` → `shipped` → `completed` / `cancelled`) dan nomor resi (`trackingNumber`) saat dikirim. |
| **FR-12** | **Pembatalan Pesanan & Restore Stok** (`Must`) | `BR-02`, `BR-03` | Sebagai pembeli, saya ingin membatalkan pesanan yang belum dikirim agar stok kembali tersedia. | Pesanan berstatus `pending_payment` atau `paid` dapat dibatalkan via `POST /api/orders/[id]/cancel`; di dalam `prisma.$transaction()`, status menjadi `cancelled` dan stok setiap `product_variants` dikembalikan. |
| **FR-13** | **Ulasan Terverifikasi** (`Must`) | `BR-06` | Sebagai pembeli, saya ingin memberi rating (1–5) dan ulasan pada produk yang sudah saya terima. | `POST /api/reviews` hanya mengizinkan user yang memiliki `orders.status === "completed"` untuk `productId` tersebut dan belum pernah mengulas item order tersebut; ditolak dengan `403` jika belum `completed`. |
| **FR-14** | **Dashboard Admin KPI & Grafik** (`Must`) | `BR-08` | Sebagai admin, saya ingin memantau total pendapatan, jumlah pesanan, pesanan perlu diproses, dan tren penjualan. | `/admin` menampilkan KPI cards (integer Rupiah terformat) dan grafik `recharts` (pendapatan & jumlah pesanan) dari data database aktual. |
| **FR-15** | **CRUD Produk & Varian SKU (Admin)** (`Must`) | `BR-02`, `BR-08` | Sebagai admin, saya ingin menambah, mengubah, dan menonaktifkan produk beserta varian warna/ukuran/stoknya. | `/admin/products` terhubung ke `/api/admin/products` (validasi `zod`, slug unik, SKU varian unik, stok >= 0). |
| **FR-16** | **CRUD Kategori & Voucher (Admin)** (`Should`) | `BR-08` | Sebagai admin, saya ingin mengelola 6+ kategori dan kode voucher promo. | `/admin/categories` dan `/admin/vouchers` mendukung buat, edit, aktif/nonaktif dengan validasi server. |
| **FR-17** | **Manajemen Pesanan & Resi (Admin)** (`Must`) | `BR-04`, `BR-08` | Sebagai admin, saya ingin memproses pesanan, menginput nomor resi, dan menyelesaikan/membatalkan pesanan. | `/admin/orders` dapat mengubah status (`paid` → `processing` → `shipped` wajib isi `trackingNumber` → `completed`, atau `cancelled` yang mengembalikan stok). |

## 3. User Flow Utama (Mermaid)
```mermaid
flowchart TD
    A[Pengunjung Buka Beranda /] --> B[Jelajah Katalog /products & Filter]
    B --> C[Detail Produk /products/slug]
    C --> D[Pilih Varian Warna & Ukuran]
    D --> E{Sudah Login?}
    E -- Belum --> F[Login / Register Better Auth]
    F --> G[Tambah ke Cart Drawer]
    E -- Sudah --> G
    G --> H[Checkout /checkout: Alamat, Kurir, Voucher]
    H --> I[Buat Order Atomik: prisma.$transaction]
    I --> J[Mock Payment /checkout/payment/orderId]
    J --> K{Metode Bayar}
    K -- QRIS / VA / E-Wallet --> L[Simulasi Bayar -> Status Paid]
    K -- COD --> M[Status Processing / Menunggu Kurir]
    L --> N[Admin Proses & Input Resi -> Shipped]
    M --> N
    N --> O[Pesanan Selesai -> Completed]
    O --> P[Customer Tulis Ulasan Terverifikasi]
```

## 4. Kebutuhan Non-Fungsional
- **Performa**: Halaman katalog dan detail produk memanfaatkan Server Components untuk render awal cepat; gambar menggunakan aset lokal/SVG ringan.
- **Responsivitas**: Mendukung penuh mobile `375px` (drawer menu, grid 2 kolom, cart drawer full-width) hingga desktop `1440px` (grid 4 kolom, sidebar admin).
- **Keamanan**: Password di-hash oleh Better Auth, session cookie HTTP-only, seluruh input divalidasi `zod`, dan endpoint `/api/admin/*` dilindungi pengecekan role `admin`.
- **Aksesibilitas & Bahasa**: Kontras teks `>= 4.5:1` (`#3E2C30` di atas `#FFFBF8`), seluruh label & pesan error dalam Bahasa Indonesia.

## 5. Rencana Milestone 1–4
- **Milestone 1**: Inisialisasi proyek, design tokens, `prisma/schema.prisma`, SVG pastel fallback, `prisma/seed.ts` (28 produk + 3 voucher + 2 akun demo), dan Better Auth (`/login`, `/register`).
- **Milestone 2**: Storefront publik (`Navbar`, `Footer`, Beranda `/`, Katalog `/products`, Detail `/products/[slug]`, API publik).
- **Milestone 3**: Cart Drawer, Voucher, Checkout atomik, Mock Payment, Akun Customer (`/account`, `/account/addresses`, `/wishlist`, `/orders`, `/orders/[id]`), dan Ulasan terverifikasi.
- **Milestone 4**: Admin Dashboard (`/admin`), CRUD Produk/Varian/Kategori/Voucher, Manajemen Pesanan (`/admin/orders`), dan QA end-to-end sesuai `TESTING_AND_DEMO.md`.
