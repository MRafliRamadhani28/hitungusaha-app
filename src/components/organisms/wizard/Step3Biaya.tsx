"use client";

import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/atoms/Button";
import { TipCard } from "@/components/atoms/TipCard";
import { SimpleCostRow } from "@/components/molecules/SimpleCostRow";
import { useWizard } from "@/store/wizard";
import { toast } from "@/lib/toast";

export function Step3Biaya() {
  const {
    tenaga,
    overhead,
    addTenaga,
    updateTenaga,
    removeTenaga,
    restoreTenaga,
    addOverhead,
    updateOverhead,
    removeOverhead,
    restoreOverhead,
  } = useWizard();

  const removeWithUndo = (
    label: string,
    remover: (id: string) => { row: { nama: string }; index: number } | null,
    restorer: (row: never, index: number) => void,
    id: string,
  ) => {
    const removed = remover(id);
    if (!removed) return;
    toast.warning(`${label} "${removed.row.nama || "tanpa nama"}" dihapus.`, {
      action: { label: "Urungkan", onClick: () => restorer(removed.row as never, removed.index) },
    });
  };

  return (
    <>
      <p className="mt-4 font-sans text-[13px] font-medium leading-normal text-teks-lembut">
        Biaya selain bahan untuk <b className="text-pekat">1 batch</b> — upah kerja dan biaya rutin.
      </p>

      <div className="mt-3 font-sans text-xs font-bold uppercase tracking-wide text-teks-samar">
        Tenaga kerja
      </div>
      <div className="mt-2 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {tenaga.map((t) => (
            <SimpleCostRow
              key={t.id}
              value={{ nama: t.nama, biaya: t.biaya }}
              placeholder="mis. Upah jahit"
              onChange={(patch) => updateTenaga(t.id, patch)}
              onRemove={() => removeWithUndo("Upah", removeTenaga, restoreTenaga, t.id)}
            />
          ))}
        </AnimatePresence>
        <Button variant="ghostDashed" block onClick={addTenaga} className="text-[13px]">
          + Tambah upah
        </Button>
      </div>

      <div className="mt-4 font-sans text-xs font-bold uppercase tracking-wide text-teks-samar">
        Overhead (listrik, gas, sewa, penyusutan alat)
      </div>
      <div className="mt-2 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {overhead.map((o) => (
            <SimpleCostRow
              key={o.id}
              value={{ nama: o.nama, biaya: o.biaya }}
              placeholder="mis. Listrik"
              onChange={(patch) => updateOverhead(o.id, patch)}
              onRemove={() => removeWithUndo("Biaya", removeOverhead, restoreOverhead, o.id)}
            />
          ))}
        </AnimatePresence>
        <Button variant="ghostDashed" block onClick={addOverhead} className="text-[13px]">
          + Tambah biaya
        </Button>
      </div>

      <TipCard title="Penyusutan alat itu apa?" className="mt-3">
        Harga alat dibagi umur pakainya. Hakpen Rp 180.000 tahan ± 12 batch → Rp 15.000 per batch.
      </TipCard>
    </>
  );
}
