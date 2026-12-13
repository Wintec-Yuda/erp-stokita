import { describe, expect, it } from "vitest";
import { Role } from "@/shared/database/generated/enums";
import { can, type Permission } from "./permissions";

// Ditulis ulang dari tabel peran PRD, sengaja terpisah dari kodenya.
const ALLOWED: Record<Permission, Role[]> = {
  "user:manage": ["MANAJER"],
  "product:view": ["SALES", "PURCHASING", "GUDANG", "KEUANGAN", "MANAJER"],
  "customer:view": ["SALES", "MANAJER", "KEUANGAN"],
  "supplier:view": ["PURCHASING", "MANAJER", "KEUANGAN"],
  "product:manage": ["MANAJER"],
  "customer:manage": ["SALES"],
  "customer:setCreditLimit": ["MANAJER"],
  "supplier:manage": ["PURCHASING"],
  "product:viewCost": ["MANAJER", "PURCHASING", "KEUANGAN"],
};

const actor = (role: Role, flags = {}) => ({
  id: "u1",
  role,
  isActive: true,
  isDemo: false,
  ...flags,
});

describe("hak akses", () => {
  for (const [permission, roles] of Object.entries(ALLOWED) as [Permission, Role[]][]) {
    it.each(Object.values(Role))(`${permission} untuk %s`, (role) => {
      expect(can(actor(role), permission)).toBe(roles.includes(role));
    });
  }

  it("akun nonaktif tidak boleh apa pun", () => {
    expect(can(actor("MANAJER", { isActive: false }), "product:manage")).toBe(false);
  });

  it("akun demo tidak bisa kelola user", () => {
    expect(can(actor("MANAJER", { isDemo: true }), "user:manage")).toBe(false);
    expect(can(actor("MANAJER", { isDemo: true }), "product:manage")).toBe(true);
  });
});
