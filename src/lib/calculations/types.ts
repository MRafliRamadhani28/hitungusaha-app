/**
 * Tipe bersama untuk lapisan kalkulasi.
 * SEMUA nilai uang = integer Rupiah. Persentase di sini memakai FRAKSI
 * (0.4 = 40%) di dalam perhitungan; konversi ke/dari basis points
 * dilakukan di lapisan money/schema, bukan di sini.
 */

export type PricingMode = "MARKUP" | "MARGIN";

/** Satu komponen biaya bahan (sudah jadi biaya per batch, Rupiah). */
export interface MaterialInput {
  costPerBatch: number;
}

/** Ringkasan input HPP untuk satu produk. */
export interface HppInput {
  materials: { costPerBatch: number }[];
  labor: { costPerBatch: number }[];
  overhead: { costPerBatch: number }[];
  batchSize: number; // unit per batch
}

export interface HppResult {
  totalBahan: number; // per batch
  totalTenaga: number; // per batch
  totalOverhead: number; // per batch (teralokasi)
  hppBatch: number; // total per batch
  hppUnit: number; // per unit (dibulatkan ke Rupiah)
  batchSize: number; // batch efektif (>= 1)
}

export interface PricingInput {
  hppUnit: number;
  mode: PricingMode;
  /** Fraksi: 0.4 = 40%. */
  value: number;
}

export interface PricingResult {
  rawPrice: number; // harga sebelum pembulatan (Rupiah, dibulatkan utuh)
  round500: number; // dibulatkan naik ke 500
  round1000: number; // dibulatkan naik ke 1000
  psychological: number; // harga psikologis (…900)
  profitPerUnit: (price: number) => number;
}

export interface BepInput {
  sellingPrice: number;
  variableCostPerUnit: number; // = HPP per unit
  fixedCostMonthly: number;
}

export type BepResult =
  | {
      viable: true;
      contributionMargin: number; // per unit
      bepUnit: number; // unit/bulan (belum dibulatkan)
      bepUnitCeil: number; // dibulatkan naik untuk tampilan
      bepRupiah: number; // omzet minimum/bulan
    }
  | {
      viable: false;
      contributionMargin: number; // <= 0
      reason: string;
    };

export interface AnalysisInput {
  sellingPrice: number;
  hppUnit: number;
  fixedCostMonthly: number;
  targetVolumeMonthly: number;
  totalInvestment: number;
}

export interface AnalysisResult {
  contributionMargin: number; // untung per unit
  grossMarginPct: number; // fraksi: contrib / harga
  revenueMonthly: number;
  totalCostMonthly: number; // variable + fixed
  netProfitMonthly: number; // laba bersih/bulan
  netMarginPct: number; // fraksi: laba bersih / revenue
  roiMonthly: number | null; // fraksi/bulan; null bila investasi 0
  paybackMonths: number | null; // null bila laba <= 0
  rcRatio: number; // pendapatan / total biaya
}
