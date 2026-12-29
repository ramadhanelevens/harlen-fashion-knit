"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  Package,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useShop } from "@/components/shop/ShopProvider";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { BrandLogo } from "@/components/layout/BrandLogo";

type NavbarProps = {
  userName?: string | null;
  userRole?: string | null;
};

export function Navbar({ userName = null, userRole = null }: NavbarProps) {
  const router = useRouter();
  const { cartCount, wishlistCount, openCart } = useShop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/katalog?q=${encodeURIComponent(q)}` : "/katalog");
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { label: "New In", href: "/katalog?sort=newest" },
    { label: "Katalog", href: "/katalog" },
    { label: "Kategori", href: "/#kategori" },
    { label: "Promo", href: "/#promo" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-oatmeal)] bg-[#FFFBF8]/90 backdrop-blur-md">
        <div className="bg-[var(--bg-blush)] px-4 py-1.5 text-center text-xs text-[var(--text-espresso)]">
          Khusus Mahasiswi: Gunakan kode{" "}
          <span className="font-semibold text-[var(--brand-rose)]">
            HARLENMHS
          </span>{" "}
          untuk diskon 15% (min. Rp150.000)
        </div>

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-espresso)] hover:bg-[var(--bg-blush)] md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" aria-label="Beranda Harlen Fashion">
            <BrandLogo size="md" />
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 md:flex"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-[var(--text-espresso)] transition-colors hover:text-[var(--brand-rose)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari produk knitwear"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-espresso)] transition-colors hover:bg-[var(--bg-blush)]"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Daftar keinginan"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-espresso)] transition-colors hover:bg-[var(--bg-blush)]"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-rose)] px-1 text-[10px] font-semibold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Keranjang belanja"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-espresso)] transition-colors hover:bg-[var(--bg-blush)]"
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-rose)] px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            </button>

            {/* Menu Akun Desktop */}
            {userName ? (
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-oatmeal)] bg-white px-3.5 text-xs font-semibold text-[var(--text-espresso)] transition-colors hover:bg-[var(--bg-blush)]"
                >
                  <User className="h-4 w-4 text-[var(--brand-rose)]" />
                  <span className="max-w-24 truncate">{userName}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-2 shadow-xl">
                    <Link
                      href="/akun"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                    >
                      <User className="h-4 w-4 text-[var(--brand-rose)]" />
                      Akun Saya
                    </Link>
                    <Link
                      href="/pesanan"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                    >
                      <Package className="h-4 w-4 text-[var(--brand-rose)]" />
                      Pesanan Saya
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                    >
                      <Heart className="h-4 w-4 text-[var(--brand-rose)]" />
                      Wishlist
                    </Link>
                    {userRole === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--brand-rose)] hover:bg-[var(--bg-blush)]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-[var(--border-oatmeal)] px-3 py-2 text-xs font-medium text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
                    >
                      <LogOut className="h-4 w-4" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/masuk"
                className="hidden h-10 items-center gap-1.5 rounded-full border border-[var(--border-oatmeal)] bg-white px-4 text-xs font-semibold text-[var(--text-espresso)] transition-colors hover:bg-[var(--bg-blush)] sm:inline-flex"
              >
                <User className="h-4 w-4" />
                <span>Masuk</span>
              </Link>
            )}
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] px-4 py-3">
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-2xl items-center gap-2"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari cardigan, knit vest, atau sweater..."
                autoFocus
                className="w-full rounded-full border border-[var(--border-oatmeal)] bg-white px-4 py-2 text-sm text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-rose)] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[var(--brand-rose)] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-rose-hover)]"
              >
                Cari
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          <div
            className="fixed inset-0 bg-[#3E2C30]/35"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-[var(--bg-ivory)] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-oatmeal)] pb-4">
              <span className="font-editorial text-xl font-semibold text-[var(--text-espresso)]">
                Harlen Fashion
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-blush)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSearch} className="mt-4 flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari knitwear..."
                className="w-full rounded-full border border-[var(--border-oatmeal)] bg-white px-3.5 py-2 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
              />
            </form>

            <nav className="mt-6 flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-espresso)] hover:bg-[var(--bg-blush)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 border-t border-[var(--border-oatmeal)] pt-4">
              {userName ? (
                <div className="flex flex-col gap-1.5">
                  <p className="px-3 text-xs font-semibold text-[var(--text-muted)]">
                    Masuk sebagai {userName}
                  </p>
                  <Link
                    href="/akun"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-[var(--bg-blush)]"
                  >
                    Akun Saya
                  </Link>
                  <Link
                    href="/pesanan"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-[var(--bg-blush)]"
                  >
                    Pesanan Saya
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-[var(--bg-blush)]"
                  >
                    Wishlist
                  </Link>
                  {userRole === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-semibold text-[var(--brand-rose)] hover:bg-[var(--bg-blush)]"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl px-3 py-2 text-left text-sm font-medium text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/masuk"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-[var(--brand-rose)] py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/daftar"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-[var(--border-oatmeal)] py-2.5 text-center text-sm font-semibold text-[var(--text-espresso)]"
                  >
                    Daftar Akun
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <CartDrawer />
    </>
  );
}
