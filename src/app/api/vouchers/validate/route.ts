import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { calculateVoucherDiscount } from "@/lib/services/pricing";
import { voucherValidateSchema } from "@/lib/validators/transaction";

export async function POST(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = voucherValidateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Kode voucher tidak valid." },
        { status: 400 }
      );
    }

    const code = parsed.data.code.toUpperCase();
    const voucher = await prisma.voucher.findUnique({
      where: { code },
    });

    if (!voucher) {
      return NextResponse.json(
        { error: "Kode voucher tidak ditemukan." },
        { status: 400 }
      );
    }

    const result = calculateVoucherDiscount(
      voucher,
      parsed.data.subtotal,
      parsed.data.shippingCost
    );

    if (!result.valid) {
      return NextResponse.json({ error: result.reason }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      voucher: {
        code: voucher.code,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        minPurchase: voucher.minPurchase,
        maxDiscount: voucher.maxDiscount,
      },
      discountAmount: result.discountAmount,
    });
  } catch (error) {
    console.error("POST /api/vouchers/validate error:", error);
    return NextResponse.json(
      { error: "Gagal memvalidasi kode voucher." },
      { status: 500 }
    );
  }
}
