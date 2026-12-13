import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createUser } from "@/shared/auth/create-user";
import type { Actor } from "@/shared/auth/permissions";
import { execute } from "@/shared/command/command";
import { createTestDatabase } from "@/shared/database/test-database";
import { Role } from "@/shared/database/generated/enums";
import { listCustomers, listProducts, listSuppliers, listUsers } from "./queries";
import { customerCommands } from "./services/customers";
import { productCommands } from "./services/products";
import { supplierCommands } from "./services/suppliers";
import { userCommands } from "./services/users";

const GROUPS = {
  user: userCommands,
  product: productCommands,
  customer: customerCommands,
  supplier: supplierCommands,
};

// Peran yang boleh menjalankan tiap aksi, ditulis ulang dari PRD.
const WHO: Record<string, Role> = {
  "user.create": "MANAJER",
  "user.update": "MANAJER",
  "user.setActive": "MANAJER",
  "user.resetPassword": "MANAJER",
  "product.create": "MANAJER",
  "product.update": "MANAJER",
  "product.setActive": "MANAJER",
  "customer.create": "SALES",
  "customer.update": "SALES",
  "customer.setActive": "SALES",
  "customer.setCreditLimit": "MANAJER",
  "supplier.create": "PURCHASING",
  "supplier.update": "PURCHASING",
  "supplier.setActive": "PURCHASING",
};

const commands = Object.entries(GROUPS).flatMap(([group, list]) =>
  Object.entries(list).map(([name, command]) => [`${group}.${name}`, command] as const),
);

const product = {
  sku: "minyak-1l",
  name: "Minyak 1 L",
  pcsPerDus: "12",
  pricePcs: "17000",
  priceDus: "195000",
  minStock: "24",
  maxStock: "240",
};

describe("data master", () => {
  let db: ReturnType<typeof createTestDatabase>;
  let manager: Actor;
  let sales: Actor;

  beforeAll(async () => {
    db = createTestDatabase();
    const make = (name: string, role: Role) =>
      createUser(db.prisma, {
        name,
        email: `${name}@stokita.test`,
        password: "password-test-123",
        role,
      });
    manager = await make("manajer", "MANAJER");
    sales = await make("sales", "SALES");
  });
  beforeEach(async () => {
    await db.prisma.rateLimit.deleteMany();
    await db.prisma.auditLog.deleteMany();
    await db.prisma.session.deleteMany();
    await db.prisma.product.deleteMany();
  });
  afterAll(() => db.destroy());

  it("semua aksi tercakup di daftar uji", () => {
    expect(commands.map(([name]) => name).sort()).toEqual(Object.keys(WHO).sort());
  });

  it.each(commands)("%s menolak peran lain dan pengunjung", async (name, command) => {
    for (const role of Object.values(Role).filter((role) => role !== WHO[name])) {
      const actor = { id: sales.id, role, isActive: true, isDemo: false };
      expect(await execute(db.prisma, actor, command, {})).toEqual({
        ok: false,
        message: "Kamu tidak punya akses untuk aksi ini",
      });
    }
    expect(await execute(db.prisma, null, command, {})).toMatchObject({ ok: false });
  });

  it("akun demo tidak bisa membuat user", async () => {
    const demo = { ...manager, isDemo: true };
    const input = { name: "X", email: "x@stokita.test", password: "password-123", role: "SALES" };
    expect(await execute(db.prisma, demo, userCommands.create, input)).toMatchObject({ ok: false });
    expect(await db.prisma.user.count()).toBe(2);
  });

  it("produk baru berstok 0 walau stok dikirim dari browser", async () => {
    const input = { ...product, onHand: 500, reserved: 3, avgCost: 1 };
    expect(await execute(db.prisma, manager, productCommands.create, input)).toEqual({ ok: true });
    expect(await db.prisma.product.findFirst()).toMatchObject({
      sku: "MINYAK-1L",
      onHand: 0,
      reserved: 0,
      avgCost: 0,
    });
  });

  it("isian kosong atau stok maksimum di bawah minimum ditolak", async () => {
    for (const bad of [{ pricePcs: "" }, { maxStock: "1" }]) {
      const result = await execute(db.prisma, manager, productCommands.create, {
        ...product,
        ...bad,
      });
      expect(result).toEqual({ ok: false, message: "Isian tidak valid" });
    }
    expect(await db.prisma.product.count()).toBe(0);
  });

  it("perubahan harga tercatat dengan nilai lama dan baru", async () => {
    await execute(db.prisma, manager, productCommands.create, product);
    const { id } = await db.prisma.product.findFirstOrThrow();
    await db.prisma.auditLog.deleteMany();

    await execute(db.prisma, manager, productCommands.update, { ...product, id, pricePcs: "18000" });

    const log = await db.prisma.auditLog.findFirstOrThrow();
    expect(log).toMatchObject({ userId: manager.id, action: "change-price", entityId: id });
    expect(JSON.parse(log.oldValue!)).toEqual({ pricePcs: 17000, priceDus: 195000 });
    expect(JSON.parse(log.newValue!)).toEqual({ pricePcs: 18000, priceDus: 195000 });
  });

  it("Sales tidak bisa mengisi limit kredit, Manajer bisa dan tercatat", async () => {
    await execute(db.prisma, sales, customerCommands.create, {
      name: "Toko Uji",
      phone: "",
      address: "",
      termDays: "14",
      creditLimit: 9_000_000,
    });
    const customer = await db.prisma.customer.findFirstOrThrow();
    expect(customer.creditLimit).toBe(0);

    await execute(db.prisma, manager, customerCommands.setCreditLimit, {
      id: customer.id,
      creditLimit: "5000000",
    });
    const log = await db.prisma.auditLog.findFirstOrThrow({
      where: { action: "change-credit-limit" },
    });
    expect(JSON.parse(log.newValue!)).toEqual({ creditLimit: 5_000_000 });
  });

  it("Manajer tidak bisa menonaktifkan atau menurunkan akunnya sendiri", async () => {
    const off = { id: manager.id, isActive: false };
    expect(await execute(db.prisma, manager, userCommands.setActive, off)).toMatchObject({
      ok: false,
    });
    const demote = { id: manager.id, name: "manajer", role: "SALES" };
    expect(await execute(db.prisma, manager, userCommands.update, demote)).toMatchObject({
      ok: false,
    });
    expect(await db.prisma.user.findUniqueOrThrow({ where: { id: manager.id } })).toMatchObject({
      role: "MANAJER",
      isActive: true,
    });
  });

  it("nonaktif dan reset password mengeluarkan user dari semua sesi", async () => {
    const openSession = () =>
      db.prisma.session.create({
        data: { userId: sales.id, token: crypto.randomUUID(), expiresAt: new Date("2100-01-01") },
      });

    await openSession();
    await execute(db.prisma, manager, userCommands.resetPassword, {
      id: sales.id,
      password: "password-baru-123",
    });
    expect(await db.prisma.session.count()).toBe(0);

    await openSession();
    await execute(db.prisma, manager, userCommands.setActive, { id: sales.id, isActive: false });
    expect(await db.prisma.session.count()).toBe(0);
    const logs = await db.prisma.auditLog.findMany();
    expect(JSON.stringify(logs)).not.toContain("password-baru-123");
  });

  it("Sales dan Gudang tidak pernah menerima harga modal", async () => {
    await execute(db.prisma, manager, productCommands.create, product);
    for (const role of Object.values(Role)) {
      const [row] = await listProducts(db.prisma, { ...manager, role });
      expect("avgCost" in row).toBe(!["SALES", "GUDANG"].includes(role));
    }
  });

  it("daftar data ditolak untuk peran tanpa akses", async () => {
    const gudang = { ...manager, role: "GUDANG" as const };
    await expect(listUsers(db.prisma, sales)).rejects.toThrow();
    await expect(listCustomers(db.prisma, gudang)).rejects.toThrow();
    await expect(listSuppliers(db.prisma, sales)).rejects.toThrow();
  });
});
