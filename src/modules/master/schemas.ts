import { z } from "zod";
import { Role } from "@/shared/database/generated/enums";

// Dipakai di form (browser) dan diulang di server.
const id = z.string().min(1).max(50);
const name = z.string().trim().min(1, "Wajib diisi").max(100);
const optionalText = z
  .string()
  .trim()
  .max(200, "Terlalu panjang")
  .transform((value) => value || null);
const integer = (min: number, max: number) =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce
      .number({ error: "Isi dengan angka" })
      .int("Harus bilangan bulat")
      .min(min, `Minimal ${min}`)
      .max(max, "Terlalu besar"),
  );
const rupiah = integer(0, 1_000_000_000_000);
const email = z.string().trim().toLowerCase().pipe(z.email("Email tidak valid").max(254));
const password = z.string().min(8, "Minimal 8 karakter").max(128);

export const idSchema = z.object({ id });
export const activeSchema = z.object({ id, isActive: z.boolean() });

export const userCreateSchema = z.object({ name, email, password, role: z.enum(Role) });
export const userUpdateSchema = z.object({ id, name, role: z.enum(Role) });
export const passwordResetSchema = z.object({ id, password });

const productFields = z.object({
  sku: z.string().trim().toUpperCase().min(1, "Wajib diisi").max(40),
  name,
  pcsPerDus: integer(1, 100_000),
  pricePcs: rupiah,
  priceDus: rupiah,
  minStock: integer(0, 1_000_000_000),
  maxStock: integer(0, 1_000_000_000),
});
const stockRange = {
  check: (v: { minStock: number; maxStock: number }) => v.maxStock >= v.minStock,
  params: { path: ["maxStock"], error: "Tidak boleh di bawah stok minimum" },
};
export const productCreateSchema = productFields.refine(stockRange.check, stockRange.params);
export const productUpdateSchema = productFields
  .extend({ id })
  .refine(stockRange.check, stockRange.params);

const customerFields = z.object({
  name,
  phone: optionalText,
  address: optionalText,
  termDays: integer(1, 90),
});
export const customerCreateSchema = customerFields;
export const customerUpdateSchema = customerFields.extend({ id });
export const creditLimitSchema = z.object({ id, creditLimit: rupiah });

const supplierFields = z.object({ name, phone: optionalText, address: optionalText });
export const supplierCreateSchema = supplierFields;
export const supplierUpdateSchema = supplierFields.extend({ id });
