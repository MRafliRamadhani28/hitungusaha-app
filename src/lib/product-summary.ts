import { computeHpp, compositionPercentages } from "@/lib/calculations";
import { actualMargin } from "@/lib/calculations/pricing";

/** Bentuk produk minimal untuk ringkasan (dari Prisma include). */
export interface ProductWithCosts {
  id: string;
  nama: string;
  batchSize: number;
  sellingPrice: number;
  materials: { nama: string; costPerBatch: number }[];
  labor: { deskripsi: string; biayaPerBatch: number }[];
  overhead: { nama: string; biayaPerBatch: number }[];
}

export interface ProductSummary {
  id: string;
  nama: string;
  hppUnit: number;
  sellingPrice: number;
  profitPerUnit: number;
  marginPct: number; // 0-100
  composition: { bahan: number; tenaga: number; overhead: number };
  perUnit: {
    bahan: number;
    tenaga: number;
    overhead: number;
  };
}

/** Ringkasan HPP/harga/margin/komposisi dari data produk (server-side). */
export function summarizeProduct(p: ProductWithCosts): ProductSummary {
  const hpp = computeHpp({
    materials: p.materials.map((m) => ({ costPerBatch: m.costPerBatch })),
    labor: p.labor.map((l) => ({ costPerBatch: l.biayaPerBatch })),
    overhead: p.overhead.map((o) => ({ costPerBatch: o.biayaPerBatch })),
    batchSize: p.batchSize,
  });
  const composition = compositionPercentages(hpp);
  const marginPct = actualMargin(p.sellingPrice, hpp.hppUnit) * 100;

  return {
    id: p.id,
    nama: p.nama,
    hppUnit: hpp.hppUnit,
    sellingPrice: p.sellingPrice,
    profitPerUnit: p.sellingPrice - hpp.hppUnit,
    marginPct,
    composition,
    perUnit: {
      bahan: hpp.totalBahan / hpp.batchSize,
      tenaga: hpp.totalTenaga / hpp.batchSize,
      overhead: hpp.totalOverhead / hpp.batchSize,
    },
  };
}
