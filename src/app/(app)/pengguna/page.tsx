import { UsersView } from "@/modules/master/components/users-view";
import { listUsers } from "@/modules/master/queries";
import { requireView } from "@/shared/auth/require-view";
import { prisma } from "@/shared/database";

export default async function Page() {
  const user = await requireView("user:manage");
  return <UsersView users={await listUsers(prisma, user)} />;
}
