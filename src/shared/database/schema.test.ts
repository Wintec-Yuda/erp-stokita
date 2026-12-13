import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase } from "./test-database";

describe("skema database", () => {
  let db: ReturnType<typeof createTestDatabase>;

  beforeAll(() => {
    db = createTestDatabase();
  });
  afterAll(() => db.destroy());

  it("pelanggan baru berlimit 0, tempo 14 hari, dan aktif", async () => {
    const customer = await db.prisma.customer.create({
      data: { name: "Warung Contoh" },
    });
    expect(customer).toMatchObject({
      creditLimit: 0,
      termDays: 14,
      isActive: true,
    });
  });

  it("SKU produk harus unik", async () => {
    const data = {
      sku: "GULA-1KG",
      name: "Gula 1 kg",
      pcsPerDus: 20,
      pricePcs: 18_000,
      priceDus: 350_000,
    };
    await db.prisma.product.create({ data });
    await expect(db.prisma.product.create({ data })).rejects.toMatchObject({
      code: "P2002",
    });
  });

  it("limit kredit bisa melebihi Rp2,1 miliar", async () => {
    const customer = await db.prisma.customer.create({
      data: { name: "Toko Grosir Contoh", creditLimit: 5_000_000_000 },
    });
    expect(customer.creditLimit).toBe(5_000_000_000);
  });
});
