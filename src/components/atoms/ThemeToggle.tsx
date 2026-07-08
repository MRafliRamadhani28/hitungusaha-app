"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/**
 * ThemeToggle (atom) — mode terang/gelap (Tailwind class strategy).
 * Menyimpan pilihan di localStorage; kelas .dark di <html> di-set lebih
 * awal oleh skrip anti-flash di root layout. useSyncExternalStore membaca
 * status kelas tanpa setState-in-effect.
 */
function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}

export function ThemeToggle({ className }: { className?: string }) {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* abaikan */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Mode terang" : "Mode gelap"}
      className={cn(
        "grid size-9 place-items-center rounded-pil border border-garis bg-susu text-base hover:bg-krem cursor-pointer",
        className,
      )}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

