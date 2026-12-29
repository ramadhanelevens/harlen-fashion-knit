"use client";

import { FormEvent, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  _count: { products: number };
};

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const [categories, setCategories] =
    useState<CategoryRow[]>(initialCategories);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    sortOrder: 0,
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const reload = async () => {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories ?? []);
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      sortOrder: categories.length + 1,
    });
    setFormOpen(true);
  };

  const openEdit = (cat: CategoryRow) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      sortOrder: cat.sortOrder,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const url = editingId
      ? `/api/admin/categories/${editingId}`
      : "/api/admin/categories";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        sortOrder: Number(form.sortOrder),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menyimpan kategori.");
      return;
    }

    await reload();
    setFormOpen(false);
    setFeedback("Kategori berhasil disimpan.");
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menghapus kategori.");
      return;
    }
    await reload();
    setFeedback(data.message ?? "Kategori dihapus.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Struktur Katalog
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            Kategori Knitwear ({categories.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-rose)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Kategori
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
            {editingId ? "Edit Kategori" : "Kategori Baru"}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Nama Kategori"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name,
                  slug: editingId
                    ? prev.slug
                    : name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, ""),
                }));
              }}
              className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="slug-kategori"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 font-mono text-xs"
            />
            <input
              type="number"
              min={0}
              placeholder="Urutan"
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) })
              }
              className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Deskripsi singkat kategori..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
          />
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
              Simpan
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--border-oatmeal)] bg-white p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[var(--text-espresso)]">
                  {cat.name}
                </h3>
                <span className="rounded-full bg-[var(--surface-ballet)] px-2.5 py-0.5 text-[10px] font-semibold">
                  {cat._count.products} produk
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                /{cat.slug} &bull; urutan #{cat.sortOrder}
              </p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {cat.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                aria-label="Edit kategori"
                className="rounded-full p-2 hover:bg-[var(--bg-blush)]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                aria-label="Hapus kategori"
                className="rounded-full p-2 text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
