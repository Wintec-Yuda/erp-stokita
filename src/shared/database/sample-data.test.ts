import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedSampleData } from "./sample-data";
import { createTestDatabase } from "./test-database";

describe("data contoh", () => {
  let db: ReturnType<typeof createTestDatabase>;

  beforeAll(() => {
    db = createTestDatabase();
  });
  afterAll(() => db.destroy());

  const counts = () =>
    Promise.all([
      db.prisma.product.count(),
      db.prisma.customer.count(),
      db.prisma.supplier.count(),
    ]);

  it("bisa dijalankan dua kali tanpa menggandakan data", async () => {
    await seedSampleData(db.prisma);
    await seedSampleData(db.prisma);
    expect(await counts()).toEqual([12, 6, 3]);
  });

  it("tidak mengisi stok, dan harga per dus tidak lebih mahal dari eceran", async () => {
    for (const product of await db.prisma.product.findMany()) {
      expect(product).toMatchObject({ onHand: 0, reserved: 0, avgCost: 0 });
      expect(product.priceDus).toBeLessThanOrEqual(product.pricePcs * product.pcsPerDus);
    }
  });
});
