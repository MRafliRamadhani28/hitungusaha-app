import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getLatestProduct } from "@/lib/data/products";

/** /dasbor tanpa id → buka produk terakhir, atau ke daftar produk. */
export default async function DasborIndexPage() {
  const user = await requireUser();
  const latest = await getLatestProduct(user.id);
  if (latest) redirect(`/dasbor/${latest.id}`);
  redirect("/produk");
}
