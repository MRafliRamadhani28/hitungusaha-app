# Catatan Implementasi — penyimpangan & keputusan

Dokumen ini mencatat penyimpangan dari desain (beserta alasan) dan keputusan
ambigu yang diambil, sesuai permintaan brief (langkah 7).

## Penyimpangan dari spesifikasi teknis brief

Semua karena versi tooling di lingkungan ini lebih baru dari yang diasumsikan
brief. Hasil akhir tetap memenuhi maksud brief.

1. **Tokens di `globals.css` (`@theme`), bukan `tailwind.config.js`.**
   Lingkungan memakai **TailwindCSS v4**, yang mendefinisikan design token
   lewat `@theme` di CSS — penerus resmi `tailwind.config`. Semua warna
   memakai **nama persis dari design plan** (`daun`, `kunyit`, `pekat`,
   `krem`, `jerami`, `bata`, tint `mint`/`madu`/`salmon`/`pasir`, dst.).
   Komponen hanya memakai token via utilitas (`bg-daun`, `text-pekat`, …);
   tidak ada hex tersebar di JSX. Nilai hex literal hanya muncul di
   `BEPChart` (prop stroke Recharts butuh string warna) dan di `lib/toast.ts`
   (goey-toast `fillColor`/`borderColor`) — keduanya nilai yang sama dengan
   token, terdokumentasi.

2. **Prisma 7 memakai driver adapter, bukan URL di schema.**
   Prisma 7 memakai engine "client" tanpa binary — wajib driver adapter.
   Dev memakai `@prisma/adapter-better-sqlite3`; produksi cukup ganti ke
   `@prisma/adapter-pg` (`src/lib/db.ts`) + provider `postgresql`. Prinsip
   "SQLite dev / PostgreSQL prod via switch" tetap terpenuhi.

3. **Middleware bernama `proxy.ts`.**
   Next.js 16 menamai Middleware sebagai **Proxy** (`src/proxy.ts`).
   Fungsinya sama: proteksi rute lewat callback `authorized` Auth.js yang
   hanya membaca sesi JWT dari cookie (tanpa DB) — konfigurasi edge-safe
   dipisah di `src/lib/auth.config.ts`.

4. **PDF via print browser, bukan `react-to-print`.**
   Laporan (`/laporan/[id]`) dirender sebagai halaman print-friendly + CSS
   `@media print`; tombol memanggil `window.print()` → "Simpan sebagai PDF".
   Nol dependensi eksternal, andal lintas browser, dan sesuai isi yang
   diminta (ringkasan HPP, harga, BEP, analisa). Brief menyebut
   "react-to-print **atau sejenis**".

## Penyesuaian model data terhadap desain

5. **Baris bahan wizard memakai satu satuan (mengikuti mockup).**
   Mockup Step 2 menampilkan satu selektor **Satuan** + "Harga per satuan"
   + Subtotal (bukan dua kolom beli/pakai terpisah). Karena desain adalah
   sumber kebenaran visual, UI mengikuti mockup: pengguna memilih satuan dan
   mengisi harga per satuan tersebut. Skema `MaterialCost` tetap menyimpan
   `hargaBeli/jumlahBeli/satuanBeli/jumlahPakai/satuanPakai` lengkap, dan
   `lib/conversions.ts` (teruji: kg↔g, L↔ml, lusin↔pcs) tetap dipakai
   menghitung `costPerBatch` di server — mendukung kasus beli≠pakai bila
   dibutuhkan. Kartu tips memandu konversi ("harga per kg ÷ 1000 = per gram")
   persis seperti copy desainer.

6. **`OverheadCost.biayaPerBatch` (bukan `biayaPerBulan`).**
   Brief menyebut `biayaPerBulan` + "metode alokasi per batch". Wizard desain
   meminta pengguna mengisi overhead **per batch** langsung (mis. penyusutan
   Rp 15.000/batch), jadi field disimpan sudah teralokasi per batch —
   menghindari langkah alokasi yang membingungkan pengguna awam. Biaya tetap
   bulanan yang murni (sewa, dll.) tetap ada terpisah di
   `BusinessProfile.fixedCostBulanan` untuk BEP.

## Keputusan ambigu (dipilih yang paling aman untuk pengguna)

7. **Pembulatan uang → `Math.round` (round half up), lalu integer Rupiah.**
   Terdokumentasi di `lib/money.ts`. `-0` dinormalkan ke `0`. HPP per unit
   dibulatkan ke Rupiah terdekat; harga jual dibulatkan **naik** (ceil) ke
   kelipatan agar tidak pernah jual di bawah target margin.

8. **Batas margin 90%.** `harga = HPP ÷ (1 − margin)` meledak saat margin→100%.
   Dibatasi 90% di `lib/calculations/pricing.ts` (slider UI maks 70%) agar
   tak pernah `Infinity`/`NaN`.

9. **BEP saat margin kontribusi ≤ 0.** Mengembalikan `viable:false` +
   pesan "Usaha tidak akan balik modal pada harga ini" — tidak pernah
   menampilkan `Infinity`/`NaN` (di kartu tampil "—", grafik menampilkan
   pesan). Diuji eksplisit.

10. **ROI & payback bulanan; pembagi nol → `null`.** ROI = laba bersih
    bulanan ÷ investasi; payback = investasi ÷ laba bersih bulanan. Bila
    investasi 0 atau laba ≤ 0, hasil `null` → UI menampilkan "—".

11. **Harga psikologis.** Ambil kelipatan 1000 di atas harga, −100 → …900;
    jika hasilnya di bawah harga mentah, naik satu ribuan. (`12.500 → 12.900`).

12. **Hapus produk = optimistic + tunda 5,2 dtk.** Toast "Urungkan"
    (goey-toast, durasi 5,2 dtk sesuai desain). Penghapusan DB baru
    dijalankan setelah toast habis; "Urungkan" membatalkannya — tidak perlu
    soft-delete, dan tidak ada penghapusan yang tak bisa dibatalkan.

13. **What-if hanya menaikkan porsi bahan.** Slider "harga bahan +X%" hanya
    mempengaruhi komponen bahan dari HPP; tenaga & overhead per unit tetap
    (sesuai makna "harga bahan naik"). Seluruhnya derived di client.

## Aksesibilitas

- Kontras: kombinasi teks/latar utama memenuhi WCAG AA (Pekat di Krem 10,9:1;
  Susu/Kunyit di Daun). Focus ring 3px Kunyit terlihat di semua kontrol.
  Target sentuh ≥ 44px (`min-h-touch`).
- `prefers-reduced-motion` mematikan semua animasi & count-up (`globals.css`
  + `useReducedMotion` di `useCountUp`).
- Label form terhubung (`htmlFor`/`id`), input angka `inputMode="numeric"`.

## Catatan

- Google OAuth: kode terpasang penuh; provider aktif otomatis bila
  `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` terisi. Tanpa itu, tombol Google
  menampilkan toast informatif dan email/password tetap berfungsi.
- Seed menghasilkan produk "Tas Rajut Mini" dengan **HPP Rp 46.500** —
  cocok dengan data dummy desain.
