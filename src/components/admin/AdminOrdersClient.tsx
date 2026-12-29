"use client";

import { useState } from "react";
import { Truck, CheckCircle2, XCircle, Package } from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";

type AdminOrder = {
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
  shippingAddressSnapshot: string;
  createdAt: string;
  user: { name: string; email: string };
  payment: { method: string; status: string; referenceCode: string } | null;
  items: {
    id: string;
    productNameSnapshot: string;
    variantLabelSnapshot: string;
    unitPriceSnapshot: number;
    quantity: number;
    lineTotal: number;
  }[];
};

const STATUS_TABS = [
  { key: "all", label: "Semua" },
  { key: "pending_payment", label: "Menunggu Bayar" },
  { key: "paid", label: "Dibayar" },
  { key: "processing", label: "Dikemas" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Dibatalkan" },
];

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Menunggu Pembayaran",
  paid: "Sudah Dibayar",
  processing: "Dikemas",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: AdminOrder[];
}) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState("all");
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>(
    {}
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const handleUpdateStatus = async (
    orderId: string,
    status: "processing" | "shipped" | "completed" | "cancelled"
  ) => {
    setFeedback(null);
    setBusyId(orderId);

    const trackingNumber = trackingInputs[orderId] ?? "";
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingNumber }),
    });
    const data = await res.json();
    setBusyId(null);

    if (!res.ok) {
      setFeedback(data.error ?? "Gagal memperbarui pesanan.");
      return;
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: data.order.status,
              trackingNumber: data.order.trackingNumber,
            }
          : o
      )
    );
    setFeedback(
      `Pesanan ${data.order.orderNumber} diperbarui ke ${STATUS_LABEL[data.order.status] ?? data.order.status}.`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
          Operasional
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
          Manajemen Pesanan &amp; Resi
        </h1>
      </div>

      {/* Tabs Filter Status */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === tab.key
                ? "border-[var(--brand-rose)] bg-[var(--brand-rose)] text-white"
                : "border-[var(--border-oatmeal)] bg-white text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] px-4 py-3 text-xs font-medium text-[var(--text-espresso)]">
          {feedback}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-10 text-center text-sm text-[var(--text-muted)]">
          Tidak ada pesanan pada filter status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            let addr: {
              recipientName?: string;
              phone?: string;
              city?: string;
              province?: string;
              fullAddress?: string;
            } = {};
            try {
              addr = JSON.parse(order.shippingAddressSnapshot);
            } catch {
              addr = {};
            }

            return (
              <div
                key={order.id}
                className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-oatmeal)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[var(--text-espresso)]">
                        {order.orderNumber}
                      </span>
                      <span className="rounded-full bg-[var(--surface-ballet)] px-3 py-0.5 text-[11px] font-semibold text-[var(--text-espresso)]">
                        {STATUS_LABEL[order.status] ?? order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Pembeli: <strong>{order.user.name}</strong> ({order.user.email}) &bull;{" "}
                      {formatDateID(order.createdAt)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-bold text-[var(--brand-rose)]">
                      {formatRupiah(order.totalAmount)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {order.courierCode.toUpperCase()} {order.courierService} &bull;{" "}
                      {order.payment?.method?.toUpperCase() ?? "-"}
                    </p>
                  </div>
                </div>

                {/* Items & Alamat */}
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5 text-xs">
                    <p className="font-semibold text-[var(--text-espresso)]">
                      Item Pesanan:
                    </p>
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span className="text-[var(--text-muted)]">
                          {item.productNameSnapshot} ({item.variantLabelSnapshot}) &times;{" "}
                          {item.quantity}
                        </span>
                        <span className="font-semibold">
                          {formatRupiah(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-blush)]/50 p-3.5 text-xs">
                    <p className="font-semibold text-[var(--text-espresso)]">
                      Tujuan: {addr.recipientName ?? "-"} ({addr.phone ?? "-"})
                    </p>
                    <p className="mt-1 text-[var(--text-muted)]">
                      {addr.fullAddress}, {addr.city}, {addr.province}
                    </p>
                    {order.trackingNumber && (
                      <p className="mt-2 font-mono font-semibold text-[var(--brand-rose)]">
                        Resi: {order.trackingNumber}
                      </p>
                    )}
                  </div>
                </div>

                {/* Aksi Status Admin */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-oatmeal)] pt-4">
                  {order.status === "paid" && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleUpdateStatus(order.id, "processing")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--text-espresso)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <Package className="h-3.5 w-3.5" />
                      Tandai Dikemas
                    </button>
                  )}

                  {(order.status === "paid" || order.status === "processing") && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="Input nomor resi simulasi..."
                        value={trackingInputs[order.id] ?? ""}
                        onChange={(e) =>
                          setTrackingInputs((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        className="rounded-full border border-[var(--border-oatmeal)] px-3.5 py-1.5 text-xs focus:border-[var(--brand-rose)] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleUpdateStatus(order.id, "shipped")}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-rose)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Kirim &amp; Simpan Resi
                      </button>
                    </div>
                  )}

                  {order.status === "shipped" && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleUpdateStatus(order.id, "completed")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success-text)] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Tandai Selesai
                    </button>
                  )}

                  {(order.status === "pending_payment" ||
                    order.status === "paid" ||
                    order.status === "processing") && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleUpdateStatus(order.id, "cancelled")}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[var(--status-danger-text)] px-4 py-1.5 text-xs font-semibold text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Batalkan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
