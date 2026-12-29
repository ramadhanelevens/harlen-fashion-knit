import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { addressSchema } from "@/lib/validators/transaction";

export async function GET() {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const addresses = await prisma.address.findMany({
    where: { userId: auth.user.id },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });

  return NextResponse.json({ addresses });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data alamat tidak valid." },
        { status: 400 }
      );
    }

    const address = await prisma.$transaction(async (tx) => {
      const existingCount = await tx.address.count({
        where: { userId: auth.user.id },
      });
      const shouldBeDefault = parsed.data.isDefault || existingCount === 0;

      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { userId: auth.user.id },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId: auth.user.id,
          recipientName: parsed.data.recipientName,
          phone: parsed.data.phone,
          province: parsed.data.province,
          city: parsed.data.city,
          district: parsed.data.district,
          postalCode: parsed.data.postalCode,
          fullAddress: parsed.data.fullAddress,
          isDefault: shouldBeDefault,
        },
      });
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error("POST /api/addresses error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan alamat." },
      { status: 500 }
    );
  }
}
