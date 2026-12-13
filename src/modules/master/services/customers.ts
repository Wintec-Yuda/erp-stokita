import { writeAudit } from "@/shared/audit/audit";
import { defineCommand } from "@/shared/command/command";
import {
  activeSchema,
  creditLimitSchema,
  customerCreateSchema,
  customerUpdateSchema,
} from "../schemas";

export const customerCommands = {
  create: defineCommand({
    permission: "customer:manage",
    schema: customerCreateSchema,
    run: (prisma, _actor, data) => prisma.customer.create({ data }),
  }),

  update: defineCommand({
    permission: "customer:manage",
    schema: customerUpdateSchema,
    run: (prisma, _actor, { id, ...data }) => prisma.customer.update({ where: { id }, data }),
  }),

  setActive: defineCommand({
    permission: "customer:manage",
    schema: activeSchema,
    run: (prisma, _actor, { id, isActive }) =>
      prisma.customer.update({ where: { id }, data: { isActive } }),
  }),

  setCreditLimit: defineCommand({
    permission: "customer:setCreditLimit",
    schema: creditLimitSchema,
    run: (prisma, actor, { id, creditLimit }) =>
      prisma.$transaction(async (tx) => {
        const before = await tx.customer.findUniqueOrThrow({ where: { id } });
        await tx.customer.update({ where: { id }, data: { creditLimit } });
        await writeAudit(tx, {
          userId: actor.id,
          action: "change-credit-limit",
          entity: "customer",
          entityId: id,
          oldValue: { creditLimit: before.creditLimit },
          newValue: { creditLimit },
        });
      }),
  }),
};
