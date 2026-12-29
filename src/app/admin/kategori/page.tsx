import { prisma } from "@/lib/prisma";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export default async function AdminKategoriPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return <AdminCategoriesClient initialCategories={categories} />;
}
