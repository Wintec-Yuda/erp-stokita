import { defineCommand } from "@/shared/command/command";
import { activeSchema, supplierCreateSchema, supplierUpdateSchema } from "../schemas";

export const supplierCommands = {
  create: defineCommand({
    permission: "supplier:manage",
    schema: supplierCreateSchema,
    run: (prisma, _actor, data) => prisma.supplier.create({ data }),
  }),

  update: defineCommand({
    permission: "supplier:manage",
    schema: supplierUpdateSchema,
    run: (prisma, _actor, { id, ...data }) => prisma.supplier.update({ where: { id }, data }),
  }),

  setActive: defineCommand({
    permission: "supplier:manage",
    schema: activeSchema,
    run: (prisma, _actor, { id, isActive }) =>
      prisma.supplier.update({ where: { id }, data: { isActive } }),
  }),
};
