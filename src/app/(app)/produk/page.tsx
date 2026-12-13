import { ProductsView } from "@/modules/master/components/products-view";
import { listProducts } from "@/modules/master/queries";
import { can } from "@/shared/auth/permissions";
import { requireView } from "@/shared/auth/require-view";
import { prisma } from "@/shared/database";

export default async function Page() {
  const user = await requireView("product:view");
  return (
    <ProductsView
      products={await listProducts(prisma, user)}
      canManage={can(user, "product:manage")}
      canViewCost={can(user, "product:viewCost")}
    />
  );
}
