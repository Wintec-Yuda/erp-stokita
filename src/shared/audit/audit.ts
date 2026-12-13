import type { Prisma } from "@/shared/database/generated/client";

type Entry = {
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  oldValue?: object;
  newValue?: object;
};

// Dipanggil di dalam transaksi yang sama dengan perubahannya.
export function writeAudit(tx: Prisma.TransactionClient, { oldValue, newValue, ...entry }: Entry) {
  return tx.auditLog.create({
    data: {
      ...entry,
      oldValue: oldValue && JSON.stringify(oldValue),
      newValue: newValue && JSON.stringify(newValue),
    },
  });
}
