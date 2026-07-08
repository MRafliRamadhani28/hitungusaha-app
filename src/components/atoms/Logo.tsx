import { cn } from "@/lib/utils";

/**
 * Logo (atom) — monogram "H" Daun dengan huruf Kunyit, radius lembut.
 * Ikon brand yang muncul di auth, header, dan sidebar.
 */
export function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cn("grid place-items-center rounded-[0.32em] bg-daun font-display font-extrabold text-kunyit", className)}
      style={{ width: size, height: size, fontSize: size * 0.48 }}
      aria-hidden
    >
      H
    </div>
  );
}
