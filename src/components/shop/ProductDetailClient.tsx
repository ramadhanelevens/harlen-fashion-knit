"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Ruler,
  ShoppingBag,
  Star,
  X,
  PackageCheck,
} from "lucide-react";
import { SafeKnitPhoto } from "@/components/shop/SafeKnitPhoto";
import { ProductCard, ProductCardData } from "@/components/shop/ProductCard";
import { useShop } from "@/components/shop/ShopProvider";
import { formatDateID, formatRupiah } from "@/lib/format";

type VariantItem = {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  stock: number;
};

type ReviewItem = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
};

type ProductDetailProps = {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    materialCare: string;
    basePrice: number;
    imageUrl?: string;
    category: {
      name: string;
      slug: string;
    };
    variants: VariantItem[];
    reviews: ReviewItem[];
    avgRating: number;
  };
  relatedProducts: ProductCardData[];
};

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailProps) {
  const uniqueColors = useMemo(
    () =>
      Array.from(
        new Map(product.variants.map((v) => [v.colorName, v])).values()
      ),
    [product.variants]
  );

  const uniqueSizes = useMemo(() => {
    const order = ["S", "M", "L", "XL", "All Size"];
    return Array.from(new Set(product.variants.map((v) => v.size))).sort(
      (a, b) => order.indexOf(a) - order.indexOf(b)
    );
  }, [product.variants]);

  const { wishlistIds, addToCart, toggleWishlist } = useShop();
  const wishlisted = wishlistIds.includes(product.id);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [submittingCart, setSubmittingCart] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const handleSelectColor = (colorName: string) => {
    const sameSizeMatch = product.variants.find(
      (v) => v.colorName === colorName && v.size === selectedVariant?.size
    );
    const fallbackMatch = product.variants.find(
      (v) => v.colorName === colorName
    );
    const next = sameSizeMatch ?? fallbackMatch;
    if (next) {
      setSelectedVariantId(next.id);
      setQuantity(1);
    }
  };

  const handleSelectSize = (size: string) => {
    const sameColorMatch = product.variants.find(
      (v) => v.size === size && v.colorName === selectedVariant?.colorName
    );
    const fallbackMatch = product.variants.find((v) => v.size === size);
    const next = sameColorMatch ?? fallbackMatch;
    if (next) {
      setSelectedVariantId(next.id);
      setQuantity(1);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant || selectedVariant.stock === 0 || submittingCart) return;
    setSubmittingCart(true);
    await addToCart(selectedVariant.id, quantity);
    setSubmittingCart(false);
  };

  const isOutOfStock = !selectedVariant || selectedVariant.stock === 0;
  const isLowStock =
    selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"
      >
        <Link href="/" className="hover:text-[var(--brand-rose)]">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/katalog" className="hover:text-[var(--brand-rose)]">
          Katalog
        </Link>
        <span>/</span>
        <Link
          href={`/katalog?category=${product.category.slug}`}
          className="hover:text-[var(--brand-rose)]"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="font-medium text-[var(--text-espresso)]">
          {product.name}
        </span>
      </nav>

      {/* Grid Utama: Galeri + Info Varian */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Galeri Portrait */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]">
            <SafeKnitPhoto
              src={product.imageUrl ?? `/images/products/${product.slug}.jpg`}
              alt={`${product.name} - ${selectedVariant?.colorName ?? ""}`}
              categorySlug={product.category.slug}
              productName={product.name}
              colorName={selectedVariant?.colorName}
              colorHex={selectedVariant?.colorHex ?? "#F3D8DF"}
            />
            {selectedVariant && (
              <div className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]/95 px-3.5 py-1.5 text-xs font-semibold text-[var(--text-espresso)] shadow-sm backdrop-blur-sm">
                <span
                  className="h-3.5 w-3.5 rounded-full border border-[var(--border-oatmeal)]"
                  style={{ backgroundColor: selectedVariant.colorHex }}
                />
                <span>Warna Aktif: {selectedVariant.colorName}</span>
              </div>
            )}
          </div>

          {/* Thumbnail variasi warna */}
          {uniqueColors.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {uniqueColors.map((v) => {
                const active = v.colorName === selectedVariant?.colorName;
                return (
                  <button
                    key={v.colorName}
                    type="button"
                    onClick={() => handleSelectColor(v.colorName)}
                    className={`relative aspect-[3/4] overflow-hidden rounded-xl border transition-all ${
                      active
                        ? "border-[var(--brand-rose)] ring-2 ring-[var(--brand-rose)]/40"
                        : "border-[var(--border-oatmeal)] opacity-80 hover:opacity-100"
                    }`}
                  >
                    <SafeKnitPhoto
                      src={product.imageUrl ?? `/images/products/${product.slug}.jpg`}
                      alt={`${product.name} - ${v.colorName}`}
                      categorySlug={product.category.slug}
                      productName={product.name}
                      colorName={v.colorName}
                      colorHex={v.colorHex}
                      compact
                    />
                    <span
                      className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-full border border-white shadow"
                      style={{ backgroundColor: v.colorHex }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Panel Detail & Pemilih Varian */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            {product.category.name}
          </p>
          <h1 className="mt-1.5 font-editorial text-3xl font-semibold text-[var(--text-espresso)] sm:text-4xl">
            {product.name}
          </h1>

          {/* Rating & SKU */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-1 text-[var(--brand-rose)]">
              <Star className="h-4 w-4 fill-current" />
              <span className="font-semibold text-[var(--text-espresso)]">
                {product.avgRating > 0 ? product.avgRating : "Baru"}
              </span>
              <span>({product.reviews.length} ulasan)</span>
            </div>
            <span>&bull;</span>
            <span className="font-mono">
              SKU: {selectedVariant?.sku ?? "-"}
            </span>
          </div>

          <p className="mt-5 text-2xl font-bold text-[var(--text-espresso)]">
            {formatRupiah(selectedVariant?.price ?? product.basePrice)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
            {product.description}
          </p>

          {/* Pemilih Warna */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
                Warna:{" "}
                <span className="font-normal text-[var(--text-muted)]">
                  {selectedVariant?.colorName}
                </span>
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {uniqueColors.map((v) => {
                const active = v.colorName === selectedVariant?.colorName;
                return (
                  <button
                    key={v.colorName}
                    type="button"
                    onClick={() => handleSelectColor(v.colorName)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--brand-rose)] bg-[var(--surface-ballet)] text-[var(--text-espresso)]"
                        : "border-[var(--border-oatmeal)] bg-white text-[var(--text-muted)] hover:bg-[var(--bg-blush)]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[var(--border-oatmeal)]"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    {v.colorName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pemilih Ukuran + Size Guide */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
                Ukuran
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-rose)] hover:text-[var(--brand-rose-hover)]"
              >
                <Ruler className="h-3.5 w-3.5" />
                Panduan Ukuran (cm)
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {uniqueSizes.map((size) => {
                const active = size === selectedVariant?.size;
                const matchingVariant = product.variants.find(
                  (v) =>
                    v.size === size &&
                    v.colorName === selectedVariant?.colorName
                );
                const variantForSize =
                  matchingVariant ??
                  product.variants.find((v) => v.size === size);
                const sizeOut = !variantForSize || variantForSize.stock === 0;

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleSelectSize(size)}
                    className={`min-w-12 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[var(--brand-rose)] bg-[var(--brand-rose)] text-white"
                        : sizeOut
                          ? "border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/40 text-[var(--text-muted)] line-through"
                          : "border-[var(--border-oatmeal)] bg-white text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Indikator Stok Real-Time */}
          <div className="mt-5">
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-danger-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--status-danger-text)]">
                Stok varian ini sedang habis
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-warning-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--status-warning-text)]">
                Stok tipis — tersisa {selectedVariant.stock} pcs
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--status-success-text)]">
                <PackageCheck className="h-3.5 w-3.5" />
                Tersedia ({selectedVariant.stock} pcs)
              </span>
            )}
          </div>

          {/* Kuantitas & Tombol Aksi */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-[var(--border-oatmeal)] bg-white">
              <button
                type="button"
                disabled={isOutOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="h-11 w-10 text-base font-semibold text-[var(--text-espresso)] disabled:opacity-40"
              >
                &minus;
              </button>
              <span className="w-8 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                disabled={
                  isOutOfStock || quantity >= (selectedVariant?.stock ?? 1)
                }
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(selectedVariant?.stock ?? 1, q + 1)
                  )
                }
                aria-label="Tambah jumlah"
                className="h-11 w-10 text-base font-semibold text-[var(--text-espresso)] disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock || submittingCart}
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--brand-rose)] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)] disabled:cursor-not-allowed disabled:bg-[var(--border-oatmeal)] disabled:text-[var(--text-muted)]"
            >
              <ShoppingBag className="h-4 w-4" />
              {isOutOfStock
                ? "Stok Habis"
                : submittingCart
                  ? "Menambahkan..."
                  : "Tambah ke Keranjang"}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Simpan ke wishlist"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-oatmeal)] bg-white text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
            >
              <Heart
                className={`h-5 w-5 ${
                  wishlisted
                    ? "fill-[var(--brand-rose)] text-[var(--brand-rose)]"
                    : ""
                }`}
              />
            </button>
          </div>

          {/* Bahan & Perawatan */}
          <div className="mt-8 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
              Bahan &amp; Cara Perawatan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              {product.materialCare}
            </p>
          </div>
        </div>
      </div>

      {/* Daftar Ulasan Produk */}
      <section className="mt-16 border-t border-[var(--border-oatmeal)] pt-12">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text-espresso)]">
          Ulasan Pembeli ({product.reviews.length})
        </h2>
        {product.reviews.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/50 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--text-espresso)]">
                    {rev.userName}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatDateID(rev.createdAt)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1 text-[var(--brand-rose)]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-espresso)]">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            Belum ada ulasan untuk produk ini. Ulasan dapat ditulis setelah
            pesanan berstatus selesai.
          </p>
        )}
      </section>

      {/* Complete the Look (4 Produk Pelengkap) */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[var(--border-oatmeal)] pt-12">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
                Padu Padan
              </p>
              <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--text-espresso)]">
                Complete the Look
              </h2>
            </div>
            <Link
              href="/katalog"
              className="text-sm font-semibold text-[var(--brand-rose)] hover:text-[var(--brand-rose-hover)]"
            >
              Lihat Katalog &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Modal Panduan Ukuran (cm) */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan ukuran knitwear"
        >
          <div
            className="fixed inset-0 bg-[#3E2C30]/40"
            onClick={() => setSizeGuideOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-oatmeal)] pb-3">
              <h3 className="font-editorial text-xl font-semibold text-[var(--text-espresso)]">
                Panduan Ukuran (dalam cm)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Tutup panduan ukuran"
                className="rounded-full p-1.5 hover:bg-[var(--bg-blush)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs text-[var(--text-muted)]">
              Bahan rajut memiliki tingkat kelenturan alami 2–4 cm. Pilih satu
              ukuran lebih besar bila menginginkan potongan lebih longgar.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-oatmeal)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3 font-semibold">Ukuran</th>
                    <th className="py-2 pr-3 font-semibold">Lingkar Dada</th>
                    <th className="py-2 pr-3 font-semibold">Panjang Baju</th>
                    <th className="py-2 font-semibold">Panjang Lengan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-oatmeal)] text-[var(--text-espresso)]">
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">S</td>
                    <td className="py-2.5 pr-3">88 – 94 cm</td>
                    <td className="py-2.5 pr-3">52 cm</td>
                    <td className="py-2.5">56 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">M</td>
                    <td className="py-2.5 pr-3">94 – 100 cm</td>
                    <td className="py-2.5 pr-3">54 cm</td>
                    <td className="py-2.5">57 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">L</td>
                    <td className="py-2.5 pr-3">100 – 108 cm</td>
                    <td className="py-2.5 pr-3">56 cm</td>
                    <td className="py-2.5">58 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">XL</td>
                    <td className="py-2.5 pr-3">108 – 116 cm</td>
                    <td className="py-2.5 pr-3">58 cm</td>
                    <td className="py-2.5">59 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">All Size</td>
                    <td className="py-2.5 pr-3">96 – 114 cm</td>
                    <td className="py-2.5 pr-3">56 cm</td>
                    <td className="py-2.5">57 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
