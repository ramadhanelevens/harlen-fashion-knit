"use client";

import { FormEvent, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/format";

type VoucherRow = {
  id: string;
  code: string;
  discountType: string;
  discountValue: number;
  minPurchase: number;
  maxDiscount: number;
  quota: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
};

export function AdminVouchersClient({
  initialVouchers,
}: {
  initialVouchers: VoucherRow[];
}) {
  const [vouchers, setVouchers] = useState<VoucherRow[]>(initialVouchers);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: "",
    discountType: "percentage",
    discountValue: 10,
    minPurchase: 100000,
    maxDiscount: 25000,
    quota: 100,
    validFrom: "2026-01-01",
    validUntil: "2027-12-31",
    isActive: true,
  });

  const reload = async () => {
    const res = await fetch("/api/admin/vouchers", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setVouchers(data.vouchers ?? []);
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({
      code: "",
      discountType: "percentage",
      discountValue: 10,
      minPurchase: 100000,
      maxDiscount: 25000,
      quota: 100,
      validFrom: "2026-01-01",
      validUntil: "2027-12-31",
      isActive: true,
    });
    setFormOpen(true);
  };

  const openEdit = (v: VoucherRow) => {
    setEditingId(v.id);
    setForm({
      code: v.code,
      discountType: v.discountType,
      discountValue: v.discountValue,
      minPurchase: v.minPurchase,
      maxDiscount: v.maxDiscount,
      quota: v.quota,
      validFrom: v.validFrom.slice(0, 10),
      validUntil: v.validUntil.slice(0, 10),
      isActive: v.isActive,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const url = editingId
      ? `/api/admin/vouchers/${editingId}`
      : "/api/admin/vouchers";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        discountValue: Number(form.discountValue),
        minPurchase: Number(form.minPurchase),
        maxDiscount: Number(form.maxDiscount),
        quota: Number(form.quota),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menyimpan voucher.");
      return;
    }

    await reload();
    setFormOpen(false);
    setFeedback("Voucher berhasil disimpan.");
  };

  const handleToggle = async (v: VoucherRow) => {
    const res = await fetch(`/api/admin/vouchers/${v.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !v.isActive }),
    });
    if (res.ok) await reload();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/vouchers/${id}`, { method: "DELETE" });
    const data = await res.json();
    setFeedback(data.message ?? data.error ?? "Selesai.");
    await reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Promosi
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            Manajemen Voucher ({vouchers.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-rose)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Voucher
        </button>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] px-4 py-3 text-xs font-medium text-[var(--text-espresso)]">
          {feedback}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-6"
        >
          <h2 className="font-editorial text-xl font-semibold">
            {editingId ? "Edit Voucher" : "Voucher Baru"}
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold">Kode Voucher</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                placeholder="HARLEN20"
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 font-mono text-xs uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">Tipe Diskon</label>
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm({ ...form, discountType: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              >
                <option value="percentage">Persentase (%)</option>
                <option value="fixed">Nominal Tetap (Rp)</option>
                <option value="shipping">Potongan Ongkir (Rp)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold">
                Nilai (% atau Rp)
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.discountValue}
                onChange={(e) =>
                  setForm({ ...form, discountValue: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">
                Min. Belanja (Rp)
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.minPurchase}
                onChange={(e) =>
                  setForm({ ...form, minPurchase: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">
                Maks. Potongan (Rp)
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">Kuota</label>
              <input
                type="number"
                required
                min={1}
                value={form.quota}
                onChange={(e) =>
                  setForm({ ...form, quota: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">Mulai Berlaku</label>
              <input
                type="date"
                required
                value={form.validFrom}
                onChange={(e) =>
                  setForm({ ...form, validFrom: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold">
                Berakhir Pada
              </label>
              <input
                type="date"
                required
                value={form.validUntil}
                onChange={(e) =>
                  setForm({ ...form, validUntil: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                Voucher Aktif
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--brand-rose)] px-5 py-2 text-xs font-semibold text-white"
            >
              Simpan Voucher
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {vouchers.map((v) => (
          <div
            key={v.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-oatmeal)] bg-white p-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-base font-bold text-[var(--text-espresso)]">
                  {v.code}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    v.isActive
                      ? "bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                      : "bg-[var(--status-danger-bg)] text-[var(--status-danger-text)]"
                  }`}
                >
                  {v.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-espresso)]">
                Potongan:{" "}
                {v.discountType === "percentage"
                  ? `${v.discountValue}%`
                  : formatRupiah(v.discountValue)}{" "}
                ({v.discountType}) &bull; Maks {formatRupiah(v.maxDiscount)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Min. belanja {formatRupiah(v.minPurchase)} &bull; Terpakai{" "}
                {v.usedCount}/{v.quota}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Berlaku s.d. {formatDateID(v.validUntil)}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(v)}
                  aria-label="Edit voucher"
                  className="rounded-full p-2 hover:bg-[var(--bg-blush)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(v.id)}
                  aria-label="Hapus voucher"
                  className="rounded-full p-2 text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleToggle(v)}
                className="rounded-full border border-[var(--border-oatmeal)] px-3 py-1 text-[11px] font-semibold hover:bg-[var(--bg-blush)]"
              >
                {v.isActive ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
