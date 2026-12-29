import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShopProvider } from "@/components/shop/ShopProvider";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <ShopProvider isLoggedIn={Boolean(user)}>
      <div className="flex min-h-screen flex-col bg-[var(--bg-ivory)] text-[var(--text-espresso)]">
        <Navbar
          userName={user?.name ?? null}
          userRole={user?.role ?? null}
        />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </ShopProvider>
  );
}
