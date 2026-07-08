import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Badge (atom) — pil mono. Warna bermakna: Mint (margin/untung),
 * Madu (perhatian), Salmon (rugi), Pasir (netral).
 */
const badge = cva(
  "inline-flex items-center rounded-pil px-2.5 py-1 font-mono text-xs font-bold tabular-nums",
  {
    variants: {
      variant: {
        success: "bg-mint text-daun",
        warning: "bg-madu text-madu-teks",
        danger: "bg-salmon text-bata-teks-tua",
        neutral: "bg-pasir text-teks-lembut",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badge> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badge({ variant }), className)} {...props} />;
}
