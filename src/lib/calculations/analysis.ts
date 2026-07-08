import { toRupiah } from "../money";
import type { AnalysisInput, AnalysisResult } from "./types";

/**
 * Analisa kelayakan usaha (bulanan).
 *
 *   margin kontribusi   = harga − HPP/unit
 *   margin kotor        = margin kontribusi ÷ harga
 *   pendapatan/bln      = volume × harga
 *   total biaya/bln     = volume × HPP/unit + fixed cost
 *   laba bersih/bln     = pendapatan − total biaya
 *   margin bersih       = laba bersih ÷ pendapatan
 *   ROI (bulanan)       = laba bersih ÷ total investasi
 *   payback (bulan)     = total investasi ÷ laba bersih bulanan
 *   R/C ratio           = pendapatan ÷ total biaya
 *
 * Semua pembagi dijaga: hasil null/0 bila penyebut <= 0 (tidak NaN).
 */
export function computeAnalysis(input: AnalysisInput): AnalysisResult {
  const { sellingPrice, hppUnit, fixedCostMonthly, targetVolumeMonthly, totalInvestment } =
    input;

  const volume = Math.max(0, targetVolumeMonthly);
  const contributionMargin = sellingPrice - hppUnit;
  const grossMarginPct = sellingPrice > 0 ? contributionMargin / sellingPrice : 0;

  const revenueMonthly = toRupiah(volume * sellingPrice);
  const totalCostMonthly = toRupiah(volume * hppUnit + fixedCostMonthly);
  const netProfitMonthly = revenueMonthly - totalCostMonthly;
  const netMarginPct = revenueMonthly > 0 ? netProfitMonthly / revenueMonthly : 0;

  const roiMonthly = totalInvestment > 0 ? netProfitMonthly / totalInvestment : null;
  const paybackMonths =
    netProfitMonthly > 0 ? totalInvestment / netProfitMonthly : null;
  const rcRatio = totalCostMonthly > 0 ? revenueMonthly / totalCostMonthly : 0;

  return {
    contributionMargin,
    grossMarginPct,
    revenueMonthly,
    totalCostMonthly,
    netProfitMonthly,
    netMarginPct,
    roiMonthly,
    paybackMonths,
    rcRatio,
  };
}
