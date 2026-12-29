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

  try {
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { OR: [{ id }, { orderNumber: id }] },
        include: { items: true, payment: true },
      });

      if (!order || order.userId !== auth.user.id) {
        throw new Error("NOT_FOUND:Pesanan tidak ditemukan.");
      }

      if (order.status !== "pending_payment" && order.status !== "paid") {
        throw new Error(
          "BAD_REQUEST:Pesanan yang sudah diproses atau dikirim tidak dapat dibatalkan."
        );
      }

      // Kembalikan stok SKU secara atomik jika pesanan sudah berstatus paid (stok sudah berkurang)
      if (order.status === "paid") {
        for (const item of order.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }

        if (order.payment) {
          await tx.payment.update({
            where: { id: order.payment.id },
            data: { status: "refunded" },
          });
        }
      } else if (order.payment) {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: { status: "expired" },
        });
      }

      return tx.order.update({
        where: { id: order.id },
        data: { status: "cancelled" },
        include: { items: true, payment: true },
      });
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("NOT_FOUND:")) {
      return NextResponse.json(
        { error: error.message.replace("NOT_FOUND:", "") },
        { status: 404 }
      );
    }
    if (error instanceof Error && error.message.startsWith("BAD_REQUEST:")) {
      return NextResponse.json(
        { error: error.message.replace("BAD_REQUEST:", "") },
        { status: 400 }
      );
    }
    console.error("POST /api/orders/[id]/cancel error:", error);
    return NextResponse.json(
      { error: "Gagal membatalkan pesanan." },
      { status: 500 }
    );
  }
}
