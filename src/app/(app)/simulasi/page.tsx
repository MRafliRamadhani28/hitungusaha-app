import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getLatestProduct } from "@/lib/data/products";

/** /simulasi tanpa id → produk terakhir, atau ke daftar produk. */
export default async function SimulasiIndexPage() {
  const user = await requireUser();
  const latest = await getLatestProduct(user.id);
  if (latest) redirect(`/simulasi/${latest.id}`);
  redirect("/produk");
}
