# TASK.md — Pelacakan Progres Proyek Harlen Fashion

> **Protokol Self-Check Gate Wajib** (Jalankan setiap selesai mengisi/mengubah file sebelum melapor selesai):
> 1. Cek konsistensi ID (`BR-01`–`BR-08`, `FR-01`–`FR-17`), 14 entitas + 3 tabel Better Auth, endpoint API, 28 produk, 3 voucher, dan akun demo di seluruh file `docs/`.
> 2. Saat kode sudah ada, jalankan `rtk npx tsc --noEmit` dan `rtk npm run build` (serta `rtk npm run lint` jika tersedia) dan pastikan exit code `0`.
> 3. Cek tidak ada *hardcode* secret, *broken image* (semua produk/banner/kategori punya aset atau fallback SVG pastel valid), atau relasi schema yang salah (`cart_items`/`order_items` wajib ke `product_variants.id`).
> 4. Update checklist di `TASK.md` dan laporkan hasil audit secara jujur.

---

## Tahap 0 — Perencanaan, Dokumentasi & Seleksi Skill
- [x] Buat struktur folder proyek (`docs/`, `prisma/`, `public/images/{banners,categories,products}/`, `src/app/{(shop),admin,api}/`, `src/components/{layout,shop,admin,ui}/`, `src/lib/{services,validators}/`)
- [x] Cek status RTK CLI (`rtk --version`, `rtk gain`)
- [x] Inspeksi repo skill & susun matriks seleksi anti-tumpang-tindih (`docs/SKILLS_SELECTION_AND_RTK.md`)
- [x] Buat `AGENTS.md`, `TASK.md`, dan `README.md`
- [x] Buat 8 dokumen spesifikasi di `docs/` (`BRD`, `PRD`, `ERD`, `ARCHITECTURE`, `API_CONTRACT`, `DESIGN_SYSTEM_AND_SEED`, `TESTING_AND_DEMO`, `SKILLS_SELECTION_AND_RTK`)
- [x] Audit ulang (self-check) konsistensi seluruh 11 file Markdown

## Milestone 1 — Fondasi Project, Database Schema, Seed & Auth
- [x] Inisialisasi Next.js App Router + TypeScript + Tailwind CSS + dependencies (`prisma`, `@prisma/client`, `better-auth`, `zod`, `lucide-react`, `recharts`)
- [x] Konfigurasi design tokens & font (`Playfair Display` + `Plus Jakarta Sans`) di `tailwind.config` / CSS
- [x] Implementasi `prisma/schema.prisma` (14 entitas inti + 3 tabel Better Auth) & jalankan migrasi SQLite
- [x] Buat generator/aset SVG pastel fallback di `public/images/` (bebas broken image)
- [x] Implementasi `prisma/seed.ts` (2 akun demo, 6 kategori, 28 produk, 60–80+ SKU varian, 3 voucher, contoh pesanan & ulasan)
- [x] Konfigurasi Better Auth (`src/lib/auth.ts`, `/api/auth/[...all]`, helper RBAC server, halaman `/login` & `/register` — catatan: handler & config auth selesai, UI `/login` & `/register` masuk Milestone 2/3)
- [x] Self-Check Gate Milestone 1 (`rtk npx tsc --noEmit`, `rtk npm run build`, uji seed & auth)

## Milestone 2 — Storefront Publik, Katalog & Detail Produk
- [x] Layout storefront (`Navbar`, `Footer`, `KnitImageFallback`, navigasi kategori, search bar, badge keranjang/wishlist)
- [x] Beranda editorial (`/`) dengan hero banner, 6 kartu kategori, New Arrivals & Best Sellers, banner promo `HARLENMHS`, dan ulasan pelanggan
- [x] Halaman Katalog (`/katalog`) dengan filter kategori, rentang harga, ukuran, warna, urutkan, dan pencarian real-time + empty state
- [x] Halaman Detail Produk (`/produk/[slug]`) dengan galeri `KnitImageFallback`, pemilih warna & ukuran (`product_variants.id`), stok real-time, size guide modal, bahan/perawatan, ulasan, dan 4 produk pelengkap
- [x] API publik katalog (`/api/categories`, `/api/products`, `/api/products/[slug]`)
- [x] Self-Check Gate Milestone 2 (`rtk npx tsc --noEmit`, `rtk npm run build`, uji responsif 375px & 1440px)

## Milestone 3 — Keranjang, Voucher, Checkout, Mock Payment & Akun Customer
- [x] Service layer (`pricing.ts`, `shipping.ts`, `payment.ts`, `cart.ts`, `auth-guard.ts`) + validator `zod` (`src/lib/validators/transaction.ts`)
- [x] API & UI Cart Drawer + `/keranjang` (`/api/cart`, `/api/cart/items`, `/api/cart/items/[id]`) + validasi voucher (`/api/vouchers/validate`)
- [x] Halaman Checkout (`/checkout`) dengan buku alamat, pilihan kurir (JNE/J&T/SiCepat), voucher, dan pembuatan pesanan atomik via `prisma.$transaction()`
- [x] Halaman Simulasi Pembayaran (`/pembayaran/[orderNumber]`) untuk QRIS, Virtual Account, E-Wallet, dan COD + `/api/payments/[orderId]/simulate`
- [x] Area Akun Customer: Auth (`/masuk`, `/daftar`), Profil & Buku Alamat (`/akun`), Wishlist (`/wishlist`), Riwayat Pesanan & Lacak Resi (`/pesanan`, `/pesanan/[orderNumber]`), Pembatalan + Restore Stok, serta Ulasan Terverifikasi (khusus status `completed`)
- [x] Self-Check Gate Milestone 3 (`rtk npx tsc --noEmit`, `rtk npm run build`, uji end-to-end checkout & rollback stok saat batal)

## Milestone 4 — Admin Dashboard, CRUD Katalog, Manajemen Pesanan & QA Akhir
- [x] Proteksi layout `/admin/*` & guard API `/api/admin/*` (401/403 RBAC) + 2 tombol Demo Login 1-klik di `/masuk`
- [x] Dashboard Admin (`/admin`) dengan KPI cards, grafik pendapatan `recharts`, dan tabel peringatan stok tipis/habis
- [x] Manajemen Produk & Varian SKU (`/admin/produk`), Kategori (`/admin/kategori`), dan Voucher (`/admin/voucher`)
- [x] Manajemen Pesanan (`/admin/pesanan`) untuk update status (`paid` → `processing` → `shipped` + input resi → `completed` / `cancelled` dengan restore stok)
- [x] Eksekusi penuh checklist QA (`docs/TESTING_AND_DEMO.md` — RBAC, alur order & resi, responsif 375px & 1440px, database bersih siap demo)
- [x] Self-Check Gate Akhir (`rtk npx tsc --noEmit`, `rtk npm run build`, verifikasi siap demo UAS)
