import { NextRequest, NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { getSimulatedShippingRates } from "@/lib/services/shipping";
import { shippingRatesSchema } from "@/lib/validators/transaction";

export async function POST(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = shippingRatesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Wilayah tujuan tidak valid." },
        { status: 400 }
      );
    }

    const rates = getSimulatedShippingRates(parsed.data.province);
    return NextResponse.json({ rates });
  } catch (error) {
    console.error("POST /api/shipping/rates error:", error);
    return NextResponse.json(
      { error: "Gagal menghitung ongkos kirim." },
      { status: 500 }
    );
  }
}
