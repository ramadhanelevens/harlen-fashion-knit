"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  PackageCheck,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";

type OrderItemDetail = {
  id: string;
  productId: string;
  productSlug: string;
  productNameSnapshot: string;
  variantLabelSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  lineTotal: number;
  hasReviewed: boolean;
};

type OrderDetailProps = {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    subtotal: number;
    discountAmount: number;
    shippingCost: number;
    totalAmount: number;
    courierCode: string;
    courierService: string;
    trackingNumber: string | null;
    createdAt: string;
    address: {
      recipientName: string;
      phone: string;
      province: string;
      city: string;
      district: string;
      postalCode: string;
      fullAddress: string;
      note?: string;
    };
    payment: {
      method: string;
      status: string;
      referenceCode: string;
    } | null;
    items: OrderItemDetail[];
  };
};

const TIMELINE_STEPS = [
  { key: "pending_payment", label: "Menunggu Pembayaran" },
  { key: "paid", label: "Dibayar" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
];

export function OrderDetailClient({ order }: OrderDetailProps) {
  const router = useRouter();
  const [loadingAction, setLoadingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // State ulasan per productId
  const [reviewingProductId, setReviewingProductId] = useState<string | null>(
    null
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  const currentStepIdx = TIMELINE_STEPS.findIndex(
    (s) => s.key === order.status
  );

  const handleCancel = async () => {
    setActionError(null);
    setLoadingAction(true);
    const res = await fetch(`/api/orders/${order.id}/cancel`, {
      method: "POST",
    });
    const data = await res.json();
    setLoadingAction(false);
    if (!res.ok) {
      setActionError(data.error ?? "Gagal membatalkan pesanan.");
      return;
    }
    router.refresh();
  };

  const handleComplete = async () => {
    setActionError(null);
    setLoadingAction(true);
    const res = await fetch(`/api/orders/${order.id}/complete`, {
      method: "POST",
    });
    const data = await res.json();
    setLoadingAction(false);
    if (!res.ok) {
      setActionError(data.error ?? "Gagal menyelesaikan pesanan.");
      return;
    }
    router.refresh();
  };

  const handleSubmitReview = async (e: FormEvent, productId: string) => {
    e.preventDefault();
    setReviewMsg(null);
    setLoadingAction(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.id,
        productId,
        rating,
        comment,
      }),
    });
    const data = await res.json();
    setLoadingAction(false);

    if (!res.ok) {
      setReviewMsg(data.error ?? "Gagal mengirim ulasan.");
      return;
    }

    setReviewingProductId(null);
    setComment("");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-oatmeal)] pb-6">
        <div>
          <Link
            href="/pesanan"
            className="text-xs font-semibold text-[var(--brand-rose)] hover:underline"
          >
            &larr; Kembali ke Pesanan Saya
          </Link>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            Pesanan {order.orderNumber}
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Dibuat pada {formatDateID(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {order.status === "pending_payment" && (
            <Link
              href={`/pembayaran/${order.orderNumber}`}
              className="rounded-full bg-[var(--brand-rose)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
            >
              Bayar Sekarang
            </Link>
          )}
          {(order.status === "pending_payment" || order.status === "paid") && (
            <button
              type="button"
              disabled={loadingAction}
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--status-danger-text)] px-4 py-2 text-xs font-semibold text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
            >
              <XCircle className="h-4 w-4" />
              Batalkan Pesanan
            </button>
          )}
          {order.status === "shipped" && (
            <button
              type="button"
              disabled={loadingAction}
              onClick={handleComplete}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success-text)] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90"
            >
              <PackageCheck className="h-4 w-4" />
              Pesanan Diterima
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="mt-4 rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--status-danger-text)]">
          {actionError}
        </div>
      )}

      {/* Timeline Status */}
      <section className="mt-8 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
          Status Pengiriman
        </h2>
        {order.status === "cancelled" ? (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[var(--status-danger-bg)] p-4 text-sm font-semibold text-[var(--status-danger-text)]">
            <XCircle className="h-5 w-5" />
            Pesanan Dibatalkan (Stok SKU telah dikembalikan jika sebelumnya
            sudah dibayar)
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {TIMELINE_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIdx;
              return (
                <div
                  key={step.key}
                  className={`rounded-2xl border p-3 text-center text-xs ${
                    reached
                      ? "border-[var(--brand-rose)] bg-white font-semibold text-[var(--text-espresso)]"
                      : "border-[var(--border-oatmeal)] bg-white/40 text-[var(--text-muted)]"
                  }`}
                >
                  <CheckCircle2
                    className={`mx-auto mb-1.5 h-4 w-4 ${
                      reached
                        ? "text-[var(--brand-rose)]"
                        : "text-[var(--border-oatmeal)]"
                    }`}
                  />
                  {step.label}
                </div>
              );
            })}
          </div>
        )}

        {order.trackingNumber && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-oatmeal)] bg-white px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[var(--brand-rose)]" />
              <span>
                Resi {order.courierCode.toUpperCase()} ({order.courierService}):
              </span>
            </div>
            <span className="font-mono text-sm font-bold text-[var(--text-espresso)]">
              {order.trackingNumber}
            </span>
          </div>
        )}
      </section>

      {/* Detail Produk & Ulasan */}
      <section className="mt-6 rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6">
        <h2 className="font-editorial text-xl font-semibold">
          Produk Dipesan
        </h2>
        <div className="mt-4 divide-y divide-[var(--border-oatmeal)]">
          {order.items.map((item) => (
            <div key={item.id} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link
                    href={`/produk/${item.productSlug}`}
                    className="text-sm font-semibold text-[var(--text-espresso)] hover:text-[var(--brand-rose)]"
                  >
                    {item.productNameSnapshot}
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {item.variantLabelSnapshot} &bull; {item.quantity} &times;{" "}
                    {formatRupiah(item.unitPriceSnapshot)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold">
                    {formatRupiah(item.lineTotal)}
                  </span>
                  {order.status === "completed" && !item.hasReviewed && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewingProductId(item.productId);
                        setRating(5);
                        setComment("");
                        setReviewMsg(null);
                      }}
                      className="rounded-full bg-[var(--surface-ballet)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-espresso)] hover:bg-[var(--brand-rose)] hover:text-white"
                    >
                      Tulis Ulasan
                    </button>
                  )}
                  {item.hasReviewed && (
                    <span className="rounded-full bg-[var(--status-success-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--status-success-text)]">
                      Sudah Diulas
                    </span>
                  )}
                </div>
              </div>

              {/* Form Ulasan Terverifikasi */}
              {reviewingProductId === item.productId && (
                <form
                  onSubmit={(e) => handleSubmitReview(e, item.productId)}
                  className="mt-4 space-y-3 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      Beri Rating untuk {item.productNameSnapshot}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`${star} bintang`}
                          className="p-0.5 text-[var(--brand-rose)]"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating ? "fill-current" : "opacity-30"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Bagikan pendapatmu tentang bahan, ukuran, dan warna rajutnya..."
                    className="w-full rounded-xl border border-[var(--border-oatmeal)] bg-white p-3 text-xs focus:border-[var(--brand-rose)] focus:outline-none"
                  />
                  {reviewMsg && (
                    <p className="text-xs text-[var(--status-danger-text)]">
                      {reviewMsg}
                    </p>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewingProductId(null)}
                      className="rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-1.5 text-xs font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={loadingAction}
                      className="rounded-full bg-[var(--brand-rose)] px-5 py-1.5 text-xs font-semibold text-white"
                    >
                      Kirim Ulasan
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Info Pengiriman & Pembayaran */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <MapPin className="h-4 w-4 text-[var(--brand-rose)]" />
            Alamat Pengiriman
          </div>
          <p className="mt-3 font-semibold text-[var(--text-espresso)]">
            {order.address.recipientName} ({order.address.phone})
          </p>
          <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
            {order.address.fullAddress}, Kec. {order.address.district},{" "}
            {order.address.city}, {order.address.province}{" "}
            {order.address.postalCode}
          </p>
          {order.address.note && (
            <p className="mt-2 italic text-[var(--text-muted)]">
              Catatan: {order.address.note}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CreditCard className="h-4 w-4 text-[var(--brand-rose)]" />
            Rincian Pembayaran
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Subtotal</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Ongkos Kirim</span>
              <span>{formatRupiah(order.shippingCost)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[var(--status-success-text)]">
                <span>Diskon Voucher</span>
                <span>-{formatRupiah(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[var(--border-oatmeal)] pt-2 text-sm font-bold">
              <span>Total</span>
              <span className="text-[var(--brand-rose)]">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
