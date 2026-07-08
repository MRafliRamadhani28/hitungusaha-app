"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/atoms/Card";
import { TextInput } from "@/components/atoms/TextInput";
import { CurrencyInput } from "@/components/atoms/CurrencyInput";
import { UnitSelector } from "./UnitSelector";
import { formatRupiah } from "@/lib/money";
import { itemIn } from "@/lib/motion";

/**
 * CostItemRow (molecule) — baris bahan: nama + ✕, jumlah/harga/subtotal,
 * chips satuan. State: default · baru (fadeUp 250ms) · dihapus (keluar +
 * toast Urungkan di parent).
 *
 * Model baris mengikuti mockup: satu satuan (harga per satuan), subtotal
 * = jumlah × harga. Konversi kg↔gram dilakukan pengguna via pilihan satuan
 * (lib conversions tetap tersedia untuk kasus beli≠pakai).
 */
export interface MaterialRowValue {
  nama: string;
  jumlah: number;
  harga: number; // per satuan
  satuan: string;
}

export interface CostItemRowProps {
  value: MaterialRowValue;
  onChange: (patch: Partial<MaterialRowValue>) => void;
  onRemove: () => void;
  namaError?: boolean;
}

export function CostItemRow({ value, onChange, onRemove, namaError }: CostItemRowProps) {
  const subtotal = (value.jumlah || 0) * (value.harga || 0);

  return (
    <motion.div variants={itemIn} initial="hidden" animate="visible" exit="exit" layout>
      <Card radius="sm" className="p-3.5">
        <div className="flex items-start gap-2">
          <div className="flex-[1.5]">
            <div className="mb-1 font-sans text-[11px] font-semibold text-teks-samar">
              Nama bahan
            </div>
            <TextInput
              compact
              error={namaError}
              value={value.nama}
              onChange={(e) => onChange({ nama: e.target.value })}
              placeholder="mis. Benang katun"
            />
          </div>
          <button
            type="button"
            aria-label="Hapus bahan"
            onClick={onRemove}
            className="mt-[18px] grid size-8 place-items-center rounded-pil text-teks-samar hover:bg-salmon hover:text-bata cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="mt-2.5 flex gap-2">
          <div className="flex-[0.7]">
            <div className="mb-1 font-sans text-[11px] font-semibold text-teks-samar">Jumlah</div>
            <CurrencyInput
              compact
              value={value.jumlah}
              onValueChange={(n) => onChange({ jumlah: n })}
            />
          </div>
          <div className="flex-1">
            <div className="mb-1 font-sans text-[11px] font-semibold text-teks-samar">
              Harga per satuan
            </div>
            <CurrencyInput
              compact
              value={value.harga}
              onValueChange={(n) => onChange({ harga: n })}
            />
          </div>
          <div className="flex-[0.9] text-right">
            <div className="mb-1 font-sans text-[11px] font-semibold text-teks-samar">Subtotal</div>
            <div className="py-2.5 font-mono text-sm font-bold tabular-nums">
              {formatRupiah(subtotal)}
            </div>
          </div>
        </div>

        <div className="mt-2.5">
          <UnitSelector value={value.satuan} onChange={(u) => onChange({ satuan: u })} />
        </div>
      </Card>
    </motion.div>
  );
}
