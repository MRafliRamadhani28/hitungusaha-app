import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Next.js 16 menamai Middleware sebagai "Proxy". Proteksi rute memakai
// callback `authorized` (baca sesi JWT dari cookie — tanpa DB).
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  // Jalankan di semua rute kecuali aset statis & endpoint auth.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
