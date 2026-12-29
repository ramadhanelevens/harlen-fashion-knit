"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck, Sparkles, User } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { BrandLogo } from "@/components/layout/BrandLogo";

export default function MasukPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"customer" | "admin" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn.email({
        email: email.trim(),
        password,
      });

      if (res.error) {
        setError("Email atau kata sandi salah. Silakan periksa kembali.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server autentikasi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (
    role: "customer" | "admin",
    demoEmail: string,
    demoPass: string,
    redirectTo: string
  ) => {
    setError(null);
    setDemoLoading(role);

    try {
      const res = await signIn.email({
        email: demoEmail,
        password: demoPass,
      });

      if (res.error) {
        setError("Gagal masuk dengan akun demo. Pastikan seed database aktif.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server autentikasi. Silakan coba lagi.");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <BrandLogo size="md" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Selamat Datang Kembali
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            Masuk ke Harlen
          </h1>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Masuk untuk mengelola keranjang, wishlist, dan pesananmu.
          </p>
        </div>

        {/* Mode Simulasi UAS: Demo Login 1-Klik */}
        <div className="mt-6 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-semibold text-[var(--text-espresso)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-rose)]" />
              Mode Simulasi UAS (Demo Login 1-Klik)
            </p>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Khusus demo lokal UAS. Akun dapat di-logout kapan saja dari menu
            profil.
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() =>
                handleQuickDemoLogin(
                  "customer",
                  "naya@harlen.id",
                  "Password123!",
                  "/"
                )
              }
              className="flex flex-col items-start rounded-xl border border-[var(--border-oatmeal)] bg-white p-3 text-left transition-colors hover:border-[var(--brand-rose)] hover:bg-[var(--bg-ivory)] disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-espresso)]">
                <User className="h-3.5 w-3.5 text-[var(--brand-rose)]" />
                {demoLoading === "customer"
                  ? "Masuk..."
                  : "Demo Customer (Naya)"}
              </span>
              <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                naya@harlen.id
              </span>
            </button>

            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() =>
                handleQuickDemoLogin(
                  "admin",
                  "admin@harlen.id",
                  "Admin123!",
                  "/admin"
                )
              }
              className="flex flex-col items-start rounded-xl border border-[var(--border-oatmeal)] bg-white p-3 text-left transition-colors hover:border-[var(--brand-rose)] hover:bg-[var(--bg-ivory)] disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-espresso)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-rose)]" />
                {demoLoading === "admin"
                  ? "Masuk..."
                  : "Demo Admin (Harlen)"}
              </span>
              <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                admin@harlen.id
              </span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--status-danger-text)]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-[var(--text-espresso)]"
            >
              Alamat Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-4 py-2.5 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-[var(--text-espresso)]"
            >
              Kata Sandi
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-4 py-2.5 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-rose)] py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
          Belum punya akun?{" "}
          <Link
            href="/daftar"
            className="font-semibold text-[var(--brand-rose)] hover:underline"
          >
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
