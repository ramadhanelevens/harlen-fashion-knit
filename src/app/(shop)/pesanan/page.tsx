import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateID, formatRupiah } from "@/lib/format";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  pending_payment: {
    label: "Menunggu Pembayaran",
    cls: "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]",
  },
  paid: {
    label: "Sudah Dibayar",
    cls: "bg-[var(--status-info-bg)] text-[var(--status-info-text)]",
  },
  processing: {
    label: "Diproses",
    cls: "bg-[var(--status-info-bg)] text-[var(--status-info-text)]",
  },
  shipped: {
    label: "Dikirim",
    cls: "bg-[var(--surface-ballet)] text-[var(--text-espresso)]",
  },
  completed: {
    label: "Selesai",
    cls: "bg-[var(--status-success-bg)] text-[var(--status-success-text)]",
  },
  cancelled: {
    label: "Dibatalkan",
    cls: "bg-[var(--status-danger-bg)] text-[var(--status-danger-text)]",
  },
};

export default async function PesananListPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/masuk");
  }

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payment: true,
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
        Riwayat Transaksi
      </p>
      <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
        Pesanan Saya ({orders.length})
      </h1>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[var(--brand-rose)]" />
          <p className="mt-3 font-editorial text-xl font-semibold">
            Belum ada pesanan
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Yuk mulai belanja knitwear pertamamu di Harlen Fashion!
          </p>
          <Link
            href="/katalog"
            className="mt-5 inline-block rounded-full bg-[var(--brand-rose)] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Lihat Katalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const badge = STATUS_BADGE[order.status] ?? {
              label: order.status,
              cls: "bg-[var(--bg-blush)] text-[var(--text-espresso)]",
            };
            return (
              <div
                key={order.id}
                className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-oatmeal)] pb-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-[var(--text-espresso)]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {formatDateID(order.createdAt)} &bull;{" "}
                      {order.courierCode.toUpperCase()} {order.courierService}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-[var(--text-espresso)]"
                    >
                      <span>
                        {item.productNameSnapshot} ({item.variantLabelSnapshot}){" "}
                        &times; {item.quantity}
                      </span>
                      <span className="font-semibold">
                        {formatRupiah(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-oatmeal)] pt-4">
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">
                      Total Pesanan:{" "}
                    </span>
                    <span className="text-base font-bold text-[var(--brand-rose)]">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === "pending_payment" && (
                      <Link
                        href={`/pembayaran/${order.orderNumber}`}
                        className="rounded-full bg-[var(--brand-rose)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
                      >
                        Bayar Sekarang
                      </Link>
                    )}
                    <Link
                      href={`/pesanan/${order.orderNumber}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-oatmeal)] px-4 py-2 text-xs font-semibold text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                    >
                      Detail &amp; Lacak
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
