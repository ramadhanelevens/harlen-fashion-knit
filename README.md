# Harlen Fashion — E-Commerce Knitwear Perempuan

**Harlen Fashion** adalah aplikasi web e-commerce *full-stack* untuk brand knitwear perempuan bergaya **Soft Coquette × Korean Feminine Knitwear** yang dibangun sebagai proyek Tugas Ujian Akhir Semester (UAS) dengan simulasi end-to-end lengkap menggunakan data dummy.

## Ringkasan Fitur
- **Storefront Editorial**: Beranda dengan nuansa *Warm Ivory* & *Dusty Rose*, katalog 6 kategori (28 produk, 70+ SKU varian warna & ukuran), pencarian, filter harga/ukuran/warna, dan detail produk lengkap dengan *size guide* serta ulasan terverifikasi.
- **Keranjang & Checkout Atomik**: *Cart drawer* persisten ke database, validasi kode voucher di server, simulasi ongkos kirim (JNE, J&T, SiCepat), dan transaksi atomik `prisma.$transaction()` untuk mencegah *overselling*.
- **Simulasi Pembayaran**: Halaman mock payment untuk QRIS, Virtual Account (BCA/BRI), E-Wallet (GoPay), dan COD.
- **Akun Customer**: Autentikasi & RBAC via Better Auth, buku alamat, wishlist, riwayat pesanan, pelacakan resi simulasi, pembatalan pesanan (mengembalikan stok otomatis), dan ulasan produk (khusus pesanan `completed`).
- **Admin Dashboard**: KPI penjualan, grafik tren `recharts`, CRUD produk & varian SKU, kategori, voucher, serta pemrosesan status pesanan dan nomor resi.

## Tech Stack
- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS (`Playfair Display` + `Plus Jakarta Sans`)
- **Database**: SQLite + Prisma ORM
- **Auth & Validasi**: Better Auth + `zod`
- **UI Icons & Charts**: `lucide-react` + `recharts`

## Cara Menjalankan Lokal (Windows + VS Code)
1. Buka folder proyek di VS Code (`c:\Users\User\Documents\harlen-fashion`).
2. Salin `.env.example` menjadi `.env` dan isi variabel yang diperlukan:
   ```env
   DATABASE_URL="file:./dev.db"
   BETTER_AUTH_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
   BETTER_AUTH_URL="http://localhost:3000"
   ```
3. Install dependencies:
   ```powershell
   rtk npm install
   ```
4. Jalankan migrasi database dan seed data dummy:
   ```powershell
   rtk npx prisma migrate dev
   rtk npx prisma db seed
   ```
5. Jalankan server pengembangan:
   ```powershell
   rtk npm run dev
   ```
6. Buka `http://localhost:3000` di browser.

## Akun Demo
| Peran | Email | Password | Akses |
|---|---|---|---|
| Customer | `naya@harlen.id` | `Password123!` | Belanja, keranjang, checkout, ulasan, riwayat pesanan |
| Admin | `admin@harlen.id` | `Admin123!` | Dashboard `/admin`, CRUD katalog, voucher, manajemen pesanan |

## Kode Voucher Simulasi
| Kode | Tipe | Nilai | Syarat Minimum Belanja | Maks. Potongan |
|---|---|---|---|---|
| `HARLENMHS` | Persentase | 15% | Rp150.000 | Rp35.000 |
| `WELCOME10` | Nominal Tetap | Rp10.000 | Rp100.000 | Rp10.000 |
| `FREESHIP` | Potongan Ongkir | Rp15.000 | Rp180.000 | Rp15.000 |

## Peta Folder
```text
harlen-fashion/
├── AGENTS.md                   # Aturan master & batasan arsitektur untuk agen
├── TASK.md                     # Checklist progres & Self-Check Gate
├── README.md                   # Panduan cepat proyek
├── docs/                       # 8 dokumen spesifikasi (BRD, PRD, ERD, API, dll.)
├── prisma/                     # Schema Prisma, migrasi SQLite, dan seed data
├── public/images/              # Aset visual (banners, categories, products) + SVG fallback
└── src/
    ├── app/
    │   ├── (shop)/             # Halaman storefront & akun customer
    │   ├── admin/              # Halaman dashboard & manajemen admin
    │   └── api/                # Route handlers REST API & Better Auth
    ├── components/
    │   ├── layout/             # Navbar, Footer, CartDrawer, Sidebar Admin
    │   ├── shop/               # Komponen katalog, varian, checkout, ulasan
    │   ├── admin/              # Komponen tabel, form CRUD, grafik Recharts
    │   └── ui/                 # Komponen UI dasar reusable
    └── lib/
        ├── services/           # auth.ts, pricing.ts, shipping.ts, payment.ts
        └── validators/         # Skema validasi zod
```
