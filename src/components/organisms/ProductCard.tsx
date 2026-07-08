"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/atoms/Card";
import { Badge } from "@/components/atoms/Badge";
import { RuasModalBar } from "@/components/molecules/RuasModalBar";
import { formatRupiahClamped } from "@/lib/money";
import { itemIn } from "@/lib/motion";

export interface ProductCardData {
  id: string;
  nama: string;
  hppUnit: number;
  sellingPrice: number;
  profitPerUnit: number;
  marginPct: number;
  composition: { bahan: number; tenaga: number; overhead: number };
}

/**
 * ProductCard (organism) — nama + badge margin, 3 angka kunci, Ruas Modal
 * mini, aksi Buka analisa / duplikat / hapus.
 * State: default · hover border Daun · dihapus (undo toast di parent).
 */
export function ProductCard({
  data,
  onOpen,
  onDuplicate,
  onDelete,
}: {
  data: ProductCardData;
  onOpen: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div variants={itemIn} initial="hidden" animate="visible" exit="exit" layout>
      <Card className="p-4 transition-colors hover:border-daun">
        <div className="flex items-center justify-between">
          <div className="font-sans text-[15px] font-bold">{data.nama}</div>
          <Badge variant="success">margin {Math.round(data.marginPct)}%</Badge>
        </div>
        <div className="mt-2.5 flex gap-[18px]">
          <Metric label="HPP / unit" value={formatRupiahClamped(data.hppUnit)} />
          <Metric label="Harga jual" value={formatRupiahClamped(data.sellingPrice)} color="text-daun" />
          <Metric label="Untung" value={formatRupiahClamped(data.profitPerUnit)} color="text-emas-teks" />
        </div>
        <RuasModalBar
          className="mt-3"
          bahan={data.composition.bahan}
          tenaga={data.composition.tenaga}
          overhead={data.composition.overhead}
        />
        <div className="mt-3.5 flex gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="min-h-touch flex-1 rounded-pil bg-pasir py-2.5 font-sans text-[12.5px] font-bold text-daun hover:bg-pasir-tua cursor-pointer"
          >
            Buka analisa
          </button>
          <button
            type="button"
            aria-label="Duplikat produk"
            onClick={onDuplicate}
            className="grid size-touch place-items-center rounded-pil border border-garis text-teks-samar hover:border-daun hover:text-daun cursor-pointer"
          >
            ⧉
          </button>
          <button
            type="button"
            aria-label="Hapus produk"
            onClick={onDelete}
            className="grid size-touch place-items-center rounded-pil border border-garis text-teks-samar hover:border-bata hover:bg-salmon hover:text-bata cursor-pointer"
          >
            ✕
          </button>
        </div>
      </Card>
    </motion.div>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className="font-sans text-[11px] font-medium text-teks-samar">{label}</div>
      <div className={`font-mono text-base font-bold tabular-nums ${color ?? ""}`}>{value}</div>
    </div>
  );
}
