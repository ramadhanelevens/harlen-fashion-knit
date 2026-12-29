import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";

export async function GET() {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const [orders, activeProductsCount, lowStockVariants] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalAmount: true,
        createdAt: true,
      },
    }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.productVariant.findMany({
      where: { isActive: true, stock: { lte: 5 } },
      orderBy: { stock: "asc" },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
  ]);

  const paidStatuses = new Set(["paid", "processing", "shipped", "completed"]);
  const totalRevenue = orders
    .filter((o) => paidStatuses.has(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "paid").length;

  // Agregasi grafik harian berdasarkan createdAt
  const chartMap = new Map<
    string,
    { date: string; revenue: number; orders: number }
  >();
  for (const o of orders) {
    const dayKey = o.createdAt.toISOString().slice(0, 10);
    const prev = chartMap.get(dayKey) ?? { date: dayKey, revenue: 0, orders: 0 };
    prev.orders += 1;
    if (paidStatuses.has(o.status)) {
      prev.revenue += o.totalAmount;
    }
    chartMap.set(dayKey, prev);
  }

  return NextResponse.json({
    kpi: {
      totalRevenue,
      totalOrders,
      pendingOrders,
      totalProducts: activeProductsCount,
    },
    chartData: Array.from(chartMap.values()),
    lowStockVariants,
  });
}
