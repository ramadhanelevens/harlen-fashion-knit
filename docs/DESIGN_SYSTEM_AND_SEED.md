# Design System & Data Seed — Harlen Fashion

## 1. Konsep Estetika: Soft Coquette × Korean Feminine Knitwear
Desain Harlen Fashion mengusung nuansa hangat, lembut, dan editorial yang akrab bagi audiens Gen Z dan mahasiswi Indonesia.

### Palet Warna (Design Tokens)
| Token | Hex | Penggunaan |
|---|---|---|
| `--bg-ivory` | `#FFFBF8` | Latar belakang utama halaman (*Warm Ivory*) |
| `--bg-blush` | `#FBF1F3` | Latar belakang section sekunder, card highlight, cart drawer (*Soft Cream Blush*) |
| `--brand-rose` | `#C97B8D` | Warna aksen utama, tombol CTA primer, badge aktif (*Dusty Rose*) |
| `--brand-rose-hover` | `#B26375` | State hover tombol CTA primer |
| `--surface-ballet` | `#F3D8DF` | Pill kategori, tag promo, border halus aktif (*Ballet Blush*) |
| `--border-oatmeal` | `#EAE0D7` | Garis pemisah, border kartu produk, input form (*Oatmeal*) |
| `--text-espresso` | `#3E2C30` | Teks utama & heading (*Soft Espresso*, kontras >= 4.5:1 di atas `#FFFBF8` & `#FBF1F3`) |
| `--text-muted` | `#7A6368` | Teks sekunder, label harga coret, metadata |

### Tipografi & Layout
- **Heading / Editorial**: `Playfair Display` (serif elegan untuk judul hero, nama produk utama, dan heading section).
- **Body / UI / Angka**: `Plus Jakarta Sans` (sans-serif bersih, mudah dibaca di mobile `375px` maupun tabel admin).
- **Kartu Produk**: Rasio portrait **`aspect-[3/4]`** dengan sudut lembut (`rounded-2xl`), *hover zoom* halus, badge kategori/stok habis, serta **fallback SVG pastel lokal** di `public/images/` agar 100% bebas *broken image*.

---

## 2. Daftar 6 Kategori Knitwear
| No | Slug | Nama Kategori | Jumlah Produk |
|---|---|---|---|
| 1 | `cardigan-rajut` | Cardigan Rajut | 6 |
| 2 | `sweater-pullover` | Sweater & Pullover | 5 |
| 3 | `knit-vest` | Knit Vest | 5 |
| 4 | `knit-top-camisole` | Knit Top & Camisole | 5 |
| 5 | `knit-skirt-dress` | Knit Skirt & Dress | 4 |
| 6 | `knit-set-accessories` | Knit Set & Accessories | 3 |
| **Total** | | **6 Kategori** | **28 Produk** |

---

## 3. Daftar Lengkap 28 Produk Dummy (Rentang Rp100.000 – Rp299.000)

Setiap produk memiliki minimal 2–3 kombinasi varian warna & ukuran (total **76 SKU varian** di database seed).

### A. Cardigan Rajut (6 Produk)
| # | Slug | Nama Produk | Harga Dasar | Warna Tersedia | Ukuran | Total SKU |
|---|---|---|---|---|---|---|
| 1 | `claire-ribbon-knit-cardigan` | Claire Ribbon Knit Cardigan | Rp199.000 | Dusty Rose (`#C97B8D`), Cream (`#F5EDE4`), Espresso (`#4A3538`) | S, M, L | 3 |
| 2 | `soyeon-cropped-cable-cardigan` | Soyeon Cropped Cable Cardigan | Rp215.000 | Ballet Pink (`#F3D8DF`), Oatmeal (`#DDD0C4`) | S, M, L | 3 |
| 3 | `hana-pearl-button-cardigan` | Hana Pearl Button Cardigan | Rp229.000 | Ivory (`#FFFBF8`), Sage Mist (`#C5D1C8`), Lilac (`#D8CFE6`) | M, L, XL | 3 |
| 4 | `minji-argyle-oversized-cardigan` | Minji Argyle Oversized Cardigan | Rp249.000 | Mocha (`#9C7E70`), Cream (`#F5EDE4`) | All Size | 2 |
| 5 | `yuna-waffle-pocket-cardigan` | Yuna Waffle Pocket Cardigan | Rp185.000 | Blush (`#F4C8D0`), Butter (`#F6E8C6`), Charcoal (`#4B4648`) | S, M, L | 3 |
| 6 | `elodie-lace-trim-cardigan` | Elodie Lace Trim Cardigan | Rp235.000 | Rosewater (`#E6B8C3`), Snow (`#FAF7F5`) | S, M, L | 3 |

### B. Sweater & Pullover (5 Produk)
| # | Slug | Nama Produk | Harga Dasar | Warna Tersedia | Ukuran | Total SKU |
|---|---|---|---|---|---|---|
| 7 | `seoul-soft-mohair-sweater` | Seoul Soft Mohair Sweater | Rp225.000 | Dusty Rose (`#C97B8D`), Ivory (`#FFFBF8`) | S, M, L | 3 |
| 8 | `momo-striped-sailor-pullover` | Momo Striped Sailor Pullover | Rp195.000 | Navy Cream (`#3B465E`), Cocoa Cream (`#7D6258`) | M, L | 2 |
| 9 | `chloe-off-shoulder-knit-sweater` | Chloe Off-Shoulder Knit Sweater | Rp209.000 | Ballet Pink (`#F3D8DF`), Ash Grey (`#B8B3B5`), Espresso (`#4A3538`) | S, M, L | 3 |
| 10 | `ara-cable-turtleneck-pullover` | Ara Cable Turtleneck Pullover | Rp245.000 | Oatmeal (`#DDD0C4`), Caramel (`#B88B6E`) | M, L, XL | 3 |
| 11 | `sora-puff-sleeve-knit-jumper` | Sora Puff Sleeve Knit Jumper | Rp189.000 | Peach Milk (`#F7D8CE`), Cream (`#F5EDE4`) | S, M | 2 |

### C. Knit Vest (5 Produk)
| # | Slug | Nama Produk | Harga Dasar | Warna Tersedia | Ukuran | Total SKU |
|---|---|---|---|---|---|---|
| 12 | `haeun-bow-tie-knit-vest` | Haeun Bow-Tie Knit Vest | Rp149.000 | Cream (`#F5EDE4`), Dusty Rose (`#C97B8D`), Espresso (`#4A3538`) | S, M, L | 3 |
| 13 | `jinny-vneck-campus-vest` | Jinny V-Neck Campus Vest | Rp139.000 | Oatmeal (`#DDD0C4`), Navy (`#3B465E`) | M, L, XL | 3 |
| 14 | `bella-jacquard-flower-vest` | Bella Jacquard Flower Vest | Rp159.000 | Baby Pink (`#F3D8DF`), Sky Blue (`#C8DAE8`) | All Size | 2 |
| 15 | `nari-ribbed-cropped-vest` | Nari Ribbed Cropped Vest | Rp129.000 | Ivory (`#FFFBF8`), Mocha (`#9C7E70`), Black (`#2F2628`) | S, M, L | 3 |
| 16 | `irene-tweed-look-knit-vest` | Irene Tweed-Look Knit Vest | Rp175.000 | Rose Cream (`#EED4DA`), Charcoal (`#4B4648`) | S, M, L | 3 |

### D. Knit Top & Camisole (5 Produk)
| # | Slug | Nama Produk | Harga Dasar | Warna Tersedia | Ukuran | Total SKU |
|---|---|---|---|---|---|---|
| 17 | `lilly-sweetheart-knit-top` | Lilly Sweetheart Knit Top | Rp135.000 | Dusty Rose (`#C97B8D`), Ivory (`#FFFBF8`), Espresso (`#4A3538`) | S, M, L | 3 |
| 18 | `jisoo-square-neck-ribbed-top` | Jisoo Square-Neck Ribbed Top | Rp145.000 | Ballet Pink (`#F3D8DF`), Black (`#2F2628`) | S, M, L | 3 |
| 19 | `daisy-ruffle-knit-camisole` | Daisy Ruffle Knit Camisole | Rp115.000 | Cream (`#F5EDE4`), Blush (`#F4C8D0`), Sage (`#C5D1C8`) | S, M | 3 |
| 20 | `karin-polo-collar-knit-top` | Karin Polo Collar Knit Top | Rp155.000 | Oatmeal (`#DDD0C4`), Cocoa (`#7D6258`) | M, L, XL | 3 |
| 21 | `romi-tie-front-knit-cami` | Romi Tie-Front Knit Cami | Rp119.000 | Rosewater (`#E6B8C3`), Snow (`#FAF7F5`) | S, M, L | 3 |

### E. Knit Skirt & Dress (4 Produk)
| # | Slug | Nama Produk | Harga Dasar | Warna Tersedia | Ukuran | Total SKU |
|---|---|---|---|---|---|---|
| 22 | `chaewon-pleated-knit-midi-skirt` | Chaewon Pleated Knit Midi Skirt | Rp219.000 | Cream (`#F5EDE4`), Espresso (`#4A3538`), Dusty Rose (`#C97B8D`) | S, M, L | 3 |
| 23 | `yeji-a-line-ribbed-mini-skirt` | Yeji A-Line Ribbed Mini Skirt | Rp169.000 | Oatmeal (`#DDD0C4`), Charcoal (`#4B4648`) | S, M, L | 3 |
| 24 | `celine-wrap-knit-midi-dress` | Celine Wrap Knit Midi Dress | Rp289.000 | Dusty Rose (`#C97B8D`), Mocha (`#9C7E70`) | S, M, L | 3 |
| 25 | `audrey-collar-knit-dress` | Audrey Collar Knit Dress | Rp299.000 | Ivory (`#FFFBF8`), Espresso (`#4A3538`) | M, L | 2 |

### F. Knit Set & Accessories (3 Produk)
| # | Slug | Nama Produk | Harga Dasar | Warna Tersedia | Ukuran | Total SKU |
|---|---|---|---|---|---|---|
| 26 | `suzy-cardigan-cami-twin-set` | Suzy Cardigan & Cami Twin Set | Rp279.000 | Ballet Pink (`#F3D8DF`), Cream (`#F5EDE4`) | S, M, L | 3 |
| 27 | `mira-knit-vest-skirt-set` | Mira Knit Vest & Skirt Set | Rp285.000 | Oatmeal (`#DDD0C4`), Dusty Rose (`#C97B8D`) | M, L | 2 |
| 28 | `luna-coquette-knit-muffler-beret` | Luna Coquette Knit Muffler & Beret | Rp100.000 | Cream (`#F5EDE4`), Dusty Rose (`#C97B8D`), Espresso (`#4A3538`) | All Size | 3 |

*(Catatan: Seed juga menyertakan 1–2 varian dengan `stock = 0` untuk pengujian edge case `EC-01` stok habis, sementara varian lainnya memiliki stok 5–25 unit.)*

---

## 4. Voucher, Akun Demo & Contoh Transaksi Seed
### Kode Voucher (3)
1. `HARLENMHS`: `percentage`, nilai `15`, `minPurchase: 150000`, `maxDiscount: 35000`, `quota: 100`.
2. `WELCOME10`: `fixed`, nilai `10000`, `minPurchase: 100000`, `maxDiscount: 10000`, `quota: 200`.
3. `FREESHIP`: `shipping`, nilai `15000`, `minPurchase: 180000`, `maxDiscount: 15000`, `quota: 100`.

### Akun Demo (2)
1. **Customer**: `naya@harlen.id` / `Password123!` (`role: "customer"`, nama: `Naya Putri`, dilengkapi 2 alamat pengiriman di Bandung & Jakarta).
2. **Admin**: `admin@harlen.id` / `Admin123!` (`role: "admin"`, nama: `Admin Harlen`).

### Contoh Pesanan & Ulasan Awal
- Seed membuat 2 pesanan historis milik `naya@harlen.id`:
  1. Pesanan berstatus `completed` (menggunakan `claire-ribbon-knit-cardigan` & `haeun-bow-tie-knit-vest`) beserta 1 ulasan terverifikasi bintang 5 agar halaman detail produk dan dashboard admin langsung menampilkan data realistis.
  2. Pesanan berstatus `shipped` (dengan nomor resi simulasi `JNE-HLN-20260002`) agar fitur lacak resi langsung dapat didemonstrasikan.
