"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useShop } from "@/components/shop/ShopProvider";
import { KnitImageFallback } from "@/components/shop/KnitImageFallback";
import { formatRupiah } from "@/lib/format";

export default function KeranjangPage() {
  const {
    isLoggedIn,
    cartItems,
    cartSubtotal,
    updateCartItem,
    removeCartItem,
  } = useShop();

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-8">
          <ShoppingBag className="mx-auto h-10 w-10 text-[var(--brand-rose)]" />
          <h1 className="mt-3 font-editorial text-2xl font-semibold">
            Masuk untuk Melihat Keranjang
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Keranjang belanjamu tersimpan aman di akun Harlen Fashion.
          </p>
          <Link
            href="/masuk"
            className="mt-5 inline-block rounded-full bg-[var(--brand-rose)] px-7 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
          >
            Masuk Sekarang
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
        Belanjaanmu
      </p>
      <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
        Keranjang Belanja
      </h1>

      {cartItems.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-12 text-center">
          <p className="font-editorial text-xl font-semibold">
            Keranjang belanjamu masih kosong
          </p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Yuk temukan cardigan atau sweater favoritmu di katalog kami.
          </p>
          <Link
            href="/katalog"
            className="mt-5 inline-block rounded-full bg-[var(--brand-rose)] px-7 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
          >
            Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-2xl border border-[var(--border-oatmeal)] bg-white p-4"
              >
                <Link
                  href={`/produk/${item.variant.product.slug}`}
                  className="h-28 w-21 shrink-0 overflow-hidden rounded-xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]"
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
                        className="text-base font-semibold text-[var(--text-espresso)] hover:text-[var(--brand-rose)]"
                      >
                        {item.variant.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        Varian: {item.variant.colorName} / {item.variant.size}{" "}
                        &bull; SKU: {item.variant.sku}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                        Harga satuan: {formatRupiah(item.variant.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      aria-label="Hapus item"
                      className="rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-text)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-[var(--border-oatmeal)]">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateCartItem(item.id, item.quantity - 1)
                        }
                        aria-label="Kurangi jumlah"
                        className="p-2 disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.variant.stock}
                        onClick={() =>
                          updateCartItem(item.id, item.quantity + 1)
                        }
                        aria-label="Tambah jumlah"
                        className="p-2 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="text-base font-bold text-[var(--text-espresso)]">
                      {formatRupiah(item.variant.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/70 p-6 lg:col-span-4 lg:self-start">
            <h2 className="font-editorial text-xl font-semibold">
              Ringkasan Belanja
            </h2>
            <div className="mt-4 space-y-2 border-b border-[var(--border-oatmeal)] pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Subtotal</span>
                <span className="font-semibold">
                  {formatRupiah(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-muted)]">
                <span>Ongkos Kirim &amp; Voucher</span>
                <span>Dihitung saat checkout</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-rose)] py-3.5 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
            >
              Lanjut ke Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
