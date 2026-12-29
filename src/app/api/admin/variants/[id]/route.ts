import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminVariantSchema } from "@/lib/validators/admin";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.productVariant.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Varian tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = adminVariantSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data varian tidak valid." },
        { status: 400 }
      );
    }

    const variant = await prisma.productVariant.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ variant });
  } catch (error) {
    console.error("PATCH /api/admin/variants/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui varian." },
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
  const linkedOrders = await prisma.orderItem.count({
    where: { variantId: id },
  });

  if (linkedOrders > 0) {
    const variant = await prisma.productVariant.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({
      softDeleted: true,
      variant,
      message:
        "Varian terkait riwayat pesanan sehingga dinonaktifkan.",
    });
  }

  await prisma.productVariant.delete({ where: { id } });
  return NextResponse.json({
    softDeleted: false,
    message: "Varian berhasil dihapus.",
  });
}
