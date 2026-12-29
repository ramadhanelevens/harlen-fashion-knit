import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";

const CATEGORY_LINKS = [
  { name: "Cardigan Rajut", slug: "cardigan-rajut" },
  { name: "Sweater & Pullover", slug: "sweater-pullover" },
  { name: "Knit Vest", slug: "knit-vest" },
  { name: "Knit Top & Camisole", slug: "knit-top-camisole" },
  { name: "Knit Skirt & Dress", slug: "knit-skirt-dress" },
  { name: "Knit Set & Accessories", slug: "knit-set-accessories" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border-oatmeal)] bg-[var(--bg-blush)] text-[var(--text-espresso)]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <BrandLogo size="lg" />
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
            Koleksi knitwear perempuan bergaya Soft Coquette &times; Korean
            Feminine. Hangat, lembut, dan dirancang nyaman untuk aktivitas
            kampus hingga akhir pekan.
          </p>
        </div>

        {/* 6 Kategori */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
            Kategori Knitwear
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
            {CATEGORY_LINKS.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/katalog?category=${cat.slug}`}
                  className="transition-colors hover:text-[var(--brand-rose)]"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Promo Mahasiswi */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
            Promo &amp; Voucher
          </h3>
          <div className="mt-3 rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] p-4">
            <p className="text-xs font-semibold text-[var(--brand-rose)]">
              VOUCHER MAHASISWI
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-[var(--text-espresso)]">
              HARLENMHS
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              Diskon 15% hingga Rp35.000 dengan minimum belanja Rp150.000.
            </p>
          </div>
        </div>

        {/* Info Simulasi UAS */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-espresso)]">
            Informasi Proyek
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
            Aplikasi ini merupakan simulasi e-commerce end-to-end untuk Tugas
            Ujian Akhir Semester (UAS) menggunakan data katalog dummy &amp;
            database SQLite lokal.
          </p>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            &copy; 2026 Harlen Fashion. Seluruh harga dalam Rupiah.
          </p>
        </div>
      </div>
    </footer>
  );
}
