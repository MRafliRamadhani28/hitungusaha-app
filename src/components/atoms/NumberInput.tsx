"use client";

import { cn } from "@/lib/utils";

/**
 * NumberInput (atom) — stepper batch produksi (−/angka besar/+).
 * Target sentuh 48px. Angka mono besar (bintang utama = angka).
 */
export interface NumberInputProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
}

export function NumberInput({
  value,
  onValueChange,
  min = 1,
  max = 999,
  label,
  className,
}: NumberInputProps) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        aria-label="Kurangi"
        onClick={() => onValueChange(clamp(value - 1))}
        className="grid size-12 place-items-center rounded-[14px] bg-pasir text-daun text-xl font-bold hover:bg-pasir-tua cursor-pointer"
      >
        −
      </button>
      <div className="flex-1 text-center">
        <div className="font-mono text-3xl font-bold tabular-nums">{value}</div>
        {label && <div className="font-sans text-[11px] font-medium text-teks-samar">{label}</div>}
      </div>
      <button
        type="button"
        aria-label="Tambah"
        onClick={() => onValueChange(clamp(value + 1))}
        className="grid size-12 place-items-center rounded-[14px] bg-pasir text-daun text-xl font-bold hover:bg-pasir-tua cursor-pointer"
      >
        +
      </button>
    </div>
  );
}
