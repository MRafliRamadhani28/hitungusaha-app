import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const db = new PrismaClient({ adapter });

/**
 * Seed: satu user demo + satu produk contoh lengkap (Tas Rajut Mini)
 * agar aplikasi bisa langsung dicoba. Angka mengikuti data dummy desain
 * (HPP per unit = Rp 46.500).
 */
async function main() {
  const email = "demo@hitungusaha.id";
  const passwordHash = await bcrypt.hash("demo123", 10);

  // Bersihkan produk lama milik demo agar seed idempotent.
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    await db.product.deleteMany({ where: { userId: existing.id } });
  }

  const user = await db.user.upsert({
    where: { email },
    update: { passwordHash, name: "Sari Rahayu" },
    create: { email, passwordHash, name: "Sari Rahayu" },
  });

  await db.product.create({
    data: {
      userId: user.id,
      nama: "Tas Rajut Mini",
      deskripsi: "Tas rajut tangan ukuran mini dari benang katun.",
      kategori: "Kerajinan",
      unitLabel: "pcs",
      batchSize: 10,
      pricingMode: "MARGIN",
      pricingValue: 4000, // 40.00%
      sellingPrice: 77900, // hasil margin 40% + pembulatan psikologis
      materials: {
        create: [
          {
            nama: "Benang katun",
            hargaBeli: 18000,
            jumlahBeli: 1,
            satuanBeli: "gulung",
            jumlahPakai: 10,
            satuanPakai: "gulung",
            costPerBatch: 180000,
            urutan: 0,
          },
          {
            nama: "Kain furing",
            hargaBeli: 12000,
            jumlahBeli: 1,
            satuanBeli: "meter",
            jumlahPakai: 5,
            satuanPakai: "meter",
            costPerBatch: 60000,
            urutan: 1,
          },
          {
            nama: "Resleting & kancing",
            hargaBeli: 4500,
            jumlahBeli: 1,
            satuanBeli: "set",
            jumlahPakai: 10,
            satuanPakai: "set",
            costPerBatch: 45000,
            urutan: 2,
          },
        ],
      },
      labor: {
        create: [
          { deskripsi: "Upah perajut (borongan)", biayaPerBatch: 150000, urutan: 0 },
        ],
      },
      overhead: {
        create: [
          { nama: "Listrik & gas", biayaPerBatch: 15000, urutan: 0 },
          { nama: "Penyusutan hakpen & alat", biayaPerBatch: 15000, urutan: 1 },
        ],
      },
      businessProfile: {
        create: {
          fixedCostBulanan: 900000,
          targetPenjualanBulanan: 60,
          totalInvestasiAwal: 1500000,
        },
      },
    },
  });

  console.log(`✓ Seed selesai. Login demo: ${email} / demo123`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
