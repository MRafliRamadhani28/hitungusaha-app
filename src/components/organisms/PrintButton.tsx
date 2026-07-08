"use client";

import { Button } from "@/components/atoms/Button";

/** Tombol cetak/simpan-PDF (memakai dialog cetak browser → Simpan PDF). */
export function PrintButton() {
  return (
    <div className="no-print">
      <Button variant="accent" onClick={() => window.print()}>
        🖨 Cetak / Simpan PDF
      </Button>
    </div>
  );
}
