import { notFound } from "next/navigation";
import { can, type Permission } from "./permissions";
import { requireUser } from "./server";

// Untuk halaman: peran tanpa akses melihat "tidak ditemukan".
export async function requireView(permission: Permission) {
  const user = await requireUser();
  if (!can(user, permission)) notFound();
  return user;
}
