"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, QrCode, ShieldCheck, Copy } from "lucide-react";
import { formatRupiah } from "@/lib/format";

type PaymentClientProps = {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
  };
  payment: {
    id: string;
    method: string;
    status: string;
    amount: number;
    referenceCode: string;
  };
};

const METHOD_LABEL: Record<string, string> = {
  qris: "QRIS Instan",
  va_bca: "Virtual Account BCA",
  va_bri: "Virtual Account BRI",
  ewallet_gopay: "GoPay E-Wallet",
  cod: "Bayar di Tempat (COD)",
};

export function PaymentClient({ order, payment }: PaymentClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paidSuccess, setPaidSuccess] = useState(payment.status === "paid");
  const [copied, setCopied] = useState(false);

  const handleSimulatePay = async () => {
    setError(null);
    setLoading(true);
    const res = await fetch(`/api/payments/${order.id}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "pay" }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Simulasi pembayaran gagal.");
      return;
    }

    setPaidSuccess(true);
    router.refresh();
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(payment.referenceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Simulasi Pembayaran UAS
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            {paidSuccess ? "Pembayaran Berhasil" : "Selesaikan Pembayaran"}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Nomor Pesanan:{" "}
            <span className="font-mono font-semibold text-[var(--text-espresso)]">
              {order.orderNumber}
            </span>
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-5 text-center">
          <p className="text-xs text-[var(--text-muted)]">Total Tagihan</p>
          <p className="mt-1 text-3xl font-bold text-[var(--brand-rose)]">
            {formatRupiah(payment.amount)}
          </p>
          <p className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--text-espresso)]">
            {METHOD_LABEL[payment.method] ?? payment.method}
          </p>
        </div>

        {!paidSuccess ? (
          <div className="mt-6 space-y-5">
            {payment.method === "qris" && (
              <div className="flex flex-col items-center rounded-2xl border border-[var(--border-oatmeal)] bg-white p-5">
                {/* Dummy SVG QR */}
                <div className="flex h-40 w-40 items-center justify-center rounded-2xl border-2 border-dashed border-[var(--brand-rose)] bg-[var(--bg-blush)]/40">
                  <QrCode className="h-28 w-28 text-[var(--text-espresso)]" />
                </div>
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  Scan QRIS simulasi di atas menggunakan aplikasi e-wallet
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-[var(--border-oatmeal)] bg-white p-4">
              <p className="text-xs text-[var(--text-muted)]">
                Kode Referensi / Nomor Virtual Account
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold text-[var(--text-espresso)]">
                  {payment.referenceCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-oatmeal)] px-3 py-1 text-xs font-medium hover:bg-[var(--bg-blush)]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Disalin" : "Salin"}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--status-danger-text)]">
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleSimulatePay}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-rose)] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? "Memproses Pembayaran..." : "Simulasi Bayar Berhasil"}
            </button>

            <Link
              href={`/pesanan/${order.orderNumber}`}
              className="block text-center text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--brand-rose)]"
            >
              Lihat Detail Pesanan &rarr;
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success-text)]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="text-sm text-[var(--text-espresso)]">
              Pembayaran telah terkonfirmasi. Stok SKU produk sudah dikurangi dan
              pesananmu siap diproses oleh admin.
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link
                href={`/pesanan/${order.orderNumber}`}
                className="flex-1 rounded-full bg-[var(--brand-rose)] py-3 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
              >
                Lacak Pesanan
              </Link>
              <Link
                href="/katalog"
                className="flex-1 rounded-full border border-[var(--border-oatmeal)] bg-white py-3 text-sm font-semibold text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
              >
                Belanja Lagi
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
