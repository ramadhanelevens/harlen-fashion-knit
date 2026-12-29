import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
  });

  if (!order || order.userId !== auth.user.id) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  if (order.status !== "shipped") {
    return NextResponse.json(
      { error: "Hanya pesanan berstatus Dikirim yang dapat diselesaikan." },
      { status: 400 }
    );
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { status: "completed" },
    include: { items: true, payment: true },
  });

  return NextResponse.json({ order: updated });
}
