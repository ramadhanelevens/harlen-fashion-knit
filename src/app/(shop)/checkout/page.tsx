import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/masuk");
  }

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });

  return <CheckoutClient initialAddresses={addresses} />;
}
