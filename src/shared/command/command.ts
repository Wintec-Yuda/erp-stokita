import { z } from "zod";
import { authorizeWrite, ForbiddenError, RateLimitError } from "@/shared/auth/guard";
import type { Actor, Permission } from "@/shared/auth/permissions";
import { Prisma, type PrismaClient } from "@/shared/database/generated/client";

// Aturan bisnis yang pesannya boleh dilihat user.
export class DomainError extends Error {}

export type CommandResult = { ok: true } | { ok: false; message: string };

type Command<S extends z.ZodType> = {
  permission: Permission;
  schema: S;
  run: (prisma: PrismaClient, actor: Actor, data: z.output<S>) => Promise<unknown>;
};

export function defineCommand<S extends z.ZodType>(command: Command<S>) {
  return command;
}

// Satu jalur untuk semua aksi tulis: login, hak akses, validasi, lalu aturan bisnis.
export async function execute<S extends z.ZodType>(
  prisma: PrismaClient,
  actor: Actor | null,
  command: Command<S>,
  input: unknown,
): Promise<CommandResult> {
  if (!actor) return { ok: false, message: "Sesi berakhir, silakan masuk lagi" };

  try {
    await authorizeWrite(prisma, actor, command.permission);
    const parsed = command.schema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Isian tidak valid" };
    await command.run(prisma, actor, parsed.data);
    return { ok: true };
  } catch (error) {
    if (
      error instanceof ForbiddenError ||
      error instanceof RateLimitError ||
      error instanceof DomainError
    ) {
      return { ok: false, message: error.message };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return { ok: false, message: "Data dengan nilai itu sudah ada" };
      if (error.code === "P2025") return { ok: false, message: "Data tidak ditemukan" };
    }
    throw error;
  }
}
