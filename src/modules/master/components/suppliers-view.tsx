"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ActiveToggle, StatusLabel } from "@/shared/components/active-toggle";
import { DataTable } from "@/shared/components/data-table";
import { FormDialog, type Field } from "@/shared/components/form-dialog";
import { createSupplierAction, setSupplierActiveAction, updateSupplierAction } from "../actions";
import type { listSuppliers } from "../queries";
import { supplierCreateSchema, supplierUpdateSchema } from "../schemas";

type Supplier = Awaited<ReturnType<typeof listSuppliers>>[number];

const fields: Field[] = [
  { name: "name", label: "Nama pemasok" },
  { name: "phone", label: "Telepon" },
  { name: "address", label: "Alamat" },
];

export function SuppliersView({ suppliers, canManage }: { suppliers: Supplier[]; canManage: boolean }) {
  const columns: ColumnDef<Supplier>[] = [
    { accessorKey: "name", header: "Nama pemasok" },
    { id: "phone", header: "Telepon", accessorFn: (s) => s.phone ?? "-" },
    { id: "address", header: "Alamat", accessorFn: (s) => s.address ?? "-" },
    { id: "status", header: "Status", cell: ({ row }) => <StatusLabel {...row.original} /> },
    ...(canManage
      ? [
          {
            id: "actions",
            header: "Aksi",
            cell: ({ row: { original: s } }) => (
              <div className="flex gap-1">
                <FormDialog
                  title="Ubah pemasok"
                  trigger="Ubah"
                  schema={supplierUpdateSchema}
                  fields={fields}
                  values={{ id: s.id, name: s.name, phone: s.phone ?? "", address: s.address ?? "" }}
                  action={updateSupplierAction}
                />
                <ActiveToggle id={s.id} isActive={s.isActive} action={setSupplierActiveAction} />
              </div>
            ),
          } satisfies ColumnDef<Supplier>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Pemasok</h1>
        {canManage && (
          <FormDialog
            title="Tambah pemasok"
            trigger="Tambah pemasok"
            variant="default"
            schema={supplierCreateSchema}
            fields={fields}
            values={{ name: "", phone: "", address: "" }}
            action={createSupplierAction}
          />
        )}
      </div>
      <DataTable columns={columns} data={suppliers} />
    </div>
  );
}
