import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getProductById } from "@/lib/data/products";
import { summarizeProduct } from "@/lib/product-summary";
import { computeBep, computeAnalysis } from "@/lib/calculations";
import { formatRupiah, formatRupiahClamped } from "@/lib/money";
import { Logo } from "@/components/atoms/Logo";
import { PrintButton } from "@/components/organisms/PrintButton";

/**
 * Laporan cetak/PDF — ringkasan HPP, harga, BEP, dan analisa kelayakan.
 * Di luar (app) shell agar cetakan bersih; dilindungi via requireUser +
 * proxy (/laporan protected).
 */
export default async function LaporanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const product = await getProductById(user.id, id);
  if (!product) notFound();

  const s = summarizeProduct(product);
  const bp = product.businessProfile;
  const fixed = bp?.fixedCostBulanan ?? 0;
  const volume = bp?.targetPenjualanBulanan ?? 0;
  const modal = bp?.totalInvestasiAwal ?? 0;

  const bep = computeBep({ sellingPrice: s.sellingPrice, variableCostPerUnit: s.hppUnit, fixedCostMonthly: fixed });
  const analysis = computeAnalysis({
    sellingPrice: s.sellingPrice,
    hppUnit: s.hppUnit,
    fixedCostMonthly: fixed,
    targetVolumeMonthly: volume,
    totalInvestment: modal,
  });

  const rows = (
    label: string,
    value: string,
  ) => (
    <div className="flex justify-between border-b border-garis-lembut py-2 font-sans text-[13px]">
      <span className="text-teks-lembut">{label}</span>
      <span className="font-mono font-bold tabular-nums">{value}</span>
    </div>
  );

  return (
    <div className="mx-auto max-w-[720px] px-6 py-8">
      <div className="mb-4 flex items-center justify-between no-print">
        <Link href={`/dasbor/${id}`} className="font-sans text-sm font-semibold text-daun">
          ← Kembali ke dasbor
        </Link>
        <PrintButton />
      </div>

      <div className="rounded-kartu border border-garis bg-susu p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-garis pb-4">
          <div className="flex items-center gap-2.5">
            <Logo size={36} />
            <div>
              <div className="font-display text-lg font-bold">HitungUsaha</div>
              <div className="font-sans text-[11px] font-medium text-teks-samar">
                Laporan Analisa Usaha
              </div>
            </div>
          </div>
          <div className="text-right font-sans text-[11px] text-teks-samar">
            {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
          </div>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold">{s.nama}</h1>
        <div className="font-sans text-[13px] text-teks-lembut">
          {product.kategori} · {product.batchSize} unit/batch
        </div>

        {/* HPP */}
        <Section title="Harga Pokok Produksi (HPP)">
          {rows("Biaya bahan baku (per unit)", formatRupiahClamped(s.perUnit.bahan))}
          {rows("Tenaga kerja (per unit)", formatRupiahClamped(s.perUnit.tenaga))}
          {rows("Overhead (per unit)", formatRupiahClamped(s.perUnit.overhead))}
          {rows("HPP per unit", formatRupiahClamped(s.hppUnit))}
        </Section>

        {/* Harga jual */}
        <Section title="Harga Jual">
          {rows("Mode penetapan", product.pricingMode === "MARGIN" ? "Margin" : "Markup")}
          {rows("Nilai", `${(product.pricingValue / 100).toFixed(0)}%`)}
          {rows("Harga jual", formatRupiahClamped(s.sellingPrice))}
          {rows("Untung per unit", formatRupiah(s.profitPerUnit))}
          {rows("Margin kotor", `${Math.round(s.marginPct)}%`)}
        </Section>

        {/* BEP */}
        <Section title="Titik Impas (BEP)">
          {rows("Biaya tetap / bulan", formatRupiahClamped(fixed))}
          {rows("BEP unit / bulan", bep.viable ? `${bep.bepUnitCeil} unit` : "Tidak balik modal")}
          {rows("BEP rupiah / bulan", bep.viable ? formatRupiah(bep.bepRupiah) : "—")}
        </Section>

        {/* Analisa */}
        <Section title="Analisa Kelayakan (per bulan)">
          {rows("Perkiraan terjual", `${volume} unit`)}
          {rows("Pendapatan", formatRupiah(analysis.revenueMonthly))}
          {rows("Total biaya", formatRupiah(analysis.totalCostMonthly))}
          {rows("Laba bersih", formatRupiah(analysis.netProfitMonthly))}
          {rows("Modal awal", formatRupiahClamped(modal))}
          {rows("Payback period", analysis.paybackMonths !== null ? `${analysis.paybackMonths.toFixed(1)} bulan` : "—")}
          {rows("R/C ratio", analysis.rcRatio.toFixed(2))}
        </Section>

        <div className="mt-6 font-sans text-[11px] text-teks-samar">
          Dibuat dengan HitungUsaha · Semua nilai dalam Rupiah.
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <h2 className="mb-1 font-display text-sm font-bold uppercase tracking-wide text-daun">{title}</h2>
      {children}
    </div>
  );
}
