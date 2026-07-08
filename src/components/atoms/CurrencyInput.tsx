"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { parseRupiah } from "@/lib/money";

/**
 * CurrencyInput (atom). Uang integer Rupiah, keypad numerik, strip
 * non-digit, format ribuan LIVE saat mengetik ("1.500.000").
 * State: default border garis · error border Bata (+ pesan lewat FormField)
 * · disabled bg Pasir.
 */
export interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "prefix"> {
  value: number;
  onValueChange: (value: number) => void;
  error?: boolean;
  prefix?: boolean; // tampilkan "Rp " di depan
  compact?: boolean; // baris sempit (padding kecil)
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  function CurrencyInput(
    { value, onValueChange, error, prefix, compact, className, disabled, ...props },
    ref,
  ) {
    const grouped = value > 0 ? value.toLocaleString("id-ID") : "";
    const display = prefix && grouped ? `Rp ${grouped}` : grouped;

    return (
      <input
        ref={ref}
        inputMode="numeric"
        value={display}
        disabled={disabled}
        onChange={(e) => onValueChange(parseRupiah(e.target.value))}
        className={cn(
          "w-full box-border rounded-input border bg-susu font-mono font-semibold text-pekat",
          compact ? "px-3 py-2.5 text-[13px] min-h-touch" : "px-3.5 py-3 text-sm min-h-touch-lg",
          error ? "border-bata" : "border-garis focus:border-daun",
          disabled && "bg-pasir cursor-not-allowed",
          className,
        )}
        {...props}
      />
    );
  },
);
