/**
 * Utilitas uang. ATURAN RELIABILITY #1:
 * Uang SELALU integer Rupiah (tanpa float) di database, kalkulasi, dan
 * wire format. Pembulatan eksplisit & terdokumentasi di setiap fungsi.
 */

/**
 * Bulatkan ke Rupiah utuh terdekat (round half up).
 * Dipakai sebagai gerbang terakhir sebelum menyimpan/menampilkan uang
 * yang berasal dari pembagian (mis. HPP per unit = batch ÷ jumlah unit).
 */
export function toRupiah(value: number): number {
  if (!Number.isFinite(value)) return 0;
  // Math.round membulatkan .5 ke atas untuk nilai positif — konsisten
  // dan mudah dijelaskan ke pengguna ("dibulatkan ke rupiah terdekat").
  const rounded = Math.round(value);
  return rounded === 0 ? 0 : rounded; // normalisasi -0 -> 0

}

/** Pastikan nilai uang tak pernah negatif untuk tampilan (mis. HPP). */
export function clampRupiah(value: number): number {
  return Math.max(0, toRupiah(value));
}

/**
 * Format Rupiah untuk tampilan: "Rp 1.500.000".
 * Selalu membulatkan ke rupiah utuh (uang tak pernah pecahan).
 * Nilai negatif -> "-Rp 1.500".
 */
export function formatRupiah(value: number): string {
  const v = toRupiah(value);
  const sign = v < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(v).toLocaleString("id-ID")}`;
}

/** Format tanpa nilai negatif (untuk HPP/harga yang tak boleh minus). */
export function formatRupiahClamped(value: number): string {
  return `Rp ${clampRupiah(value).toLocaleString("id-ID")}`;
}

/**
 * Parse input teks uang jadi integer Rupiah. Buang semua non-digit
 * (titik ribuan, "Rp", spasi). String kosong -> 0.
 */
export function parseRupiah(input: string): number {
  const digits = input.replace(/[^\d]/g, "");
  return digits === "" ? 0 : parseInt(digits, 10);
}

/**
 * Konversi persen <-> basis points (bp). 25.00% = 2500 bp.
 * Persentase disimpan sebagai Int bp di database (ATURAN SKEMA).
 */
export function pctToBp(pct: number): number {
  return Math.round(pct * 100);
}

export function bpToPct(bp: number): number {
  return bp / 100;
}

/** Format persen dari basis points: 2500 -> "25%". */
export function formatPctFromBp(bp: number, decimals = 0): string {
  return `${bpToPct(bp).toFixed(decimals)}%`;
}
