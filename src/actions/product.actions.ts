"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { ok, fail, type ActionResult } from "@/lib/action-result";
import {
  productWizardSchema,
  updatePricingSchema,
  updateBusinessProfileSchema,
  importSchema,
} from "@/schemas/product.schema";
import { materialCostPerBatch } from "@/lib/conversions";

/**
 * Commit produk baru dari wizard — SATU transaksi (produk + seluruh
 * komponen biaya + business profile default). Validasi zod di server +
 * verifikasi sesi. costPerBatch dihitung ulang di server (jangan percaya
 * client).
 */
export async function createProduct(input: unknown): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const parsed = productWizardSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors as Record<string, string[]>;
    return fail("Data produk belum lengkap. Periksa kembali.", fieldErrors);
  }
  const p = parsed.data;

  try {
    const product = await db.$transaction(async (tx) => {
      return tx.product.create({
        data: {
          userId,
          nama: p.nama,
          deskripsi: p.deskripsi ?? null,
          kategori: p.kategori,
          unitLabel: p.unitLabel,
          batchSize: p.batchSize,
          pricingMode: p.pricingMode,
          pricingValue: p.pricingValue,
          sellingPrice: p.sellingPrice,
          materials: {
            create: p.materials.map((m, i) => ({
              nama: m.nama,
              hargaBeli: m.hargaBeli,
              jumlahBeli: m.jumlahBeli,
              satuanBeli: m.satuanBeli,
              jumlahPakai: m.jumlahPakai,
              satuanPakai: m.satuanPakai,
              costPerBatch: Math.round(
                materialCostPerBatch({
                  hargaBeli: m.hargaBeli,
                  jumlahBeli: m.jumlahBeli,
                  satuanBeli: m.satuanBeli,
                  jumlahPakai: m.jumlahPakai,
                  satuanPakai: m.satuanPakai,
                }),
              ),
              urutan: i,
            })),
          },
          labor: {
            create: p.labor.map((l, i) => ({
              deskripsi: l.deskripsi,
              biayaPerBatch: l.biayaPerBatch,
              urutan: i,
            })),
          },
          overhead: {
            create: p.overhead.map((o, i) => ({
              nama: o.nama,
              biayaPerBatch: o.biayaPerBatch,
              urutan: i,
            })),
          },
          businessProfile: {
            create: {
              fixedCostBulanan: p.businessProfile?.fixedCostBulanan ?? 0,
              targetPenjualanBulanan: p.businessProfile?.targetPenjualanBulanan ?? 0,
              totalInvestasiAwal: p.businessProfile?.totalInvestasiAwal ?? 0,
            },
          },
        },
      });
    });

    revalidatePath("/produk");
    revalidatePath("/beranda");
    return ok({ id: product.id });
  } catch {
    return fail("Gagal menyimpan produk. Coba lagi sebentar.");
  }
}

/** Import/restore produk dari backup JSON — satu transaksi. */
export async function importData(input: unknown): Promise<ActionResult<{ count: number }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const parsed = importSchema.safeParse(input);
  if (!parsed.success) return fail("Berkas backup tidak valid atau rusak.");
  const { products } = parsed.data;
  if (products.length === 0) return fail("Tidak ada produk di berkas ini.");

  try {
    await db.$transaction(async (tx) => {
      for (const p of products) {
        await tx.product.create({
          data: {
            userId,
            nama: p.nama,
            deskripsi: p.deskripsi ?? null,
            kategori: p.kategori,
            unitLabel: p.unitLabel,
            batchSize: p.batchSize,
            pricingMode: p.pricingMode,
            pricingValue: p.pricingValue,
            sellingPrice: p.sellingPrice,
            materials: {
              create: p.materials.map((m, i) => ({
                nama: m.nama,
                hargaBeli: m.hargaBeli,
                jumlahBeli: m.jumlahBeli,
                satuanBeli: m.satuanBeli,
                jumlahPakai: m.jumlahPakai,
                satuanPakai: m.satuanPakai,
                costPerBatch: Math.round(
                  materialCostPerBatch({
                    hargaBeli: m.hargaBeli,
                    jumlahBeli: m.jumlahBeli,
                    satuanBeli: m.satuanBeli,
                    jumlahPakai: m.jumlahPakai,
                    satuanPakai: m.satuanPakai,
                  }),
                ),
                urutan: i,
              })),
            },
            labor: { create: p.labor.map((l, i) => ({ deskripsi: l.deskripsi, biayaPerBatch: l.biayaPerBatch, urutan: i })) },
            overhead: { create: p.overhead.map((o, i) => ({ nama: o.nama, biayaPerBatch: o.biayaPerBatch, urutan: i })) },
            businessProfile: {
              create: {
                fixedCostBulanan: p.businessProfile?.fixedCostBulanan ?? 0,
                targetPenjualanBulanan: p.businessProfile?.targetPenjualanBulanan ?? 0,
                totalInvestasiAwal: p.businessProfile?.totalInvestasiAwal ?? 0,
              },
            },
          },
        });
      }
    });
    revalidatePath("/produk");
    revalidatePath("/beranda");
    return ok({ count: products.length });
  } catch {
    return fail("Gagal mengimpor data. Coba lagi.");
  }
}

/** Update harga jual + mode/nilai pricing. Verifikasi kepemilikan. */
export async function updatePricing(input: unknown): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const parsed = updatePricingSchema.safeParse(input);
  if (!parsed.success) return fail("Data harga tidak valid.");
  const { productId, pricingMode, pricingValue, sellingPrice } = parsed.data;

  const owned = await db.product.findFirst({ where: { id: productId, userId }, select: { id: true } });
  if (!owned) return fail("Produk tidak ditemukan.");

  await db.product.update({
    where: { id: productId },
    data: { pricingMode, pricingValue, sellingPrice },
  });
  revalidatePath(`/dasbor/${productId}`);
  revalidatePath("/produk");
  return ok({ id: productId });
}

/** Update BusinessProfile (fixed cost, target volume, investasi). */
export async function updateBusinessProfile(input: unknown): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const parsed = updateBusinessProfileSchema.safeParse(input);
  if (!parsed.success) return fail("Data analisa tidak valid.");
  const { productId, fixedCostBulanan, targetPenjualanBulanan, totalInvestasiAwal } = parsed.data;

  const owned = await db.product.findFirst({ where: { id: productId, userId }, select: { id: true } });
  if (!owned) return fail("Produk tidak ditemukan.");

  await db.businessProfile.upsert({
    where: { productId },
    update: { fixedCostBulanan, targetPenjualanBulanan, totalInvestasiAwal },
    create: { productId, fixedCostBulanan, targetPenjualanBulanan, totalInvestasiAwal },
  });
  revalidatePath(`/dasbor/${productId}`);
  return ok({ id: productId });
}

/** Hapus produk (cascade menghapus komponen). Verifikasi kepemilikan. */
export async function deleteProduct(productId: string): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const owned = await db.product.findFirst({ where: { id: productId, userId }, select: { id: true } });
  if (!owned) return fail("Produk tidak ditemukan.");

  await db.product.delete({ where: { id: productId } });
  revalidatePath("/produk");
  revalidatePath("/beranda");
  return ok({ id: productId });
}

/** Duplikasi produk sebagai template resep (nama + " (salinan)"). */
export async function duplicateProduct(productId: string): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const src = await db.product.findFirst({
    where: { id: productId, userId },
    include: { materials: true, labor: true, overhead: true, businessProfile: true },
  });
  if (!src) return fail("Produk tidak ditemukan.");

  try {
    const copy = await db.$transaction(async (tx) =>
      tx.product.create({
        data: {
          userId,
          nama: `${src.nama} (salinan)`,
          deskripsi: src.deskripsi,
          kategori: src.kategori,
          unitLabel: src.unitLabel,
          batchSize: src.batchSize,
          pricingMode: src.pricingMode,
          pricingValue: src.pricingValue,
          sellingPrice: src.sellingPrice,
          materials: {
            create: src.materials.map((m) => ({
              nama: m.nama,
              hargaBeli: m.hargaBeli,
              jumlahBeli: m.jumlahBeli,
              satuanBeli: m.satuanBeli,
              jumlahPakai: m.jumlahPakai,
              satuanPakai: m.satuanPakai,
              costPerBatch: m.costPerBatch,
              urutan: m.urutan,
            })),
          },
          labor: {
            create: src.labor.map((l) => ({
              deskripsi: l.deskripsi,
              biayaPerBatch: l.biayaPerBatch,
              urutan: l.urutan,
            })),
          },
          overhead: {
            create: src.overhead.map((o) => ({
              nama: o.nama,
              biayaPerBatch: o.biayaPerBatch,
              urutan: o.urutan,
            })),
          },
          businessProfile: src.businessProfile
            ? {
                create: {
                  fixedCostBulanan: src.businessProfile.fixedCostBulanan,
                  targetPenjualanBulanan: src.businessProfile.targetPenjualanBulanan,
                  totalInvestasiAwal: src.businessProfile.totalInvestasiAwal,
                },
              }
            : undefined,
        },
      }),
    );
    revalidatePath("/produk");
    return ok({ id: copy.id });
  } catch {
    return fail("Gagal menduplikasi produk.");
  }
}
