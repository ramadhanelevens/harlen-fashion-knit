"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, RotateCcw, X } from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/shop/ProductCard";
import { formatRupiah } from "@/lib/format";

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  productCount: number;
};

type CatalogBrowserProps = {
  initialProducts: ProductCardData[];
  categories: CategoryOption[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
};

const PRICE_RANGES = [
  { label: "Semua Harga", min: 0, max: 999999 },
  { label: "Di bawah Rp150.000", min: 0, max: 149999 },
  { label: "Rp150.000 – Rp225.000", min: 150000, max: 225000 },
  { label: "Rp226.000 – Rp300.000", min: 226000, max: 300000 },
];

export function CatalogBrowser({
  initialProducts,
  categories,
  initialQuery = "",
  initialCategory = "",
  initialSort = "newest",
}: CatalogBrowserProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceIndex, setPriceIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [sortBy, setSortBy] = useState(initialSort);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const allSizes = useMemo(() => {
    const order = ["S", "M", "L", "XL", "All Size"];
    const set = new Set<string>();
    initialProducts.forEach((p) =>
      p.variants.forEach((v) => set.add(v.size))
    );
    return Array.from(set).sort(
      (a, b) => order.indexOf(a) - order.indexOf(b)
    );
  }, [initialProducts]);

  const allColors = useMemo(() => {
    const map = new Map<string, string>();
    initialProducts.forEach((p) =>
      p.variants.forEach((v) => {
        if (!map.has(v.colorName)) map.set(v.colorName, v.colorHex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const range = PRICE_RANGES[priceIndex] ?? PRICE_RANGES[0];

    const list = initialProducts.filter((p) => {
      if (q) {
        const matchText =
          p.name.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q);
        if (!matchText) return false;
      }

      if (selectedCategory && p.category.slug !== selectedCategory) {
        return false;
      }

      if (p.basePrice < range.min || p.basePrice > range.max) {
        return false;
      }

      if (selectedSize && !p.variants.some((v) => v.size === selectedSize)) {
        return false;
      }

      if (
        selectedColor &&
        !p.variants.some((v) => v.colorName === selectedColor)
      ) {
        return false;
      }

      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    if (sortBy === "best_seller" || sortBy === "featured") {
      return [...list].sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
      );
    }
    return list;
  }, [
    initialProducts,
    query,
    selectedCategory,
    priceIndex,
    selectedSize,
    selectedColor,
    sortBy,
  ]);

  const hasActiveFilter =
    Boolean(query) ||
    Boolean(selectedCategory) ||
    priceIndex !== 0 ||
    Boolean(selectedSize) ||
    Boolean(selectedColor);

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("");
    setPriceIndex(0);
    setSelectedSize("");
    setSelectedColor("");
    setSortBy("newest");
  };

  const FilterControls = () => (
    <div className="space-y-6">
      {/* Kategori */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
          Kategori
        </h3>
        <div className="mt-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
              selectedCategory === ""
                ? "bg-[var(--surface-ballet)] font-semibold text-[var(--text-espresso)]"
                : "text-[var(--text-muted)] hover:bg-[var(--bg-blush)]"
            }`}
          >
            <span>Semua Kategori</span>
            <span className="text-xs">{initialProducts.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-[var(--surface-ballet)] font-semibold text-[var(--text-espresso)]"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-blush)]"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs">{cat.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Rentang Harga */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
          Rentang Harga
        </h3>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {PRICE_RANGES.map((range, idx) => (
            <button
              key={range.label}
              type="button"
              onClick={() => setPriceIndex(idx)}
              className={`rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                priceIndex === idx
                  ? "bg-[var(--surface-ballet)] font-semibold text-[var(--text-espresso)]"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-blush)]"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ukuran */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
          Ukuran
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {allSizes.map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(active ? "" : size)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--brand-rose)] bg-[var(--brand-rose)] text-white"
                    : "border-[var(--border-oatmeal)] bg-white text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Warna */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
          Warna
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {allColors.map((c) => {
            const active = selectedColor === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColor(active ? "" : c.name)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? "border-[var(--brand-rose)] bg-[var(--surface-ballet)] font-semibold text-[var(--text-espresso)]"
                    : "border-[var(--border-oatmeal)] bg-white text-[var(--text-muted)] hover:bg-[var(--bg-blush)]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-[var(--border-oatmeal)]"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-xs font-semibold text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Semua Filter
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Katalog */}
      <div className="border-b border-[var(--border-oatmeal)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
          Koleksi Lengkap
        </p>
        <div className="mt-1 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
              Katalog Knitwear Harlen
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Menampilkan {filteredProducts.length} dari {initialProducts.length}{" "}
              produk rajut perempuan ({formatRupiah(100000)} –{" "}
              {formatRupiah(299000)}).
            </p>
          </div>

          {/* Search & Sort Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari cardigan, vest, dress..."
                aria-label="Cari produk di katalog"
                className="w-full rounded-full border border-[var(--border-oatmeal)] bg-white py-2 pl-9 pr-4 text-sm text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-rose)] focus:outline-none"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Urutkan produk"
              className="rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-sm text-[var(--text-espresso)] focus:border-[var(--brand-rose)] focus:outline-none"
            >
              <option value="newest">Urutkan: Terbaru</option>
              <option value="best_seller">Terlaris</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-sm font-medium text-[var(--text-espresso)] lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* Konten Utama: Sidebar Filter + Grid Produk */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-5">
            <FilterControls />
          </div>
        </aside>

        <div className="lg:col-span-3">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] px-6 py-16 text-center">
              <p className="font-editorial text-xl font-semibold text-[var(--text-espresso)]">
                Produk tidak ditemukan
              </p>
              <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
                Belum ada knitwear yang cocok dengan kombinasi pencarian atau
                filter yang kamu pilih. Coba ubah kata kunci atau reset filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--brand-rose)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Drawer Filter Mobile */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter produk mobile"
        >
          <div
            className="fixed inset-0 bg-[#3E2C30]/35"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-80 max-w-[88vw] flex-col overflow-y-auto bg-[var(--bg-ivory)] p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-oatmeal)] pb-3">
              <span className="font-editorial text-lg font-semibold">
                Filter Produk
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup filter"
                className="rounded-full p-1.5 hover:bg-[var(--bg-blush)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterControls />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full rounded-full bg-[var(--brand-rose)] py-2.5 text-sm font-semibold text-white"
            >
              Terapkan ({filteredProducts.length} produk)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
