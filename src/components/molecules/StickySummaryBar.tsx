/**
 * StickySummaryBar (molecule) — fixed bottom Susu, border-top, shadow ke
 * atas. Kiri: label + total mono 18; kanan: CTA. Di desktop menjorok
 * mengikuti sidebar (desk:pl-[236px]).
 */
export interface StickySummaryBarProps {
  label: React.ReactNode;
  value: React.ReactNode;
  children: React.ReactNode; // CTA
}

export function StickySummaryBar({ label, value, children }: StickySummaryBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-garis bg-susu shadow-sticky">
      <div className="desk:pl-[236px]">
        <div className="mx-auto flex max-w-[560px] items-center gap-3 px-5 py-3">
          <div className="min-w-0 flex-1">
            <div className="font-sans text-[11px] font-medium text-teks-samar">{label}</div>
            <div className="truncate font-mono text-lg font-bold tabular-nums">{value}</div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
