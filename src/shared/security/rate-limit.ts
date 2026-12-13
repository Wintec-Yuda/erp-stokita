import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@/shared/database/generated/client";

export type Limit = { max: number; windowMs: number };

export const LIMITS = {
  loginPerEmailAndIp: { max: 5, windowMs: 15 * 60_000 },
  loginPerIp: { max: 20, windowMs: 15 * 60_000 },
  writePerUser: { max: 60, windowMs: 60_000 },
} satisfies Record<string, Limit>;

// Satu pernyataan SQL, supaya request bersamaan tidak saling menimpa hitungan.
export async function takeRateLimit(
  prisma: PrismaClient,
  key: string,
  { max, windowMs }: Limit,
  now = Date.now(),
): Promise<boolean> {
  const expired = now - windowMs;
  const rows = await prisma.$queryRaw<{ count: number | bigint }[]>`
    INSERT INTO rate_limit (id, key, count, window_start)
    VALUES (${randomUUID()}, ${key}, 1, ${now})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN window_start <= ${expired} THEN 1 ELSE count + 1 END,
      window_start = CASE WHEN window_start <= ${expired} THEN ${now} ELSE window_start END
    RETURNING count`;
  return Number(rows[0].count) <= max;
}
