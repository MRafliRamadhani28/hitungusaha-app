import { toRupiah } from "../money";
import type { HppInput, HppResult } from "./types";

const sum = (items: { costPerBatch: number }[]) =>
  items.reduce((acc, it) => acc + (Number.isFinite(it.costPerBatch) ? it.costPerBatch : 0), 0);

/**
 * HPP per batch = biaya bahan baku + tenaga kerja langsung + overhead
 * teralokasi. HPP per unit = HPP per batch ÷ jumlah unit per batch.
 *
 * Edge cases:
 * - batchSize <= 0  -> diperlakukan sebagai 1 (hindari bagi nol; batch 0
 *   unit tidak masuk akal secara bisnis, jadi minimal 1).
 * - komponen negatif -> dijumlahkan apa adanya (validasi zod menolak
 *   input negatif di lapisan form/action; di sini fungsi tetap murni).
 *
 * Pembulatan: hppUnit dibulatkan ke Rupiah utuh terdekat (round half up).
 */
export function computeHpp(input: HppInput): HppResult {
  const totalBahan = sum(input.materials);
  const totalTenaga = sum(input.labor);
  const totalOverhead = sum(input.overhead);
  const hppBatch = totalBahan + totalTenaga + totalOverhead;

  const batchSize = input.batchSize >= 1 ? Math.floor(input.batchSize) : 1;
  const hppUnit = toRupiah(hppBatch / batchSize);

  return {
    totalBahan,
    totalTenaga,
    totalOverhead,
    hppBatch,
    hppUnit,
    batchSize,
  };
}

/** Persentase komposisi tiap ruas terhadap HPP batch (untuk Ruas Modal). */
export function compositionPercentages(hpp: HppResult): {
  bahan: number;
  tenaga: number;
  overhead: number;
} {
  if (hpp.hppBatch <= 0) return { bahan: 0, tenaga: 0, overhead: 0 };
  const bahan = (hpp.totalBahan / hpp.hppBatch) * 100;
  const tenaga = (hpp.totalTenaga / hpp.hppBatch) * 100;
  // Overhead sebagai sisa agar total selalu 100% (hindari galat pembulatan).
  const overhead = Math.max(0, 100 - bahan - tenaga);
  return { bahan, tenaga, overhead };
}
