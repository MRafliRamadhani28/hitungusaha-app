"use client";

import { Chip } from "@/components/atoms/Chip";
import { UNIT_KEYS } from "@/lib/conversions";

/**
 * UnitSelector (molecule) — baris chip pilihan satuan. Konversi otomatis
 * ditangani di lib saat satuan beli & pakai sedimensi.
 */
export function UnitSelector({
  value,
  onChange,
  units = UNIT_KEYS,
  label = "Satuan:",
}: {
  value: string;
  onChange: (unit: string) => void;
  units?: string[];
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {label && (
        <span className="mr-0.5 font-sans text-[11px] font-semibold text-teks-samar">{label}</span>
      )}
      {units.map((u) => (
        <Chip key={u} small active={value === u} onClick={() => onChange(u)}>
          {u}
        </Chip>
      ))}
    </div>
  );
}
