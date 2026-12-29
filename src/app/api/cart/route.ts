import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { getFormattedCart, getOrCreateUserCart } from "@/lib/services/cart";
import { cartItemAddSchema } from "@/lib/validators/transaction";

export async function GET() {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const cartData = await getFormattedCart(auth.user.id);
  return NextResponse.json(cartData);
}

export async function addCartItemHandler(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = cartItemAddSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data item tidak valid." },
        { status: 400 }
      );
    }

    const { variantId, quantity } = parsed.data;
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { isActive: true } } },
    });

    if (!variant || !variant.isActive || !variant.product.isActive) {
      return NextResponse.json(
        { error: "Varian produk tidak ditemukan atau tidak aktif." },
        { status: 404 }
      );
    }

    if (variant.stock <= 0) {
      return NextResponse.json(
        { error: "Stok varian ini sedang habis." },
        { status: 400 }
      );
    }

    const cart = await getOrCreateUserCart(auth.user.id);
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: { cartId: cart.id, variantId },
      },
    });

    const newQuantity = (existingItem?.quantity ?? 0) + quantity;
    if (newQuantity > variant.stock) {
      return NextResponse.json(
        {
          error: `Stok varian tidak mencukupi. Tersisa ${variant.stock} pcs.`,
        },
        { status: 400 }
      );
    }

    const item = existingItem
      ? await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: newQuantity },
        })
      : await prisma.cartItem.create({
          data: { cartId: cart.id, variantId, quantity: newQuantity },
        });

    const cartData = await getFormattedCart(auth.user.id);
    return NextResponse.json(
      { item, subtotal: cartData.subtotal, items: cartData.items },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST cart item error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan item ke keranjang." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return addCartItemHandler(req);
}
