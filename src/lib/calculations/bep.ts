import { toRupiah } from "../money";
import type { BepInput, BepResult } from "./types";

/**
 * Break Even Point.
 *   margin kontribusi = harga jual − variable cost per unit (= HPP/unit)
 *   BEP unit   = fixed cost ÷ margin kontribusi
 *   BEP rupiah = fixed cost ÷ (1 − variable cost / harga jual)
 *
 * ATURAN RELIABILITY #2: margin kontribusi <= 0 ditangani eksplisit —
 * TIDAK mengembalikan Infinity/NaN, melainkan viable: false dengan pesan
 * "usaha tidak akan balik modal pada harga ini".
 */
export function computeBep(input: BepInput): BepResult {
  const { sellingPrice, variableCostPerUnit, fixedCostMonthly } = input;
  const contributionMargin = sellingPrice - variableCostPerUnit;

  if (contributionMargin <= 0 || sellingPrice <= 0) {
    return {
      viable: false,
      contributionMargin,
      reason: "Usaha tidak akan balik modal pada harga ini.",
    };
  }

  const bepUnit = fixedCostMonthly / contributionMargin;
  const bepUnitCeil = Math.ceil(bepUnit);
  // BEP rupiah dihitung dari rasio biaya variabel (setara bepUnit × harga).
  const bepRupiah = toRupiah(
    fixedCostMonthly / (1 - variableCostPerUnit / sellingPrice),
  );

  return {
    viable: true,
    contributionMargin,
    bepUnit,
    bepUnitCeil,
    bepRupiah,
  };
}

/**
 * Laba/rugi bila terjual `units` per bulan.
 *   laba = units × margin kontribusi − fixed cost
 */
export function profitAtVolume(input: BepInput, units: number): number {
  const contributionMargin = input.sellingPrice - input.variableCostPerUnit;
  return toRupiah(units * contributionMargin - input.fixedCostMonthly);
}
