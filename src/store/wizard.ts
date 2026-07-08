"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Zustand — HANYA state UI/draft wizard (bukan data bisnis; itu di DB).
 * Dipersist ke localStorage agar draft tidak hilang saat pindah step /
 * reload. Di-commit ke database via server action di akhir.
 */

let seq = 0;
const uid = () => `row-${Date.now()}-${seq++}`;

export interface BahanRow {
  id: string;
  nama: string;
  jumlah: number;
  harga: number;
  satuan: string;
}
export interface SimpleRow {
  id: string;
  nama: string;
  biaya: number;
}

export type PricingMode = "MARKUP" | "MARGIN";
export type PriceChoice = "mentah" | "r1000" | "psych";

interface WizardState {
  step: number;
  nama: string;
  kategori: string;
  batch: number;
  bahan: BahanRow[];
  tenaga: SimpleRow[];
  overhead: SimpleRow[];
  mode: PricingMode;
  pct: number; // persen (0-90)
  priceChoice: PriceChoice;

  setStep: (step: number) => void;
  set: <K extends keyof WizardState>(key: K, value: WizardState[K]) => void;

  addBahan: () => void;
  updateBahan: (id: string, patch: Partial<BahanRow>) => void;
  removeBahan: (id: string) => { row: BahanRow; index: number } | null;
  restoreBahan: (row: BahanRow, index: number) => void;

  addTenaga: () => void;
  updateTenaga: (id: string, patch: Partial<SimpleRow>) => void;
  removeTenaga: (id: string) => { row: SimpleRow; index: number } | null;
  restoreTenaga: (row: SimpleRow, index: number) => void;

  addOverhead: () => void;
  updateOverhead: (id: string, patch: Partial<SimpleRow>) => void;
  removeOverhead: (id: string) => { row: SimpleRow; index: number } | null;
  restoreOverhead: (row: SimpleRow, index: number) => void;

  reset: () => void;
}

const initialDraft = (): Pick<
  WizardState,
  "step" | "nama" | "kategori" | "batch" | "bahan" | "tenaga" | "overhead" | "mode" | "pct" | "priceChoice"
> => ({
  step: 1,
  nama: "",
  kategori: "Kerajinan",
  batch: 10,
  bahan: [{ id: uid(), nama: "", jumlah: 1, harga: 0, satuan: "pcs" }],
  tenaga: [{ id: uid(), nama: "", biaya: 0 }],
  overhead: [{ id: uid(), nama: "", biaya: 0 }],
  mode: "MARGIN",
  pct: 40,
  priceChoice: "psych",
});

export const useWizard = create<WizardState>()(
  persist(
    (set, get) => ({
      ...initialDraft(),

      setStep: (step) => set({ step }),
      set: (key, value) => set({ [key]: value } as Partial<WizardState>),

      addBahan: () =>
        set((s) => ({ bahan: [...s.bahan, { id: uid(), nama: "", jumlah: 1, harga: 0, satuan: "pcs" }] })),
      updateBahan: (id, patch) =>
        set((s) => ({ bahan: s.bahan.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      removeBahan: (id) => {
        const index = get().bahan.findIndex((b) => b.id === id);
        if (index < 0) return null;
        const row = get().bahan[index];
        set((s) => ({ bahan: s.bahan.filter((b) => b.id !== id) }));
        return { row, index };
      },
      restoreBahan: (row, index) =>
        set((s) => {
          const arr = s.bahan.slice();
          arr.splice(index, 0, row);
          return { bahan: arr };
        }),

      addTenaga: () => set((s) => ({ tenaga: [...s.tenaga, { id: uid(), nama: "", biaya: 0 }] })),
      updateTenaga: (id, patch) =>
        set((s) => ({ tenaga: s.tenaga.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      removeTenaga: (id) => {
        const index = get().tenaga.findIndex((t) => t.id === id);
        if (index < 0) return null;
        const row = get().tenaga[index];
        set((s) => ({ tenaga: s.tenaga.filter((t) => t.id !== id) }));
        return { row, index };
      },
      restoreTenaga: (row, index) =>
        set((s) => {
          const arr = s.tenaga.slice();
          arr.splice(index, 0, row);
          return { tenaga: arr };
        }),

      addOverhead: () => set((s) => ({ overhead: [...s.overhead, { id: uid(), nama: "", biaya: 0 }] })),
      updateOverhead: (id, patch) =>
        set((s) => ({ overhead: s.overhead.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
      removeOverhead: (id) => {
        const index = get().overhead.findIndex((o) => o.id === id);
        if (index < 0) return null;
        const row = get().overhead[index];
        set((s) => ({ overhead: s.overhead.filter((o) => o.id !== id) }));
        return { row, index };
      },
      restoreOverhead: (row, index) =>
        set((s) => {
          const arr = s.overhead.slice();
          arr.splice(index, 0, row);
          return { overhead: arr };
        }),

      reset: () => set(initialDraft()),
    }),
    { name: "hitungusaha-wizard-draft" },
  ),
);
