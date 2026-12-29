import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Ambil 4 produk pelengkap (utamakan kategori berbeda atau lainnya yang aktif)
  const relatedProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 4,
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
    },
  });

  const avgRating =
    product.reviews.length > 0
      ? Number(
          (
            product.reviews.reduce((sum, r) => sum + r.rating, 0) /
            product.reviews.length
          ).toFixed(1)
        )
      : 0;

  return (
    <ProductDetailClient
      product={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        materialCare: product.materialCare,
        basePrice: product.basePrice,
        imageUrl:
          product.images.find((i) => i.isPrimary)?.url ??
          product.images[0]?.url ??
          `/images/products/${product.slug}.jpg`,
        category: {
          name: product.category.name,
          slug: product.category.slug,
        },
        variants: product.variants,
        reviews: product.reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt.toISOString(),
          userName: r.user.name,
        })),
        avgRating,
      }}
      relatedProducts={relatedProducts}
    />
  );
}
