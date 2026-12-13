"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ROLE_LABELS } from "@/shared/auth/role-labels";
import { ActiveToggle, StatusLabel } from "@/shared/components/active-toggle";
import { DataTable } from "@/shared/components/data-table";
import { FormDialog, type Field } from "@/shared/components/form-dialog";
import { Role } from "@/shared/database/generated/enums";
import {
  createUserAction,
  resetPasswordAction,
  setUserActiveAction,
  updateUserAction,
} from "../actions";
import type { listUsers } from "../queries";
import { passwordResetSchema, userCreateSchema, userUpdateSchema } from "../schemas";

type User = Awaited<ReturnType<typeof listUsers>>[number];

const roleField: Field = {
  name: "role",
  label: "Peran",
  options: Object.values(Role).map((value) => ({ value, label: ROLE_LABELS[value] })),
};
const nameField: Field = { name: "name", label: "Nama" };
const passwordField: Field = { name: "password", label: "Password awal", type: "password" };

const columns: ColumnDef<User>[] = [
  { accessorKey: "name", header: "Nama" },
  { accessorKey: "email", header: "Email" },
  { id: "role", header: "Peran", accessorFn: (user) => ROLE_LABELS[user.role] },
  { id: "status", header: "Status", cell: ({ row }) => <StatusLabel {...row.original} /> },
  {
    id: "actions",
    header: "Aksi",
    cell: ({ row: { original: user } }) => (
      <div className="flex gap-1">
        <FormDialog
          title="Ubah user"
          trigger="Ubah"
          schema={userUpdateSchema}
          fields={[nameField, roleField]}
          values={{ id: user.id, name: user.name, role: user.role }}
          action={updateUserAction}
        />
        <FormDialog
          title={`Reset password ${user.name}`}
          trigger="Reset password"
          schema={passwordResetSchema}
          fields={[{ ...passwordField, label: "Password baru" }]}
          values={{ id: user.id, password: "" }}
          action={resetPasswordAction}
        />
        <ActiveToggle id={user.id} isActive={user.isActive} action={setUserActiveAction} />
      </div>
    ),
  },
];

export function UsersView({ users }: { users: User[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">User</h1>
        <FormDialog
          title="Tambah user"
          trigger="Tambah user"
          variant="default"
          schema={userCreateSchema}
          fields={[nameField, { name: "email", label: "Email", type: "email" }, passwordField, roleField]}
          values={{ name: "", email: "", password: "", role: "SALES" }}
          action={createUserAction}
        />
      </div>
      <DataTable columns={columns} data={users} />
    </div>
  );
}
