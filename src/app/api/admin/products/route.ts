import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminProductSchema } from "@/lib/validators/admin";

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const categoryId = searchParams.get("categoryId")?.trim() ?? "";

  const products = await prisma.product.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      variants: { orderBy: { sku: "asc" } },
      _count: { select: { reviews: true } },
    },
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." },
        { status: 400 }
      );
    }

    const existingSlug = await prisma.product.findUnique({
      where: { slug: parsed.data.slug },
    });
    if (existingSlug) {
      return NextResponse.json(
        { error: "Slug produk sudah digunakan. Gunakan slug lain." },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        ...parsed.data,
        images: {
          create: {
            url: category.imageUrl || "/images/products/placeholder-knit.svg",
            altText: parsed.data.name,
            sortOrder: 0,
            isPrimary: true,
          },
        },
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        variants: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Gagal membuat produk." },
      { status: 500 }
    );
  }
}
