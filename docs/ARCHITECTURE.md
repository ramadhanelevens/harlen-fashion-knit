# Arsitektur Sistem — Harlen Fashion

## 1. Diagram Arsitektur (Mermaid)
```mermaid
flowchart LR
    subgraph Client ["Client (Browser: Mobile 375px / Desktop 1440px)"]
        UI["React Components & Tailwind UI"]
        Charts["Recharts (Admin Analytics)"]
    end

    subgraph NextApp ["Next.js App Router (SSR + CSR + API Routes)"]
        Pages["App Pages: /(shop)/* & /admin/*"]
        API["Route Handlers: /api/*"]
        Zod["Zod Validators (src/lib/validators/*)"]
    end

    subgraph Services ["Service Layer (src/lib/services/*)"]
        AuthSvc["auth.ts (Better Auth + RBAC)"]
        PriceSvc["pricing.ts (Harga & Voucher)"]
        ShipSvc["shipping.ts (Simulasi Ongkir)"]
        PaySvc["payment.ts (Mock Payment)"]
    end

    subgraph Data ["Data Layer"]
        Prisma["Prisma ORM (prisma.$transaction)"]
        SQLite[("SQLite (prisma/dev.db)")]
    end

    UI <--> Pages
    UI <--> API
    Charts <--> Pages
    Pages --> AuthSvc
    API --> Zod
    Zod --> AuthSvc
    Zod --> PriceSvc
    Zod --> ShipSvc
    Zod --> PaySvc
    AuthSvc --> Prisma
    PriceSvc --> Prisma
    PaySvc --> Prisma
    Prisma <--> SQLite
```

## 2. Penjelasan Lapisan Arsitektur
1. **Client Layer**: Antarmuka React menggunakan Tailwind CSS dengan komponen terpisah di `src/components/layout/`, `src/components/shop/`, `src/components/admin/`, dan `src/components/ui/`. Grafik admin menggunakan `recharts`, ikon menggunakan `lucide-react`.
2. **Next.js App Router**:
   - **Storefront & Customer (`src/app/(shop)/`)**: Halaman publik (`/`, `/products`, `/products/[slug]`) dan area customer (`/checkout`, `/orders`, `/wishlist`, `/account`).
   - **Admin (`src/app/admin/`)**: Panel manajemen yang dilindungi guard server-side (`role === "admin"`).
   - **API Routes (`src/app/api/`)**: Endpoint REST JSON tervalidasi `zod` sebelum memanggil service layer.
3. **Service Layer (`src/lib/services/`)**:
   - `auth.ts`: Konfigurasi Better Auth, helper `getCurrentUser()`, `requireCustomer()`, dan `requireAdmin()`.
   - `pricing.ts`: Kalkulasi subtotal item dari database, validasi syarat & kuota voucher, pembatasan `maxDiscount`, dan total akhir dalam integer Rupiah.
   - `shipping.ts`: Simulasi tarif ongkos kirim berdasarkan kurir (`jne`, `jnt`, `sicepat`) dan wilayah tujuan.
   - `payment.ts`: Pembuatan kode referensi pembayaran simulasi (`qris`, `va_bca`, `va_bri`, `ewallet_gopay`, `cod`) dan simulasi pelunasan atomik.
4. **Data Layer**: Prisma ORM berkomunikasi dengan SQLite (`file:./dev.db`). Operasi kritis (pembuatan pesanan, pengurangan stok, pembatalan & pengembalian stok, serta simulasi bayar) dibungkus dalam `prisma.$transaction()`.

## 3. Pemisahan Mode Mock vs Produksi
Arsitektur dirancang modular agar komponen simulasi UAS dapat diganti ke layanan produksi tanpa mengubah skema UI atau kontrak API:
| Komponen | Mode Simulasi UAS (Saat Ini) | Jalur Upgrade Produksi |
|---|---|---|
| **Pembayaran (`payment.ts`)** | Mock generator kode QRIS/VA & endpoint `/api/payments/[orderId]/simulate` | Integrasi Midtrans Snap / Xendit API + verifikasi webhook signature |
| **Ongkos Kirim (`shipping.ts`)** | Tabel tarif deterministik per kurir & zona provinsi | Integrasi RajaOngkir / Biteship API |
| **Database (`schema.prisma`)** | SQLite lokal (`file:./dev.db`) | PostgreSQL (Supabase / Neon / RDS) dengan mengubah `provider = "postgresql"` |
| **Aset Gambar (`public/images/`)** | Gambar lokal + SVG pastel fallback | Object Storage / CDN (Cloudflare R2 / S3 / Cloudinary) |

## 4. Strategi Rendering (SSR vs CSR)
- **Server-Side Rendering (SSR / React Server Components)**: Digunakan untuk beranda (`/`), daftar katalog awal (`/products`), detail produk (`/products/[slug]`), halaman pesanan (`/orders`), dan dashboard admin (`/admin`) agar data langsung terhidrasi dari Prisma dengan SEO dan waktu muat awal yang baik.
- **Client-Side Rendering (CSR / Client Components)**: Digunakan pada elemen interaktif seperti *Cart Drawer*, pemilih varian warna/ukuran, filter dinamis katalog, form checkout, simulasi pembayaran, modal *Size Guide*, dan grafik `recharts` di `/admin`.

## 5. Keamanan & Error Handling
- **Autentikasi & RBAC**: Setiap route `/admin/*` dan `/api/admin/*` memeriksa session Better Auth di server. Jika tidak login → `401 Unauthorized` (atau redirect `/login`); jika `role !== "admin"` → `403 Forbidden` (atau redirect `/`).
- **Validasi Input**: Semua body request API diparse menggunakan skema `zod` di `src/lib/validators/`. Error validasi mengembalikan HTTP `400` dengan pesan Bahasa Indonesia yang jelas.
- **Konsistensi Error Response**: Seluruh API mengembalikan format JSON seragam `{ error: string, details?: unknown }` saat gagal sehingga mudah ditangani oleh UI.
- **Proteksi Rahasia**: `BETTER_AUTH_SECRET` dan `DATABASE_URL` hanya dibaca dari `process.env` melalui `.env`.
