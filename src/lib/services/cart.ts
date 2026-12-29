import { prisma } from "@/lib/prisma";

export async function getOrCreateUserCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }
  return cart;
}

export async function getFormattedCart(userId: string) {
  const cart = await getOrCreateUserCart(userId);
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    orderBy: { id: "asc" },
    include: {
      variant: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              isActive: true,
              category: { select: { name: true, slug: true } },
            },
          },
        },
      },
    },
  });

  const subtotal = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );

  return { cartId: cart.id, items, subtotal };
}
