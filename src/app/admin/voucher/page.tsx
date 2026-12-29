import { prisma } from "@/lib/prisma";
import { AdminVouchersClient } from "@/components/admin/AdminVouchersClient";

export default async function AdminVoucherPage() {
  const vouchers = await prisma.voucher.findMany({
    orderBy: { validUntil: "desc" },
  });

  return (
    <AdminVouchersClient
      initialVouchers={vouchers.map((v) => ({
        ...v,
        validFrom: v.validFrom.toISOString(),
        validUntil: v.validUntil.toISOString(),
      }))}
    />
  );
}
