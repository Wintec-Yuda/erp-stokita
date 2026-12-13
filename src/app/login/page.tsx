import { redirect } from "next/navigation";
import { getCurrentUser } from "@/shared/auth/server";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Stokita</h1>
        <p className="text-muted-foreground">Masuk untuk melanjutkan.</p>
      </div>
      <LoginForm />
    </main>
  );
}
