import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminVoucherSchema } from "@/lib/validators/admin";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.voucher.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Voucher tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = adminVoucherSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data voucher tidak valid." },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.validFrom) data.validFrom = new Date(parsed.data.validFrom);
    if (parsed.data.validUntil)
      data.validUntil = new Date(parsed.data.validUntil);

    const voucher = await prisma.voucher.update({
      where: { id },
      data,
    });

    return NextResponse.json({ voucher });
  } catch (error) {
    console.error("PATCH /api/admin/vouchers/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui voucher." },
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
  const usedInOrders = await prisma.order.count({ where: { voucherId: id } });

  if (usedInOrders > 0) {
    const voucher = await prisma.voucher.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({
      softDeleted: true,
      voucher,
      message:
        "Voucher sudah digunakan pada riwayat pesanan sehingga dinonaktifkan.",
    });
  }

  await prisma.voucher.delete({ where: { id } });
  return NextResponse.json({
    softDeleted: false,
    message: "Voucher berhasil dihapus.",
  });
}
