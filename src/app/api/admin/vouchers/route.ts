import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminVoucherSchema } from "@/lib/validators/admin";

export async function GET() {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  const vouchers = await prisma.voucher.findMany({
    orderBy: { validUntil: "desc" },
  });

  return NextResponse.json({ vouchers });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = adminVoucherSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data voucher tidak valid." },
        { status: 400 }
      );
    }

    const exists = await prisma.voucher.findUnique({
      where: { code: parsed.data.code },
    });
    if (exists) {
      return NextResponse.json(
        { error: "Kode voucher sudah digunakan." },
        { status: 400 }
      );
    }

    const validFrom = new Date(parsed.data.validFrom);
    const validUntil = new Date(parsed.data.validUntil);
    if (Number.isNaN(validFrom.getTime()) || Number.isNaN(validUntil.getTime())) {
      return NextResponse.json(
        { error: "Format tanggal berlaku tidak valid." },
        { status: 400 }
      );
    }

    const voucher = await prisma.voucher.create({
      data: {
        code: parsed.data.code,
        discountType: parsed.data.discountType,
        discountValue: parsed.data.discountValue,
        minPurchase: parsed.data.minPurchase,
        maxDiscount: parsed.data.maxDiscount,
        quota: parsed.data.quota,
        validFrom,
        validUntil,
        isActive: parsed.data.isActive,
      },
    });

    return NextResponse.json({ voucher }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/vouchers error:", error);
    return NextResponse.json(
      { error: "Gagal membuat voucher." },
      { status: 500 }
    );
  }
}
