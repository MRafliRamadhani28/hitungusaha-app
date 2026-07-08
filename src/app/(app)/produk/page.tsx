import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getProducts } from "@/lib/data/products";
import { summarizeProduct } from "@/lib/product-summary";
import { ProductList } from "@/components/organisms/ProductList";
import { BackupControls } from "@/components/organisms/BackupControls";
import { Button } from "@/components/atoms/Button";
import type { ProductCardData } from "@/components/organisms/ProductCard";

export default async function ProdukPage() {
  const user = await requireUser();
  const products = await getProducts(user.id);
  const cards: ProductCardData[] = products.map((p) => {
    const s = summarizeProduct(p);
    return {
      id: s.id,
      nama: s.nama,
      hppUnit: s.hppUnit,
      sellingPrice: s.sellingPrice,
      profitPerUnit: s.profitPerUnit,
      marginPct: s.marginPct,
      composition: s.composition,
    };
  });

  return (
    <div className="animate-fade-up mx-auto max-w-[720px] px-5 py-[22px]">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h1 className="font-display text-[22px] font-bold">Produkmu</h1>
          <div className="mt-0.5 font-sans text-[13px] font-medium text-teks-lembut">
            {cards.length} produk tersimpan
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BackupControls />
          <Link href="/wizard">
            <Button size="md">+ Hitung produk baru</Button>
          </Link>
        </div>
      </div>

      <ProductList products={cards} />
    </div>
  );
}
