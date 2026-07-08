import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Lapisan akses sesi (DAL). Dipakai di server component & server action
 * untuk verifikasi sesi sebelum menyentuh data. cache() mencegah panggilan
 * ganda dalam satu render pass.
 */
export const getSession = cache(async () => auth());

/** userId dari sesi, atau null. Untuk server action. */
export async function getUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.user?.id ?? null;
}

/** Wajib login — redirect ke /masuk bila belum. Untuk server component. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/masuk");
  return session.user;
}
