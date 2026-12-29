"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { BrandLogo } from "@/components/layout/BrandLogo";

export default function DaftarPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    const res = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (res.error) {
      setError(
        res.error.message?.toLowerCase().includes("exist")
          ? "Email ini sudah terdaftar. Silakan masuk."
          : "Pendaftaran gagal. Pastikan email valid dan sandi minimal 8 karakter."
      );
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <BrandLogo size="md" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Bergabung Bersama Kami
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
            Daftar Akun Baru
          </h1>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Nikmati voucher khusus mahasiswi dan simpan alamat pengirimanmu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-xs font-medium text-[var(--status-danger-text)]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="name"
              className="block text-xs font-semibold text-[var(--text-espresso)]"
            >
              Nama Lengkap
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Naya Putri"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-4 py-2.5 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
            />
          </div>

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

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-semibold text-[var(--text-espresso)]"
            >
              Konfirmasi Kata Sandi
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-oatmeal)] bg-white px-4 py-2.5 text-sm focus:border-[var(--brand-rose)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-rose)] py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
          Sudah punya akun?{" "}
          <Link
            href="/masuk"
            className="font-semibold text-[var(--brand-rose)] hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
