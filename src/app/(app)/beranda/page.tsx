import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getProductCount, getLatestProduct } from "@/lib/data/products";
import { summarizeProduct } from "@/lib/product-summary";
import { Logo } from "@/components/atoms/Logo";
import { ThemeToggle } from "@/components/atoms/ThemeToggle";
import { Badge } from "@/components/atoms/Badge";
import { RuasModalBar } from "@/components/molecules/RuasModalBar";
import { formatRupiahClamped } from "@/lib/money";

export default async function BerandaPage() {
  const user = await requireUser();
  const [count, latest] = await Promise.all([
    getProductCount(user.id),
    getLatestProduct(user.id),
  ]);
  const firstName = user.name?.split(" ")[0] ?? "Kawan";
  const summary = latest ? summarizeProduct(latest) : null;
  const initials = (user.name ?? "??")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="animate-fade-up mx-auto max-w-[560px] px-5 py-[22px]">
      {/* Header (mobile) */}
      <div className="flex items-center justify-between desk:hidden">
        <div className="flex items-center gap-2">
          <Logo size={34} />
          <div className="font-display text-[17px] font-bold">HitungUsaha</div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="grid size-[38px] place-items-center rounded-pil bg-pasir font-sans text-[13px] font-bold text-daun">
            {initials}
          </div>
        </div>
      </div>

      <h1 className="mt-[22px] font-display text-[27px] font-bold leading-tight">
        Halo, {firstName}!
        <br />
        Yuk hitung modalmu
      </h1>
      <p className="mt-1.5 font-sans text-sm font-medium leading-normal text-teks-lembut">
        Tahu HPP dan harga jual yang pas dalam 5 menit.
      </p>

      <div className="mt-[18px] flex flex-col gap-3">
        {/* CTA utama */}
        <Link
          href="/wizard"
          className="group relative overflow-hidden rounded-kartu bg-daun p-5 transition-transform hover:-translate-y-0.5"
        >
          <div className="absolute -right-7 -top-7 size-[120px] rounded-pil bg-kunyit/20" />
          <div className="font-display text-[19px] font-bold text-susu">Hitung HPP produk baru</div>
          <div className="mt-1 font-sans text-[13px] font-medium leading-normal text-daun-teks-terang">
            Dipandu langkah demi langkah — bahan, tenaga, sampai harga jual.
          </div>
          <div className="mt-3.5 inline-flex min-h-touch items-center gap-2 rounded-pil bg-kunyit px-5 py-3 font-sans text-sm font-bold text-pekat">
            Mulai Hitung HPP →
          </div>
        </Link>

        {/* Kelola produk */}
        <Link
          href="/produk"
          className="flex items-center justify-between rounded-kartu border border-garis bg-susu p-4 hover:bg-krem"
        >
          <div>
            <div className="font-sans text-[15px] font-bold">Kelola produkmu</div>
            <div className="font-sans text-xs font-medium text-teks-samar">
              {count} produk tersimpan
            </div>
          </div>
          <div className="grid size-9 place-items-center rounded-pil bg-pasir text-[15px] font-bold text-daun">
            →
          </div>
        </Link>

        {/* Terakhir dihitung */}
        {summary && latest && (
          <>
            <div className="mt-1.5 font-sans text-xs font-bold uppercase tracking-wide text-teks-samar">
              Terakhir dihitung
            </div>
            <Link
              href={`/dasbor/${latest.id}`}
              className="rounded-kartu border border-garis bg-susu p-4 hover:border-daun"
            >
              <div className="flex items-center justify-between">
                <div className="font-sans text-[15px] font-bold">{summary.nama}</div>
                <Badge variant="success">margin {Math.round(summary.marginPct)}%</Badge>
              </div>
              <div className="mt-2.5 flex gap-[18px]">
                <div>
                  <div className="font-sans text-[11px] font-medium text-teks-samar">HPP / unit</div>
                  <div className="font-mono text-base font-bold tabular-nums">
                    {formatRupiahClamped(summary.hppUnit)}
                  </div>
                </div>
                <div>
                  <div className="font-sans text-[11px] font-medium text-teks-samar">Harga jual</div>
                  <div className="font-mono text-base font-bold tabular-nums text-daun">
                    {formatRupiahClamped(summary.sellingPrice)}
                  </div>
                </div>
              </div>
              <RuasModalBar
                className="mt-3"
                bahan={summary.composition.bahan}
                tenaga={summary.composition.tenaga}
                overhead={summary.composition.overhead}
              />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
