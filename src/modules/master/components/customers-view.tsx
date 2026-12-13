"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ActiveToggle, StatusLabel } from "@/shared/components/active-toggle";
import { DataTable } from "@/shared/components/data-table";
import { FormDialog, type Field } from "@/shared/components/form-dialog";
import { rupiah } from "@/shared/format/rupiah";
import {
  createCustomerAction,
  setCreditLimitAction,
  setCustomerActiveAction,
  updateCustomerAction,
} from "../actions";
import type { listCustomers } from "../queries";
import { creditLimitSchema, customerCreateSchema, customerUpdateSchema } from "../schemas";

type Customer = Awaited<ReturnType<typeof listCustomers>>[number];

const fields: Field[] = [
  { name: "name", label: "Nama toko" },
  { name: "phone", label: "Telepon" },
  { name: "address", label: "Alamat" },
  { name: "termDays", label: "Tempo (hari)", type: "number" },
];

type Props = { customers: Customer[]; canManage: boolean; canSetLimit: boolean };

export function CustomersView({ customers, canManage, canSetLimit }: Props) {
  const columns: ColumnDef<Customer>[] = [
    { accessorKey: "name", header: "Nama toko" },
    { id: "phone", header: "Telepon", accessorFn: (c) => c.phone ?? "-" },
    { id: "address", header: "Alamat", accessorFn: (c) => c.address ?? "-" },
    { id: "creditLimit", header: "Limit kredit", accessorFn: (c) => rupiah(c.creditLimit) },
    { id: "termDays", header: "Tempo", accessorFn: (c) => `${c.termDays} hari` },
    { id: "status", header: "Status", cell: ({ row }) => <StatusLabel {...row.original} /> },
    ...(canManage || canSetLimit
      ? [
          {
            id: "actions",
            header: "Aksi",
            cell: ({ row: { original: c } }) => (
              <div className="flex gap-1">
                {canManage && (
                  <>
                    <FormDialog
                      title="Ubah pelanggan"
                      trigger="Ubah"
                      schema={customerUpdateSchema}
                      fields={fields}
                      values={{
                        id: c.id,
                        name: c.name,
                        phone: c.phone ?? "",
                        address: c.address ?? "",
                        termDays: c.termDays,
                      }}
                      action={updateCustomerAction}
                    />
                    <ActiveToggle id={c.id} isActive={c.isActive} action={setCustomerActiveAction} />
                  </>
                )}
                {canSetLimit && (
                  <FormDialog
                    title={`Limit kredit ${c.name}`}
                    trigger="Atur limit"
                    schema={creditLimitSchema}
                    fields={[{ name: "creditLimit", label: "Limit kredit (Rp)", type: "number" }]}
                    values={{ id: c.id, creditLimit: c.creditLimit }}
                    action={setCreditLimitAction}
                  />
                )}
              </div>
            ),
          } satisfies ColumnDef<Customer>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Pelanggan</h1>
        {canManage && (
          <FormDialog
            title="Tambah pelanggan"
            trigger="Tambah pelanggan"
            variant="default"
            schema={customerCreateSchema}
            fields={fields}
            values={{ name: "", phone: "", address: "", termDays: 14 }}
            action={createCustomerAction}
          />
        )}
      </div>
      <DataTable columns={columns} data={customers} />
    </div>
  );
}
