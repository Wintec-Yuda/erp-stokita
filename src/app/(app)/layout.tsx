import Link from "next/link";
import { logoutAction } from "@/app/login/actions";
import { can, type Permission } from "@/shared/auth/permissions";
import { requireUser } from "@/shared/auth/server";
import { ROLE_LABELS } from "@/shared/auth/role-labels";
import { Button } from "@/shared/components/ui/button";

const MENU: { href: string; label: string; permission: Permission }[] = [
  { href: "/produk", label: "Produk", permission: "product:view" },
  { href: "/pelanggan", label: "Pelanggan", permission: "customer:view" },
  { href: "/pemasok", label: "Pemasok", permission: "supplier:view" },
  { href: "/pengguna", label: "User", permission: "user:manage" },
];

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="font-semibold">
            Stokita
          </Link>
          <nav className="flex gap-3 text-sm">
            {MENU.filter((item) => can(user, item.permission)).map((item) => (
              <Link key={item.href} href={item.href} className="hover:underline">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span>
            {user.name} · {ROLE_LABELS[user.role]}
          </span>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Keluar
            </Button>
          </form>
        </div>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
