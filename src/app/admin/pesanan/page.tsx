import { prisma } from "@/lib/prisma";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export default async function AdminPesananPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      items: true,
      payment: true,
    },
  });

  return (
    <AdminOrdersClient
      initialOrders={orders.map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}
