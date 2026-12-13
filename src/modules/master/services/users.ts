import { hashPassword } from "better-auth/crypto";
import { writeAudit } from "@/shared/audit/audit";
import { createUser } from "@/shared/auth/create-user";
import { defineCommand, DomainError } from "@/shared/command/command";
import {
  activeSchema,
  passwordResetSchema,
  userCreateSchema,
  userUpdateSchema,
} from "../schemas";

export const userCommands = {
  create: defineCommand({
    permission: "user:manage",
    schema: userCreateSchema,
    run: (prisma, actor, data) =>
      createUser(prisma, data, (tx, user) =>
        writeAudit(tx, {
          userId: actor.id,
          action: "create",
          entity: "user",
          entityId: user.id,
          newValue: { email: user.email, role: user.role },
        }),
      ),
  }),

  update: defineCommand({
    permission: "user:manage",
    schema: userUpdateSchema,
    run: (prisma, actor, { id, ...data }) =>
      prisma.$transaction(async (tx) => {
        const before = await tx.user.findUniqueOrThrow({ where: { id } });
        if (id === actor.id && data.role !== before.role) {
          throw new DomainError("Kamu tidak bisa mengubah peran akunmu sendiri");
        }
        await tx.user.update({ where: { id }, data });
        if (data.role !== before.role) {
          await writeAudit(tx, {
            userId: actor.id,
            action: "change-role",
            entity: "user",
            entityId: id,
            oldValue: { role: before.role },
            newValue: { role: data.role },
          });
        }
      }),
  }),

  setActive: defineCommand({
    permission: "user:manage",
    schema: activeSchema,
    run: (prisma, actor, { id, isActive }) =>
      prisma.$transaction(async (tx) => {
        if (id === actor.id && !isActive) {
          throw new DomainError("Kamu tidak bisa menonaktifkan akunmu sendiri");
        }
        const before = await tx.user.findUniqueOrThrow({ where: { id } });
        await tx.user.update({ where: { id }, data: { isActive } });
        if (!isActive) await tx.session.deleteMany({ where: { userId: id } });
        await writeAudit(tx, {
          userId: actor.id,
          action: "change-status",
          entity: "user",
          entityId: id,
          oldValue: { isActive: before.isActive },
          newValue: { isActive },
        });
      }),
  }),

  resetPassword: defineCommand({
    permission: "user:manage",
    schema: passwordResetSchema,
    run: async (prisma, actor, { id, password }) => {
      const hashed = await hashPassword(password);
      return prisma.$transaction(async (tx) => {
        const { count } = await tx.account.updateMany({
          where: { userId: id, providerId: "credential" },
          data: { password: hashed },
        });
        if (count === 0) throw new DomainError("Data tidak ditemukan");
        await tx.session.deleteMany({ where: { userId: id } });
        // Password tidak pernah dicatat.
        await writeAudit(tx, {
          userId: actor.id,
          action: "reset-password",
          entity: "user",
          entityId: id,
        });
      });
    },
  }),
};
