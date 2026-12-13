import { ForbiddenError } from "@/shared/auth/guard";
import { can, type Actor, type Permission } from "@/shared/auth/permissions";
import type { PrismaClient } from "@/shared/database/generated/client";

function assertCan(actor: Actor, permission: Permission) {
  if (!can(actor, permission)) throw new ForbiddenError();
}

export async function listUsers(prisma: PrismaClient, actor: Actor) {
  assertCan(actor, "user:manage");
  return prisma.user.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, role: true, isActive: true, isDemo: true },
  });
}

export async function listProducts(prisma: PrismaClient, actor: Actor) {
  assertCan(actor, "product:view");
  return prisma.product.findMany({
    orderBy: { name: "asc" },
    // Harga modal disaring di server: peran lain tidak pernah menerimanya.
    omit: { avgCost: !can(actor, "product:viewCost"), createdAt: true },
  });
}

export async function listCustomers(prisma: PrismaClient, actor: Actor) {
  assertCan(actor, "customer:view");
  return prisma.customer.findMany({ orderBy: { name: "asc" }, omit: { createdAt: true } });
}

export async function listSuppliers(prisma: PrismaClient, actor: Actor) {
  assertCan(actor, "supplier:view");
  return prisma.supplier.findMany({ orderBy: { name: "asc" }, omit: { createdAt: true } });
}
