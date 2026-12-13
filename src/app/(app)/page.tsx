import { requireUser } from "@/shared/auth/server";

export default async function HomePage() {
  const user = await requireUser();

  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-xl font-semibold">Halo, {user.name}</h1>
      <p className="text-muted-foreground">Pilih menu di atas untuk mulai.</p>
    </div>
  );
}
