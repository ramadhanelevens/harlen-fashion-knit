"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useShop } from "@/components/shop/ShopProvider";
import { KnitImageFallback } from "@/components/shop/KnitImageFallback";
import { formatRupiah } from "@/lib/format";

export function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cartItems,
    cartSubtotal,
    updateCartItem,
    removeCartItem,
  } = useShop();

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
    >
      <div
        className="fixed inset-0 bg-[#3E2C30]/35"
        onClick={closeCart}
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--bg-ivory)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-oatmeal)] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--brand-rose)]" />
            <h2 className="font-editorial text-xl font-semibold text-[var(--text-espresso)]">
              Keranjang Belanja
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Tutup keranjang"
            className="rounded-full p-1.5 hover:bg-[var(--bg-blush)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Isi Keranjang */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--bg-blush)] text-[var(--brand-rose)]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 font-editorial text-lg font-semibold text-[var(--text-espresso)]">
                Keranjang masih kosong
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Yuk jelajahi koleksi rajut hangat kami dan pilih favoritmu!
              </p>
              <Link
                href="/katalog"
                onClick={closeCart}
                className="mt-5 rounded-full bg-[var(--brand-rose)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
              >
                Lihat Katalog
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-oatmeal)]">
              {cartItems.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <Link
                    href={`/produk/${item.variant.product.slug}`}
                    onClick={closeCart}
                    className="h-24 w-18 shrink-0 overflow-hidden rounded-xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]"
                  >
                    <KnitImageFallback
                      categorySlug={item.variant.product.category.slug}
                      productName={item.variant.product.name}
                      colorName={item.variant.colorName}
                      colorHex={item.variant.colorHex}
                      compact
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/produk/${item.variant.product.slug}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-[var(--text-espresso)] hover:text-[var(--brand-rose)]"
                        >
                          {item.variant.product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {item.variant.colorName} &bull; {item.variant.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        aria-label={`Hapus ${item.variant.product.name}`}
                        className="rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-blush)] hover:text-[var(--status-danger-text)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-[var(--border-oatmeal)] bg-white">
                        <button
                          type="button"
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            updateCartItem(item.id, item.quantity - 1)
                          }
                          aria-label="Kurangi jumlah"
                          className="p-1.5 text-[var(--text-espresso)] disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.variant.stock}
                          onClick={() =>
                            updateCartItem(item.id, item.quantity + 1)
                          }
                          aria-label="Tambah jumlah"
                          className="p-1.5 text-[var(--text-espresso)] disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[var(--text-espresso)]">
                        {formatRupiah(item.variant.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Drawer */}
        {cartItems.length > 0 && (
          <div className="border-t border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-muted)]">Subtotal</span>
              <span className="text-lg font-bold text-[var(--text-espresso)]">
                {formatRupiah(cartSubtotal)}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/keranjang"
                onClick={closeCart}
                className="rounded-full border border-[var(--border-oatmeal)] bg-white py-2.5 text-center text-xs font-semibold text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
              >
                Lihat Keranjang
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="rounded-full bg-[var(--brand-rose)] py-2.5 text-center text-xs font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
