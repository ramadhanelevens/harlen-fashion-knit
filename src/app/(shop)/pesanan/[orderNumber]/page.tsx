import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderDetailClient } from "@/components/shop/OrderDetailClient";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/masuk");
  }

  const { orderNumber } = await params;
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ orderNumber }, { id: orderNumber }],
    },
    include: {
      items: {
        include: {
          variant: {
            select: {
              productId: true,
              product: { select: { slug: true } },
            },
          },
        },
      },
      payment: true,
      reviews: true,
    },
  });

  if (!order || (order.userId !== user.id && user.role !== "admin")) {
    notFound();
  }

  const parsedAddress = JSON.parse(order.shippingAddressSnapshot);
  const reviewedProductIds = new Set(order.reviews.map((r) => r.productId));

  return (
    <OrderDetailClient
      order={{
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        shippingCost: order.shippingCost,
        totalAmount: order.totalAmount,
        courierCode: order.courierCode,
        courierService: order.courierService,
        trackingNumber: order.trackingNumber,
        createdAt: order.createdAt.toISOString(),
        address: parsedAddress,
        payment: order.payment
          ? {
              method: order.payment.method,
              status: order.payment.status,
              referenceCode: order.payment.referenceCode,
            }
          : null,
        items: order.items.map((item) => ({
          id: item.id,
          productId: item.variant.productId,
          productSlug: item.variant.product.slug,
          productNameSnapshot: item.productNameSnapshot,
          variantLabelSnapshot: item.variantLabelSnapshot,
          unitPriceSnapshot: item.unitPriceSnapshot,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
          hasReviewed: reviewedProductIds.has(item.variant.productId),
        })),
      }}
    />
  );
}
