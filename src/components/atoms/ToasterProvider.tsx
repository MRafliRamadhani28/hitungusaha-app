"use client";

import { useEffect, useState } from "react";
import { GooeyToaster } from "goey-toast";

/**
 * Satu sistem notifikasi untuk seluruh aplikasi (goey-toast).
 * Posisi (spesifikasi): mobile bawah-tengah 88px di atas nav,
 * desktop kanan-atas. Motion dibuat kalem (spring: false).
 */
export function ToasterProvider() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1000);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <GooeyToaster
      position={isDesktop ? "top-right" : "bottom-center"}
      offset={isDesktop ? 20 : 88}
      spring={false}
      gap={10}
      showTimestamp={false}
    />
  );
}
