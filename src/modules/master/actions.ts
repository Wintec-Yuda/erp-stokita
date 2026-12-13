"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/shared/auth/server";
import { execute } from "@/shared/command/command";
import { prisma } from "@/shared/database";
import { customerCommands } from "./services/customers";
import { productCommands } from "./services/products";
import { supplierCommands } from "./services/suppliers";
import { userCommands } from "./services/users";

// Tiap aksi cek login, lalu execute() cek peran dan validasi input.
async function handle(command: Parameters<typeof execute>[2], input: unknown, path: string) {
  const result = await execute(prisma, await getCurrentUser(), command, input);
  if (result.ok) revalidatePath(path);
  return result;
}

export async function createUserAction(input: unknown) {
  return handle(userCommands.create, input, "/pengguna");
}
export async function updateUserAction(input: unknown) {
  return handle(userCommands.update, input, "/pengguna");
}
export async function setUserActiveAction(input: unknown) {
  return handle(userCommands.setActive, input, "/pengguna");
}
export async function resetPasswordAction(input: unknown) {
  return handle(userCommands.resetPassword, input, "/pengguna");
}

export async function createProductAction(input: unknown) {
  return handle(productCommands.create, input, "/produk");
}
export async function updateProductAction(input: unknown) {
  return handle(productCommands.update, input, "/produk");
}
export async function setProductActiveAction(input: unknown) {
  return handle(productCommands.setActive, input, "/produk");
}

export async function createCustomerAction(input: unknown) {
  return handle(customerCommands.create, input, "/pelanggan");
}
export async function updateCustomerAction(input: unknown) {
  return handle(customerCommands.update, input, "/pelanggan");
}
export async function setCustomerActiveAction(input: unknown) {
  return handle(customerCommands.setActive, input, "/pelanggan");
}
export async function setCreditLimitAction(input: unknown) {
  return handle(customerCommands.setCreditLimit, input, "/pelanggan");
}

export async function createSupplierAction(input: unknown) {
  return handle(supplierCommands.create, input, "/pemasok");
}
export async function updateSupplierAction(input: unknown) {
  return handle(supplierCommands.update, input, "/pemasok");
}
export async function setSupplierActiveAction(input: unknown) {
  return handle(supplierCommands.setActive, input, "/pemasok");
}
