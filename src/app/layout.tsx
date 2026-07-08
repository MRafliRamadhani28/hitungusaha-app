import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import { ToasterProvider } from "@/components/atoms/ToasterProvider";
import "./globals.css";
import "goey-toast/styles.css";

export const metadata: Metadata = {
  title: "HitungUsaha — Hitung HPP, harga jual & BEP untuk UMKM",
  description:
    "Alat menghitung HPP, menentukan harga jual, dan menganalisa titik impas (BEP) usaha kecil. Dipandu langkah demi langkah dalam 5 menit.",
};

export const viewport: Viewport = {
  themeColor: "#256B43",
  width: "device-width",
  initialScale: 1,
};

// Skrip anti-flash: set kelas .dark sebelum paint pertama.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-krem text-pekat">
        {children}
        <ToasterProvider />
      </body>
    </html>
  );
}
