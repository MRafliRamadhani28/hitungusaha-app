"use client";

import { useCountUp } from "@/hooks/useCountUp";
import { formatRupiahClamped } from "@/lib/money";

/**
 * CountUp (atom) — angka uang hasil dengan animasi count-up 850ms
 * (menghormati reduced-motion via useCountUp). Dipakai hanya pada momen
 * "hasil": HPP muncul & harga jual berubah.
 */
export function CountUpRupiah({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const animated = useCountUp(value);
  return <span className={className}>{formatRupiahClamped(animated)}</span>;
}
