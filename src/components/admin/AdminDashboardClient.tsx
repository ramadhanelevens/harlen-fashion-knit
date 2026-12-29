"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  Clock,
  Package,
  ShoppingBag,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/format";

type DashboardProps = {
  kpi: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
  };
  chartData: {
    date: string;
    revenue: number;
    orders: number;
  }[];
  lowStockVariants: {
    id: string;
    sku: string;
    colorName: string;
    size: string;
    stock: number;
    product: {
      id: string;
      name: string;
      slug: string;
    };
  }[];
};

export function AdminDashboardClient({
  kpi,
  chartData,
  lowStockVariants,
}: DashboardProps) {
  const kpiCards = [
    {
      label: "Total Omzet Simulasi",
      value: formatRupiah(kpi.totalRevenue),
      icon: Banknote,
      sub: "Pesanan berstatus paid s.d. completed",
    },
    {
      label: "Total Pesanan",
      value: String(kpi.totalOrders),
      icon: ShoppingBag,
      sub: "Seluruh transaksi tercatat",
    },
    {
      label: "Perlu Diproses (Paid)",
      value: String(kpi.pendingOrders),
      icon: Clock,
      sub: "Siap dikemas & input resi",
    },
    {
      label: "Produk Aktif",
      value: String(kpi.totalProducts),
      icon: Package,
      sub: "Tampil di katalog storefront",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
          Ringkasan Toko
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
          Dashboard Admin Harlen
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border-oatmeal)] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {card.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-blush)] text-[var(--brand-rose)]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[var(--text-espresso)]">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Grafik Tren Penjualan */}
      <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl font-semibold">
              Tren Omzet Simulasi
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Pendapatan harian dalam Rupiah berdasarkan tanggal transaksi
            </p>
          </div>
          <Link
            href="/admin/pesanan"
            className="text-xs font-semibold text-[var(--brand-rose)] hover:underline"
          >
            Kelola Pesanan &rarr;
          </Link>
        </div>

        <div className="mt-6 h-72 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
              Belum ada data transaksi untuk ditampilkan.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE0D7" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#7D676B", fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: "#7D676B", fontSize: 12 }}
                  tickFormatter={(v) => `Rp${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatRupiah(Number(value)),
                    "Omzet",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#EAE0D7",
                    backgroundColor: "#FFFBF8",
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="#C97B8D"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Peringatan Stok Menipis & Habis */}
      <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[var(--status-warning-text)]" />
            <h2 className="font-editorial text-xl font-semibold">
              Peringatan Stok Menipis (&le; 5) &amp; Habis (0)
            </h2>
          </div>
          <Link
            href="/admin/produk"
            className="text-xs font-semibold text-[var(--brand-rose)] hover:underline"
          >
            Kelola Produk &amp; Stok &rarr;
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-oatmeal)] text-[var(--text-muted)]">
                <th className="py-2.5 pr-3 font-semibold">SKU</th>
                <th className="py-2.5 pr-3 font-semibold">Produk</th>
                <th className="py-2.5 pr-3 font-semibold">Varian</th>
                <th className="py-2.5 pr-3 font-semibold">Stok</th>
                <th className="py-2.5 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-oatmeal)]">
              {lowStockVariants.map((v) => (
                <tr key={v.id}>
                  <td className="py-3 pr-3 font-mono font-semibold">{v.sku}</td>
                  <td className="py-3 pr-3 font-medium">{v.product.name}</td>
                  <td className="py-3 pr-3 text-[var(--text-muted)]">
                    {v.colorName} / {v.size}
                  </td>
                  <td className="py-3 pr-3">
                    {v.stock === 0 ? (
                      <span className="rounded-full bg-[var(--status-danger-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-danger-text)]">
                        Habis (0)
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--status-warning-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-warning-text)]">
                        Tipis ({v.stock})
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/admin/produk?q=${encodeURIComponent(v.product.name)}`}
                      className="font-semibold text-[var(--brand-rose)] hover:underline"
                    >
                      Edit Stok
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
