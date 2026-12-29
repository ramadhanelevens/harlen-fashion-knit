# Entity Relationship Diagram (ERD) — Harlen Fashion

## 1. Diagram Entitas (Crow's Foot — 14 Entitas Inti)
Diagram berikut merepresentasikan 14 entitas inti bisnis Harlen Fashion. Seluruh nominal uang disimpan sebagai `INT` (integer Rupiah).

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : "memiliki"
    USERS ||--o{ WISHLISTS : "menyimpan"
    USERS ||--o| CARTS : "memiliki"
    USERS ||--o{ ORDERS : "membuat"
    USERS ||--o{ REVIEWS : "menulis"

    CATEGORIES ||--o{ PRODUCTS : "mengelompokkan"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "memiliki"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "memiliki"
    PRODUCTS ||--o{ WISHLISTS : "disukai_dalam"
    PRODUCTS ||--o{ REVIEWS : "mendapat"

    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "dirujuk_oleh"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "dirujuk_oleh"

    CARTS ||--o{ CART_ITEMS : "berisi"
    VOUCHERS ||--o{ ORDERS : "diterapkan_pada"
    ORDERS ||--o{ ORDER_ITEMS : "terdiri_dari"
    ORDERS ||--o| PAYMENTS : "memiliki"
    ORDERS ||--o{ REVIEWS : "memverifikasi"

    USERS {
        string id PK
        string name
        string email UK
        boolean emailVerified
        string image
        string role "customer | admin"
        string phone
        datetime createdAt
        datetime updatedAt
    }

    ADDRESSES {
        string id PK
        string userId FK
        string recipientName
        string phone
        string province
        string city
        string district
        string postalCode
        string fullAddress
        boolean isDefault
    }

    CATEGORIES {
        string id PK
        string name
        string slug UK
        string description
        string imageUrl
        int sortOrder
    }

    PRODUCTS {
        string id PK
        string categoryId FK
        string name
        string slug UK
        string description
        string materialCare
        int basePrice
        boolean isFeatured
        boolean isActive
        datetime createdAt
    }

    PRODUCT_VARIANTS {
        string id PK
        string productId FK
        string sku UK
        string colorName
        string colorHex
        string size "S | M | L | XL | All Size"
        int price
        int stock
        boolean isActive
    }

    PRODUCT_IMAGES {
        string id PK
        string productId FK
        string url
        string altText
        int sortOrder
        boolean isPrimary
    }

    WISHLISTS {
        string id PK
        string userId FK
        string productId FK
        datetime createdAt
    }

    CARTS {
        string id PK
        string userId FK "UK"
        datetime updatedAt
    }

    CART_ITEMS {
        string id PK
        string cartId FK
        string variantId FK
        int quantity
    }

    VOUCHERS {
        string id PK
        string code UK
        string discountType "percentage | fixed | shipping"
        int discountValue
        int minPurchase
        int maxDiscount
        int quota
        int usedCount
        datetime validFrom
        datetime validUntil
        boolean isActive
    }

    ORDERS {
        string id PK
        string orderNumber UK
        string userId FK
        string voucherId FK "nullable"
        string status "pending_payment | paid | processing | shipped | completed | cancelled"
        int subtotal
        int discountAmount
        int shippingCost
        int totalAmount
        string courierCode "jne | jnt | sicepat"
        string courierService
        string trackingNumber "nullable"
        string shippingAddressSnapshot
        datetime createdAt
        datetime updatedAt
    }

    ORDER_ITEMS {
        string id PK
        string orderId FK
        string variantId FK
        string productNameSnapshot
        string variantLabelSnapshot
        int unitPriceSnapshot
        int quantity
        int lineTotal
    }

    PAYMENTS {
        string id PK
        string orderId FK "UK"
        string method "qris | va_bca | va_bri | ewallet_gopay | cod"
        string status "pending | paid | failed | expired | refunded"
        int amount
        string referenceCode UK
        datetime paidAt "nullable"
    }

    REVIEWS {
        string id PK
        string userId FK
        string productId FK
        string orderId FK
        int rating "1..5"
        string comment
        datetime createdAt
    }
```

## 2. Penyesuaian Tabel Better Auth
Selain 14 entitas bisnis di atas, **Better Auth** dengan Prisma Adapter membutuhkan 3 tabel pendamping autentikasi agar manajemen sesi dan kredensial berjalan standar:
1. **`session`** (`id`, `expiresAt`, `token` [UK], `createdAt`, `updatedAt`, `ipAddress`, `userAgent`, `userId` [FK → `USERS.id`])
2. **`account`** (`id`, `accountId`, `providerId`, `userId` [FK → `USERS.id`], `accessToken`, `refreshToken`, `password`, `createdAt`, `updatedAt`)
3. **`verification`** (`id`, `identifier`, `value`, `expiresAt`, `createdAt`, `updatedAt`)

Catatan pemetaan: Entitas `USERS` pada ERD dipetakan ke model Prisma `User` (`@@map("user")`) dengan kolom tambahan `role` (default `"customer"`) dan `phone`.

## 3. Ringkasan Kunci & Kardinalitas
- **Unique Keys (`UK`)**: `USERS.email`, `CATEGORIES.slug`, `PRODUCTS.slug`, `PRODUCT_VARIANTS.sku`, `CARTS.userId`, `VOUCHERS.code`, `ORDERS.orderNumber`, `PAYMENTS.orderId`, `PAYMENTS.referenceCode`.
- **Composite Unique Keys**:
  - `WISHLISTS`: `(userId, productId)` — mencegah duplikasi produk yang sama di wishlist user.
  - `CART_ITEMS`: `(cartId, variantId)` — menggabungkan kuantitas jika varian yang sama ditambahkan ulang.
  - `PRODUCT_VARIANTS`: `(productId, colorName, size)` — mencegah duplikasi kombinasi warna & ukuran pada satu produk.
  - `REVIEWS`: `(userId, productId, orderId)` — 1 ulasan per produk per pesanan selesai.

## 4. Proses Normalisasi (UNF → 1NF → 2NF → 3NF)
1. **Unnormalized Form (UNF)**: Data pesanan awal dalam satu catatan transaksi mengandung atribut berulang (daftar banyak barang, banyak warna/ukuran, data user, alamat, dan pembayaran dalam satu baris).
2. **First Normal Form (1NF)**: Menghilangkan grup berulang dan memastikan setiap kolom bernilai atomik. Daftar barang dipisahkan menjadi `ORDER_ITEMS` (dan `CART_ITEMS`), gambar menjadi `PRODUCT_IMAGES`, serta varian warna/ukuran menjadi `PRODUCT_VARIANTS`.
3. **Second Normal Form (2NF)**: Menghilangkan ketergantungan parsial terhadap sebagian *composite key*. Atribut produk (`name`, `description`) bergantung penuh pada `PRODUCTS.id`, sedangkan stok dan harga spesifik SKU bergantung penuh pada `PRODUCT_VARIANTS.id`.
4. **Third Normal Form (3NF)**: Menghilangkan ketergantungan transitif. Data alamat pengiriman dipisah ke `ADDRESSES`, kategori ke `CATEGORIES`, voucher ke `VOUCHERS`, dan pembayaran ke `PAYMENTS`.
   - **Pengecualian Terkontrol (Denormalisasi Snapshot)**: Pada `ORDERS.shippingAddressSnapshot` serta `ORDER_ITEMS` (`productNameSnapshot`, `variantLabelSnapshot`, `unitPriceSnapshot`), data disalin secara sengaja (*intentional snapshot*) saat checkout agar catatan historis transaksi tidak berubah meskipun admin mengedit harga/nama produk atau pembeli mengubah buku alamatnya di kemudian hari.

## 5. Narasi Akademik
Desain basis data Harlen Fashion memisahkan entitas katalog (`CATEGORIES`, `PRODUCTS`, `PRODUCT_VARIANTS`, `PRODUCT_IMAGES`) dari entitas transaksi (`CARTS`, `CART_ITEMS`, `ORDERS`, `ORDER_ITEMS`, `PAYMENTS`) untuk menjamin integritas referensial. Keterikatan `CART_ITEMS` dan `ORDER_ITEMS` secara langsung ke `PRODUCT_VARIANTS.id` memungkinkan pelacakan inventaris hingga tingkat SKU (warna dan ukuran), sementara mekanisme *snapshot* pada `ORDER_ITEMS` dan `ORDERS` menjaga keabsahan data historis akuntansi simulasi tanpa melanggar prinsip 3NF pada tabel master.
