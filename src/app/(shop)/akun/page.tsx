import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AccountClient } from "@/components/shop/AccountClient";

export default async function AkunPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/masuk");
  }

  const [dbUser, addresses] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { id: true, name: true, email: true, phone: true, role: true },
    }),
    prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { id: "asc" }],
    }),
  ]);

  return <AccountClient initialUser={dbUser} initialAddresses={addresses} />;
}
