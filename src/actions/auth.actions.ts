"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerSchema } from "@/schemas/auth.schema";
import { ok, fail, type ActionResult } from "@/lib/action-result";

/**
 * Register user baru (email/password). Validasi zod di server (lapisan
 * keamanan), hash password dengan bcrypt. Tidak melempar error mentah.
 */
export async function registerUser(
  input: unknown,
): Promise<ActionResult<{ email: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors as Record<string, string[]>;
    return fail("Periksa kembali data yang kamu isi.", fieldErrors);
  }

  const { name, email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return fail("Email ini sudah terdaftar. Coba masuk saja, ya.");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.user.create({
    data: { email, passwordHash, name: name || null },
  });

  return ok({ email });
}
