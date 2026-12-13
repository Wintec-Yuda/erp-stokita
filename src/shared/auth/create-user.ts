import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import type { Prisma, PrismaClient } from "@/shared/database/generated/client";
import type { User } from "@/shared/database/generated/client";
import { Role } from "@/shared/database/generated/enums";

export const newUserSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(8).max(128),
  role: z.enum(Role),
  isDemo: z.boolean().default(false),
});

// Pendaftaran sendiri dimatikan, jadi akun hanya dibuat lewat fungsi ini.
// Pemanggilnya wajib sudah memeriksa hak akses "user:manage".
export async function createUser(
  prisma: PrismaClient,
  input: z.input<typeof newUserSchema>,
  afterCreate?: (tx: Prisma.TransactionClient, user: User) => Promise<unknown>,
) {
  const { password, ...data } = newUserSchema.parse(input);
  const hashed = await hashPassword(password);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data });
    await tx.account.create({
      data: { userId: user.id, accountId: user.id, providerId: "credential", password: hashed },
    });
    await afterCreate?.(tx, user);
    return user;
  });
}
