import { computeHpp, compositionPercentages, computePricing } from "@/lib/calculations";
import type { BahanRow, SimpleRow, PricingMode, PriceChoice } from "@/store/wizard";

/** Draft rows -> input HPP (biaya per batch per komponen). */
export function draftHpp(draft: {
  bahan: BahanRow[];
  tenaga: SimpleRow[];
  overhead: SimpleRow[];
  batch: number;
}) {
  return computeHpp({
    materials: draft.bahan.map((b) => ({ costPerBatch: (b.jumlah || 0) * (b.harga || 0) })),
    labor: draft.tenaga.map((t) => ({ costPerBatch: t.biaya || 0 })),
    overhead: draft.overhead.map((o) => ({ costPerBatch: o.biaya || 0 })),
    batchSize: draft.batch,
  });
}

export function draftComposition(draft: {
  bahan: BahanRow[];
  tenaga: SimpleRow[];
  overhead: SimpleRow[];
  batch: number;
}) {
  return compositionPercentages(draftHpp(draft));
}

/** Harga jual dari draft (butuh HPP unit + mode + pct + pilihan pembulatan). */
export function draftPricing(
  hppUnit: number,
  mode: PricingMode,
  pct: number,
  choice: PriceChoice,
) {
  const pricing = computePricing({ hppUnit, mode, value: pct / 100 });
  const priceFinal =
    choice === "mentah"
      ? pricing.rawPrice
      : choice === "r1000"
        ? pricing.round1000
        : pricing.psychological;
  return { ...pricing, priceFinal, profitFinal: priceFinal - hppUnit };
}
