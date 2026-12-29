import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/ProductCard";

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/masuk");
  }

  const wishlistItems = await prisma.wishlist.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--border-oatmeal)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-rose)]">
          Favoritmu
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[var(--text-espresso)]">
          Wishlist Saya ({wishlistItems.length})
        </h1>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-[var(--border-oatmeal)] bg-[var(--bg-blush)] px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--brand-rose)]">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-editorial text-xl font-semibold text-[var(--text-espresso)]">
            Wishlist masih kosong
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)]">
            Klik ikon hati pada produk knitwear yang kamu suka agar tersimpan di
            sini.
          </p>
          <Link
            href="/katalog"
            className="mt-5 rounded-full bg-[var(--brand-rose)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-rose-hover)]"
          >
            Jelajahi Katalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">
          {wishlistItems.map((item) => (
            <ProductCard key={item.id} product={item.product} />
          ))}
        </div>
      )}
    </div>
  );
}
