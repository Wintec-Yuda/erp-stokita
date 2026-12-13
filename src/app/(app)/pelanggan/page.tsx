import { CustomersView } from "@/modules/master/components/customers-view";
import { listCustomers } from "@/modules/master/queries";
import { can } from "@/shared/auth/permissions";
import { requireView } from "@/shared/auth/require-view";
import { prisma } from "@/shared/database";

export default async function Page() {
  const user = await requireView("customer:view");
  return (
    <CustomersView
      customers={await listCustomers(prisma, user)}
      canManage={can(user, "customer:manage")}
      canSetLimit={can(user, "customer:setCreditLimit")}
    />
  );
}
