import { z } from "zod";
import type { PrismaClient } from "@/shared/database/generated/client";
import { LIMITS, takeRateLimit } from "@/shared/security/rate-limit";
import type { Auth } from "./create-auth";

const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(128),
});

export type LoginResult = { ok: true } | { ok: false; message: string };

// Pesan sengaja sama untuk email salah, password salah, dan akun nonaktif.
const WRONG = "Email atau password salah";

export async function login(
  { auth, prisma }: { auth: Auth; prisma: PrismaClient },
  input: unknown,
  headers: Headers,
): Promise<LoginResult> {
  const parsed = credentials.safeParse(input);
  if (!parsed.success) return { ok: false, message: WRONG };

  // Di Vercel header ini diisi platform, jadi tidak bisa dipalsukan pengunjung.
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const perIp = await takeRateLimit(prisma, `login:${ip}`, LIMITS.loginPerIp);
  const key = `login:${ip}:${parsed.data.email}`;
  const perEmail = perIp && (await takeRateLimit(prisma, key, LIMITS.loginPerEmailAndIp));
  if (!perEmail) {
    return { ok: false, message: "Terlalu banyak percobaan, coba lagi 15 menit lagi" };
  }

  try {
    await auth.api.signInEmail({ body: parsed.data, headers });
  } catch (error) {
    if (error instanceof Error && error.name === "APIError") {
      return { ok: false, message: WRONG };
    }
    throw error;
  }

  await prisma.rateLimit.deleteMany({ where: { key } });
  return { ok: true };
}
