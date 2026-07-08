"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { importData } from "@/actions/product.actions";
import { toast } from "@/lib/toast";

/**
 * BackupControls (organism) — ekspor/impor data pengguna sebagai JSON.
 * Ekspor lewat Route Handler (unduh), impor lewat server action (validasi
 * zod + transaksi).
 */
export function BackupControls() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const onExport = () => {
    // Route Handler mengembalikan attachment; buka untuk memicu unduh.
    window.location.href = "/api/export";
  };

  const onImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // izinkan pilih berkas sama lagi
    if (!file) return;

    let json: unknown;
    try {
      json = JSON.parse(await file.text());
    } catch {
      toast.error("Berkas bukan JSON yang valid.");
      return;
    }

    const promise = importData(json).then((res) => {
      if (!res.ok) throw new Error(res.error);
      return res.data;
    });
    toast.promise(promise, {
      loading: "Mengimpor data…",
      success: (d) => `${d.count} produk berhasil diimpor.`,
      error: (err) => (err instanceof Error ? err.message : "Gagal mengimpor."),
    });
    try {
      await promise;
      router.refresh();
    } catch {
      /* toast menampilkan error */
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onExport}
        className="min-h-touch rounded-pil border border-garis bg-susu px-4 py-2 font-sans text-xs font-bold text-teks-lembut hover:bg-krem cursor-pointer"
      >
        ↓ Ekspor JSON
      </button>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="min-h-touch rounded-pil border border-garis bg-susu px-4 py-2 font-sans text-xs font-bold text-teks-lembut hover:bg-krem cursor-pointer"
      >
        ↑ Impor JSON
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={onImportFile}
      />
    </div>
  );
}
