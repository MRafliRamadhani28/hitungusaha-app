import type { Transition, Variants } from "framer-motion";

/**
 * Konstanta motion terpusat (Catatan Motion — HitungUsaha Spesifikasi).
 * Dipakai konsisten di seluruh aplikasi. Semua menghormati
 * prefers-reduced-motion lewat helper `useReducedMotionSafe`.
 */

// Durasi (detik)
export const DURATION = {
  micro: 0.15, // hover kartu CTA angkat -2px
  step: 0.3, // bar step wizard
  screen: 0.35, // transisi layar & step (fadeUp)
  itemIn: 0.25, // kartu bahan baru
  countUp: 0.85, // count-up angka hasil
} as const;

// Easing
export const EASE = {
  out: [0.0, 0.0, 0.2, 1] as const, // ease-out standar
  // count-up: cepat di awal, mendarat pelan (cubic ease-out)
  count: [0.22, 1, 0.36, 1] as const,
  // goey toast: pil → blob organik
  goey: [0.34, 1.56, 0.64, 1] as const,
};

/** Transisi layar & step wizard — fadeUp 10px, satu arah (naik). */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.screen, ease: EASE.out },
  },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease: EASE.out } },
};

/** Kartu item bahan baru — fadeUp 250ms. */
export const itemIn: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.itemIn, ease: EASE.out },
  },
  exit: { opacity: 0, height: 0, transition: { duration: 0.15 } },
};

/** Hover kartu CTA angkat -2px. */
export const liftHover = {
  whileHover: { y: -2 },
  transition: { duration: DURATION.micro, ease: EASE.out } as Transition,
};

/** Durasi count-up dalam milidetik (untuk hook useCountUp). */
export const COUNT_UP_MS = DURATION.countUp * 1000;
