import { gooeyToast, type GooeyToastOptions, type GooeyPromiseData } from "goey-toast";

/**
 * Wrapper terpusat untuk goey-toast.
 * Warna fill/border disamakan dengan design tokens per tipe
 * (spesifikasi GoeyToast):
 *   success  Mint  /  Daun
 *   error    Salmon/  Bata
 *   warning  Madu  /  Kunyit-tua
 *   info     Susu  /  Pekat
 *
 * SEMUA notifikasi aplikasi harus lewat modul ini — jangan panggil
 * gooeyToast langsung agar warna & durasi tetap konsisten.
 */

const THEME = {
  success: { fillColor: "#E7F1EA", borderColor: "#256B43" },
  error: { fillColor: "#FBE9E4", borderColor: "#C9573B" },
  warning: { fillColor: "#FDF3DC", borderColor: "#E8A020" },
  info: { fillColor: "#FFFDF7", borderColor: "#1C3A2A" },
} as const;

// Toast biasa 3.2 dtk; toast dengan action (bisa dibatalkan) 5.2 dtk.
const DURATION = 3200;
const DURATION_ACTION = 5200;

function withDuration(
  base: (typeof THEME)[keyof typeof THEME],
  options?: GooeyToastOptions,
): GooeyToastOptions {
  return {
    ...base,
    borderWidth: 1.5,
    duration: options?.action ? DURATION_ACTION : DURATION,
    ...options,
  };
}

export const toast = {
  success: (title: string, options?: GooeyToastOptions) =>
    gooeyToast.success(title, withDuration(THEME.success, options)),
  error: (title: string, options?: GooeyToastOptions) =>
    gooeyToast.error(title, withDuration(THEME.error, options)),
  warning: (title: string, options?: GooeyToastOptions) =>
    gooeyToast.warning(title, withDuration(THEME.warning, options)),
  info: (title: string, options?: GooeyToastOptions) =>
    gooeyToast.info(title, withDuration(THEME.info, options)),
  /** Untuk operasi async: loading → success/error otomatis. */
  promise: <T>(promise: Promise<T>, data: GooeyPromiseData<T>) =>
    gooeyToast.promise(promise, {
      fillColor: THEME.info.fillColor,
      borderColor: THEME.success.borderColor,
      borderWidth: 1.5,
      ...data,
    }),
  dismiss: gooeyToast.dismiss,
};
