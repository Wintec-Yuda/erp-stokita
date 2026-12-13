import type { PrismaClient } from "@/shared/database/generated/client";
import { LIMITS, takeRateLimit } from "@/shared/security/rate-limit";
import { can, type Actor, type Permission } from "./permissions";

export class ForbiddenError extends Error {
  constructor() {
    super("Kamu tidak punya akses untuk aksi ini");
  }
}

export class RateLimitError extends Error {
  constructor() {
    super("Terlalu banyak permintaan, coba lagi sebentar lagi");
  }
}

// Dipakai setiap aksi tulis: cek hak akses dulu, baru hitung rate limit.
export async function authorizeWrite(
  prisma: PrismaClient,
  actor: Actor,
  permission: Permission,
) {
  if (!can(actor, permission)) throw new ForbiddenError();
  const allowed = await takeRateLimit(prisma, `write:${actor.id}`, LIMITS.writePerUser);
  if (!allowed) throw new RateLimitError();
}
