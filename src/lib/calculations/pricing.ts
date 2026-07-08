import { toRupiah } from "../money";
import type { PricingInput, PricingResult } from "./types";

/**
 * Batas margin agar penyebut (1 − margin) tidak mendekati nol.
 * Margin >= 100% secara matematis tak terhingga; kami batasi 90% dan
 * dokumentasikan — UI juga membatasi slider maksimum.
 */
const MAX_MARGIN = 0.9;

/**
 * Harga jual mentah dari HPP:
 *   Markup: harga = HPP × (1 + markup)
 *   Margin: harga = HPP ÷ (1 − margin)
 *
 * Pembulatan: rawPrice dibulatkan ke Rupiah utuh terdekat.
 */
export function rawSellingPrice(input: PricingInput): number {
  const { hppUnit, mode, value } = input;
  if (mode === "MARKUP") {
    return toRupiah(hppUnit * (1 + value));
  }
  const margin = Math.min(MAX_MARGIN, Math.max(0, value));
  return toRupiah(hppUnit / (1 - margin));
}

/** Bulatkan NAIK ke kelipatan tertentu (harga jual dibulatkan ke atas). */
function roundUpTo(value: number, step: number): number {
  if (step <= 0) return toRupiah(value);
  return Math.ceil(value / step) * step;
}

/**
 * Harga psikologis: berakhiran 900 ("terasa lebih murah").
 * Ambil kelipatan 1000 di bawah harga bulat, kurangi 100 -> …900.
 * Jika hasilnya di bawah harga mentah (kurang menutup), naik satu ribuan.
 */
export function psychologicalPrice(rawPrice: number): number {
  const r1000 = roundUpTo(rawPrice, 1000);
  let psych = r1000 - 100;
  if (psych < rawPrice) psych = r1000 + 900;
  return psych;
}

/** Semua opsi harga sekaligus + helper untung per unit. */
export function computePricing(input: PricingInput): PricingResult {
  const rawPrice = rawSellingPrice(input);
  return {
    rawPrice,
    round500: roundUpTo(rawPrice, 500),
    round1000: roundUpTo(rawPrice, 1000),
    psychological: psychologicalPrice(rawPrice),
    profitPerUnit: (price: number) => price - input.hppUnit,
  };
}

/** Margin aktual (fraksi) dari harga final: (harga − HPP) / harga. */
export function actualMargin(price: number, hppUnit: number): number {
  if (price <= 0) return 0;
  return (price - hppUnit) / price;
}

/** Markup aktual (fraksi) dari harga final: (harga − HPP) / HPP. */
export function actualMarkup(price: number, hppUnit: number): number {
  if (hppUnit <= 0) return 0;
  return (price - hppUnit) / hppUnit;
}
