"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ActiveToggle, StatusLabel } from "@/shared/components/active-toggle";
import { DataTable } from "@/shared/components/data-table";
import { FormDialog, type Field } from "@/shared/components/form-dialog";
import { rupiah } from "@/shared/format/rupiah";
import { createProductAction, setProductActiveAction, updateProductAction } from "../actions";
import { productCreateSchema, productUpdateSchema } from "../schemas";

type Product = {
  id: string;
  sku: string;
  name: string;
  pcsPerDus: number;
  pricePcs: number;
  priceDus: number;
  avgCost?: number;
  onHand: number;
  reserved: number;
  minStock: number;
  maxStock: number;
  isActive: boolean;
};

const fields: Field[] = [
  { name: "sku", label: "SKU" },
  { name: "name", label: "Nama" },
  { name: "pcsPerDus", label: "Isi per dus (pcs)", type: "number" },
  { name: "pricePcs", label: "Harga per pcs (Rp)", type: "number" },
  { name: "priceDus", label: "Harga per dus (Rp)", type: "number" },
  { name: "minStock", label: "Stok minimum (pcs)", type: "number" },
  { name: "maxStock", label: "Stok maksimum (pcs)", type: "number" },
];

type Props = { products: Product[]; canManage: boolean; canViewCost: boolean };

export function ProductsView({ products, canManage, canViewCost }: Props) {
  const columns: ColumnDef<Product>[] = [
    { accessorKey: "sku", header: "SKU" },
    { accessorKey: "name", header: "Nama" },
    { accessorKey: "pcsPerDus", header: "Isi/dus" },
    { id: "pricePcs", header: "Harga pcs", accessorFn: (p) => rupiah(p.pricePcs) },
    { id: "priceDus", header: "Harga dus", accessorFn: (p) => rupiah(p.priceDus) },
    ...(canViewCost
      ? [{ id: "avgCost", header: "Harga modal", accessorFn: (p: Product) => rupiah(p.avgCost ?? 0) }]
      : []),
    { id: "available", header: "Tersedia (pcs)", accessorFn: (p) => p.onHand - p.reserved },
    { id: "status", header: "Status", cell: ({ row }) => <StatusLabel {...row.original} /> },
    ...(canManage
      ? [
          {
            id: "actions",
            header: "Aksi",
            cell: ({ row: { original: p } }) => (
              <div className="flex gap-1">
                <FormDialog
                  title="Ubah produk"
                  trigger="Ubah"
                  schema={productUpdateSchema}
                  fields={fields}
                  values={{
                    id: p.id,
                    sku: p.sku,
                    name: p.name,
                    pcsPerDus: p.pcsPerDus,
                    pricePcs: p.pricePcs,
                    priceDus: p.priceDus,
                    minStock: p.minStock,
                    maxStock: p.maxStock,
                  }}
                  action={updateProductAction}
                />
                <ActiveToggle id={p.id} isActive={p.isActive} action={setProductActiveAction} />
              </div>
            ),
          } satisfies ColumnDef<Product>,
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Produk</h1>
        {canManage && (
          <FormDialog
            title="Tambah produk"
            trigger="Tambah produk"
            variant="default"
            schema={productCreateSchema}
            fields={fields}
            values={{
              sku: "",
              name: "",
              pcsPerDus: "",
              pricePcs: "",
              priceDus: "",
              minStock: 0,
              maxStock: 0,
            }}
            action={createProductAction}
          />
        )}
      </div>
      <DataTable columns={columns} data={products} />
    </div>
  );
}
