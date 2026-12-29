import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthUser } from "@/lib/services/auth-guard";
import { checkoutSchema } from "@/lib/validators/transaction";
import { getSimulatedShippingRates } from "@/lib/services/shipping";
import {
  calculateOrderTotal,
  calculateVoucherDiscount,
} from "@/lib/services/pricing";
import { generatePaymentReference } from "@/lib/services/payment";

export async function GET() {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  const orders = await prisma.order.findMany({
    where: { userId: auth.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payment: true,
    },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data checkout tidak valid." },
        { status: 400 }
      );
    }

    const { addressId, courierCode, courierService, paymentMethod, voucherCode, note } =
      parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Verifikasi alamat milik user
      const address = await tx.address.findUnique({ where: { id: addressId } });
      if (!address || address.userId !== auth.user.id) {
        throw new Error("BAD_REQUEST:Alamat pengiriman tidak ditemukan.");
      }

      // 2. Ambil keranjang & item-itemnya
      const cart = await tx.cart.findUnique({
        where: { userId: auth.user.id },
        include: {
          items: {
            include: {
              variant: {
                include: { product: true },
              },
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("BAD_REQUEST:Keranjang belanja masih kosong.");
      }

      // 3. Validasi stok & hitung subtotal di server
      let subtotal = 0;
      for (const item of cart.items) {
        if (!item.variant.isActive || !item.variant.product.isActive) {
          throw new Error(
            `BAD_REQUEST:Produk ${item.variant.product.name} sedang tidak tersedia.`
          );
        }
        if (item.variant.stock < item.quantity) {
          throw new Error(
            `BAD_REQUEST:Stok ${item.variant.product.name} (${item.variant.colorName}/${item.variant.size}) tidak mencukupi.`
          );
        }
        subtotal += item.variant.price * item.quantity;
      }

      // 4. Validasi tarif ongkir di server
      const rates = getSimulatedShippingRates(address.province);
      const selectedRate = rates.find(
        (r) => r.courierCode === courierCode && r.service === courierService
      );
      if (!selectedRate) {
        throw new Error("BAD_REQUEST:Layanan kurir pengiriman tidak valid.");
      }
      const shippingCost = selectedRate.cost;

      // 5. Validasi voucher di server (jika ada)
      let voucherId: string | null = null;
      let discountAmount = 0;
      if (voucherCode && voucherCode.trim() !== "") {
        const voucher = await tx.voucher.findUnique({
          where: { code: voucherCode.trim().toUpperCase() },
        });
        if (!voucher) {
          throw new Error("BAD_REQUEST:Kode voucher tidak ditemukan.");
        }
        const calc = calculateVoucherDiscount(voucher, subtotal, shippingCost);
        if (!calc.valid) {
          throw new Error(`BAD_REQUEST:${calc.reason}`);
        }
        voucherId = voucher.id;
        discountAmount = calc.discountAmount;
      }

      const totalAmount = calculateOrderTotal(
        subtotal,
        shippingCost,
        discountAmount
      );

      // 6. Generate nomor pesanan unik
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const rand = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `HLN-${dateStr}-${rand}`;

      const shippingAddressSnapshot = JSON.stringify({
        recipientName: address.recipientName,
        phone: address.phone,
        province: address.province,
        city: address.city,
        district: address.district,
        postalCode: address.postalCode,
        fullAddress: address.fullAddress,
        note: note ?? "",
      });

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: auth.user.id,
          voucherId,
          status: "pending_payment",
          subtotal,
          discountAmount,
          shippingCost,
          totalAmount,
          courierCode: selectedRate.courierCode,
          courierService: selectedRate.service,
          shippingAddressSnapshot,
          items: {
            create: cart.items.map((item) => ({
              variantId: item.variantId,
              productNameSnapshot: item.variant.product.name,
              variantLabelSnapshot: `${item.variant.colorName} / ${item.variant.size}`,
              unitPriceSnapshot: item.variant.price,
              quantity: item.quantity,
              lineTotal: item.variant.price * item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          method: paymentMethod,
          status: "pending",
          amount: totalAmount,
          referenceCode: generatePaymentReference(paymentMethod, orderNumber),
        },
      });

      // 7. Kosongkan keranjang belanja
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return { order, payment };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("BAD_REQUEST:")) {
      return NextResponse.json(
        { error: error.message.replace("BAD_REQUEST:", "") },
        { status: 400 }
      );
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pesanan." },
      { status: 500 }
    );
  }
}
