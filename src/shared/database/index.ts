import { createPrisma } from "./client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL belum diisi");

// Simpan di globalThis supaya hot reload tidak membuat koneksi baru terus.
const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrisma>;
};

export const prisma =
  globalForPrisma.prisma ?? createPrisma(url, process.env.TURSO_AUTH_TOKEN);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
