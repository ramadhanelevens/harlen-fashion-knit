export type VoucherInput = {
  discountType: string; // "percentage" | "fixed" | "shipping"
  discountValue: number;
  minPurchase: number;
  maxDiscount: number;
  quota: number;
  usedCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
};

export type VoucherCalculationResult =
  | { valid: true; discountAmount: number }
  | { valid: false; reason: string };

/**
 * Menghitung potongan voucher secara deterministik dalam integer Rupiah di sisi server.
 */
export function calculateVoucherDiscount(
  voucher: VoucherInput,
  subtotal: number,
  shippingCost: number,
  now: Date = new Date()
): VoucherCalculationResult {
  if (!voucher.isActive) {
    return { valid: false, reason: "Kode voucher sedang tidak aktif." };
  }
  if (now < voucher.validFrom || now > voucher.validUntil) {
    return { valid: false, reason: "Kode voucher sudah melewati masa berlaku." };
  }
  if (voucher.usedCount >= voucher.quota) {
    return { valid: false, reason: "Kuota kode voucher sudah habis." };
  }
  if (subtotal < voucher.minPurchase) {
    return {
      valid: false,
      reason: `Minimal belanja untuk voucher ini adalah Rp${new Intl.NumberFormat("id-ID").format(voucher.minPurchase)}.`,
    };
  }

  let rawDiscount = 0;
  if (voucher.discountType === "percentage") {
    rawDiscount = Math.floor((subtotal * voucher.discountValue) / 100);
  } else if (voucher.discountType === "fixed") {
    rawDiscount = voucher.discountValue;
  } else if (voucher.discountType === "shipping") {
    rawDiscount = Math.min(shippingCost, voucher.discountValue);
  }

  const cappedDiscount = Math.min(rawDiscount, voucher.maxDiscount);
  const maxAllowed =
    voucher.discountType === "shipping" ? shippingCost : subtotal;

  return {
    valid: true,
    discountAmount: Math.max(0, Math.min(cappedDiscount, maxAllowed)),
  };
}

/**
 * Menghitung total akhir pesanan dalam integer Rupiah.
 */
export function calculateOrderTotal(
  subtotal: number,
  shippingCost: number,
  discountAmount: number
): number {
  return Math.max(0, Math.round(subtotal + shippingCost - discountAmount));
}
