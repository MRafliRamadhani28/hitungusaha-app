"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/atoms/Card";
import { CurrencyInput } from "@/components/atoms/CurrencyInput";
import { TipCard } from "@/components/atoms/TipCard";
import { StatCard } from "@/components/molecules/StatCard";
import { BEPChart } from "./BEPChart";
import { computeBep, computeAnalysis } from "@/lib/calculations";
import { formatRupiah, formatRupiahClamped } from "@/lib/money";
import { updateBusinessProfile } from "@/actions/product.actions";
import { toast } from "@/lib/toast";

export interface DashboardBEPProps {
  productId: string;
  nama: string;
  hppUnit: number;
  sellingPrice: number;
  initialFixed: number;
  initialVolume: number;
  initialModal: number;
}

export function DashboardBEP({
  productId,
  nama,
  hppUnit,
  sellingPrice,
  initialFixed,
  initialVolume,
  initialModal,
}: DashboardBEPProps) {
  const [fixed, setFixed] = useState(initialFixed);
  const [volume, setVolume] = useState(initialVolume);
  const [modal, setModal] = useState(initialModal);
  const [scrub, setScrub] = useState(Math.max(1, initialVolume));

  // Persist perubahan business profile (debounced, optimistik).
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persist = (next: { fixed: number; volume: number; modal: number }) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const res = await updateBusinessProfile({
        productId,
        fixedCostBulanan: next.fixed,
        targetPenjualanBulanan: next.volume,
        totalInvestasiAwal: next.modal,
      });
      if (!res.ok) toast.error(res.error);
    }, 700);
  };
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const bep = computeBep({
    sellingPrice,
    variableCostPerUnit: hppUnit,
    fixedCostMonthly: fixed,
  });
  const analysis = computeAnalysis({
    sellingPrice,
    hppUnit,
    fixedCostMonthly: fixed,
    targetVolumeMonthly: volume,
    totalInvestment: modal,
  });

  const metrics = [
    {
      label: "BEP unit",
      value: bep.viable ? `${bep.bepUnitCeil} unit` : "—",
      hint: "terjual segini per bulan = balik modal biaya tetap",
    },
    {
      label: "BEP rupiah",
      value: bep.viable ? formatRupiah(bep.bepRupiah) : "—",
      hint: "omzet minimum per bulan",
    },
    {
      label: "Margin kotor",
      value: `${(analysis.grossMarginPct * 100).toFixed(0)}%`,
      hint: "untung ÷ harga jual",
      tone: "success" as const,
    },
    {
      label: "Laba bersih / bln",
      value: formatRupiah(analysis.netProfitMonthly),
      hint: `${volume} unit × untung − biaya tetap`,
      tone: analysis.netProfitMonthly >= 0 ? ("success" as const) : ("danger" as const),
    },
    {
      label: "Payback period",
      value: analysis.paybackMonths !== null ? `${analysis.paybackMonths.toFixed(1)} bln` : "—",
      hint: "modal awal kembali dalam",
    },
    {
      label: "R/C ratio",
      value: analysis.rcRatio.toFixed(2),
      hint: analysis.rcRatio >= 1 ? "di atas 1 = layak jalan" : "di bawah 1 = rugi",
      tone: analysis.rcRatio >= 1 ? ("success" as const) : ("danger" as const),
    },
  ];

  return (
    <div className="animate-fade-up mx-auto max-w-[980px] px-5 py-[22px]">
      <h1 className="font-display text-[22px] font-bold">Dasbor BEP &amp; Analisa</h1>
      <div className="mt-0.5 font-sans text-[13px] font-medium text-teks-lembut">
        {nama} · jual {formatRupiahClamped(sellingPrice)} · HPP {formatRupiahClamped(hppUnit)}
      </div>

      {/* Input asumsi */}
      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
        <InputCard label="Biaya tetap / bulan" value={fixed} onChange={(v) => { setFixed(v); persist({ fixed: v, volume, modal }); }} />
        <InputCard
          label="Perkiraan terjual / bulan"
          value={volume}
          onChange={(v) => {
            setVolume(v);
            setScrub(Math.max(1, v));
            persist({ fixed, volume: v, modal });
          }}
        />
        <InputCard label="Modal awal (alat dll.)" value={modal} onChange={(v) => { setModal(v); persist({ fixed, volume, modal: v }); }} />
      </div>

      {/* Grafik BEP */}
      <Card className="mt-3.5 p-4.5 p-[18px]">
        <div className="flex flex-wrap items-baseline justify-between gap-1.5">
          <div className="font-sans text-[15px] font-bold">Grafik titik impas</div>
          <div className="font-mono text-xs font-semibold text-daun">
            {bep.viable ? `Balik modal di ${bep.bepUnitCeil} unit/bulan` : "Harga belum menutup HPP"}
          </div>
        </div>
        <div className="mt-2">
          <BEPChart
            sellingPrice={sellingPrice}
            hppUnit={hppUnit}
            fixedCost={fixed}
            scrubValue={scrub}
            onScrub={setScrub}
          />
        </div>
      </Card>

      {/* Metrik */}
      <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
        {metrics.map((m) => (
          <StatCard key={m.label} label={m.label} value={m.value} hint={m.hint} tone={m.tone} />
        ))}
      </div>

      <TipCard className="mt-3">
        <b>BEP</b> (Break Even Point) = titik balik modal. Di bawah{" "}
        {bep.viable ? bep.bepUnitCeil : "—"} unit/bulan kamu masih nombok biaya tetap; di atasnya
        mulai untung.
      </TipCard>

      <Link
        href={`/simulasi/${productId}`}
        className="mt-3.5 flex min-h-touch-lg w-full items-center justify-center rounded-pil border border-garis bg-susu py-3.5 font-sans text-sm font-bold text-daun hover:bg-krem"
      >
        Coba simulasi: kalau harga bahan naik? →
      </Link>
      <Link
        href={`/laporan/${productId}`}
        className="mt-2.5 flex min-h-touch-lg w-full items-center justify-center rounded-pil border border-garis bg-susu py-3.5 font-sans text-sm font-bold text-teks-lembut hover:bg-krem"
      >
        🖨 Cetak laporan PDF
      </Link>
    </div>
  );
}

function InputCard({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <Card radius="sm" className="p-3.5">
      <div className="font-sans text-[11px] font-semibold text-teks-samar">{label}</div>
      <CurrencyInput compact className="mt-1.5" value={value} onValueChange={onChange} />
    </Card>
  );
}
