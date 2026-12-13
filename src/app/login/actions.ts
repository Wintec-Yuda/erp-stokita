"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { login } from "@/shared/auth/login";
import { auth } from "@/shared/auth/server";
import { prisma } from "@/shared/database";

export type LoginState = { message?: string; email?: string };

export async function loginAction(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const result = await login(
    { auth, prisma },
    { email, password: formData.get("password") },
    await headers(),
  );
  if (!result.ok) return { message: result.message, email };
  redirect("/");
}

export async function logoutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}
