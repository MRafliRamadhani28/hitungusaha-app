"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/atoms/Card";
import { Button } from "@/components/atoms/Button";
import { Slider } from "@/components/atoms/Slider";
import { CountUpRupiah } from "@/components/atoms/CountUp";
import { StickySummaryBar } from "@/components/molecules/StickySummaryBar";
import { useWizard, type PriceChoice } from "@/store/wizard";
import { draftHpp, draftPricing } from "@/lib/draft-calc";
import { actualMargin, actualMarkup } from "@/lib/calculations/pricing";
import { formatRupiahClamped } from "@/lib/money";
import { createProduct } from "@/actions/product.actions";
import { toast } from "@/lib/toast";
import type { ProductWizardInput } from "@/schemas/product.schema";
import { cn } from "@/lib/utils";

export function HargaJualPanel() {
  const router = useRouter();
  const store = useWizard();
  const { nama, kategori, batch, bahan, tenaga, overhead, mode, pct, priceChoice, setStep, set } =
    store;

  const hpp = draftHpp({ bahan, tenaga, overhead, batch });
  const pricing = draftPricing(hpp.hppUnit, mode, pct, priceChoice);
  const price = pricing.priceFinal;

  const hppShareRaw = price > 0 ? (hpp.hppUnit / price) * 100 : 50;
  const hppShare = Math.min(92, hppShareRaw);
  const profitShare = Math.max(8, 100 - hppShareRaw);
  const marginPct = actualMargin(price, hpp.hppUnit) * 100;
  const markupPct = actualMarkup(price, hpp.hppUnit) * 100;

  const roundOptions: { key: PriceChoice; label: string; price: number }[] = [
    { key: "mentah", label: "tanpa pembulatan", price: pricing.rawPrice },
    { key: "r1000", label: "bulat ke ribuan", price: pricing.round1000 },
    { key: "psych", label: "harga psikologis ✦", price: pricing.psychological },
  ];

  const buildPayload = (): ProductWizardInput => {
    const materials = bahan
      .filter((b) => b.nama.trim() !== "" || b.harga > 0)
      .map((b) => ({
        nama: b.nama.trim() || "Bahan",
        hargaBeli: b.harga,
        jumlahBeli: 1,
        satuanBeli: b.satuan,
        jumlahPakai: b.jumlah,
        satuanPakai: b.satuan,
      }));
    const labor = tenaga
      .filter((t) => t.nama.trim() !== "" || t.biaya > 0)
      .map((t) => ({ deskripsi: t.nama.trim() || "Upah", biayaPerBatch: t.biaya }));
    const overheadPayload = overhead
      .filter((o) => o.nama.trim() !== "" || o.biaya > 0)
      .map((o) => ({ nama: o.nama.trim() || "Biaya", biayaPerBatch: o.biaya }));

    return {
      nama: nama.trim(),
      kategori,
      unitLabel: "pcs",
      batchSize: batch,
      pricingMode: mode,
      pricingValue: Math.round(pct * 100),
      sellingPrice: price,
      materials,
      labor,
      overhead: overheadPayload,
    };
  };

  const onSave = async () => {
    const payload = buildPayload();
    const promise = createProduct(payload).then((res) => {
      if (!res.ok) throw new Error(res.error);
      return res.data;
    });
    toast.promise(promise, {
      loading: "Menyimpan produk…",
      success: `Harga jual ${formatRupiahClamped(price)} tersimpan.`,
      error: (e) => (e instanceof Error ? e.message : "Gagal menyimpan."),
    });
    try {
      const data = await promise;
      store.reset();
      router.push(`/dasbor/${data.id}`);
    } catch {
      /* toast sudah menampilkan error */
    }
  };

  return (
    <>
      <div className="animate-fade-up mx-auto max-w-[560px] px-5 pt-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => {
              setStep(4);
              router.push("/wizard");
            }}
            className="grid size-10 place-items-center rounded-pil border border-garis bg-susu text-[15px] font-bold hover:bg-krem cursor-pointer"
          >
            ←
          </button>
          <div className="flex-1">
            <div className="font-display text-[17px] font-bold">Tentukan Harga Jual</div>
            <div className="font-sans text-xs font-medium text-teks-samar">
              {nama || "Produk"} · HPP {formatRupiahClamped(hpp.hppUnit)}
            </div>
          </div>
        </div>

        {/* Mode + slider + visual */}
        <Card className="mt-4 p-[18px]">
          <div className="flex gap-1 rounded-pil bg-pasir p-1">
            {(["MARGIN", "MARKUP"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => set("mode", m)}
                className={cn(
                  "min-h-touch flex-1 rounded-pil py-2.5 font-sans text-[13px] font-bold cursor-pointer transition-colors",
                  mode === m ? "bg-daun text-susu" : "bg-transparent text-teks-lembut",
                )}
              >
                {m === "MARGIN" ? "Margin" : "Markup"}
              </button>
            ))}
          </div>

          <p className="mt-3.5 font-sans text-[12.5px] font-medium leading-relaxed text-teks-lembut">
            {mode === "MARGIN"
              ? "Margin = untung dihitung dari HARGA JUAL. Margin 40% artinya 40% dari harga yang dibayar pembeli adalah untungmu."
              : "Markup = untung dihitung dari HPP (modal). Markup 40% artinya harga jual = modal + 40% dari modal."}
          </p>

          <div className="mt-3.5">
            <Slider
              min={5}
              max={70}
              step={1}
              value={pct}
              onValueChange={(n) => set("pct", n)}
              valueLabel={`${pct}%`}
              aria-label="Persentase margin atau markup"
            />
          </div>

          {/* HPP + Untung */}
          <div className="mt-4">
            <div className="mb-1.5 font-sans text-[11px] font-semibold text-teks-samar">
              Harga jualmu terdiri dari:
            </div>
            <div className="flex h-[38px] overflow-hidden rounded-input">
              <div
                className="grid min-w-[60px] place-items-center bg-daun font-mono text-[11.5px] font-bold text-susu"
                style={{ width: `${hppShare}%` }}
              >
                HPP
              </div>
              <div
                className="grid min-w-[60px] place-items-center bg-kunyit font-mono text-[11.5px] font-bold text-pekat"
                style={{ width: `${profitShare}%` }}
              >
                Untung
              </div>
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[11px] font-semibold text-teks-samar">
              <span>{formatRupiahClamped(hpp.hppUnit)}</span>
              <span className="text-emas-teks">+ {formatRupiahClamped(pricing.profitFinal)}</span>
            </div>
            <div className="mt-2 font-sans text-xs font-medium leading-normal text-teks-samar">
              {mode === "MARGIN"
                ? `Margin ${pct}% setara markup ${markupPct.toFixed(0)}% — dua istilah, untung sama.`
                : `Markup ${pct}% setara margin ${marginPct.toFixed(0)}% — dua istilah, untung sama.`}
            </div>
          </div>
        </Card>

        {/* Hero harga */}
        <div className="relative mt-3.5 overflow-hidden rounded-kartu-lg bg-daun p-5 text-center">
          <div className="absolute -right-8 -top-10 size-[130px] rounded-pil bg-kunyit/15" />
          <div className="font-sans text-[11px] font-semibold uppercase tracking-[1px] text-daun-teks">
            Harga jual disarankan
          </div>
          <CountUpRupiah
            value={price}
            className="mt-1 block font-mono text-[42px] font-extrabold tracking-tight text-kunyit tabular-nums"
          />
          <div className="font-sans text-[13px] font-medium text-daun-teks-terang">
            untung {formatRupiahClamped(pricing.profitFinal)} per unit
          </div>
        </div>

        {/* Pembulatan */}
        <Card className="mt-3.5 p-4">
          <div className="font-sans text-sm font-bold">Pembulatan harga</div>
          <div className="mt-0.5 font-sans text-xs font-medium leading-normal text-teks-samar">
            Harga berakhiran 900 terasa lebih murah di mata pembeli.
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {roundOptions.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => set("priceChoice", r.key)}
                className={cn(
                  "min-h-touch-lg rounded-input px-3.5 py-2.5 text-left cursor-pointer",
                  priceChoice === r.key
                    ? "border-2 border-daun bg-mint text-pekat"
                    : "border border-garis bg-susu text-teks-lembut",
                )}
              >
                <span className="block font-mono text-sm font-bold tabular-nums">
                  {formatRupiahClamped(r.price)}
                </span>
                <span className="mt-0.5 block font-sans text-[10.5px] font-semibold opacity-75">
                  {r.label}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <div className="h-24" />
      </div>

      <StickySummaryBar
        label={`Harga final · margin ${marginPct.toFixed(0)}%`}
        value={formatRupiahClamped(price)}
      >
        <Button variant="accent" size="lg" onClick={onSave} className="whitespace-nowrap">
          Simpan &amp; Lihat BEP →
        </Button>
      </StickySummaryBar>
    </>
  );
}
