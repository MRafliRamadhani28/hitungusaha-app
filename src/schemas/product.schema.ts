import { z } from "zod";
import { UNIT_KEYS } from "@/lib/conversions";

/**
 * Schema produk & komponen biaya — dipakai di wizard (client) dan di
 * server action (keamanan). Semua uang integer >= 0.
 */

const rupiah = z
  .number({ error: "Isi angka." })
  .int("Harus bilangan bulat Rupiah.")
  .min(0, "Tidak boleh negatif.");

const kuantitas = z.number({ error: "Isi angka." }).min(0, "Tidak boleh negatif.");

const satuan = z.enum(UNIT_KEYS as [string, ...string[]]);

export const materialSchema = z.object({
  nama: z.string().trim().min(1, "Nama bahan belum diisi."),
  hargaBeli: rupiah,
  jumlahBeli: kuantitas.min(0.0001, "Jumlah beli harus lebih dari 0."),
  satuanBeli: satuan,
  jumlahPakai: kuantitas,
  satuanPakai: satuan,
});

export const laborSchema = z.object({
  deskripsi: z.string().trim().min(1, "Deskripsi upah belum diisi."),
  biayaPerBatch: rupiah,
});

export const overheadSchema = z.object({
  nama: z.string().trim().min(1, "Nama biaya belum diisi."),
  biayaPerBatch: rupiah,
});

export const pricingModeSchema = z.enum(["MARKUP", "MARGIN"]);

/**
 * Payload lengkap wizard -> commit produk baru.
 * pricingValue = basis points (2500 = 25%).
 */
export const productWizardSchema = z.object({
  nama: z.string().trim().min(1, "Nama produk belum diisi."),
  deskripsi: z.string().trim().optional(),
  kategori: z.string().trim().default("Kerajinan"),
  unitLabel: z.string().trim().default("pcs"),
  batchSize: z
    .number({ error: "Isi jumlah unit per batch." })
    .int()
    .min(1, "Minimal 1 unit per batch."),
  pricingMode: pricingModeSchema.default("MARGIN"),
  pricingValue: z.number().int().min(0).max(9000).default(4000),
  sellingPrice: rupiah.default(0),
  materials: z.array(materialSchema).min(1, "Tambahkan minimal satu bahan."),
  labor: z.array(laborSchema).default([]),
  overhead: z.array(overheadSchema).default([]),
  businessProfile: z
    .object({
      fixedCostBulanan: rupiah.default(0),
      targetPenjualanBulanan: z.number().int().min(0).default(0),
      totalInvestasiAwal: rupiah.default(0),
    })
    .optional(),
});

export const updatePricingSchema = z.object({
  productId: z.string().min(1),
  pricingMode: pricingModeSchema,
  pricingValue: z.number().int().min(0).max(9000),
  sellingPrice: rupiah,
});

export const updateBusinessProfileSchema = z.object({
  productId: z.string().min(1),
  fixedCostBulanan: rupiah,
  targetPenjualanBulanan: z.number().int().min(0),
  totalInvestasiAwal: rupiah,
});

export const scenarioSchema = z.object({
  productId: z.string().min(1),
  nama: z.string().trim().min(1, "Beri nama skenario."),
  deltaHargaBahanBp: z.number().int(),
  deltaVolumeBp: z.number().int(),
});

/** Envelope import/backup JSON. */
export const importSchema = z.object({
  app: z.literal("HitungUsaha").optional(),
  version: z.number().optional(),
  products: z.array(productWizardSchema).max(200, "Terlalu banyak produk dalam satu berkas."),
});
export type ImportInput = z.infer<typeof importSchema>;

export type MaterialInput = z.infer<typeof materialSchema>;
export type LaborInput = z.infer<typeof laborSchema>;
export type OverheadInput = z.infer<typeof overheadSchema>;
export type ProductWizardInput = z.infer<typeof productWizardSchema>;
export type UpdatePricingInput = z.infer<typeof updatePricingSchema>;
export type UpdateBusinessProfileInput = z.infer<typeof updateBusinessProfileSchema>;
export type ScenarioInput = z.infer<typeof scenarioSchema>;
