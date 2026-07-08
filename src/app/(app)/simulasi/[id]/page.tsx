import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getProductById } from "@/lib/data/products";
import { summarizeProduct } from "@/lib/product-summary";
import { WhatIfPanel } from "@/components/organisms/WhatIfPanel";

export default async function SimulasiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const product = await getProductById(user.id, id);
  if (!product) notFound();

  const summary = summarizeProduct(product);
  const bp = product.businessProfile;

  return (
    <WhatIfPanel
      productId={product.id}
      materialCostPerUnit={summary.perUnit.bahan}
      otherCostPerUnit={summary.perUnit.tenaga + summary.perUnit.overhead}
      sellingPrice={summary.sellingPrice}
      baseVolume={bp?.targetPenjualanBulanan ?? 0}
      fixedCost={bp?.fixedCostBulanan ?? 0}
    />
  );
}
