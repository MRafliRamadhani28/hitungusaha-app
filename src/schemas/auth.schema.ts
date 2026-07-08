import { z } from "zod";

/**
 * Schema auth — single source of truth, dipakai di client (react-hook-form)
 * DAN di server action. Pesan error Bahasa Indonesia yang menjelaskan cara
 * memperbaiki (copywriting desain).
 */

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email belum diisi.")
    .email("Email belum lengkap — contoh: sari@gmail.com"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter, tambahkan beberapa lagi ya."),
});

export const registerSchema = z.object({
  name: z.string().trim().max(60, "Nama terlalu panjang.").optional(),
  email: z
    .string()
    .min(1, "Email belum diisi.")
    .email("Email belum lengkap — contoh: sari@gmail.com"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter, tambahkan beberapa lagi ya."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
