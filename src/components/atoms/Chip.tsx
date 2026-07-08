"use client";

import { cn } from "@/lib/utils";

/**
 * Chip (atom) — pilihan satuan/kategori. Aktif: Daun/Susu; tak aktif:
 * Pasir/abu. Min-height 34–38, radius pil.
 */
export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  small?: boolean;
}

export function Chip({ active, small, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "rounded-pil font-sans cursor-pointer transition-colors",
        small ? "px-3 py-1.5 min-h-[34px] text-xs" : "px-4 py-2 min-h-[38px] text-xs",
        active
          ? "bg-daun text-susu font-bold"
          : "bg-pasir text-teks-lembut font-semibold hover:bg-pasir-tua",
        className,
      )}
      {...props}
    />
  );
}
