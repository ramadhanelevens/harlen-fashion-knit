import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { getFormattedCart } from "@/lib/services/cart";
import { cartItemUpdateSchema } from "@/lib/validators/transaction";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.cartItem.findUnique({
    where: { id },
    include: {
      cart: { select: { userId: true } },
      variant: { select: { stock: true } },
    },
  });

  if (!existing || existing.cart.userId !== auth.user.id) {
    return NextResponse.json(
      { error: "Item keranjang tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const parsed = cartItemUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Jumlah tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.quantity > existing.variant.stock) {
      return NextResponse.json(
        {
          error: `Jumlah melebihi stok tersedia (${existing.variant.stock} pcs).`,
        },
        { status: 400 }
      );
    }

    const item = await prisma.cartItem.update({
      where: { id },
      data: { quantity: parsed.data.quantity },
    });

    const cartData = await getFormattedCart(auth.user.id);
    return NextResponse.json({ item, subtotal: cartData.subtotal });
  } catch (error) {
    console.error("PATCH /api/cart/items/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui jumlah keranjang." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.cartItem.findUnique({
    where: { id },
    include: { cart: { select: { userId: true } } },
  });

  if (!existing || existing.cart.userId !== auth.user.id) {
    return NextResponse.json(
      { error: "Item keranjang tidak ditemukan." },
      { status: 404 }
    );
  }

  await prisma.cartItem.delete({ where: { id } });
  const cartData = await getFormattedCart(auth.user.id);

  return NextResponse.json({
    message: "Item dihapus dari keranjang.",
    subtotal: cartData.subtotal,
  });
}
