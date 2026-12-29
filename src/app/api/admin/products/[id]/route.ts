import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminProductSchema } from "@/lib/validators/admin";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Produk tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = adminProductSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.slug && parsed.data.slug !== existing.slug) {
      const slugTaken = await prisma.product.findUnique({
        where: { slug: parsed.data.slug },
      });
      if (slugTaken) {
        return NextResponse.json(
          { error: "Slug produk sudah digunakan." },
          { status: 400 }
        );
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: parsed.data,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        variants: { orderBy: { sku: "asc" } },
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { variants: { select: { id: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Produk tidak ditemukan." },
      { status: 404 }
    );
  }

  const variantIds = existing.variants.map((v) => v.id);
  const linkedOrderItems = await prisma.orderItem.count({
    where: { variantId: { in: variantIds } },
  });

  if (linkedOrderItems > 0) {
    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({
      softDeleted: true,
      product,
      message:
        "Produk memiliki riwayat transaksi sehingga dinonaktifkan agar data pesanan tetap utuh.",
    });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({
    softDeleted: false,
    message: "Produk berhasil dihapus permanen.",
  });
}
