/**
 * Konversi satuan untuk bahan baku.
 * Pengguna sering membeli dalam satu satuan (mis. kg) tetapi memakai
 * dalam satuan lain (mis. gram). Semua konversi ke satuan dasar (base)
 * per dimensi, lalu rasio dipakai menghitung biaya pemakaian.
 *
 * Tidak ada dependensi React/Prisma — pure functions, mudah diuji.
 */

export type UnitDimension = "massa" | "volume" | "hitung";

export interface UnitDef {
  label: string; // label tampil (mis. "gram")
  dimension: UnitDimension;
  toBase: number; // faktor ke satuan dasar dimensi
}

/**
 * Satuan yang didukung. Base:
 *   massa  -> gram
 *   volume -> ml
 *   hitung -> pcs
 */
export const UNITS: Record<string, UnitDef> = {
  gram: { label: "gram", dimension: "massa", toBase: 1 },
  kg: { label: "kg", dimension: "massa", toBase: 1000 },
  ml: { label: "ml", dimension: "volume", toBase: 1 },
  liter: { label: "liter", dimension: "volume", toBase: 1000 },
  pcs: { label: "pcs", dimension: "hitung", toBase: 1 },
  lusin: { label: "lusin", dimension: "hitung", toBase: 12 },
  // Satuan "bebas" yang muncul di prototipe (dipakai apa adanya, rasio 1:1
  // ketika beli & pakai satuannya sama).
  meter: { label: "meter", dimension: "hitung", toBase: 1 },
  gulung: { label: "gulung", dimension: "hitung", toBase: 1 },
  set: { label: "set", dimension: "hitung", toBase: 1 },
};

export const UNIT_KEYS = Object.keys(UNITS);

/** Dua satuan bisa dikonversi bila dimensinya sama. */
export function isConvertible(fromUnit: string, toUnit: string): boolean {
  const a = UNITS[fromUnit];
  const b = UNITS[toUnit];
  return !!a && !!b && a.dimension === b.dimension;
}

/**
 * Konversi jumlah dari satu satuan ke satuan lain (dimensi sama).
 * Lempar bila tidak convertible — pemanggil wajib cek isConvertible dulu
 * atau gunakan satuan beli = satuan pakai.
 */
export function convert(qty: number, fromUnit: string, toUnit: string): number {
  const a = UNITS[fromUnit];
  const b = UNITS[toUnit];
  if (!a || !b) {
    throw new Error(`Satuan tidak dikenal: ${fromUnit} / ${toUnit}`);
  }
  if (a.dimension !== b.dimension) {
    throw new Error(
      `Satuan tak sedimensi: ${fromUnit} (${a.dimension}) ke ${toUnit} (${b.dimension})`,
    );
  }
  return (qty * a.toBase) / b.toBase;
}

/**
 * Hitung biaya per satuan-pakai berdasarkan harga beli.
 * Contoh: beli benang Rp 90.000 per 1 kg, pakai dalam gram
 *   -> harga per gram = 90.000 / (1 kg -> 1000 gram) = Rp 90/gram.
 *
 * @returns biaya per 1 unit satuan-pakai (belum dibulatkan; pembulatan
 *          dilakukan di layer money saat menyimpan/menampilkan).
 */
export function costPerUsageUnit(
  hargaBeli: number,
  jumlahBeli: number,
  satuanBeli: string,
  satuanPakai: string,
): number {
  if (jumlahBeli <= 0) return 0;
  const jumlahBeliDalamSatuanPakai = isConvertible(satuanBeli, satuanPakai)
    ? convert(jumlahBeli, satuanBeli, satuanPakai)
    : jumlahBeli; // satuan tak sedimensi -> anggap 1:1 (beli = pakai)
  if (jumlahBeliDalamSatuanPakai <= 0) return 0;
  return hargaBeli / jumlahBeliDalamSatuanPakai;
}

/**
 * Biaya pemakaian bahan untuk satu batch.
 *   biaya = costPerUsageUnit × jumlahPakai
 */
export function materialCostPerBatch(params: {
  hargaBeli: number;
  jumlahBeli: number;
  satuanBeli: string;
  jumlahPakai: number;
  satuanPakai: string;
}): number {
  const perUnit = costPerUsageUnit(
    params.hargaBeli,
    params.jumlahBeli,
    params.satuanBeli,
    params.satuanPakai,
  );
  return perUnit * Math.max(0, params.jumlahPakai);
}
