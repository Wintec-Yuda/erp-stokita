import { writeAudit } from "@/shared/audit/audit";
import { defineCommand } from "@/shared/command/command";
import { activeSchema, productCreateSchema, productUpdateSchema } from "../schemas";

// Stok dan avg_cost tidak ada di schema, jadi tidak bisa diisi dari sini.
export const productCommands = {
  create: defineCommand({
    permission: "product:manage",
    schema: productCreateSchema,
    run: (prisma, actor, data) =>
      prisma.$transaction(async (tx) => {
        const product = await tx.product.create({ data });
        await writeAudit(tx, {
          userId: actor.id,
          action: "create",
          entity: "product",
          entityId: product.id,
          newValue: { pricePcs: product.pricePcs, priceDus: product.priceDus },
        });
      }),
  }),

  update: defineCommand({
    permission: "product:manage",
    schema: productUpdateSchema,
    run: (prisma, actor, { id, ...data }) =>
      prisma.$transaction(async (tx) => {
        const before = await tx.product.findUniqueOrThrow({ where: { id } });
        await tx.product.update({ where: { id }, data });
        if (before.pricePcs !== data.pricePcs || before.priceDus !== data.priceDus) {
          await writeAudit(tx, {
            userId: actor.id,
            action: "change-price",
            entity: "product",
            entityId: id,
            oldValue: { pricePcs: before.pricePcs, priceDus: before.priceDus },
            newValue: { pricePcs: data.pricePcs, priceDus: data.priceDus },
          });
        }
      }),
  }),

  setActive: defineCommand({
    permission: "product:manage",
    schema: activeSchema,
    run: (prisma, _actor, { id, isActive }) =>
      prisma.product.update({ where: { id }, data: { isActive } }),
  }),
};
