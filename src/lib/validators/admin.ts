import { z } from "zod";

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(60),
  slug: z
    .string()
    .trim()
    .min(2, "Slug kategori minimal 2 karakter.")
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter.").max(300),
  imageUrl: z.string().trim().optional().default("/images/categories/cardigan-rajut.svg"),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export const adminProductSchema = z.object({
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih."),
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug produk minimal 2 karakter.")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter.").max(1000),
  materialCare: z.string().trim().min(5, "Info bahan & perawatan minimal 5 karakter.").max(500),
  basePrice: z.number().int().min(10000, "Harga minimal Rp10.000.").max(50000000),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const adminVariantSchema = z.object({
  productId: z.string().trim().min(1, "Produk wajib dipilih."),
  sku: z.string().trim().min(3, "SKU minimal 3 karakter.").max(50),
  colorName: z.string().trim().min(2, "Nama warna wajib diisi.").max(40),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Kode hex warna harus format #RRGGBB."),
  size: z.string().trim().min(1, "Ukuran wajib diisi.").max(20),
  price: z.number().int().min(10000, "Harga minimal Rp10.000.").max(50000000),
  stock: z.number().int().min(0, "Stok tidak boleh negatif.").max(100000),
  isActive: z.boolean().optional().default(true),
});

export const adminVoucherSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Kode voucher minimal 3 karakter.")
    .max(30)
    .transform((v) => v.toUpperCase()),
  discountType: z.enum(["percentage", "fixed", "shipping"], {
    error: "Tipe diskon tidak valid.",
  }),
  discountValue: z.number().int().min(1, "Nilai diskon minimal 1."),
  minPurchase: z.number().int().min(0, "Minimal belanja tidak boleh negatif."),
  maxDiscount: z.number().int().min(0, "Maksimal diskon tidak boleh negatif."),
  quota: z.number().int().min(1, "Kuota minimal 1."),
  validFrom: z.string().trim().min(1, "Tanggal mulai wajib diisi."),
  validUntil: z.string().trim().min(1, "Tanggal berakhir wajib diisi."),
  isActive: z.boolean().optional().default(true),
});

export const adminOrderUpdateSchema = z.object({
  status: z.enum(["processing", "shipped", "completed", "cancelled"], {
    error: "Status pesanan tidak valid.",
  }),
  trackingNumber: z.string().trim().max(80).optional().or(z.literal("")),
});
