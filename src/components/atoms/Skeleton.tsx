import { cn } from "@/lib/utils";

/** Skeleton (atom) — placeholder pulse saat memuat data dari server. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-input bg-pasir", className)} />;
}
