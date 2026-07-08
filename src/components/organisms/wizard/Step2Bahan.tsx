"use client";

import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/atoms/Button";
import { TipCard } from "@/components/atoms/TipCard";
import { CostItemRow } from "@/components/molecules/CostItemRow";
import { useWizard } from "@/store/wizard";
import { toast } from "@/lib/toast";

export function Step2Bahan() {
  const { bahan, batch, addBahan, updateBahan, removeBahan, restoreBahan } = useWizard();

  const onRemove = (id: string) => {
    const removed = removeBahan(id);
    if (!removed) return;
    toast.warning(`Bahan "${removed.row.nama || "tanpa nama"}" dihapus.`, {
      action: {
        label: "Urungkan",
        onClick: () => restoreBahan(removed.row, removed.index),
      },
    });
  };

  const onAdd = () => {
    addBahan();
    toast.success("Bahan baru ditambahkan — isi nama dan harganya.");
  };

  return (
    <>
      <p className="mt-4 font-sans text-[13px] font-medium leading-normal text-teks-lembut">
        Masukkan bahan untuk <b className="text-pekat">1 batch = {batch} unit</b>. Nanti kami bagi
        otomatis per unit.
      </p>
      <div className="mt-3 flex flex-col gap-2.5">
        <AnimatePresence initial={false}>
          {bahan.map((b) => (
            <CostItemRow
              key={b.id}
              value={b}
              onChange={(patch) => updateBahan(b.id, patch)}
              onRemove={() => onRemove(b.id)}
            />
          ))}
        </AnimatePresence>
        <Button variant="ghostDashed" block onClick={onAdd}>
          + Tambah bahan lain
        </Button>
      </div>

      <TipCard title="Beli kiloan, pakai gram?" className="mt-3">
        Pilih satuan <b>gram</b> lalu isi harga per gram (harga per kg ÷ 1000). Contoh: benang Rp
        90.000/kg = Rp 90/gram.
      </TipCard>
    </>
  );
}
