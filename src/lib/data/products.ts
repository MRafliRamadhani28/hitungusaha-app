import "server-only";
import { db } from "@/lib/db";

/**
 * Data Access Layer produk. SEMUA query difilter userId (ATURAN #4:
 * data user A tidak boleh bocor ke user B).
 */

const costInclude = {
  materials: { orderBy: { urutan: "asc" } },
  labor: { orderBy: { urutan: "asc" } },
  overhead: { orderBy: { urutan: "asc" } },
  businessProfile: true,
} as const;

export async function getProducts(userId: string) {
  return db.product.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: costInclude,
  });
}

export async function getProductCount(userId: string) {
  return db.product.count({ where: { userId } });
}

export async function getLatestProduct(userId: string) {
  return db.product.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: costInclude,
  });
}

/** Ambil produk milik user (ownership dicek via where userId). */
export async function getProductById(userId: string, productId: string) {
  return db.product.findFirst({
    where: { id: productId, userId },
    include: costInclude,
  });
}

export type ProductFull = NonNullable<Awaited<ReturnType<typeof getProductById>>>;
