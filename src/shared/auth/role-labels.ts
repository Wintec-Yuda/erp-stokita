import type { Role } from "@/shared/database/generated/enums";

export const ROLE_LABELS: Record<Role, string> = {
  SALES: "Sales",
  PURCHASING: "Purchasing",
  GUDANG: "Gudang",
  KEUANGAN: "Keuangan",
  MANAJER: "Manajer",
};
