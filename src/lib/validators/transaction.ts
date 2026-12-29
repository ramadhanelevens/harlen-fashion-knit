import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor HP minimal 8 digit.")
    .max(20, "Nomor HP maksimal 20 karakter.")
    .optional()
    .or(z.literal("")),
});

export const addressSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter.")
    .max(80),
  phone: z.string().trim().min(8, "Nomor HP penerima minimal 8 digit.").max(20),
  province: z.string().trim().min(2, "Provinsi wajib dipilih.").max(60),
  city: z.string().trim().min(2, "Kota/Kabupaten wajib diisi.").max(80),
  district: z.string().trim().min(2, "Kecamatan wajib diisi.").max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Kode pos harus 5 digit angka."),
  fullAddress: z
    .string()
    .trim()
    .min(10, "Alamat lengkap minimal 10 karakter.")
    .max(300),
  isDefault: z.boolean().optional().default(false),
});

export const cartItemAddSchema = z.object({
  variantId: z.string().trim().min(1, "Varian produk wajib dipilih."),
  quantity: z
    .number()
    .int("Jumlah harus bilangan bulat.")
    .min(1, "Jumlah minimal 1.")
    .max(50, "Maksimal 50 item per transaksi."),
});

export const cartItemUpdateSchema = z.object({
  quantity: z
    .number()
    .int("Jumlah harus bilangan bulat.")
    .min(1, "Jumlah minimal 1.")
    .max(50, "Maksimal 50 item."),
});

export const voucherValidateSchema = z.object({
  code: z.string().trim().min(2, "Masukkan kode voucher.").max(32),
  subtotal: z.number().int().min(0),
  shippingCost: z.number().int().min(0).optional().default(0),
});

export const shippingRatesSchema = z.object({
  province: z.string().trim().min(2, "Provinsi wajib diisi."),
  city: z.string().trim().optional().default(""),
});

export const checkoutSchema = z.object({
  addressId: z.string().trim().min(1, "Alamat pengiriman wajib dipilih."),
  courierCode: z.enum(["jne", "jnt", "sicepat"], {
    error: "Kurir pengiriman tidak valid.",
  }),
  courierService: z.string().trim().min(1, "Layanan kurir wajib dipilih."),
  paymentMethod: z.enum(
    ["qris", "va_bca", "va_bri", "ewallet_gopay", "cod"],
    {
      error: "Metode pembayaran tidak valid.",
    }
  ),
  voucherCode: z.string().trim().optional().or(z.literal("")),
  note: z.string().trim().max(250).optional().or(z.literal("")),
});

export const paymentSimulateSchema = z.object({
  action: z.enum(["pay", "fail"]).default("pay"),
});

export const reviewSchema = z.object({
  orderId: z.string().trim().min(1, "ID pesanan wajib diisi."),
  productId: z.string().trim().min(1, "ID produk wajib diisi."),
  rating: z
    .number()
    .int()
    .min(1, "Rating minimal 1 bintang.")
    .max(5, "Rating maksimal 5 bintang."),
  comment: z
    .string()
    .trim()
    .min(5, "Ulasan minimal 5 karakter.")
    .max(500, "Ulasan maksimal 500 karakter."),
});

export const wishlistToggleSchema = z.object({
  productId: z.string().trim().min(1, "ID produk wajib diisi."),
});
