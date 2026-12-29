import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/services/auth-guard";
import { adminVariantSchema } from "@/lib/validators/admin";

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = adminVariantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data varian tidak valid." },
        { status: 400 }
      );
    }

    const skuExists = await prisma.productVariant.findUnique({
      where: { sku: parsed.data.sku },
    });
    if (skuExists) {
      return NextResponse.json(
        { error: "Kode SKU varian sudah terdaftar." },
        { status: 400 }
      );
    }

    const comboExists = await prisma.productVariant.findUnique({
      where: {
        productId_colorName_size: {
          productId: parsed.data.productId,
          colorName: parsed.data.colorName,
          size: parsed.data.size,
        },
      },
    });
    if (comboExists) {
      return NextResponse.json(
        { error: "Kombinasi warna dan ukuran untuk produk ini sudah ada." },
        { status: 400 }
      );
    }

    const variant = await prisma.productVariant.create({
      data: parsed.data,
    });

    return NextResponse.json({ variant }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/variants error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan varian." },
      { status: 500 }
    );
  }
}
