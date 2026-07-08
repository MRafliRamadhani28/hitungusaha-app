"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Card } from "@/components/atoms/Card";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * CostBreakdownCard (organism, SIGNATURE) — header + Ruas Modal +
 * legend expandable. Ketuk ruas → rincian item terbuka.
 * State: default · ruas terpilih (outline Pekat 3px, rincian terbuka) ·
 * ruas <3% tetap 3% lebar agar tersentuh.
 */
export interface BreakdownSegment {
  key: string;
  label: string;
  pct: number; // 0-100
  valuePerUnit: number;
  items: { nama: string; valuePerUnit: number }[];
}

const SEG_STYLE: Record<
  string,
  { bar: string; text: string; dot: string; radius: string }
> = {
  bahan: { bar: "bg-daun", text: "text-susu", dot: "bg-daun", radius: "rounded-l-[14px] rounded-r-[6px]" },
  tenaga: { bar: "bg-kunyit", text: "text-pekat", dot: "bg-kunyit", radius: "rounded-[6px]" },
  overhead: { bar: "bg-jerami", text: "text-pekat", dot: "bg-jerami", radius: "rounded-l-[6px] rounded-r-[14px]" },
};

export function CostBreakdownCard({ segments }: { segments: BreakdownSegment[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <Card className="p-4">
      <div className="flex items-baseline justify-between">
        <div className="font-sans text-sm font-bold">Dari mana angka ini?</div>
        <div className="font-sans text-[11px] font-semibold text-daun">ketuk tiap ruas ↓</div>
      </div>

      {/* Ruas Modal — bar segmented */}
      <div className="mt-3 flex h-[46px] items-stretch gap-[3px]">
        {segments.map((s) => {
          const st = SEG_STYLE[s.key] ?? SEG_STYLE.overhead;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setOpen((o) => (o === s.key ? null : s.key))}
              style={{ width: `${Math.max(3, s.pct)}%` }}
              className={cn(
                "grid place-items-center font-mono text-xs font-bold cursor-pointer",
                st.bar,
                st.text,
                st.radius,
                open === s.key && "outline outline-[3px] outline-pekat outline-offset-2",
              )}
            >
              {s.pct >= 9 ? `${Math.round(s.pct)}%` : ""}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-col gap-2">
        {segments.map((s) => {
          const st = SEG_STYLE[s.key] ?? SEG_STYLE.overhead;
          return (
            <div key={s.key}>
              <div className="flex items-center gap-2">
                <div className={cn("size-2.5 rounded-[4px]", st.dot)} />
                <div className="flex-1 font-sans text-[13px] font-semibold">{s.label}</div>
                <div className="font-mono text-[13px] font-bold tabular-nums">
                  {formatRupiah(s.valuePerUnit)}
                </div>
              </div>
              <AnimatePresence initial={false}>
                {open === s.key && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="my-1 ml-[18px] flex flex-col gap-1.5 border-l-2 border-garis pl-3">
                      {s.items.length === 0 ? (
                        <div className="font-sans text-xs text-teks-samar">Belum ada rincian.</div>
                      ) : (
                        s.items.map((it, i) => (
                          <div key={i} className="flex justify-between font-sans text-xs font-medium text-teks-lembut">
                            <span>{it.nama}</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {formatRupiah(it.valuePerUnit)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
