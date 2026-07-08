import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getProductById } from "@/lib/data/products";
import { summarizeProduct } from "@/lib/product-summary";
import { DashboardBEP } from "@/components/organisms/DashboardBEP";

export default async function DasborPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const product = await getProductById(user.id, id);
  if (!product) notFound();

  const summary = summarizeProduct(product);
  const bp = product.businessProfile;

  return (
    <DashboardBEP
      productId={product.id}
      nama={summary.nama}
      hppUnit={summary.hppUnit}
      sellingPrice={summary.sellingPrice}
      initialFixed={bp?.fixedCostBulanan ?? 0}
      initialVolume={bp?.targetPenjualanBulanan ?? 0}
      initialModal={bp?.totalInvestasiAwal ?? 0}
    />
  );
}
