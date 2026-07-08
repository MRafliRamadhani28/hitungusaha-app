"use client";

import { Card } from "@/components/atoms/Card";
import { TextInput } from "@/components/atoms/TextInput";
import { Chip } from "@/components/atoms/Chip";
import { NumberInput } from "@/components/atoms/NumberInput";
import { TipCard } from "@/components/atoms/TipCard";
import { FormField } from "@/components/molecules/FormField";
import { useWizard } from "@/store/wizard";

const KATEGORI = ["Kuliner", "Kerajinan", "Jasa"];

export function Step1Info({ namaError }: { namaError?: string }) {
  const { nama, kategori, batch, set } = useWizard();

  return (
    <>
      <p className="mt-4 font-sans text-[13px] font-medium leading-normal text-teks-lembut">
        Ceritakan produkmu dulu. Semua bisa diubah nanti.
      </p>
      <Card className="mt-3.5 flex flex-col gap-3.5 p-4.5 p-[18px]">
        <FormField label="Nama produk" htmlFor="nama" error={namaError}>
          <TextInput
            id="nama"
            value={nama}
            error={!!namaError}
            onChange={(e) => set("nama", e.target.value)}
            placeholder="mis. Tas Rajut Mini"
          />
        </FormField>

        <div>
          <div className="mb-2 font-sans text-xs font-semibold text-teks-samar">Jenis usaha</div>
          <div className="flex flex-wrap gap-2">
            {KATEGORI.map((k) => (
              <Chip key={k} active={kategori === k} onClick={() => set("kategori", k)}>
                {k}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 font-sans text-xs font-semibold text-teks-samar">
            Sekali produksi jadi berapa unit?
          </div>
          <NumberInput value={batch} onValueChange={(n) => set("batch", n)} label="unit per batch" />
        </div>
      </Card>

      <TipCard title="Kenapa per batch?" className="mt-3">
        Bahan biasanya dibeli untuk banyak unit sekaligus. Isi total per batch — kami hitungkan biaya
        per unitnya.
      </TipCard>
    </>
  );
}
