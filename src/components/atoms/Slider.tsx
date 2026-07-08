"use client";

import { cn } from "@/lib/utils";

/**
 * Slider (atom) — accent Daun (dari globals), track tinggi sentuh 28px.
 * Opsional label nilai mono di kanan.
 */
export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  value: number;
  onValueChange: (value: number) => void;
  valueLabel?: string;
}

export function Slider({
  value,
  onValueChange,
  valueLabel,
  className,
  ...props
}: SliderProps) {
  return (
    <div className={cn("flex items-center gap-3.5", className)}>
      <input
        type="range"
        value={value}
        onChange={(e) => onValueChange(Number(e.target.value))}
        className="flex-1"
        {...props}
      />
      {valueLabel !== undefined && (
        <div className="w-[74px] shrink-0 rounded-input bg-pasir py-2.5 text-center font-mono text-[17px] font-bold tabular-nums">
          {valueLabel}
        </div>
      )}
    </div>
  );
}
