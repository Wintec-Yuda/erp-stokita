import type { PrismaClient } from "./generated/client";

// Semua nama di sini fiktif. Stok sengaja 0: stok hanya bertambah lewat penerimaan.

const PRODUCTS = [
  // sku, nama, isi per dus, harga pcs, harga dus, stok minimum, stok maksimum
  ["BRS-5KG", "Beras Lumbung Sari 5 kg", 4, 72_000, 280_000, 40, 400],
  ["GLA-1KG", "Gula Pasir Manis Jaya 1 kg", 20, 18_000, 350_000, 100, 600],
  ["MYK-1L", "Minyak Goreng Cahaya 1 L", 12, 19_000, 220_000, 96, 480],
  ["TPG-1KG", "Tepung Terigu Bukit Putih 1 kg", 12, 12_500, 144_000, 60, 360],
  ["MIE-GRG", "Mi Instan Selera Goreng", 40, 3_100, 116_000, 400, 2_000],
  ["MIE-KUH", "Mi Instan Selera Kuah Ayam", 40, 3_000, 112_000, 400, 2_000],
  ["KOP-SCT", "Kopi Tubruk Pagi 24 g", 100, 1_500, 138_000, 500, 3_000],
  ["TEH-BOX", "Teh Celup Daun Hijau isi 25", 24, 7_500, 168_000, 48, 288],
  ["SSU-KNT", "Susu Kental Manis Sapi Ceria 370 g", 48, 12_000, 552_000, 96, 480],
  ["KCP-600", "Kecap Manis Dapur Ibu 600 ml", 12, 21_000, 240_000, 36, 240],
  ["GRM-500", "Garam Halus Samudra 500 g", 20, 5_000, 92_000, 60, 300],
  ["SBN-CDR", "Sabun Cuci Piring Kilap 650 ml", 12, 13_500, 154_000, 48, 240],
] as const;

const CUSTOMERS = [
  // nama, telepon, alamat, limit kredit, tempo (hari)
  ["Warung Bu Tini", "0812-0000-1001", "Jl. Melati 3", 2_000_000, 14],
  ["Toko Sumber Rezeki", "0812-0000-1002", "Jl. Pasar Baru 12", 15_000_000, 14],
  ["Toko Berkah Abadi", "0812-0000-1003", "Jl. Kenanga 27", 10_000_000, 14],
  ["Warung Pak Darto", "0812-0000-1004", "Gg. Mawar 5", 1_500_000, 7],
  ["Grosir Mitra Tani", "0812-0000-1005", "Jl. Raya Timur 80", 40_000_000, 30],
  ["Warung Mbak Rina", "0812-0000-1006", "Jl. Anggrek 9", 0, 14],
] as const;

const SUPPLIERS = [
  ["PT Pangan Nusantara Contoh", "021-0000-2001", "Kawasan Industri Blok A2"],
  ["CV Sembako Makmur Contoh", "021-0000-2002", "Jl. Gudang Lama 15"],
  ["UD Tani Sejahtera Contoh", "021-0000-2003", "Jl. Sawah Luas 4"],
] as const;

// Aman dijalankan berulang: data yang sudah ada tidak diubah.
export async function seedSampleData(prisma: PrismaClient) {
  for (const [sku, name, pcsPerDus, pricePcs, priceDus, minStock, maxStock] of PRODUCTS) {
    await prisma.product.upsert({
      where: { sku },
      update: {},
      create: { sku, name, pcsPerDus, pricePcs, priceDus, minStock, maxStock },
    });
  }
  for (const [name, phone, address, creditLimit, termDays] of CUSTOMERS) {
    if (await prisma.customer.findFirst({ where: { name } })) continue;
    await prisma.customer.create({ data: { name, phone, address, creditLimit, termDays } });
  }
  for (const [name, phone, address] of SUPPLIERS) {
    if (await prisma.supplier.findFirst({ where: { name } })) continue;
    await prisma.supplier.create({ data: { name, phone, address } });
  }
}
