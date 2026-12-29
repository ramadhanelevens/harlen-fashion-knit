# API Contract — Harlen Fashion

Seluruh endpoint mengembalikan `Content-Type: application/json`. Nominal uang selalu berupa integer Rupiah. Format error standar: `{ "error": "Pesan kesalahan Bahasa Indonesia", "details": ... }`.

## 1. Autentikasi (Better Auth)
| Method | Path | Role | Keterangan |
|---|---|---|---|
| `ALL` | `/api/auth/[...all]` | `public` | Handler resmi Better Auth (sign-up, sign-in email/password, sign-out, get-session). |
| `GET` | `/api/account/profile` | `customer`/`admin` | Mengambil profil pengguna aktif (`id`, `name`, `email`, `phone`, `role`). |
| `PATCH` | `/api/account/profile` | `customer`/`admin` | Memperbarui `name` dan `phone` (`zod`: `name` min 2 char). |

## 2. Katalog Publik
| Method | Path | Role | Query / Payload (`zod`) | Response JSON (200) |
|---|---|---|---|---|
| `GET` | `/api/categories` | `public` | — | `{ categories: [{ id, name, slug, description, imageUrl, sortOrder, productCount }] }` |
| `GET` | `/api/products` | `public` | `?q=&category=&minPrice=&maxPrice=&size=&color=&sort=newest\|price_asc\|price_desc\|featured&page=1&limit=12` | `{ products: [...], total, page, totalPages }` |
| `GET` | `/api/products/[slug]` | `public` | — | `{ product: { ..., category, images, variants, reviews, avgRating } }` |

## 3. Keranjang & Voucher
| Method | Path | Role | Payload (`zod`) | Response JSON |
|---|---|---|---|---|
| `GET` | `/api/cart` | `customer`/`admin` | — | `200`: `{ cartId, items: [{ id, variantId, quantity, variant, product }], subtotal }` |
| `POST` | `/api/cart/items` | `customer`/`admin` | `{ variantId: string, quantity: int >= 1 }` | `201`: `{ item, subtotal }` (ditolak `400` jika stok varian habis atau `qty > stock`) |
| `PATCH` | `/api/cart/items/[itemId]` | `customer`/`admin` | `{ quantity: int >= 1 }` | `200`: `{ item, subtotal }` (ditolak `400` jika `quantity > variant.stock`) |
| `DELETE` | `/api/cart/items/[itemId]` | `customer`/`admin` | — | `200`: `{ message: "Item dihapus dari keranjang", subtotal }` |
| `POST` | `/api/vouchers/validate` | `customer`/`admin` | `{ code: string, subtotal: int >= 0, shippingCost?: int >= 0 }` | `200`: `{ valid: true, voucher: { code, discountType, discountValue }, discountAmount }` atau `400`: `{ error }` |

## 4. Ongkos Kirim, Checkout & Mock Payment
| Method | Path | Role | Payload (`zod`) | Response JSON |
|---|---|---|---|---|
| `POST` | `/api/shipping/rates` | `customer`/`admin` | `{ province: string, city: string }` | `200`: `{ rates: [{ courierCode, courierName, service, cost, etd }] }` |
| `POST` | `/api/orders` | `customer`/`admin` | `{ addressId: string, courierCode: "jne"\|"jnt"\|"sicepat", courierService: string, paymentMethod: "qris"\|"va_bca"\|"va_bri"\|"ewallet_gopay"\|"cod", voucherCode?: string }` | `201`: `{ order: { id, orderNumber, status, totalAmount }, payment: { id, method, status, referenceCode } }` (dieksekusi dalam `prisma.$transaction()`) |
| `GET` | `/api/payments/[orderId]` | `customer`/`admin` | — | `200`: `{ order, payment }` |
| `POST` | `/api/payments/[orderId]/simulate` | `customer`/`admin` | `{ action: "pay" \| "fail" }` | `200`: `{ order, payment }` (mengubah `payments.status` & `orders.status` menjadi `paid` secara atomik) |

## 5. Pesanan, Ulasan, Wishlist & Buku Alamat
| Method | Path | Role | Payload (`zod`) | Response JSON |
|---|---|---|---|---|
| `GET` | `/api/orders` | `customer`/`admin` | — | `200`: `{ orders: [...] }` milik user aktif |
| `GET` | `/api/orders/[id]` | `customer`/`admin` | — | `200`: `{ order: { ..., items, payment } }` (milik user atau admin) |
| `POST` | `/api/orders/[id]/cancel` | `customer`/`admin` | — | `200`: `{ order }` (hanya jika `pending_payment` atau `paid`; mengembalikan stok varian via `prisma.$transaction()`) |
| `POST` | `/api/reviews` | `customer`/`admin` | `{ orderId: string, productId: string, rating: int 1..5, comment: string min 5 }` | `201`: `{ review }` (`403` jika `order.status !== "completed"`) |
| `GET` | `/api/wishlist` | `customer`/`admin` | — | `200`: `{ items: [...] }` |
| `POST` | `/api/wishlist` | `customer`/`admin` | `{ productId: string }` | `200`: `{ wishlisted: boolean }` (toggle) |
| `GET` | `/api/addresses` | `customer`/`admin` | — | `200`: `{ addresses: [...] }` |
| `POST` | `/api/addresses` | `customer`/`admin` | `{ recipientName, phone, province, city, district, postalCode, fullAddress, isDefault? }` | `201`: `{ address }` |
| `PATCH` | `/api/addresses/[id]` | `customer`/`admin` | Partial schema alamat | `200`: `{ address }` |
| `DELETE` | `/api/addresses/[id]` | `customer`/`admin` | — | `200`: `{ message: "Alamat dihapus" }` |

## 6. Admin CRUD & Analytics (Wajib `role === "admin"`)
Semua endpoint di bawah mengembalikan `401` jika belum login dan `403` jika `role !== "admin"`.

| Method | Path | Role | Payload (`zod`) / Query | Response JSON |
|---|---|---|---|---|
| `GET` | `/api/admin/analytics` | `admin` | — | `200`: `{ kpi: { totalRevenue, totalOrders, pendingOrders, totalProducts }, chartData: [{ date, revenue, orders }] }` |
| `GET` | `/api/admin/products` | `admin` | `?q=&categoryId=` | `200`: `{ products: [...] }` (termasuk non-aktif & semua varian) |
| `POST` | `/api/admin/products` | `admin` | `{ categoryId, name, slug, description, materialCare, basePrice, isFeatured, isActive, images: [...], variants: [...] }` | `201`: `{ product }` |
| `PATCH` | `/api/admin/products/[id]` | `admin` | Partial payload produk + sinkronisasi varian | `200`: `{ product }` |
| `DELETE` | `/api/admin/products/[id]` | `admin` | — | `200`: `{ message: "Produk dinonaktifkan/dihapus" }` |
| `GET` | `/api/admin/categories` | `admin` | — | `200`: `{ categories: [...] }` |
| `POST` | `/api/admin/categories` | `admin` | `{ name, slug, description, imageUrl, sortOrder }` | `201`: `{ category }` |
| `PATCH` | `/api/admin/categories/[id]` | `admin` | Partial kategori | `200`: `{ category }` |
| `GET` | `/api/admin/vouchers` | `admin` | — | `200`: `{ vouchers: [...] }` |
| `POST` | `/api/admin/vouchers` | `admin` | `{ code, discountType, discountValue, minPurchase, maxDiscount, quota, validFrom, validUntil, isActive }` | `201`: `{ voucher }` |
| `PATCH` | `/api/admin/vouchers/[id]` | `admin` | Partial voucher | `200`: `{ voucher }` |
| `GET` | `/api/admin/orders` | `admin` | `?status=` | `200`: `{ orders: [...] }` |
| `PATCH` | `/api/admin/orders/[id]` | `admin` | `{ status: "processing"\|"shipped"\|"completed"\|"cancelled", trackingNumber?: string }` | `200`: `{ order }` (jika `shipped`, `trackingNumber` wajib; jika `cancelled`, stok varian dikembalikan via `prisma.$transaction()`) |
