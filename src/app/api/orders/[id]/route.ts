import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
    },
    include: {
      items: {
        include: {
          variant: {
            select: {
              productId: true,
              product: { select: { slug: true, category: { select: { slug: true } } } },
              colorHex: true,
            },
          },
        },
      },
      payment: true,
      reviews: true,
    },
  });

  if (!order || (order.userId !== auth.user.id && auth.user.role !== "admin")) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
