"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { ok, fail, type ActionResult } from "@/lib/action-result";
import { scenarioSchema } from "@/schemas/product.schema";

/**
 * Simpan skenario what-if ke database (opsional). Verifikasi kepemilikan
 * produk sebelum menulis.
 */
export async function saveScenario(input: unknown): Promise<ActionResult<{ id: string }>> {
  const userId = await getUserId();
  if (!userId) return fail("Sesi berakhir. Masuk lagi, ya.");

  const parsed = scenarioSchema.safeParse(input);
  if (!parsed.success) return fail("Data skenario tidak valid.");
  const { productId, nama, deltaHargaBahanBp, deltaVolumeBp } = parsed.data;

  const owned = await db.product.findFirst({
    where: { id: productId, userId },
    select: { id: true },
  });
  if (!owned) return fail("Produk tidak ditemukan.");

  const scenario = await db.scenario.create({
    data: { productId, nama, deltaHargaBahanBp, deltaVolumeBp },
  });
  revalidatePath(`/simulasi/${productId}`);
  return ok({ id: scenario.id });
}
