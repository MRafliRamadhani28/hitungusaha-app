"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/**
 * TextInput (atom) — input teks umum (nama produk/bahan). Konsisten dengan
 * CurrencyInput: border garis, radius input, min-height sentuh.
 */
export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  compact?: boolean;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { className, error, compact, disabled, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      disabled={disabled}
      className={cn(
        "w-full box-border rounded-input border bg-susu font-sans font-semibold text-pekat placeholder:text-teks-samar placeholder:font-medium",
        compact ? "px-3 py-2.5 text-[13px] min-h-touch" : "px-3.5 py-3 text-sm min-h-touch-lg",
        error ? "border-bata" : "border-garis focus:border-daun",
        disabled && "bg-pasir cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
});
