import { getUserId } from "@/lib/session";
import { getProducts } from "@/lib/data/products";

/**
 * Export/backup JSON seluruh data produk milik user. Route Handler
 * memverifikasi sesi & memfilter userId (data user lain tidak bocor).
 */
export async function GET() {
  const userId = await getUserId();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const products = await getProducts(userId);
  const payload = {
    app: "HitungUsaha",
    version: 1,
    exportedAt: new Date().toISOString(),
    products: products.map((p) => ({
      nama: p.nama,
      deskripsi: p.deskripsi,
      kategori: p.kategori,
      unitLabel: p.unitLabel,
      batchSize: p.batchSize,
      pricingMode: p.pricingMode,
      pricingValue: p.pricingValue,
      sellingPrice: p.sellingPrice,
      materials: p.materials.map((m) => ({
        nama: m.nama,
        hargaBeli: m.hargaBeli,
        jumlahBeli: m.jumlahBeli,
        satuanBeli: m.satuanBeli,
        jumlahPakai: m.jumlahPakai,
        satuanPakai: m.satuanPakai,
      })),
      labor: p.labor.map((l) => ({ deskripsi: l.deskripsi, biayaPerBatch: l.biayaPerBatch })),
      overhead: p.overhead.map((o) => ({ nama: o.nama, biayaPerBatch: o.biayaPerBatch })),
      businessProfile: p.businessProfile
        ? {
            fixedCostBulanan: p.businessProfile.fixedCostBulanan,
            targetPenjualanBulanan: p.businessProfile.targetPenjualanBulanan,
            totalInvestasiAwal: p.businessProfile.totalInvestasiAwal,
          }
        : null,
    })),
  };

  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="hitungusaha-backup-${date}.json"`,
    },
  });
}
