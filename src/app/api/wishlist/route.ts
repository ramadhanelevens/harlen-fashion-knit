import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { wishlistToggleSchema } from "@/lib/validators/transaction";

export async function GET() {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const items = await prisma.wishlist.findMany({
    where: { userId: auth.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          category: { select: { name: true, slug: true } },
          variants: { where: { isActive: true }, orderBy: { sku: "asc" } },
        },
      },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = wishlistToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Produk tidak valid." },
        { status: 400 }
      );
    }

    const { productId } = parsed.data;
    const product = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: { userId: auth.user.id, productId },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return NextResponse.json({ wishlisted: false });
    }

    await prisma.wishlist.create({
      data: { userId: auth.user.id, productId },
    });

    return NextResponse.json({ wishlisted: true });
  } catch (error) {
    console.error("POST /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui wishlist." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  let productId = searchParams.get("productId")?.trim() ?? "";
  if (!productId) {
    try {
      const body = await req.json();
      productId = typeof body?.productId === "string" ? body.productId.trim() : "";
    } catch {
      // Abaikan jika body kosong
    }
  }

  if (!productId) {
    return NextResponse.json(
      { error: "ID produk wajib diisi." },
      { status: 400 }
    );
  }

  await prisma.wishlist.deleteMany({
    where: { userId: auth.user.id, productId },
  });

  return NextResponse.json({ wishlisted: false });
}
