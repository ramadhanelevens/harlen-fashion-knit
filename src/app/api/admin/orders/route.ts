import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";

export async function GET(req: NextRequest) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim() ?? "";

  const orders = await prisma.order.findMany({
    where: status && status !== "all" ? { status } : {},
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      items: true,
      payment: true,
    },
  });

  return NextResponse.json({ orders });
}
