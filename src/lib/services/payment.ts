export type PaymentMethod =
  | "qris"
  | "va_bca"
  | "va_bri"
  | "ewallet_gopay"
  | "cod";

/**
 * Membuat kode referensi pembayaran simulasi unik untuk mock payment gateway.
 */
export function generatePaymentReference(
  method: PaymentMethod,
  orderNumber: string
): string {
  const suffix = orderNumber.replace(/[^A-Z0-9]/gi, "").slice(-8);
  const prefixMap: Record<PaymentMethod, string> = {
    qris: "QRIS-HLN",
    va_bca: "88010",
    va_bri: "88020",
    ewallet_gopay: "GOPAY-HLN",
    cod: "COD-HLN",
  };
  return `${prefixMap[method]}-${suffix}-${Math.floor(100 + Math.random() * 900)}`;
}
