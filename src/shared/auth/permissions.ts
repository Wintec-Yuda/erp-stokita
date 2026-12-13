import type { Role } from "@/shared/database/generated/enums";

// Satu-satunya daftar hak akses. Sumber: tabel peran di PRD.
const PERMISSIONS = {
  "user:manage": ["MANAJER"],
  "product:view": ["SALES", "PURCHASING", "GUDANG", "KEUANGAN", "MANAJER"],
  "customer:view": ["SALES", "MANAJER", "KEUANGAN"],
  "supplier:view": ["PURCHASING", "MANAJER", "KEUANGAN"],
  "product:manage": ["MANAJER"],
  "customer:manage": ["SALES"],
  "customer:setCreditLimit": ["MANAJER"],
  "supplier:manage": ["PURCHASING"],
  "product:viewCost": ["MANAJER", "PURCHASING", "KEUANGAN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

// Akun demo publik tidak boleh melakukan ini walau perannya cocok.
const BLOCKED_FOR_DEMO: readonly Permission[] = ["user:manage"];

export type Actor = {
  id: string;
  role: Role;
  isActive: boolean;
  isDemo: boolean;
};

export function can(actor: Actor, permission: Permission): boolean {
  if (!actor.isActive) return false;
  if (actor.isDemo && BLOCKED_FOR_DEMO.includes(permission)) return false;
  return (PERMISSIONS[permission] as readonly Role[]).includes(actor.role);
}
