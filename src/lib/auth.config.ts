import type { NextAuthConfig } from "next-auth";

/** Rute yang butuh login. */
const PROTECTED_PREFIXES = [
  "/beranda",
  "/produk",
  "/wizard",
  "/harga",
  "/dasbor",
  "/simulasi",
  "/laporan",
];
const AUTH_PAGES = ["/masuk", "/daftar"];

/**
 * Konfigurasi dasar Auth.js — aman untuk proxy/middleware (tanpa Prisma
 * atau bcrypt). Provider konkret & adapter ditambahkan di auth.ts.
 */
export const authConfig = {
  pages: { signIn: "/masuk" },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const path = nextUrl.pathname;
      const isProtected = PROTECTED_PREFIXES.some((p) => path.startsWith(p));
      const isAuthPage = AUTH_PAGES.some((p) => path.startsWith(p));

      if (isProtected && !isLoggedIn) return false; // -> redirect ke /masuk
      if (isAuthPage && isLoggedIn) {
        return Response.redirect(new URL("/beranda", nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
