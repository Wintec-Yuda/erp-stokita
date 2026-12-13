import { createUser } from "../src/shared/auth/create-user";
import { createPrisma } from "../src/shared/database/client";
import { seedSampleData } from "../src/shared/database/sample-data";

// Akun dan data contoh untuk development lokal saja.
const url = process.env.DATABASE_URL ?? "";
const password = process.env.SEED_PASSWORD ?? "";

const ACCOUNTS = [
  { name: "Maya Manajer", email: "manajer@stokita.test", role: "MANAJER" },
  { name: "Sari Sales", email: "sales@stokita.test", role: "SALES" },
  { name: "Putra Purchasing", email: "purchasing@stokita.test", role: "PURCHASING" },
  { name: "Gilang Gudang", email: "gudang@stokita.test", role: "GUDANG" },
  { name: "Kirana Keuangan", email: "keuangan@stokita.test", role: "KEUANGAN" },
] as const;

async function main() {
  if (!url.startsWith("file:")) throw new Error("Seed hanya untuk database lokal");
  if (!password) throw new Error("SEED_PASSWORD belum diisi di .env");

  const prisma = createPrisma(url);
  for (const account of ACCOUNTS) {
    const exists = await prisma.user.findUnique({ where: { email: account.email } });
    if (!exists) await createUser(prisma, { ...account, password });
  }
  await seedSampleData(prisma);
  console.log("Akun dan data contoh siap");
  await prisma.$disconnect();
}

main();
