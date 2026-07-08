"use client";

import { useState } from "react";
import { Card } from "@/components/atoms/Card";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { StatCard } from "@/components/molecules/StatCard";
import { computeWhatIf } from "@/lib/calculations";
import { formatRupiah, formatRupiahClamped } from "@/lib/money";
import { saveScenario } from "@/actions/scenario.actions";
import { toast } from "@/lib/toast";

export interface WhatIfPanelProps {
  productId: string;
  materialCostPerUnit: number;
  otherCostPerUnit: number;
  sellingPrice: number;
  baseVolume: number;
  fixedCost: number;
}

/** Delta bertanda untuk StatCard (menghilangkan prefix "Rp "). */
function signedDelta(current: number, base: number): { text: string; tone: "up" | "down" | "flat" } {
  const diff = current - base;
  if (diff === 0) return { text: "±0", tone: "flat" };
  const sign = diff > 0 ? "+" : "−";
  return { text: `${sign}${formatRupiah(Math.abs(diff)).replace("Rp ", "")}`, tone: diff > 0 ? "up" : "down" };
}

export function WhatIfPanel({
  productId,
  materialCostPerUnit,
  otherCostPerUnit,
  sellingPrice,
  baseVolume,
  fixedCost,
}: WhatIfPanelProps) {
  const [dBahan, setDBahan] = useState(0); // persen
  const [dVolume, setDVolume] = useState(0);
  const [saving, setSaving] = useState(false);

  const common = {
    materialCostPerUnit,
    otherCostPerUnit,
    sellingPrice,
    baseVolumeMonthly: baseVolume,
    fixedCostMonthly: fixedCost,
  };
  const base = computeWhatIf({ ...common, deltaMaterial: 0, deltaVolume: 0 });
  const now = computeWhatIf({ ...common, deltaMaterial: dBahan / 100, deltaVolume: dVolume / 100 });

  const verdictBad = now.netProfitMonthly < 0 || now.bepUnitCeil === null;
  const verdictWarn = !verdictBad && now.netProfitMonthly < base.netProfitMonthly * 0.5;

  const hppDelta = signedDelta(now.hppUnit, base.hppUnit);
  const contribDelta = signedDelta(now.contributionMargin, base.contributionMargin);
  const profitDelta = signedDelta(now.netProfitMonthly, base.netProfitMonthly);
  const bepDelta: { text: string; tone: "up" | "down" | "flat" } =
    now.bepUnitCeil !== null && base.bepUnitCeil !== null
      ? {
          text: `${now.bepUnitCeil - base.bepUnitCeil} unit`,
          tone: now.bepUnitCeil <= base.bepUnitCeil ? "up" : "down",
        }
      : { text: "tak tercapai", tone: "down" };

  const onSave = async () => {
    setSaving(true);
    const res = await saveScenario({
      productId,
      nama: `Bahan ${dBahan >= 0 ? "+" : ""}${dBahan}%, Volume ${dVolume >= 0 ? "+" : ""}${dVolume}%`,
      deltaHargaBahanBp: Math.round(dBahan * 100),
      deltaVolumeBp: Math.round(dVolume * 100),
    });
    setSaving(false);
    if (res.ok) toast.success("Skenario tersimpan.");
    else toast.error(res.error);
  };

  return (
    <div className="animate-fade-up mx-auto max-w-[640px] px-5 py-[22px]">
      <h1 className="font-display text-[22px] font-bold">Simulasi &ldquo;Kalau…&rdquo;</h1>
      <p className="mt-0.5 font-sans text-[13px] font-medium leading-normal text-teks-lembut">
        Geser dan lihat dampaknya ke untungmu — angka asli tidak berubah.
      </p>

      {/* Slider panel */}
      <Card className="mt-4 flex flex-col gap-[18px] p-[18px]">
        <SliderRow
          label="Harga bahan baku"
          min={-20}
          max={50}
          value={dBahan}
          onChange={setDBahan}
          badgeTone={dBahan > 0 ? "danger" : dBahan < 0 ? "success" : "neutral"}
          leftLabel="-20%"
          rightLabel="+50%"
        />
        <SliderRow
          label="Volume penjualan"
          min={-50}
          max={50}
          value={dVolume}
          onChange={setDVolume}
          badgeTone={dVolume > 0 ? "success" : dVolume < 0 ? "danger" : "neutral"}
          leftLabel="-50%"
          rightLabel="+50%"
        />
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => {
            setDBahan(0);
            setDVolume(0);
          }}
        >
          ↺ Kembalikan ke kondisi sekarang
        </Button>
      </Card>

      {/* Delta cards */}
      <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-2.5">
        <StatCard label="HPP per unit" value={formatRupiahClamped(now.hppUnit)} delta={hppDelta.text} deltaTone={hppDelta.tone} />
        <StatCard
          label="Untung per unit"
          value={formatRupiah(now.contributionMargin)}
          delta={contribDelta.text}
          deltaTone={contribDelta.tone}
        />
        <StatCard
          label="Laba bersih / bln"
          value={formatRupiah(now.netProfitMonthly)}
          delta={profitDelta.text}
          deltaTone={profitDelta.tone}
        />
        <StatCard
          label="BEP"
          value={now.bepUnitCeil !== null ? `${now.bepUnitCeil} unit` : "—"}
          delta={bepDelta.text}
          deltaTone={bepDelta.tone}
        />
      </div>

      {/* Verdict */}
      <div
        className={
          "mt-3.5 rounded-kartu-sm border px-4 py-3.5 font-sans text-[13px] font-semibold leading-normal " +
          (verdictBad
            ? "border-salmon-garis bg-salmon text-bata-teks"
            : verdictWarn
              ? "border-madu-garis bg-madu text-madu-teks"
              : "border-mint-garis bg-mint text-pekat")
        }
      >
        {verdictBad
          ? "Skenario ini bikin rugi. Pertimbangkan naikkan harga jual atau cari pemasok bahan lebih murah."
          : verdictWarn
            ? "Masih untung, tapi labamu terpangkas lebih dari separuh. Siapkan rencana cadangan."
            : "Usahamu masih sehat di skenario ini. Aman!"}
      </div>

      <Button
        variant="ghostDashed"
        block
        className="mt-3.5"
        loading={saving}
        disabled={dBahan === 0 && dVolume === 0}
        onClick={onSave}
      >
        Simpan skenario ini
      </Button>
    </div>
  );
}

function SliderRow({
  label,
  min,
  max,
  value,
  onChange,
  badgeTone,
  leftLabel,
  rightLabel,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  badgeTone: "success" | "danger" | "neutral";
  leftLabel: string;
  rightLabel: string;
}) {
  const badgeText = `${value > 0 ? "naik +" : value < 0 ? "turun " : ""}${value}%`;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div className="font-sans text-sm font-bold">{label}</div>
        <Badge variant={badgeTone}>{badgeText}</Badge>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
        aria-label={label}
      />
      <div className="flex justify-between font-mono text-[10.5px] text-teks-samar">
        <span>{leftLabel}</span>
        <span>0</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}
