import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PaymentClient } from "@/components/shop/PaymentClient";

export default async function PembayaranPage({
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
    include: { payment: true },
  });

  if (!order || order.userId !== user.id || !order.payment) {
    notFound();
  }

  return (
    <PaymentClient
      order={{
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
      }}
      payment={{
        id: order.payment.id,
        method: order.payment.method,
        status: order.payment.status,
        amount: order.payment.amount,
        referenceCode: order.payment.referenceCode,
      }}
    />
  );
}
