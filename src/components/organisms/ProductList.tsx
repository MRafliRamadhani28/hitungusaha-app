"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { ProductCard, type ProductCardData } from "./ProductCard";
import { Button } from "@/components/atoms/Button";
import { deleteProduct, duplicateProduct } from "@/actions/product.actions";
import { toast } from "@/lib/toast";

/**
 * ProductList (organism) — daftar ProductCard dengan hapus optimistik +
 * toast "Urungkan" (penghapusan DB ditunda 5.2s; dibatalkan bila Urungkan
 * ditekan) dan duplikasi. Empty state dashed + CTA Kunyit.
 */
export function ProductList({ products }: { products: ProductCardData[] }) {
  const router = useRouter();
  const [hidden, setHidden] = useState<Set<string>>(new Set());

  const visible = products.filter((p) => !hidden.has(p.id));

  const hide = (id: string) => setHidden((s) => new Set(s).add(id));
  const unhide = (id: string) =>
    setHidden((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });

  const onDelete = (p: ProductCardData) => {
    hide(p.id);
    const timer = setTimeout(async () => {
      const res = await deleteProduct(p.id);
      if (res.ok) router.refresh();
      else {
        unhide(p.id);
        toast.error(res.error);
      }
    }, 5200);

    toast.warning(`Produk "${p.nama}" dihapus.`, {
      action: {
        label: "Urungkan",
        onClick: () => {
          clearTimeout(timer);
          unhide(p.id);
        },
      },
    });
  };

  const onDuplicate = async (p: ProductCardData) => {
    const promise = duplicateProduct(p.id).then((res) => {
      if (!res.ok) throw new Error(res.error);
      return res.data;
    });
    toast.promise(promise, {
      loading: "Menduplikasi…",
      success: "Produk diduplikasi sebagai template resep.",
      error: (e) => (e instanceof Error ? e.message : "Gagal menduplikasi."),
    });
    try {
      await promise;
      router.refresh();
    } catch {
      /* toast menampilkan error */
    }
  };

  if (visible.length === 0) {
    return (
      <div className="mt-5 rounded-kartu-lg border-2 border-dashed border-jerami bg-susu px-6 py-11 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-[22px] bg-pasir font-display text-[28px] font-extrabold text-daun">
          +
        </div>
        <div className="mt-3.5 font-display text-lg font-bold">Belum ada produk</div>
        <p className="mx-auto mt-1.5 max-w-[300px] font-sans text-[13px] font-medium leading-relaxed text-teks-lembut">
          Hitung HPP produk pertamamu — cuma butuh 5 menit, dipandu langkah demi langkah.
        </p>
        <Link href="/wizard" className="mt-4 inline-block">
          <Button variant="accent" size="lg">
            Mulai Hitung HPP →
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
      <AnimatePresence initial={false}>
        {visible.map((p) => (
          <ProductCard
            key={p.id}
            data={p}
            onOpen={() => router.push(`/dasbor/${p.id}`)}
            onDuplicate={() => onDuplicate(p)}
            onDelete={() => onDelete(p)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
