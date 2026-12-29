import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const category = searchParams.get("category")?.trim() ?? "";
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const size = searchParams.get("size")?.trim() ?? "";
    const color = searchParams.get("color")?.trim() ?? "";
    const sort = searchParams.get("sort") ?? "newest";
    const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(48, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "28", 10) || 28));

    const where: Prisma.ProductWhereInput = {
      isActive: true,
    };

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    const minPrice = minPriceParam ? Number.parseInt(minPriceParam, 10) : NaN;
    const maxPrice = maxPriceParam ? Number.parseInt(maxPriceParam, 10) : NaN;
    if (!Number.isNaN(minPrice) || !Number.isNaN(maxPrice)) {
      where.basePrice = {};
      if (!Number.isNaN(minPrice)) where.basePrice.gte = minPrice;
      if (!Number.isNaN(maxPrice)) where.basePrice.lte = maxPrice;
    }

    if (size || color) {
      where.variants = {
        some: {
          isActive: true,
          ...(size ? { size } : {}),
          ...(color ? { colorName: color } : {}),
        },
      };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "price_asc") orderBy = { basePrice: "asc" };
    else if (sort === "price_desc") orderBy = { basePrice: "desc" };
    else if (sort === "featured" || sort === "best_seller")
      orderBy = { isFeatured: "desc" };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
          images: {
            orderBy: { sortOrder: "asc" },
          },
          variants: {
            where: { isActive: true },
            orderBy: { sku: "asc" },
          },
        },
      }),
    ]);

    return NextResponse.json({
      products,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Gagal memuat katalog produk." },
      { status: 500 }
    );
  }
}
