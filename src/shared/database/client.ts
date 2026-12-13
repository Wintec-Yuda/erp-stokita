import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "./generated/client";

// Lokal memakai file SQLite, online memakai Turso. Keduanya lewat adapter libSQL.
export function createPrisma(url: string, authToken?: string) {
  return new PrismaClient({ adapter: new PrismaLibSql({ url, authToken }) });
}
