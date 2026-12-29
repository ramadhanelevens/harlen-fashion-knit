import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { reviewSchema } from "@/lib/validators/transaction";

export async function POST(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data ulasan tidak valid." },
        { status: 400 }
      );
    }

    const { orderId, productId, rating, comment } = parsed.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            variant: { select: { productId: true } },
          },
        },
      },
    });

    if (!order || order.userId !== auth.user.id) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (order.status !== "completed") {
      return NextResponse.json(
        {
          error:
            "Ulasan hanya dapat dikirim setelah pesanan berstatus Selesai.",
        },
        { status: 403 }
      );
    }

    const hasProduct = order.items.some(
      (item) => item.variant.productId === productId
    );
    if (!hasProduct) {
      return NextResponse.json(
        { error: "Produk tidak termasuk dalam pesanan ini." },
        { status: 400 }
      );
    }

    const existing = await prisma.review.findUnique({
      where: {
        userId_productId_orderId: {
          userId: auth.user.id,
          productId,
          orderId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Kamu sudah mengirim ulasan untuk produk pada pesanan ini." },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: auth.user.id,
        productId,
        orderId,
        rating,
        comment,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim ulasan." },
      { status: 500 }
    );
  }
}
