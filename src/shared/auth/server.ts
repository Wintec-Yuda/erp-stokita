import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/shared/database";
import { createAuth } from "./create-auth";
import { authorizeWrite } from "./guard";
import type { Permission } from "./permissions";

export const auth = createAuth(prisma, { plugins: [nextCookies()] });

export const getCurrentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  // Dibaca ulang dari database, supaya perubahan peran atau status langsung berlaku.
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  return user?.isActive ? user : null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// Baris pertama setiap Server Action yang mengubah data.
export async function requireWrite(permission: Permission) {
  const user = await requireUser();
  await authorizeWrite(prisma, user, permission);
  return user;
}
