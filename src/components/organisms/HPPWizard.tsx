"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import { WizardLayout } from "@/components/templates/WizardLayout";
import { StickySummaryBar } from "@/components/molecules/StickySummaryBar";
import { Step1Info } from "./wizard/Step1Info";
import { Step2Bahan } from "./wizard/Step2Bahan";
import { Step3Biaya } from "./wizard/Step3Biaya";
import { Step4Hasil } from "./wizard/Step4Hasil";
import { useWizard } from "@/store/wizard";
import { draftHpp } from "@/lib/draft-calc";
import { formatRupiahClamped } from "@/lib/money";
import { toast } from "@/lib/toast";

const STEP_TITLES = ["Info Produk", "Bahan Baku", "Tenaga & Overhead", "Hasil HPP"];

export function HPPWizard() {
  const router = useRouter();
  const { step, nama, batch, bahan, tenaga, overhead, setStep } = useWizard();
  const [namaError, setNamaError] = useState("");

  const hpp = draftHpp({ bahan, tenaga, overhead, batch });

  const bar = {
    1: {
      label: "Produk",
      value: `${nama || "Produk baru"} · ${batch} unit/batch`,
      cta: "Lanjut: Bahan →",
    },
    2: { label: "Total bahan (batch)", value: formatRupiahClamped(hpp.totalBahan), cta: "Lanjut: Biaya lain →" },
    3: { label: "Bahan + tenaga + overhead", value: formatRupiahClamped(hpp.hppBatch), cta: "Hitung HPP →" },
    4: { label: "HPP per unit", value: formatRupiahClamped(hpp.hppUnit), cta: "Tentukan Harga Jual →" },
  }[step]!;

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "auto" });

  const onBack = () => {
    if (step > 1) {
      setStep(step - 1);
      scrollTop();
    } else {
      router.push("/beranda");
    }
  };

  const onNext = () => {
    if (step === 1) {
      if (!nama.trim()) {
        setNamaError("Nama produk belum diisi — beri nama biar mudah dicari nanti.");
        return;
      }
      setNamaError("");
    }
    if (step === 2 && hpp.totalBahan <= 0) {
      toast.error("Isi dulu minimal satu bahan dengan harga, baru bisa lanjut.");
      return;
    }
    if (step < 4) {
      setStep(step + 1);
      scrollTop();
    } else {
      router.push("/harga");
    }
  };

  return (
    <>
      <WizardLayout
        title={STEP_TITLES[step - 1]}
        subtitle={`Langkah ${step} dari 4 · ${nama || "Produk baru"}`}
        step={step}
        onBack={onBack}
      >
        {step === 1 && <Step1Info namaError={namaError} />}
        {step === 2 && <Step2Bahan />}
        {step === 3 && <Step3Biaya />}
        {step === 4 && <Step4Hasil />}
        <div className="h-20" />
      </WizardLayout>

      <StickySummaryBar label={bar.label} value={bar.value}>
        <Button size="lg" onClick={onNext} className="whitespace-nowrap">
          {bar.cta}
        </Button>
      </StickySummaryBar>
    </>
  );
}
