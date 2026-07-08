"use client";

import { StepIndicator } from "@/components/molecules/StepIndicator";

/**
 * WizardLayout (template) — header (back + judul + "Langkah X dari 4 ·
 * nama"), StepIndicator, lalu konten. Sticky summary bar dirender terpisah
 * oleh HPPWizard.
 */
export function WizardLayout({
  title,
  subtitle,
  step,
  onBack,
  children,
}: {
  title: string;
  subtitle: string;
  step: number;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-fade-up mx-auto max-w-[560px] px-5 pt-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="grid size-10 place-items-center rounded-pil border border-garis bg-susu text-[15px] font-bold hover:bg-krem cursor-pointer"
        >
          ←
        </button>
        <div className="flex-1">
          <div className="font-display text-[17px] font-bold">{title}</div>
          <div className="font-sans text-xs font-medium text-teks-samar">{subtitle}</div>
        </div>
      </div>
      <div className="mt-3.5">
        <StepIndicator current={step} />
      </div>
      {children}
      <div className="h-5" />
    </div>
  );
}
