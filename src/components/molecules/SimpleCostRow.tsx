"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/atoms/Card";
import { TextInput } from "@/components/atoms/TextInput";
import { CurrencyInput } from "@/components/atoms/CurrencyInput";
import { itemIn } from "@/lib/motion";

/**
 * SimpleCostRow (molecule) — baris upah/overhead: nama + biaya + ✕.
 * Dipakai di Step 3 (tenaga kerja & overhead).
 */
export interface SimpleCostRowValue {
  nama: string;
  biaya: number;
}

export function SimpleCostRow({
  value,
  onChange,
  onRemove,
  placeholder,
  namaError,
}: {
  value: SimpleCostRowValue;
  onChange: (patch: Partial<SimpleCostRowValue>) => void;
  onRemove: () => void;
  placeholder?: string;
  namaError?: boolean;
}) {
  return (
    <motion.div variants={itemIn} initial="hidden" animate="visible" exit="exit" layout>
      <Card radius="sm" className="flex items-center gap-2 p-3">
        <TextInput
          compact
          error={namaError}
          className="flex-[1.4] min-w-0"
          value={value.nama}
          onChange={(e) => onChange({ nama: e.target.value })}
          placeholder={placeholder}
        />
        <CurrencyInput
          compact
          className="flex-1 min-w-0"
          value={value.biaya}
          onValueChange={(n) => onChange({ biaya: n })}
        />
        <button
          type="button"
          aria-label="Hapus"
          onClick={onRemove}
          className="grid size-8 shrink-0 place-items-center rounded-pil text-teks-samar hover:bg-salmon hover:text-bata cursor-pointer"
        >
          ✕
        </button>
      </Card>
    </motion.div>
  );
}
