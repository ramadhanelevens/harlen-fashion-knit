"use client";

import { FormEvent, useState } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { formatRupiah } from "@/lib/format";

type CategoryOption = { id: string; name: string; slug: string };

type VariantRow = {
  id: string;
  productId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  stock: number;
  isActive: boolean;
};

type ProductRow = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  materialCare: string;
  basePrice: number;
  isFeatured: boolean;
  isActive: boolean;
  category: { id: string; name: string; slug: string };
  variants: VariantRow[];
};

export function AdminProductsClient({
  initialProducts,
  categories,
  initialSearch = "",
}: {
  initialProducts: ProductRow[];
  categories: CategoryOption[];
  initialSearch?: string;
}) {
  const [products, setProducts] = useState<ProductRow[]>(initialProducts);
  const [search, setSearch] = useState(initialSearch);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Form produk baru/edit
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    categoryId: categories[0]?.id ?? "",
    name: "",
    slug: "",
    description: "",
    materialCare: "Cotton-Acrylic Knit. Cuci tangan dengan air dingin.",
    basePrice: 175000,
    isFeatured: false,
    isActive: true,
  });

  // Form varian baru
  const [addingVariantForId, setAddingVariantForId] = useState<string | null>(
    null
  );
  const [varForm, setVarForm] = useState({
    sku: "",
    colorName: "",
    colorHex: "#C97B8D",
    size: "M",
    price: 175000,
    stock: 10,
  });

  const reloadProducts = async () => {
    const res = await fetch("/api/admin/products", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
    }
  };

  const openNewProduct = () => {
    setEditingProdId(null);
    setProdForm({
      categoryId: categories[0]?.id ?? "",
      name: "",
      slug: "",
      description: "",
      materialCare: "Cotton-Acrylic Knit. Cuci tangan dengan air dingin.",
      basePrice: 175000,
      isFeatured: false,
      isActive: true,
    });
    setProductFormOpen(true);
  };

  const openEditProduct = (p: ProductRow) => {
    setEditingProdId(p.id);
    setProdForm({
      categoryId: p.categoryId,
      name: p.name,
      slug: p.slug,
      description: p.description,
      materialCare: p.materialCare,
      basePrice: p.basePrice,
      isFeatured: p.isFeatured,
      isActive: p.isActive,
    });
    setProductFormOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const url = editingProdId
      ? `/api/admin/products/${editingProdId}`
      : "/api/admin/products";
    const method = editingProdId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...prodForm,
        basePrice: Number(prodForm.basePrice),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menyimpan produk.");
      return;
    }

    await reloadProducts();
    setProductFormOpen(false);
    setFeedback("Data produk berhasil disimpan.");
  };

  const handleToggleProductActive = async (p: ProductRow) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    if (res.ok) await reloadProducts();
  };

  const handleDeleteProduct = async (p: ProductRow) => {
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    const data = await res.json();
    setFeedback(data.message ?? data.error ?? "Selesai.");
    await reloadProducts();
  };

  const handleAddVariant = async (e: FormEvent, productId: string) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/variants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        ...varForm,
        price: Number(varForm.price),
        stock: Number(varForm.stock),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menambah varian.");
      return;
    }
    await reloadProducts();
    setAddingVariantForId(null);
    setFeedback("Varian SKU baru berhasil ditambahkan.");
  };

  const handleQuickStockUpdate = async (variantId: string, stock: number) => {
    const res = await fetch(`/api/admin/variants/${variantId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: Math.max(0, stock) }),
    });
    if (res.ok) {
      await reloadProducts();
      setFeedback("Stok varian diperbarui.");
    }
  };

  const filtered = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Katalog Toko
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            Produk &amp; Varian SKU ({products.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-rose)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Produk
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk atau kategori..."
          className="w-full rounded-full border border-[var(--border-oatmeal)] bg-white py-2 pl-9 pr-4 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
        />
      </div>

      {feedback && (
        <div className="rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] px-4 py-3 text-xs font-medium text-[var(--text-espresso)]">
          {feedback}
        </div>
      )}

      {/* Modal/Panel Form Produk */}
      {productFormOpen && (
        <form
          onSubmit={handleSaveProduct}
          className="space-y-4 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-6"
        >
          <h2 className="font-editorial text-xl font-semibold">
            {editingProdId ? "Edit Produk" : "Tambah Produk Baru"}
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Kategori</label>
              <select
                value={prodForm.categoryId}
                onChange={(e) =>
                  setProdForm({ ...prodForm, categoryId: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">
                Harga Dasar (Rupiah Integer)
              </label>
              <input
                type="number"
                required
                min={10000}
                value={prodForm.basePrice}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    basePrice: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Nama Produk</label>
              <input
                type="text"
                required
                value={prodForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setProdForm((prev) => ({
                    ...prev,
                    name,
                    slug: editingProdId
                      ? prev.slug
                      : name
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, ""),
                  }));
                }}
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Slug URL</label>
              <input
                type="text"
                required
                value={prodForm.slug}
                onChange={(e) =>
                  setProdForm({ ...prodForm, slug: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Deskripsi</label>
            <textarea
              required
              rows={2}
              value={prodForm.description}
              onChange={(e) =>
                setProdForm({ ...prodForm, description: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold">
              Bahan &amp; Perawatan
            </label>
            <input
              type="text"
              required
              value={prodForm.materialCare}
              onChange={(e) =>
                setProdForm({ ...prodForm, materialCare: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={prodForm.isFeatured}
                onChange={(e) =>
                  setProdForm({ ...prodForm, isFeatured: e.target.checked })
                }
              />
              Produk Unggulan (Best Seller)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={prodForm.isActive}
                onChange={(e) =>
                  setProdForm({ ...prodForm, isActive: e.target.checked })
                }
              />
              Aktif di Katalog
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProductFormOpen(false)}
              className="rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[var(--brand-rose)] px-5 py-2 text-xs font-semibold text-white"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      )}

      {/* Daftar Produk + Varian */}
      <div className="space-y-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-oatmeal)] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-[var(--text-espresso)]">
                    {p.name}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      p.isActive
                        ? "bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                        : "bg-[var(--status-danger-bg)] text-[var(--status-danger-text)]"
                    }`}
                  >
                    {p.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {p.category.name} &bull; {formatRupiah(p.basePrice)} &bull;{" "}
                  {p.variants.length} varian SKU
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAddingVariantForId(
                      addingVariantForId === p.id ? null : p.id
                    );
                    setVarForm({
                      sku: "",
                      colorName: "",
                      colorHex: "#C97B8D",
                      size: "M",
                      price: p.basePrice,
                      stock: 10,
                    });
                  }}
                  className="rounded-full border border-[var(--border-oatmeal)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-blush)]"
                >
                  + Varian
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleProductActive(p)}
                  className="rounded-full border border-[var(--border-oatmeal)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-blush)]"
                >
                  {p.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  type="button"
                  onClick={() => openEditProduct(p)}
                  aria-label="Edit produk"
                  className="rounded-full p-2 hover:bg-[var(--bg-blush)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p)}
                  aria-label="Hapus produk"
                  className="rounded-full p-2 text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Form Tambah Varian Inline */}
            {addingVariantForId === p.id && (
              <form
                onSubmit={(e) => handleAddVariant(e, p.id)}
                className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-blush)]/60 p-3 text-xs sm:grid-cols-6"
              >
                <input
                  type="text"
                  required
                  placeholder="SKU Unik"
                  value={varForm.sku}
                  onChange={(e) =>
                    setVarForm({ ...varForm, sku: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-2.5 py-1.5"
                />
                <input
                  type="text"
                  required
                  placeholder="Warna"
                  value={varForm.colorName}
                  onChange={(e) =>
                    setVarForm({ ...varForm, colorName: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-2.5 py-1.5"
                />
                <input
                  type="text"
                  required
                  placeholder="#C97B8D"
                  value={varForm.colorHex}
                  onChange={(e) =>
                    setVarForm({ ...varForm, colorHex: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-2.5 py-1.5 font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder="Ukuran (S/M/L)"
                  value={varForm.size}
                  onChange={(e) =>
                    setVarForm({ ...varForm, size: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-2.5 py-1.5"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Stok"
                  value={varForm.stock}
                  onChange={(e) =>
                    setVarForm({ ...varForm, stock: Number(e.target.value) })
                  }
                  className="rounded-xl border border-[var(--border-oatmeal)] bg-white px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[var(--brand-rose)] px-3 py-1.5 font-semibold text-white"
                >
                  Simpan
                </button>
              </form>
            )}

            {/* Tabel Varian */}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-xs">
                <thead>
                  <tr className="text-[var(--text-muted)]">
                    <th className="py-1.5 pr-3">SKU</th>
                    <th className="py-1.5 pr-3">Warna &amp; Ukuran</th>
                    <th className="py-1.5 pr-3">Harga</th>
                    <th className="py-1.5">Stok</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-oatmeal)]">
                  {p.variants.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2 pr-3 font-mono">{v.sku}</td>
                      <td className="py-2 pr-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-3 w-3 rounded-full border border-[var(--border-oatmeal)]"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          {v.colorName} / {v.size}
                        </span>
                      </td>
                      <td className="py-2 pr-3">{formatRupiah(v.price)}</td>
                      <td className="py-2">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickStockUpdate(v.id, v.stock - 1)
                            }
                            className="h-6 w-6 rounded-full border border-[var(--border-oatmeal)] font-bold hover:bg-[var(--bg-blush)]"
                          >
                            &minus;
                          </button>
                          <span
                            className={`w-8 text-center font-semibold ${
                              v.stock === 0
                                ? "text-[var(--status-danger-text)]"
                                : v.stock <= 5
                                  ? "text-[var(--status-warning-text)]"
                                  : ""
                            }`}
                          >
                            {v.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickStockUpdate(v.id, v.stock + 1)
                            }
                            className="h-6 w-6 rounded-full border border-[var(--border-oatmeal)] font-bold hover:bg-[var(--bg-blush)]"
                          >
                            +
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
