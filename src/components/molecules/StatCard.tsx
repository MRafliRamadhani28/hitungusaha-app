import { Card } from "@/components/atoms/Card";
import { Skeleton } from "@/components/atoms/Skeleton";
import { cn } from "@/lib/utils";

/**
 * StatCard (molecule) — label 11 abu, nilai mono 19, hint 10.5.
 * tone mewarnai nilai (success Daun / danger Bata). State: default ·
 * loading (skeleton) · empty ("—").
 */
export interface StatCardProps {
  label: string;
  value?: React.ReactNode;
  hint?: React.ReactNode;
  tone?: "default" | "success" | "danger";
  loading?: boolean;
  delta?: React.ReactNode;
  deltaTone?: "up" | "down" | "flat";
  className?: string;
}

const toneColor = {
  default: "text-pekat",
  success: "text-daun",
  danger: "text-bata",
};

const deltaColor = {
  up: "text-daun",
  down: "text-bata",
  flat: "text-teks-samar",
};

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  loading,
  delta,
  deltaTone = "flat",
  className,
}: StatCardProps) {
  return (
    <Card radius="sm" className={cn("p-3.5", className)}>
      <div className="font-sans text-[11px] font-semibold text-teks-samar">{label}</div>
      {loading ? (
        <Skeleton className="mt-1.5 h-6 w-24" />
      ) : (
        <div className={cn("mt-1 font-mono text-[19px] font-bold tabular-nums", toneColor[tone])}>
          {value ?? "—"}
        </div>
      )}
      {delta !== undefined && (
        <div className={cn("mt-1 font-mono text-[11px] font-semibold", deltaColor[deltaTone])}>
          {delta}
        </div>
      )}
      {hint && (
        <div className="mt-1 font-sans text-[10.5px] font-medium leading-snug text-teks-samar">
          {hint}
        </div>
      )}
    </Card>
  );
}
