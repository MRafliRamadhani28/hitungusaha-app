import { toRupiah } from "../money";

/**
 * Simulasi "Kalau…" — recompute seluruh metrik dari data produk dengan
 * dua parameter: perubahan harga bahan (±X%) dan perubahan volume (±Y%).
 *
 * Hanya porsi BAHAN dari HPP yang terpengaruh kenaikan harga bahan;
 * tenaga kerja & overhead per unit tetap. Semua derived — dipanggil
 * real-time di client tanpa round-trip server.
 */
export interface WhatIfInput {
  materialCostPerUnit: number; // porsi bahan dari HPP per unit
  otherCostPerUnit: number; // tenaga + overhead per unit
  sellingPrice: number;
  baseVolumeMonthly: number;
  fixedCostMonthly: number;
  /** Fraksi: 0.1 = +10%. Boleh negatif. */
  deltaMaterial: number;
  deltaVolume: number;
}

export interface WhatIfResult {
  hppUnit: number;
  contributionMargin: number;
  volume: number;
  netProfitMonthly: number;
  bepUnitCeil: number | null; // null bila tak akan balik modal
}

export function computeWhatIf(input: WhatIfInput): WhatIfResult {
  const materialAdj = input.materialCostPerUnit * (1 + input.deltaMaterial);
  const hppUnit = toRupiah(materialAdj + input.otherCostPerUnit);
  const contributionMargin = input.sellingPrice - hppUnit;
  const volume = Math.max(0, Math.round(input.baseVolumeMonthly * (1 + input.deltaVolume)));
  const netProfitMonthly = toRupiah(volume * contributionMargin - input.fixedCostMonthly);
  const bepUnitCeil =
    contributionMargin > 0
      ? Math.ceil(input.fixedCostMonthly / contributionMargin)
      : null;

  return { hppUnit, contributionMargin, volume, netProfitMonthly, bepUnitCeil };
}
