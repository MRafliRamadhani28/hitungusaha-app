import { cn } from "@/lib/utils";

/**
 * TipCard / Tooltip (atom) — kartu edukasi istilah (HPP, BEP, margin).
 * Warna Madu, radius 16. Di mobile berupa kartu inline (bukan hover) agar
 * tetap terbaca. `title` di-bold sebagai istilah.
 */
export interface TipCardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function TipCard({ title, children, className }: TipCardProps) {
  return (
    <div
      className={cn(
        "rounded-kartu-sm border border-madu-garis bg-madu px-3.5 py-3 font-sans text-[12.5px] leading-relaxed font-medium text-madu-teks",
        className,
      )}
    >
      {title && <b>{title}</b>} {children}
    </div>
  );
}
