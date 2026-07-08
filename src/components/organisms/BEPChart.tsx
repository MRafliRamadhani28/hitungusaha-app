"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ReferenceLine,
  ReferenceDot,
  ReferenceArea,
  ResponsiveContainer,
} from "recharts";
import { Slider } from "@/components/atoms/Slider";
import { computeBep, profitAtVolume } from "@/lib/calculations";
import { formatRupiahClamped } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * BEPChart (organism) — grafik titik impas (Recharts). 3 garis: pendapatan
 * (Daun), total biaya (Kunyit-tua), biaya tetap (Jerami dashed). Area
 * kiri-BEP diarsir Salmon (zona rugi), kanan-BEP Mint (zona untung).
 * Titik impas Kunyit ber-ring. Scrubber slider di bawah + badge untung/rugi.
 * State: normal · harga < HPP (pesan "harga belum menutup HPP").
 */
export interface BEPChartProps {
  sellingPrice: number;
  hppUnit: number; // variable cost per unit
  fixedCost: number;
  scrubValue: number;
  onScrub: (units: number) => void;
}

export function BEPChart({
  sellingPrice,
  hppUnit,
  fixedCost,
  scrubValue,
  onScrub,
}: BEPChartProps) {
  const bep = computeBep({
    sellingPrice,
    variableCostPerUnit: hppUnit,
    fixedCostMonthly: fixedCost,
  });
  const viable = bep.viable;
  const bepUnit = viable ? bep.bepUnit : 0;

  // Domain sumbu-x: cukup lebar melebihi BEP & volume acuan.
  const xMax = Math.max(Math.ceil(bepUnit * 1.7), scrubValue * 1.4, 20);
  const step = Math.max(1, Math.round(xMax / 40));
  const data: { u: number; revenue: number; total: number; fixed: number }[] = [];
  for (let u = 0; u <= xMax; u += step) {
    data.push({ u, revenue: sellingPrice * u, total: fixedCost + hppUnit * u, fixed: fixedCost });
  }
  if (data[data.length - 1]?.u !== xMax) {
    data.push({ u: xMax, revenue: sellingPrice * xMax, total: fixedCost + hppUnit * xMax, fixed: fixedCost });
  }

  const scrubProfit = profitAtVolume(
    { sellingPrice, variableCostPerUnit: hppUnit, fixedCostMonthly: fixedCost },
    scrubValue,
  );

  return (
    <div>
      <div className="relative">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 12, right: 8, bottom: 4, left: 8 }}>
            <XAxis
              dataKey="u"
              type="number"
              domain={[0, xMax]}
              tick={{ fontSize: 10, fontFamily: "var(--font-mono)", fill: "#8A9088" }}
              tickLine={false}
              axisLine={{ stroke: "#E4DAC4" }}
            />
            <YAxis hide domain={[0, "dataMax"]} />

            {viable && (
              <>
                <ReferenceArea x1={0} x2={bepUnit} fill="#C9573B" fillOpacity={0.07} />
                <ReferenceArea x1={bepUnit} x2={xMax} fill="#256B43" fillOpacity={0.08} />
              </>
            )}

            <Line
              type="monotone"
              dataKey="fixed"
              stroke="#C9B98F"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#E8A020"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#256B43"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />

            <ReferenceLine x={scrubValue} stroke="#1C3A2A" strokeDasharray="3 3" strokeOpacity={0.5} />

            {viable && (
              <ReferenceDot
                x={bepUnit}
                y={sellingPrice * bepUnit}
                r={7}
                fill="#F2B33D"
                stroke="#1C3A2A"
                strokeWidth={2}
              />
            )}
          </LineChart>
        </ResponsiveContainer>

        {!viable && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="rounded-input border border-salmon-garis bg-salmon px-3 py-2 font-sans text-xs font-semibold text-bata-teks">
              Harga belum menutup HPP
            </div>
          </div>
        )}
      </div>

      {/* Scrubber */}
      <Slider
        min={0}
        max={Math.round(xMax)}
        step={1}
        value={scrubValue}
        onValueChange={onScrub}
        aria-label="Geser jumlah unit"
        className="mt-1"
      />
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="font-sans text-xs font-semibold text-teks-lembut">
          Jika terjual <b className="font-mono">{scrubValue}</b> unit/bln:
        </div>
        <div
          className={cn(
            "rounded-pil px-3 py-1.5 font-mono text-[13px] font-bold tabular-nums",
            scrubProfit >= 0 ? "bg-mint text-daun" : "bg-salmon text-bata-teks-tua",
          )}
        >
          {scrubProfit >= 0 ? "untung " : "rugi "}
          {formatRupiahClamped(Math.abs(scrubProfit))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap gap-3.5">
        <LegendItem color="bg-daun" label="Pendapatan" />
        <LegendItem color="bg-kunyit-tua" label="Total biaya" />
        <LegendItem color="bg-jerami" label="Biaya tetap" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 font-sans text-[11px] font-medium text-teks-lembut">
      <div className={cn("h-[3px] w-4 rounded-[2px]", color)} />
      {label}
    </div>
  );
}
