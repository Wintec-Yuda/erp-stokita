import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { PrismaClient } from "@/shared/database/generated/client";

type Options = { secret?: string; baseURL?: string; plugins?: BetterAuthPlugin[] };

export function createAuth(prisma: PrismaClient, options: Options = {}) {
  return betterAuth({
    secret: options.secret,
    baseURL: options.baseURL,
    database: prismaAdapter(prisma, { provider: "sqlite" }),
    // Tidak ada pendaftaran sendiri; akun dibuat Manajer.
    emailAndPassword: { enabled: true, disableSignUp: true },
    user: {
      additionalFields: {
        role: { type: "string", required: true, input: false },
        isActive: { type: "boolean", defaultValue: true, input: false },
        isDemo: { type: "boolean", defaultValue: false, input: false },
      },
    },
    session: { expiresIn: 60 * 60 * 24, updateAge: 60 * 60 },
    databaseHooks: {
      session: {
        create: {
          // Akun nonaktif tidak pernah mendapat sesi.
          before: async (session) => {
            const user = await prisma.user.findUnique({
              where: { id: session.userId },
              select: { isActive: true },
            });
            if (!user?.isActive) return false;
          },
        },
      },
    },
    plugins: options.plugins,
  });
}

export type Auth = ReturnType<typeof createAuth>;
