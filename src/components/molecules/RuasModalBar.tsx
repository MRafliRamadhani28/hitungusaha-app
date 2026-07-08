import { cn } from "@/lib/utils";

/**
 * RuasModalBar (molecule) — versi mini signature "Ruas Modal": stacked bar
 * pil ber-gap bahan/tenaga/overhead. Muncul di Home & ProductCard sebagai
 * ikon visual produk.
 */
export function RuasModalBar({
  bahan,
  tenaga,
  overhead,
  className,
}: {
  bahan: number; // persen
  tenaga: number;
  overhead: number;
  className?: string;
}) {
  return (
    <div className={cn("flex h-2 gap-0.5 overflow-hidden", className)}>
      <div className="rounded-pil bg-daun" style={{ width: `${bahan}%` }} />
      <div className="rounded-pil bg-kunyit" style={{ width: `${tenaga}%` }} />
      <div className="rounded-pil bg-jerami" style={{ width: `${overhead}%` }} />
    </div>
  );
}
