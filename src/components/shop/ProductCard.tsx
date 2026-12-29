"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { SafeKnitPhoto } from "@/components/shop/SafeKnitPhoto";
import { useShop } from "@/components/shop/ShopProvider";

export type ProductCardVariant = {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  stock: number;
};

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  isFeatured: boolean;
  category: {
    name: string;
    slug: string;
  };
  images?: {
    url: string;
    altText: string;
    isPrimary: boolean;
  }[];
  variants: ProductCardVariant[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const { wishlistIds, toggleWishlist } = useShop();
  const wishlisted = wishlistIds.includes(product.id);

  // Ambil warna unik untuk swatch mini
  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values()
  );

  const [selectedColor, setSelectedColor] = useState<string>(
    uniqueColors[0]?.colorName ?? ""
  );

  const activeVariant =
    uniqueColors.find((v) => v.colorName === selectedColor) ??
    product.variants[0];

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const hasLowStock = product.variants.some((v) => v.stock > 0 && v.stock <= 5);
  const minPrice =
    product.variants.length > 0
      ? Math.min(...product.variants.map((v) => v.price))
      : product.basePrice;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ??
    product.images?.[0]?.url ??
    `/images/products/${product.slug}.jpg`;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]">
        <Link
          href={`/produk/${product.slug}`}
          className="block h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
        >
          <SafeKnitPhoto
            src={primaryImage}
            alt={`${product.name} - ${activeVariant?.colorName ?? ""}`}
            categorySlug={product.category.slug}
            productName={product.name}
            colorName={activeVariant?.colorName}
            colorHex={activeVariant?.colorHex ?? "#F3D8DF"}
          />
        </Link>

        {/* Indikator Warna Aktif */}
        {activeVariant && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]/90 px-2.5 py-1 text-[10px] font-medium text-[var(--text-espresso)] backdrop-blur-sm">
            <span
              className="h-2.5 w-2.5 rounded-full border border-[var(--border-oatmeal)]"
              style={{ backgroundColor: activeVariant.colorHex }}
            />
            <span>{activeVariant.colorName}</span>
          </div>
        )}

        {/* Badges kiri atas */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {totalStock === 0 ? (
            <span className="rounded-full bg-[var(--status-danger-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--status-danger-text)]">
              Habis
            </span>
          ) : (
            <>
              {product.isFeatured && (
                <span className="rounded-full bg-[var(--brand-rose)] px-2.5 py-1 text-[11px] font-semibold text-white">
                  Best Seller
                </span>
              )}
              {!product.isFeatured && (
                <span className="rounded-full bg-[var(--surface-ballet)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-espresso)]">
                  New
                </span>
              )}
              {hasLowStock && (
                <span className="rounded-full bg-[var(--status-warning-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--status-warning-text)]">
                  Stok Tipis
                </span>
              )}
            </>
          )}
        </div>

        {/* Tombol Wishlist */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            wishlisted
              ? `Hapus ${product.name} dari wishlist`
              : `Simpan ${product.name} ke wishlist`
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]/90 text-[var(--text-espresso)] transition-colors hover:bg-[var(--surface-ballet)]"
        >
          <Heart
            className={`h-4 w-4 ${
              wishlisted
                ? "fill-[var(--brand-rose)] text-[var(--brand-rose)]"
                : ""
            }`}
          />
        </button>
      </div>

      {/* Info Produk */}
      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {product.category.name}
          </p>
          <Link
            href={`/produk/${product.slug}`}
            className="mt-0.5 block text-sm font-semibold leading-snug text-[var(--text-espresso)] transition-colors hover:text-[var(--brand-rose)] sm:text-base"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-[var(--text-espresso)]">
            {formatRupiah(minPrice)}
          </p>

          {/* Swatch Warna Mini Interaktif */}
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label={`Pilihan warna ${product.name}`}
          >
            {uniqueColors.slice(0, 4).map((variant) => {
              const isSelected = variant.colorName === selectedColor;
              return (
                <button
                  key={variant.colorName}
                  type="button"
                  onClick={() => setSelectedColor(variant.colorName)}
                  title={variant.colorName}
                  aria-label={`Pilih warna ${variant.colorName}`}
                  aria-pressed={isSelected}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    isSelected
                      ? "scale-110 ring-2 ring-[var(--brand-rose)] ring-offset-1"
                      : "border-[var(--border-oatmeal)] hover:scale-105"
                  }`}
                  style={{ backgroundColor: variant.colorHex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
