"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Logo } from "@/components/atoms/Logo";
import { ThemeToggle } from "@/components/atoms/ThemeToggle";
import { cn } from "@/lib/utils";

const NAV = [
  { key: "beranda", label: "Beranda", href: "/beranda" },
  { key: "produk", label: "Produk", href: "/produk" },
  { key: "dasbor", label: "Dasbor", href: "/dasbor" },
  { key: "simulasi", label: "Simulasi", href: "/simulasi" },
];

function initials(name?: string | null) {
  if (!name) return "??";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/**
 * AppShell (organism) — sidebar 236px di desktop (>=1000px), bottom nav 4
 * item di mobile. Konten maks lebar diatur per layar. Struktur & warna
 * mengikuti mockup prototipe.
 */
export function AppShell({
  userName,
  children,
}: {
  userName?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // Layar dengan sticky summary bar sendiri (wizard, harga) tidak memakai
  // bottom nav agar tidak bertumpuk.
  const hideBottomNav = pathname.startsWith("/wizard") || pathname.startsWith("/harga");

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-[236px] flex-none flex-col gap-1.5 border-r border-garis bg-susu p-[22px_14px] desk:flex">
        <div className="flex items-center gap-2.5 px-2 pb-4">
          <Logo size={34} />
          <div className="font-display text-[17px] font-bold">HitungUsaha</div>
        </div>
        {NAV.map((n) => (
          <Link
            key={n.key}
            href={n.href}
            className={cn(
              "min-h-touch rounded-[12px] px-3.5 py-3 text-left font-sans text-[13.5px] font-bold transition-colors",
              isActive(n.href) ? "bg-daun text-susu" : "bg-transparent text-teks-lembut hover:bg-krem",
            )}
          >
            {n.label}
          </Link>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-2.5 border-t border-garis px-2 py-2.5">
          <div className="grid size-[34px] place-items-center rounded-pil bg-pasir font-sans text-xs font-bold text-daun">
            {initials(userName)}
          </div>
          <div className="flex-1">
            <div className="font-sans text-[13px] font-bold">{userName ?? "Pengguna"}</div>
            <button
              onClick={() => signOut({ callbackUrl: "/masuk" })}
              className="font-sans text-[11px] font-semibold text-teks-samar hover:text-bata cursor-pointer"
            >
              Keluar
            </button>
          </div>
          <ThemeToggle />
        </div>
      </aside>

      {/* Konten */}
      <div className="min-w-0 flex-1 pb-24 desk:pb-0">{children}</div>

      {/* Bottom nav mobile */}
      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-garis bg-susu px-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-sticky desk:hidden",
          hideBottomNav && "hidden",
        )}
      >
        {NAV.map((n) => (
          <Link
            key={n.key}
            href={n.href}
            className={cn(
              "min-h-touch max-w-[110px] flex-1 rounded-pil px-1.5 py-2.5 text-center font-sans text-[12.5px] font-bold transition-colors",
              isActive(n.href) ? "bg-mint text-daun" : "bg-transparent text-teks-samar",
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
