"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Store,
  TicketPercent,
  X,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { BrandLogo } from "@/components/layout/BrandLogo";

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/pesanan", label: "Pesanan", icon: ShoppingBag },
  { href: "/admin/produk", label: "Produk & Varian", icon: Package },
  { href: "/admin/kategori", label: "Kategori", icon: FolderTree },
  { href: "/admin/voucher", label: "Voucher", icon: TicketPercent },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    router.push("/masuk");
    router.refresh();
  };

  const NavContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="border-b border-[var(--border-oatmeal)] pb-4">
          <BrandLogo size="sm" />
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Admin Panel
          </p>
          <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
            {adminName}
          </p>
        </div>

        <nav className="mt-5 space-y-1.5" aria-label="Menu Admin">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--brand-rose)] text-white"
                    : "text-[var(--text-espresso)] hover:bg-[var(--surface-ballet)]/70"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[var(--border-oatmeal)] pt-4">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-espresso)] hover:bg-[var(--surface-ballet)]/70"
        >
          <Store className="h-4 w-4 text-[var(--brand-rose)]" />
          Lihat Toko
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)]"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-ivory)] text-[var(--text-espresso)]">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-oatmeal)] bg-[var(--bg-blush)]/60 lg:block">
        <div className="sticky top-0 h-screen">
          <NavContent />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar Mobile */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-oatmeal)] bg-[#FFFBF8]/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu admin"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--bg-blush)]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-editorial text-lg font-semibold">
            Admin Harlen
          </span>
          <Link
            href="/"
            className="text-xs font-semibold text-[var(--brand-rose)]"
          >
            Toko
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu admin mobile"
        >
          <div
            className="fixed inset-0 bg-[#3E2C30]/35"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-64 bg-[var(--bg-blush)] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu admin"
              className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
            <NavContent />
          </div>
        </div>
      )}
    </div>
  );
}
