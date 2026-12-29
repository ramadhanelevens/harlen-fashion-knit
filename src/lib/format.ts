/**
 * Format bilangan bulat Rupiah ke string tampilan Indonesia (contoh: 189000 -> "Rp189.000").
 */
export function formatRupiah(amount: number): string {
  const safeInt = Math.round(Number.isFinite(amount) ? amount : 0);
  const formatted = new Intl.NumberFormat("id-ID").format(safeInt);
  return `Rp${formatted}`;
}

/**
 * Format tanggal ke tampilan lokal Indonesia.
 */
export function formatDateID(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}
