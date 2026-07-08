"use client";

import { CountUpRupiah } from "@/components/atoms/CountUp";
import { TipCard } from "@/components/atoms/TipCard";
import { CostBreakdownCard, type BreakdownSegment } from "@/components/organisms/CostBreakdownCard";
import { useWizard } from "@/store/wizard";
import { draftHpp, draftComposition } from "@/lib/draft-calc";
import { formatRupiahClamped } from "@/lib/money";

export function Step4Hasil() {
  const { nama, bahan, tenaga, overhead, batch } = useWizard();
  const draft = { bahan, tenaga, overhead, batch };
  const hpp = draftHpp(draft);
  const comp = draftComposition(draft);

  const segments: BreakdownSegment[] = [
    {
      key: "bahan",
      label: "Bahan baku",
      pct: comp.bahan,
      valuePerUnit: hpp.totalBahan / hpp.batchSize,
      items: bahan.map((b) => ({
        nama: b.nama || "Bahan",
        valuePerUnit: ((b.jumlah || 0) * (b.harga || 0)) / hpp.batchSize,
      })),
    },
    {
      key: "tenaga",
      label: "Tenaga kerja",
      pct: comp.tenaga,
      valuePerUnit: hpp.totalTenaga / hpp.batchSize,
      items: tenaga.map((t) => ({ nama: t.nama || "Upah", valuePerUnit: (t.biaya || 0) / hpp.batchSize })),
    },
    {
      key: "overhead",
      label: "Overhead",
      pct: comp.overhead,
      valuePerUnit: hpp.totalOverhead / hpp.batchSize,
      items: overhead.map((o) => ({ nama: o.nama || "Biaya", valuePerUnit: (o.biaya || 0) / hpp.batchSize })),
    },
  ];

  return (
    <>
      {/* Hero HPP */}
      <div className="relative mt-4 overflow-hidden rounded-kartu-lg bg-daun px-5 py-6">
        <div className="absolute -bottom-16 -left-10 size-[180px] rounded-pil bg-kunyit/15" />
        <div className="font-sans text-[11px] font-semibold uppercase tracking-[1px] text-daun-teks">
          HPP per unit
        </div>
        <CountUpRupiah
          value={hpp.hppUnit}
          className="mt-1.5 block font-mono text-[46px] font-extrabold tracking-tight text-kunyit tabular-nums"
        />
        <div className="font-sans text-[13px] font-medium text-daun-teks-terang">
          per unit · {formatRupiahClamped(hpp.hppBatch)} per batch ({hpp.batchSize} unit)
        </div>
      </div>

      <div className="mt-3.5">
        <CostBreakdownCard segments={segments} />
      </div>

      <TipCard className="mt-3">
        <b>HPP</b> (Harga Pokok Produksi) = total biaya membuat satu produk. Jual di bawah angka ini
        artinya rugi.
      </TipCard>

      {nama ? null : null}
    </>
  );
}
