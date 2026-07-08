"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { COUNT_UP_MS, EASE } from "@/lib/motion";

/**
 * Count-up angka hasil — 850ms cubic ease-out (cepat di awal, mendarat
 * pelan). Menghormati prefers-reduced-motion: nilai langsung final.
 * Hanya dipakai pada momen "hasil" (HPP muncul, harga jual berubah).
 */
export function useCountUp(target: number): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // Reduced motion: tidak menganimasikan; nilai final dibaca langsung
    // dari `target` di return (tanpa setState sinkron di effect).
    if (reduced) {
      fromRef.current = target;
      return;
    }

    const from = fromRef.current;
    const delta = target - from;
    if (delta === 0) return;

    const start = performance.now();
    const [x1, y1, x2, y2] = EASE.count;
    // Bézier ease-out (cubic) — evaluasi cepat via aproksimasi Newton.
    const cubicBezier = (t: number) => {
      // Untuk animasi count-up, aproksimasi vertikal cukup dengan
      // menyelesaikan t pada kurva; gunakan pendekatan sederhana.
      const cx = 3 * x1;
      const bx = 3 * (x2 - x1) - cx;
      const ax = 1 - cx - bx;
      const cy = 3 * y1;
      const by = 3 * (y2 - y1) - cy;
      const ay = 1 - cy - by;
      let u = t;
      for (let i = 0; i < 5; i++) {
        const x = ((ax * u + bx) * u + cx) * u - t;
        const d = (3 * ax * u + 2 * bx) * u + cx;
        if (Math.abs(d) < 1e-6) break;
        u -= x / d;
      }
      return ((ay * u + by) * u + cy) * u;
    };

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / COUNT_UP_MS);
      const eased = cubicBezier(p);
      setValue(from + delta * eased);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      fromRef.current = target;
    };
  }, [target, reduced]);

  return reduced ? target : value;
}
