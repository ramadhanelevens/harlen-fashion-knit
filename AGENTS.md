# AGENTS.md — Aturan Master Agen (Harlen Fashion)

Dokumen ini adalah aturan wajib bagi seluruh agen AI yang bekerja pada proyek **Harlen Fashion** (website e-commerce knitwear perempuan untuk simulasi UAS end-to-end).

## 1. Tech Stack Terkunci
Dilarang mengganti atau menambah library inti di luar daftar berikut tanpa izin eksplisit user:
- **Framework**: Next.js (App Router) + TypeScript (`strict: true`)
- **Styling**: Tailwind CSS
- **Database & ORM**: SQLite (`file:./dev.db`) + Prisma ORM
- **Autentikasi & RBAC**: Better Auth (Email & Password, role `customer` | `admin`)
- **Validasi**: `zod`
- **Ikon & Grafik**: `lucide-react` & `recharts`

## 2. Aturan Bisnis & Integritas Data (Wajib)
1. **Mata Uang Integer Rupiah**: Semua nominal harga, subtotal, ongkos kirim, diskon, dan total disimpan dan dihitung sebagai bilangan bulat (`Int` di Prisma, contoh: `189000` untuk Rp189.000). Dilarang menggunakan `Float`/`Decimal` untuk uang.
2. **Validasi Server-Side & Transaksi Atomik**: Harga produk, kelayakan voucher, pengurangan/pengembalian stok, dan kalkulasi total **wajib** divalidasi dan dihitung ulang di server di dalam `prisma.$transaction()`. Jangan pernah mempercayai nominal harga/diskon dari payload client.
3. **Referensi Varian Wajib**: `cart_items` dan `order_items` **wajib** merujuk ke `product_variants.id` (SKU spesifik warna & ukuran), bukan langsung ke `products.id`.
4. **Snapshot Order**: `order_items` wajib menyimpan `product_name_snapshot`, `variant_label_snapshot`, dan `unit_price_snapshot` agar histori pesanan kebal terhadap perubahan katalog di masa depan.
5. **Proteksi Route & API Admin**: Seluruh halaman `/admin/*` dan endpoint `/api/admin/*` wajib memverifikasi session aktif dengan `role === "admin"`. Pengguna `customer` atau anonim wajib ditolak (`401`/`403` atau redirect).
6. **Rahasia di `.env`**: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, dan `DATABASE_URL` wajib berada di `.env` (tidak di-commit ke Git). Dilarang melakukan *hardcode* secret di kode sumber.
7. **Bahasa Indonesia**: Seluruh teks UI, label tombol, placeholder, validasi form, dan pesan error yang tampil ke pengguna wajib menggunakan Bahasa Indonesia yang natural dan sopan.

## 3. Alur Kerja, CLI & Gaya Komunikasi
- **1 Milestone Per Instruksi**: Kerjakan hanya 1 milestone/tugas sesuai instruksi user. Jangan melompat ke milestone berikutnya tanpa konfirmasi.
- **Rujukan Skill**: Gunakan hanya skill yang terdaftar di [SKILLS.md](file:///c:/Users/User/Documents/harlen-fashion/SKILLS.md) sesuai milestone aktif.
- **RTK CLI**: Gunakan `rtk` sebagai prefix perintah terminal (contoh: `rtk npx tsc --noEmit`, `rtk npm run build`, `rtk git status`) untuk menghemat token output.
- **Gaya Balasan**: Gunakan gaya singkat ala `/caveman` hanya untuk prose penjelasan singkat. **Kode, path file, perintah terminal, tabel spesifikasi, dan pesan error wajib tetap utuh 100%.**
- **Protokol Wajib Setelah Tugas/Milestone**:
  1. Update status checklist di `TASK.md`.
  2. Lakukan **audit ulang (re-check)** terhadap konsistensi dokumen (`docs/*`), schema, dan hasil build/typecheck (`rtk npx tsc --noEmit`, `rtk npm run build` bila kode sudah ada).
  3. Laporkan hasil secara jujur berdasarkan output aktual—dilarang mengklaim lulus jika belum dijalankan atau masih ada error.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
