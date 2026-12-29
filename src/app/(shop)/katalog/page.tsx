import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/shop/CatalogBrowser";

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;

  const [categories, products] = await Promise.all([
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
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
      },
    }),
  ]);

  return (
    <CatalogBrowser
      initialProducts={products}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        productCount: c._count.products,
      }))}
      initialQuery={params.q ?? ""}
      initialCategory={params.category ?? ""}
      initialSort={params.sort ?? "newest"}
    />
  );
}
