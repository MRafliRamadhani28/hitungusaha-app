"use client";

import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Button (atom). Varian & state sesuai spesifikasi desain:
 * primary (Daun/Susu), accent (Kunyit/Pekat), secondary (Pasir/Daun),
 * ghost-dashed (tambah item), destructive-ghost (✕).
 * State: hover gelapkan · focus outline Kunyit (global) · disabled opacity
 * .45 · loading spinner titik (lebar dikunci).
 */
const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-pil font-sans font-bold transition-colors cursor-pointer select-none disabled:opacity-45 disabled:cursor-default",
  {
    variants: {
      variant: {
        primary: "bg-daun text-susu hover:bg-daun-tua",
        accent: "bg-kunyit text-pekat hover:bg-kunyit-tua",
        secondary: "bg-pasir text-daun hover:bg-pasir-tua",
        ghostDashed:
          "border-2 border-dashed border-jerami bg-transparent text-daun hover:bg-[color:var(--color-krem)]",
        destructiveGhost:
          "border border-garis bg-transparent text-teks-samar hover:text-bata hover:border-bata hover:bg-salmon",
      },
      size: {
        md: "min-h-touch px-5 py-3 text-sm",
        lg: "min-h-touch-lg px-6 py-3.5 text-[15px]",
        sm: "min-h-[38px] px-4 py-2 text-xs",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, block, loading, disabled, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(button({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Dots /> : children}
    </button>
  );
});

function Dots() {
  return (
    <span className="inline-flex items-center gap-1" aria-label="Memuat">
      <span className="size-1.5 animate-pulse rounded-pil bg-current [animation-delay:-0.2s]" />
      <span className="size-1.5 animate-pulse rounded-pil bg-current" />
      <span className="size-1.5 animate-pulse rounded-pil bg-current [animation-delay:0.2s]" />
    </span>
  );
}
