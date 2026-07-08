import { cn } from "@/lib/utils";

/**
 * Card (primitive) — kartu Susu + border Garis. Radius 20 (default),
 * shadow opsional untuk kartu terangkat.
 */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  radius?: "sm" | "md" | "lg";
}

export function Card({ className, elevated, radius = "md", ...props }: CardProps) {
  return (
    <div
      className={cn(
        "border border-garis bg-susu",
        radius === "sm" && "rounded-kartu-sm",
        radius === "md" && "rounded-kartu",
        radius === "lg" && "rounded-kartu-lg",
        elevated && "shadow-kartu",
        className,
      )}
      {...props}
    />
  );
}
