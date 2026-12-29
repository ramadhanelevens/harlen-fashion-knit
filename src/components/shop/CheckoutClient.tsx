"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Tag,
  Truck,
  ShoppingBag,
} from "lucide-react";
import { useShop } from "@/components/shop/ShopProvider";
import { formatRupiah } from "@/lib/format";
import type { ShippingRateOption } from "@/lib/services/shipping";

type AddressItem = {
  id: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
};

const PAYMENT_METHODS = [
  { id: "qris", label: "QRIS (Semua E-Wallet & Mobile Banking)", badge: "Instan" },
  { id: "va_bca", label: "Virtual Account BCA", badge: "Otomatis" },
  { id: "va_bri", label: "Virtual Account BRI", badge: "Otomatis" },
  { id: "ewallet_gopay", label: "GoPay E-Wallet", badge: "Instan" },
  { id: "cod", label: "Bayar di Tempat (COD)", badge: "Kurir" },
] as const;

export function CheckoutClient({
  initialAddresses,
}: {
  initialAddresses: AddressItem[];
}) {
  const router = useRouter();
  const { cartItems, cartSubtotal, refreshCart } = useShop();

  const [addresses] = useState<AddressItem[]>(initialAddresses);
  const defaultAddr =
    addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr?.id ?? ""
  );

  const [rates, setRates] = useState<ShippingRateOption[]>([]);
  const [selectedRateKey, setSelectedRateKey] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("qris");

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [voucherFeedback, setVoucherFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? null;

  useEffect(() => {
    if (!selectedAddress) {
      setRates([]);
      setSelectedRateKey("");
      return;
    }
    let active = true;
    fetch("/api/shipping/rates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        province: selectedAddress.province,
        city: selectedAddress.city,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const list: ShippingRateOption[] = data.rates ?? [];
        setRates(list);
        if (list.length > 0) {
          setSelectedRateKey(`${list[0].courierCode}:${list[0].service}`);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedAddress]);

  const selectedRate =
    rates.find((r) => `${r.courierCode}:${r.service}` === selectedRateKey) ??
    null;
  const shippingCost = selectedRate?.cost ?? 0;
  const discountAmount = appliedVoucher?.discountAmount ?? 0;
  const finalTotal = Math.max(0, cartSubtotal + shippingCost - discountAmount);

  const handleApplyVoucher = async () => {
    if (!voucherInput.trim()) return;
    setVoucherFeedback(null);
    const res = await fetch("/api/vouchers/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: voucherInput.trim(),
        subtotal: cartSubtotal,
        shippingCost,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedVoucher(null);
      setVoucherFeedback({
        ok: false,
        message: data.error ?? "Voucher tidak valid.",
      });
      return;
    }
    setAppliedVoucher({
      code: data.voucher.code,
      discountAmount: data.discountAmount,
    });
    setVoucherFeedback({
      ok: true,
      message: `Voucher ${data.voucher.code} berhasil diterapkan (-${formatRupiah(data.discountAmount)}).`,
    });
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId || !selectedRate) {
      setError("Pilih alamat pengiriman dan layanan kurir terlebih dahulu.");
      return;
    }
    setError(null);
    setSubmitting(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addressId: selectedAddressId,
        courierCode: selectedRate.courierCode,
        courierService: selectedRate.service,
        paymentMethod,
        voucherCode: appliedVoucher?.code ?? "",
        note,
      }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error ?? "Gagal membuat pesanan.");
      return;
    }

    await refreshCart();
    router.push(`/pembayaran/${data.order.orderNumber}`);
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-8">
          <ShoppingBag className="mx-auto h-10 w-10 text-[var(--brand-rose)]" />
          <h1 className="mt-3 font-editorial text-2xl font-semibold">
            Keranjang Belanja Kosong
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Tambahkan produk terlebih dahulu sebelum melakukan checkout.
          </p>
          <Link
            href="/katalog"
            className="mt-5 inline-block rounded-full bg-[var(--brand-rose)] px-7 py-3 text-sm font-semibold text-white"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
        Langkah Terakhir
      </p>
      <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
        Checkout Pesanan
      </h1>

      {error && (
        <div className="mt-4 rounded-2xl bg-[var(--status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--status-danger-text)]">
          {error}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Kolom Kiri */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Alamat Pengiriman */}
          <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[var(--brand-rose)]" />
                <h2 className="font-editorial text-xl font-semibold">
                  Alamat Pengiriman
                </h2>
              </div>
              <Link
                href="/akun"
                className="text-xs font-semibold text-[var(--brand-rose)] hover:underline"
              >
                Kelola Alamat
              </Link>
            </div>

            {addresses.length === 0 ? (
              <div className="mt-4 rounded-2xl bg-[var(--bg-blush)] p-4 text-xs">
                <p className="text-[var(--text-espresso)]">
                  Kamu belum memiliki alamat pengiriman tersimpan.
                </p>
                <Link
                  href="/akun"
                  className="mt-2 inline-block font-semibold text-[var(--brand-rose)] underline"
                >
                  Tambah Alamat di Halaman Akun &rarr;
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                      selectedAddressId === addr.id
                        ? "border-[var(--brand-rose)] bg-[var(--bg-blush)]/40"
                        : "border-[var(--border-oatmeal)] hover:bg-[var(--bg-blush)]/20"
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressId"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[var(--text-espresso)]">
                        {addr.recipientName} ({addr.phone})
                      </p>
                      <p className="mt-1 text-[var(--text-muted)]">
                        {addr.fullAddress}, Kec. {addr.district}, {addr.city},{" "}
                        {addr.province} {addr.postalCode}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* 2. Pilih Kurir Pengiriman */}
          <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-[var(--brand-rose)]" />
              <h2 className="font-editorial text-xl font-semibold">
                Kurir Pengiriman
              </h2>
            </div>

            <div className="mt-4 space-y-2.5">
              {rates.map((rate) => {
                const key = `${rate.courierCode}:${rate.service}`;
                return (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-xs ${
                      selectedRateKey === key
                        ? "border-[var(--brand-rose)] bg-[var(--bg-blush)]/40"
                        : "border-[var(--border-oatmeal)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="courier"
                        checked={selectedRateKey === key}
                        onChange={() => setSelectedRateKey(key)}
                      />
                      <div>
                        <p className="font-semibold text-[var(--text-espresso)]">
                          {rate.courierName} &mdash; {rate.service}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Estimasi {rate.etd}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-[var(--text-espresso)]">
                      {formatRupiah(rate.cost)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Metode Pembayaran */}
          <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[var(--brand-rose)]" />
              <h2 className="font-editorial text-xl font-semibold">
                Metode Pembayaran (Simulasi)
              </h2>
            </div>

            <div className="mt-4 space-y-2.5">
              {PAYMENT_METHODS.map((pm) => (
                <label
                  key={pm.id}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 text-xs ${
                    paymentMethod === pm.id
                      ? "border-[var(--brand-rose)] bg-[var(--bg-blush)]/40"
                      : "border-[var(--border-oatmeal)]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                    />
                    <span className="font-semibold text-[var(--text-espresso)]">
                      {pm.label}
                    </span>
                  </div>
                  <span className="rounded-full bg-[var(--surface-ballet)] px-2.5 py-0.5 text-[10px] font-semibold">
                    {pm.badge}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Catatan */}
          <section className="rounded-3xl border border-[var(--border-oatmeal)] bg-white p-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
              Catatan untuk Penjual (Opsional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Bungkus rapi untuk kado ya kak..."
              className="mt-2 w-full rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] px-4 py-2.5 text-xs focus:border-[var(--brand-rose)] focus:outline-none"
            />
          </section>
        </div>

        {/* Kolom Kanan: Ringkasan & Voucher */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/70 p-6">
            <h2 className="font-editorial text-xl font-semibold">
              Ringkasan Pesanan
            </h2>

            <ul className="mt-4 divide-y divide-[var(--border-oatmeal)] text-xs">
              {cartItems.map((item) => (
                <li key={item.id} className="flex justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-semibold text-[var(--text-espresso)]">
                      {item.variant.product.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {item.variant.colorName} / {item.variant.size} &times;{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatRupiah(item.variant.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Kode Voucher */}
            <div className="mt-4 border-t border-[var(--border-oatmeal)] pt-4">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-espresso)]">
                <Tag className="h-3.5 w-3.5 text-[var(--brand-rose)]" />
                Kode Voucher (HARLENMHS / WELCOME10 / FREESHIP)
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Masukkan kode..."
                  className="flex-1 rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-xs uppercase focus:border-[var(--brand-rose)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="rounded-full bg-[var(--text-espresso)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Pakai
                </button>
              </div>
              {voucherFeedback && (
                <p
                  className={`mt-2 flex items-center gap-1 text-xs ${
                    voucherFeedback.ok
                      ? "text-[var(--status-success-text)]"
                      : "text-[var(--status-danger-text)]"
                  }`}
                >
                  {voucherFeedback.ok && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {voucherFeedback.message}
                </p>
              )}
            </div>

            {/* Rincian Harga */}
            <div className="mt-4 space-y-2 border-t border-[var(--border-oatmeal)] pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Subtotal Produk</span>
                <span>{formatRupiah(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Ongkos Kirim</span>
                <span>{formatRupiah(shippingCost)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[var(--status-success-text)]">
                  <span>Diskon Voucher</span>
                  <span>-{formatRupiah(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[var(--border-oatmeal)] pt-3 text-base font-bold">
                <span>Total Tagihan</span>
                <span className="text-[var(--brand-rose)]">
                  {formatRupiah(finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting || !selectedAddressId || !selectedRate}
              onClick={handlePlaceOrder}
              className="mt-6 w-full rounded-full bg-[var(--brand-rose)] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Membuat Pesanan..." : "Buat Pesanan"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
