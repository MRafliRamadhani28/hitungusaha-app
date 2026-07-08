import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
} from "next/font/google";

/**
 * Pasangan tipografi (design plan):
 * - Bricolage Grotesque : display (judul layar & kartu), 500–800
 * - Plus Jakarta Sans   : body & UI, 400–800
 * - IBM Plex Mono       : SEMUA angka uang & persen (tabular figures)
 */

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const fontVariables = `${bricolage.variable} ${jakarta.variable} ${plexMono.variable}`;
