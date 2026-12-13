import { SuppliersView } from "@/modules/master/components/suppliers-view";
import { listSuppliers } from "@/modules/master/queries";
import { can } from "@/shared/auth/permissions";
import { requireView } from "@/shared/auth/require-view";
import { prisma } from "@/shared/database";

export default async function Page() {
  const user = await requireView("supplier:view");
  return (
    <SuppliersView
      suppliers={await listSuppliers(prisma, user)}
      canManage={can(user, "supplier:manage")}
    />
  );
}
