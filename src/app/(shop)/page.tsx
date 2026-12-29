import Link from "next/link";
import { ArrowRight, Sparkles, Star, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/ProductCard";
import { SafeKnitPhoto } from "@/components/shop/SafeKnitPhoto";
import { formatDateID } from "@/lib/format";

export default async function HomePage() {
  const [categories, newArrivals, bestSellers, reviews] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { createdAt: "asc" },
      take: 4,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
      },
    }),
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        user: { select: { name: true } },
        product: { select: { name: true, slug: true } },
      },
    }),
  ]);

  return (
    <div>
      {/* 1. Hero Section Editorial */}
      <section className="border-b border-[var(--border-oatmeal)] bg-[var(--bg-blush)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-16">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-ballet)] px-3.5 py-1 text-xs font-semibold text-[var(--text-espresso)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-rose)]" />
              Koleksi Soft Coquette &times; Korean Knitwear
            </span>
            <h1 className="mt-4 font-editorial text-4xl font-semibold leading-tight tracking-tight text-[var(--text-espresso)] sm:text-5xl">
              Rajutan Lembut untuk Setiap Momen Manis di Kampus &amp; Akhir Pekan
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
              Temukan 28 pilihan cardigan rajut, sweater hangat, knit vest, hingga
              dress feminin dengan bahan breathable mulai dari Rp100.000.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-rose)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)]"
              >
                Jelajahi Katalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/#promo"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] px-6 py-3 text-sm font-semibold text-[var(--text-espresso)] transition-colors hover:bg-[var(--surface-ballet)]"
              >
                Klaim Voucher Mahasiswi
              </Link>
            </div>
          </div>

          {/* Visual Editorial Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]">
              <SafeKnitPhoto
                src="/images/banners/hero-1.jpg"
                alt="Koleksi Cardigan Rajut Harlen Fashion"
                categorySlug="cardigan-rajut"
                productName="Claire Ribbon Knit"
                colorName="Dusty Rose"
                colorHex="#C97B8D"
              />
            </div>
            <div className="mt-6 aspect-[3/4] overflow-hidden rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)]">
              <SafeKnitPhoto
                src="/images/banners/hero-2.jpg"
                alt="Koleksi Knitwear Hangat Harlen Fashion"
                categorySlug="knit-vest"
                productName="Haeun Bow-Tie Vest"
                colorName="Cream"
                colorHex="#F5EDE4"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Strip 6 Kategori Knitwear */}
      <section
        id="kategori"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
              Pilihan Kategori
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--text-espresso)] sm:text-3xl">
              6 Koleksi Knitwear Terkurasi
            </h2>
          </div>
          <Link
            href="/katalog"
            className="text-sm font-semibold text-[var(--brand-rose)] hover:text-[var(--brand-rose-hover)]"
          >
            Lihat Semua (28 Produk) &rarr;
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/katalog?category=${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-ivory)] transition-colors hover:border-[var(--brand-rose)]"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-[var(--bg-blush)]">
                <SafeKnitPhoto
                  src={cat.imageUrl}
                  alt={cat.name}
                  categorySlug={cat.slug}
                  productName={cat.name}
                  colorHex="#F3D8DF"
                  compact
                />
              </div>
              <div className="p-3 text-center">
                <h3 className="text-sm font-semibold text-[var(--text-espresso)] group-hover:text-[var(--brand-rose)]">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {cat._count.products} produk
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
              Baru Tiba
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--text-espresso)] sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/katalog?sort=newest"
            className="text-sm font-semibold text-[var(--brand-rose)] hover:text-[var(--brand-rose-hover)]"
          >
            Semua Produk Baru &rarr;
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Banner Promo Voucher Mahasiswi */}
      <section
        id="promo"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-6 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-ivory)] px-3 py-1 text-xs font-semibold text-[var(--brand-rose)]">
              <Tag className="h-3.5 w-3.5" />
              Promo Khusus Mahasiswi
            </span>
            <h2 className="mt-3 font-editorial text-2xl font-semibold text-[var(--text-espresso)] sm:text-3xl">
              Diskon 15% dengan Kode{" "}
              <span className="text-[var(--brand-rose)]">HARLENMHS</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
              Nikmati potongan hingga Rp35.000 untuk minimum belanja Rp150.000.
              Tersedia juga kode <strong className="text-[var(--text-espresso)]">WELCOME10</strong> (potongan Rp10.000) dan{" "}
              <strong className="text-[var(--text-espresso)]">FREESHIP</strong> (subsidi ongkir Rp15.000).
            </p>
          </div>

          <Link
            href="/katalog"
            className="shrink-0 rounded-full bg-[var(--brand-rose)] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-rose-hover)]"
          >
            Belanja Sekarang
          </Link>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
              Paling Disukai
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--text-espresso)] sm:text-3xl">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/katalog?sort=best_seller"
            className="text-sm font-semibold text-[var(--brand-rose)] hover:text-[var(--brand-rose-hover)]"
          >
            Lihat Best Sellers &rarr;
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Ulasan Pelanggan Pilihan */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
            Cerita Pelanggan
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--text-espresso)] sm:text-3xl">
            Ulasan Pembeli Terverifikasi
          </h2>
        </div>

        {reviews.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[var(--brand-rose)]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-espresso)]">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-4 border-t border-[var(--border-oatmeal)] pt-3 text-xs text-[var(--text-muted)]">
                  <p className="font-semibold text-[var(--text-espresso)]">
                    {rev.user.name}
                  </p>
                  <Link
                    href={`/produk/${rev.product.slug}`}
                    className="mt-0.5 inline-block hover:text-[var(--brand-rose)]"
                  >
                    {rev.product.name} &bull; {formatDateID(rev.createdAt)}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Belum ada ulasan tercatat.
          </p>
        )}
      </section>
    </div>
  );
}
