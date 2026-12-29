import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminOrderUpdateSchema } from "@/lib/validators/admin";

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending_payment: ["cancelled"],
  paid: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = adminOrderUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid." },
        { status: 400 }
      );
    }

    const { status: nextStatus, trackingNumber } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        include: { items: true, payment: true },
      });

      if (!order) {
        throw new Error("NOT_FOUND:Pesanan tidak ditemukan.");
      }

      const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
      if (!allowed.includes(nextStatus)) {
        throw new Error(
          `BAD_REQUEST:Status tidak dapat diubah dari ${order.status} ke ${nextStatus}.`
        );
      }

      if (nextStatus === "shipped" && (!trackingNumber || trackingNumber.trim().length < 4)) {
        throw new Error(
          "BAD_REQUEST:Nomor resi simulasi wajib diisi (minimal 4 karakter) saat mengubah status ke Dikirim."
        );
      }

      // Jika dibatalkan oleh admin dan stok sudah dikurangi sebelumnya (paid/processing), kembalikan stok
      if (
        nextStatus === "cancelled" &&
        (order.status === "paid" || order.status === "processing")
      ) {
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
      }

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          ...(trackingNumber ? { trackingNumber: trackingNumber.trim() } : {}),
        },
        include: {
          user: { select: { name: true, email: true } },
          items: true,
          payment: true,
        },
      });
    });

    return NextResponse.json({ order: updated });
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
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
