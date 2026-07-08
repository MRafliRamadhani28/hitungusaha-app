import { Logo } from "@/components/atoms/Logo";

/**
 * AuthLayout (template) — layar auth: logo + tagline + kartu, footer
 * "Gratis, tanpa kartu kredit." Latar Krem, konten maks 400px, fadeUp.
 */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-krem p-5">
      <div className="animate-fade-up w-full max-w-[400px]">
        <div className="mb-2.5 flex items-center justify-center gap-2.5">
          <Logo size={42} />
          <div className="font-display text-2xl font-bold">HitungUsaha</div>
        </div>
        <p className="mb-[22px] text-center font-sans text-sm font-medium leading-normal text-teks-lembut">
          Simpan hitunganmu di akun,
          <br />
          buka lagi dari HP atau laptop mana pun.
        </p>
        {children}
        <p className="mt-3.5 text-center font-sans text-xs font-medium text-teks-samar">
          Gratis, tanpa kartu kredit.
        </p>
      </div>
    </div>
  );
}
