"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/atoms/Card";
import { Button } from "@/components/atoms/Button";
import { TextInput } from "@/components/atoms/TextInput";
import { FormField } from "@/components/molecules/FormField";
import { loginSchema, type LoginInput } from "@/schemas/auth.schema";
import { registerUser } from "@/actions/auth.actions";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

export function AuthCard({
  initialMode = "login",
  googleEnabled,
}: {
  initialMode?: Mode;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [authError, setAuthError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setAuthError("");
    if (mode === "register") {
      const res = await registerUser(values);
      if (!res.ok) {
        setAuthError(res.error);
        return;
      }
    }
    const result = await signIn("credentials", { ...values, redirect: false });
    if (result?.error) {
      setAuthError(
        mode === "login"
          ? "Email atau kata sandi salah. Coba periksa lagi, ya."
          : "Akun dibuat, tapi gagal masuk otomatis. Coba masuk manual.",
      );
      return;
    }
    toast.success(
      mode === "login" ? "Selamat datang kembali!" : "Akun berhasil dibuat. Selamat datang!",
    );
    router.push("/beranda");
    router.refresh();
  };

  const onGoogle = async () => {
    if (!googleEnabled) {
      toast.info("Google OAuth belum dikonfigurasi.", {
        description: "Isi AUTH_GOOGLE_ID & AUTH_GOOGLE_SECRET dulu, atau pakai email & sandi.",
      });
      return;
    }
    await signIn("google", { callbackUrl: "/beranda" });
  };

  return (
    <Card elevated radius="lg" className="p-[22px]">
      {/* Tabs */}
      <div className="flex gap-1 rounded-pil bg-pasir p-1">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setAuthError("");
            }}
            className={cn(
              "min-h-touch flex-1 rounded-pil py-2.5 font-sans text-[13px] font-bold cursor-pointer transition-colors",
              mode === m ? "bg-daun text-susu" : "bg-transparent text-teks-lembut",
            )}
          >
            {m === "login" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-[18px] flex flex-col gap-3">
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <TextInput
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            error={!!errors.email}
            {...register("email")}
          />
        </FormField>
        <FormField label="Kata sandi" htmlFor="password" error={errors.password?.message}>
          <TextInput
            id="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="minimal 6 karakter"
            error={!!errors.password}
            {...register("password")}
          />
        </FormField>

        {authError && (
          <div className="rounded-input border border-salmon-garis bg-salmon px-3 py-2.5 font-sans text-[12.5px] font-semibold leading-snug text-bata-teks">
            {authError}
          </div>
        )}

        <Button type="submit" size="lg" block loading={isSubmitting}>
          {mode === "login" ? "Masuk" : "Buat Akun"}
        </Button>
      </form>

      <div className="my-4 flex items-center gap-2.5">
        <div className="h-px flex-1 bg-garis" />
        <span className="font-sans text-[11px] font-semibold text-teks-samar">atau</span>
        <div className="h-px flex-1 bg-garis" />
      </div>

      <button
        type="button"
        onClick={onGoogle}
        className="flex min-h-touch-lg w-full items-center justify-center gap-2.5 rounded-pil border border-garis bg-susu py-3 font-sans text-sm font-bold text-pekat hover:bg-krem cursor-pointer"
      >
        <span className="grid size-[22px] place-items-center rounded-pil bg-pasir font-display text-xs font-extrabold text-daun">
          G
        </span>
        Lanjut dengan Google
      </button>
    </Card>
  );
}
