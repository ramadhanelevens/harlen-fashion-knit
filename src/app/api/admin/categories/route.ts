import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminCategorySchema } from "@/lib/validators/admin";

export async function GET() {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { products: true } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = adminCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid." },
        { status: 400 }
      );
    }

    const exists = await prisma.category.findUnique({
      where: { slug: parsed.data.slug },
    });
    if (exists) {
      return NextResponse.json(
        { error: "Slug kategori sudah digunakan." },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({ data: parsed.data });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/categories error:", error);
    return NextResponse.json(
      { error: "Gagal membuat kategori." },
      { status: 500 }
    );
  }
}
