import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { paymentSimulateSchema } from "@/lib/validators/transaction";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { orderId } = await context.params;

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = paymentSimulateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Aksi simulasi pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { OR: [{ id: orderId }, { orderNumber: orderId }] },
        include: { items: true, payment: true },
      });

      if (!order || order.userId !== auth.user.id) {
        throw new Error("NOT_FOUND:Pesanan tidak ditemukan.");
      }

      if (!order.payment) {
        throw new Error("BAD_REQUEST:Data pembayaran tidak ditemukan.");
      }

      if (order.status !== "pending_payment" || order.payment.status !== "pending") {
        throw new Error(
          "BAD_REQUEST:Pesanan ini sudah diproses atau tidak menunggu pembayaran."
        );
      }

      if (parsed.data.action === "fail") {
        const payment = await tx.payment.update({
          where: { id: order.payment.id },
          data: { status: "failed" },
        });
        return { order, payment };
      }

      // Validasi & kurangi stok tiap varian secara atomik
      for (const item of order.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
        });
        if (!variant || variant.stock < item.quantity) {
          throw new Error(
            `BAD_REQUEST:Stok ${item.productNameSnapshot} (${item.variantLabelSnapshot}) tidak mencukupi.`
          );
        }
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Naikkan usedCount voucher jika ada
      if (order.voucherId) {
        await tx.voucher.update({
          where: { id: order.voucherId },
          data: { usedCount: { increment: 1 } },
        });
      }

      const payment = await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: "paid", paidAt: new Date() },
      });

      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: { status: "paid" },
        include: { items: true, payment: true },
      });

      return { order: updatedOrder, payment };
    });

    return NextResponse.json(result);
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
    console.error("POST /api/payments/[orderId]/simulate error:", error);
    return NextResponse.json(
      { error: "Gagal mensimulasikan pembayaran." },
      { status: 500 }
    );
  }
}
