import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDatabase } from "@/shared/database/test-database";
import { LIMITS, takeRateLimit } from "@/shared/security/rate-limit";
import { createAuth, type Auth } from "./create-auth";
import { createUser } from "./create-user";
import { authorizeWrite, ForbiddenError, RateLimitError } from "./guard";
import { login } from "./login";

const PASSWORD = "password-test-123";

describe("login dan rate limit", () => {
  let db: ReturnType<typeof createTestDatabase>;
  let auth: Auth;

  beforeAll(async () => {
    db = createTestDatabase();
    auth = createAuth(db.prisma, {
      secret: "secret-khusus-test-0123456789-abcdefghij",
      baseURL: "http://localhost:3000",
    });
    await createUser(db.prisma, {
      name: "Sari",
      email: "sari@stokita.test",
      password: PASSWORD,
      role: "SALES",
    });
  });
  beforeEach(async () => {
    await db.prisma.rateLimit.deleteMany();
    await db.prisma.session.deleteMany();
    await db.prisma.user.updateMany({ data: { isActive: true } });
  });
  afterAll(() => db.destroy());

  const attempt = (password: string, email = "sari@stokita.test") =>
    login({ auth, prisma: db.prisma }, { email, password }, new Headers());

  it("password benar membuat sesi", async () => {
    expect(await attempt(PASSWORD, " SARI@stokita.test ")).toEqual({ ok: true });
    expect(await db.prisma.session.count()).toBe(1);
  });

  it("password salah dan email tak dikenal mendapat pesan yang sama", async () => {
    const wrongPassword = await attempt("salah");
    expect(wrongPassword).toEqual({ ok: false, message: "Email atau password salah" });
    expect(await attempt("salah", "tidakada@stokita.test")).toEqual(wrongPassword);
    expect(await db.prisma.session.count()).toBe(0);
  });

  it("akun nonaktif tidak bisa masuk", async () => {
    await db.prisma.user.updateMany({ data: { isActive: false } });
    expect(await attempt(PASSWORD)).toMatchObject({ ok: false });
    expect(await db.prisma.session.count()).toBe(0);
  });

  it("percobaan keenam ditahan walau password benar", async () => {
    for (let i = 0; i < 5; i++) await attempt("salah");
    expect(await attempt(PASSWORD)).toEqual({
      ok: false,
      message: "Terlalu banyak percobaan, coba lagi 15 menit lagi",
    });
  });

  it("pendaftaran sendiri ditolak", async () => {
    await expect(
      auth.api.signUpEmail({
        body: { name: "X", email: "x@stokita.test", password: PASSWORD } as never,
      }),
    ).rejects.toThrow();
    expect(await db.prisma.user.count()).toBe(1);
  });

  it("request bersamaan tidak melewati batas", async () => {
    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        takeRateLimit(db.prisma, "bersamaan", LIMITS.loginPerEmailAndIp),
      ),
    );
    expect(results.filter(Boolean)).toHaveLength(5);
  });

  it("hitungan kembali nol setelah jendela waktu lewat", async () => {
    const limit = { max: 1, windowMs: 1000 };
    expect(await takeRateLimit(db.prisma, "jendela", limit, 10_000)).toBe(true);
    expect(await takeRateLimit(db.prisma, "jendela", limit, 10_500)).toBe(false);
    expect(await takeRateLimit(db.prisma, "jendela", limit, 11_000)).toBe(true);
  });

  it("aksi tulis menolak peran yang salah dan yang terlalu sering", async () => {
    const sales = { id: "s1", role: "SALES" as const, isActive: true, isDemo: false };
    await expect(authorizeWrite(db.prisma, sales, "product:manage")).rejects.toThrow(ForbiddenError);
    for (let i = 0; i < LIMITS.writePerUser.max; i++) {
      await authorizeWrite(db.prisma, sales, "customer:manage");
    }
    await expect(authorizeWrite(db.prisma, sales, "customer:manage")).rejects.toThrow(RateLimitError);
  });
});
