# HitungUsaha

Aplikasi web fullstack untuk pelaku UMKM Indonesia: hitung **HPP** (Harga
Pokok Produksi), tentukan **harga jual**, analisa **BEP** (Break Even Point)
& kelayakan usaha, dan **simulasi what-if** — mobile-first, data tersimpan di
database sehingga bisa diakses lintas perangkat.

Implementasi dari fase desain "HitungUsaha" (arah **1a Hangat Organik**).

## Tech stack

- **Next.js 16** (App Router) + React 19 + TypeScript `strict`
- **TailwindCSS v4** — design tokens didefinisikan di `src/app/globals.css`
  (`@theme`, penerus `tailwind.config`), font via `next/font`
- **react-hook-form + zod** — schema di `src/schemas` jadi single source of
  truth (client & server)
- **Recharts** — grafik BEP interaktif
- **Framer Motion** — transisi & micro-interactions (konstanta di
  `src/lib/motion.ts`, hormati `prefers-reduced-motion`)
- **goey-toast** — satu-satunya sistem notifikasi (`src/lib/toast.ts`)
- **Zustand** — hanya draft wizard (`src/store/wizard.ts`)
- **Prisma 7 + SQLite (dev) / PostgreSQL (prod)** via driver adapter
- **Auth.js (NextAuth v5)** — email/password (bcrypt) + Google OAuth
- **Vitest** — unit test logika kalkulasi

## Menjalankan

```bash
npm install
cp .env.example .env         # isi AUTH_SECRET (openssl rand -base64 32)
npx prisma migrate dev       # buat DB + jalankan migrasi
npm run db:seed              # user demo + produk contoh
npm run dev
```

Buka http://localhost:3000 — login demo:

- **Email:** `demo@hitungusaha.id`
- **Sandi:** `demo123`

### Skrip

| Skrip               | Fungsi                          |
| ------------------- | ------------------------------- |
| `npm run dev`       | Dev server                      |
| `npm run build`     | Build produksi                  |
| `npm test`          | Unit test kalkulasi (Vitest)    |
| `npm run typecheck` | `tsc --noEmit`                  |
| `npm run lint`      | ESLint                          |
| `npm run db:seed`   | Seed user demo + produk contoh  |
| `npm run db:studio` | Prisma Studio                   |

## Beralih ke PostgreSQL (produksi)

1. `prisma/schema.prisma` → `datasource.provider = "postgresql"`
2. `src/lib/db.ts` → ganti adapter ke `@prisma/adapter-pg`
   (`npm i @prisma/adapter-pg pg`)
3. `.env` → `DATABASE_URL=postgresql://…`
4. `npx prisma migrate deploy`

## Arsitektur

```
src/
  app/(auth)/         masuk, daftar
  app/(app)/          beranda, wizard, harga, dasbor, simulasi, produk (protected)
  app/laporan/[id]/   laporan cetak/PDF
  app/api/            auth handler, export JSON
  actions/            server actions (product, auth, scenario)
  components/atoms|molecules|organisms|templates/
  lib/calculations/   SEMUA rumus (pure functions, teruji)
  lib/{money,conversions,motion,toast,db,auth,session}.ts
  schemas/            zod (shared client/server)
  store/              zustand (draft wizard)
prisma/               schema, migrations, seed
```

## Reliability

- **Uang = integer Rupiah** di DB, kalkulasi, dan wire format. Persentase
  disimpan sebagai basis points. Pembulatan eksplisit di `lib/money.ts`.
- **Rumus = pure functions** di `lib/calculations/` (tanpa React/Prisma),
  41 unit test mencakup pembagi nol (BEP margin kontribusi ≤ 0), input
  negatif, batch 0 unit, konversi satuan.
- **Validasi dua lapis:** zod di form DAN di setiap server action.
- **Otorisasi:** setiap query difilter `userId` dari sesi; setiap mutasi
  memverifikasi kepemilikan resource sebelum menulis.
- **Transaksi:** simpan produk + seluruh komponen biaya dalam satu
  `prisma.$transaction`.
- **Error handling:** server action mengembalikan `{ ok, data } | { ok, error }`.

Lihat `CATATAN-IMPLEMENTASI.md` untuk penyimpangan dari desain & keputusan
ambigu yang diambil.
