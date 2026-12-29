import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/masuk");
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-ivory)] p-6 text-[var(--text-espresso)]">
        <div className="max-w-md rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--status-danger-bg)] text-[var(--status-danger-text)]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-editorial text-2xl font-semibold">
            Akses Ditolak (403)
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Halaman ini khusus untuk administrator Harlen Fashion. Akunmu saat
            ini terdaftar sebagai <strong className="text-[var(--text-espresso)]">{user.role}</strong>.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-[var(--brand-rose)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return <AdminShell adminName={user.name}>{children}</AdminShell>;
}
