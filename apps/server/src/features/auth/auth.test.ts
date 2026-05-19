import { testApp } from "@/utils/testing/helpers/app";
import {
  cleanupDatabase,
  cleanupTestUsers,
} from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { generateTokens, hashPassword } from "./auth.helpers";

let userRoleId: string;
let managerRoleId: string;
const createdAuthTestEmails = new Set<string>();

beforeAll(async () => {
  const userRole = await prisma.role.findFirstOrThrow({
    where: { tenantId: SEED.TENANT_ID, name: "User" },
  });
  userRoleId = userRole.id;

  const managerRole = await prisma.role.findFirstOrThrow({
    where: { tenantId: SEED.TENANT_ID, name: "Manager" },
  });
  managerRoleId = managerRole.id;
});

afterAll(async () => {
  await cleanupDatabase();
  if (createdAuthTestEmails.size > 0) {
    await prisma.user.deleteMany({
      where: { email: { in: [...createdAuthTestEmails] } },
    });
  }
  await cleanupTestUsers();
});

function trackAuthTestEmail(email: string) {
  createdAuthTestEmails.add(email);
  return email;
}

describe("POST /auth/check-email", () => {
  it("should return 200 and result when email is valid", async () => {
    const response = await request(testApp)
      .post("/api/v1/auth/check-email")
      .send({
        email: SEED.MANAGER_EMAIL,
      });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty("hasPassword");
  });

  it("should return 404 when email does not exist", async () => {
    const response = await request(testApp)
      .post("/api/v1/auth/check-email")
      .send({
        email: "m1@pi22n.com",
      });
    expect(response.status).toBe(404);
    expect(response.text).toContain(
      "No user account with this email was found",
    );
  });
});

describe("POST /login/email", () => {
  it("should return error if email is not correct", async () => {
    const res = await request(testApp).post("/api/v1/auth/login/email").send({
      email: "testing@pin.com",
      password: SEED.PASSWORD,
    });
    expect(res.status).toBe(401);
    expect(res.text).toContain("Invalid email or password");
  });

  it("should login without tenant code for a single-org user", async () => {
    const email = trackAuthTestEmail(`single_${Date.now()}@pin.com`);
    await prisma.user.create({
      data: {
        firstName: "Single",
        lastName: "Org",
        email,
        roleId: userRoleId,
        tenantId: SEED.TENANT_ID,
        credentials: {
          create: {
            password: await hashPassword(SEED.PASSWORD),
            tenantId: SEED.TENANT_ID,
          },
        },
      },
    });

    const res = await request(testApp).post("/api/v1/auth/login/email").send({
      email,
      password: SEED.PASSWORD,
    });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.tenant.id).toBe(SEED.TENANT_ID);
  });

  it("should return org selection for a valid multi-org email", async () => {
    const email = trackAuthTestEmail(`multi_${Date.now()}@pin.com`);
    const password = await hashPassword(SEED.PASSWORD);
    const [role1, role2] = await Promise.all([
      prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT_ID, name: "User" },
      }),
      prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT2_ID, name: "Admin" },
      }),
    ]);

    await prisma.user.create({
      data: {
        id: `11111111-1111-4111-8111-${Date.now().toString().slice(-12)}`,
        firstName: "Multi",
        lastName: "One",
        email,
        roleId: role1.id,
        tenantId: SEED.TENANT_ID,
        credentials: { create: { password, tenantId: SEED.TENANT_ID } },
      },
    });
    await prisma.user.create({
      data: {
        id: `22222222-2222-4222-8222-${Date.now().toString().slice(-12)}`,
        firstName: "Multi",
        lastName: "Two",
        email,
        roleId: role2.id,
        tenantId: SEED.TENANT2_ID,
        credentials: { create: { password, tenantId: SEED.TENANT2_ID } },
      },
    });

    const res = await request(testApp).post("/api/v1/auth/login/email").send({
      email,
      password: SEED.PASSWORD,
    });
    expect(res.status).toBe(200);
    expect(res.body.data.requiresTenantSelection).toBe(true);
    expect(res.body.data.tenants).toHaveLength(2);

    const selected = await request(testApp)
      .post("/api/v1/auth/select-tenant")
      .send({
        selectionToken: res.body.data.selectionToken,
        tenantId: SEED.TENANT2_ID,
      });
    expect(selected.status).toBe(200);
    expect(selected.body.data.tenant.id).toBe(SEED.TENANT2_ID);
  });

  it("should let an activated email select a newly invited org without re-activation", async () => {
    const email = trackAuthTestEmail(`existing_invited_${Date.now()}@pin.com`);
    const password = await hashPassword(SEED.PASSWORD);
    const [role1, role2] = await Promise.all([
      prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT_ID, name: "User" },
      }),
      prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT2_ID, name: "Admin" },
      }),
    ]);

    await prisma.user.create({
      data: {
        firstName: "Existing",
        lastName: "Member",
        email,
        roleId: role1.id,
        tenantId: SEED.TENANT_ID,
        credentials: { create: { password, tenantId: SEED.TENANT_ID } },
      },
    });
    const invitedUser = await prisma.user.create({
      data: {
        firstName: "Existing",
        lastName: "Admin",
        email,
        roleId: role2.id,
        tenantId: SEED.TENANT2_ID,
        credentials: { create: { password: null, tenantId: SEED.TENANT2_ID } },
      },
    });

    const res = await request(testApp).post("/api/v1/auth/login/email").send({
      email,
      password: SEED.PASSWORD,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.requiresTenantSelection).toBe(true);
    expect(
      res.body.data.tenants.map((tenant: { id: string }) => tenant.id),
    ).toEqual(expect.arrayContaining([SEED.TENANT_ID, SEED.TENANT2_ID]));

    const invitedCredentials = await prisma.userCredentials.findUniqueOrThrow({
      where: { userId: invitedUser.id },
    });
    expect(invitedCredentials.password).toBeTruthy();

    const selected = await request(testApp)
      .post("/api/v1/auth/select-tenant")
      .send({
        selectionToken: res.body.data.selectionToken,
        tenantId: SEED.TENANT2_ID,
      });
    expect(selected.status).toBe(200);
    expect(selected.body.data.tenant.id).toBe(SEED.TENANT2_ID);
  });
});

describe("facility switching", () => {
  async function createMultiFacilityLogin() {
    const email = trackAuthTestEmail(`switch_${randomUUID()}@pin.com`);
    const password = await hashPassword(SEED.PASSWORD);
    const [role1, role2] = await Promise.all([
      prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT_ID, name: "User" },
      }),
      prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT2_ID, name: "Admin" },
      }),
    ]);

    const sourceUser = await prisma.user.create({
      data: {
        firstName: "Switch",
        lastName: "Source",
        email,
        roleId: role1.id,
        tenantId: SEED.TENANT_ID,
        credentials: { create: { password, tenantId: SEED.TENANT_ID } },
      },
    });
    const targetUser = await prisma.user.create({
      data: {
        firstName: "Switch",
        lastName: "Target",
        email,
        roleId: role2.id,
        tenantId: SEED.TENANT2_ID,
        credentials: { create: { password: null, tenantId: SEED.TENANT2_ID } },
      },
    });

    const login = await request(testApp)
      .post("/api/v1/auth/login/email")
      .send({ email, password: SEED.PASSWORD });

    expect(login.status).toBe(200);
    expect(login.body.data.requiresTenantSelection).toBe(true);

    const selected = await request(testApp)
      .post("/api/v1/auth/select-tenant")
      .send({
        selectionToken: login.body.data.selectionToken,
        tenantId: SEED.TENANT_ID,
      });

    expect(selected.status).toBe(200);

    return {
      accessToken: selected.body.data.accessToken as string,
      refreshToken: selected.body.data.refreshToken as string,
      sourceUser,
      targetUser,
      email,
    };
  }

  it("lists sanitized active facilities for the authenticated user's email", async () => {
    const { accessToken } = await createMultiFacilityLogin();

    const res = await request(testApp)
      .get("/api/v1/auth/facilities")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: SEED.TENANT_ID,
          isCurrent: true,
        }),
        expect.objectContaining({
          id: SEED.TENANT2_ID,
          isCurrent: false,
        }),
      ]),
    );
    expect(res.body.data[0]).not.toHaveProperty("code");
  });

  it("switches only to an active facility for the same email and revokes the old refresh token", async () => {
    const { accessToken, refreshToken, targetUser } =
      await createMultiFacilityLogin();

    const switched = await request(testApp)
      .post("/api/v1/auth/switch-tenant")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        tenantId: SEED.TENANT2_ID,
        refreshToken,
      });

    expect(switched.status).toBe(200);
    expect(switched.body.data.user.id).toBe(targetUser.id);
    expect(switched.body.data.tenant.id).toBe(SEED.TENANT2_ID);

    const decoded = jwt.decode(switched.body.data.accessToken) as {
      tenantId: string;
      userId: string;
      roleId: string;
      type: string;
    };
    expect(decoded.tenantId).toBe(SEED.TENANT2_ID);
    expect(decoded.userId).toBe(targetUser.id);
    expect(decoded.type).toBe("access");

    const oldRefresh = await request(testApp)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken });
    expect(oldRefresh.status).toBe(401);
  });

  it("rejects switching to a tenant where the current email has no active user", async () => {
    const email = trackAuthTestEmail(`single_switch_${randomUUID()}@pin.com`);
    await prisma.user.create({
      data: {
        firstName: "Single",
        lastName: "Switch",
        email,
        roleId: userRoleId,
        tenantId: SEED.TENANT_ID,
        credentials: {
          create: {
            password: await hashPassword(SEED.PASSWORD),
            tenantId: SEED.TENANT_ID,
          },
        },
      },
    });

    const login = await request(testApp)
      .post("/api/v1/auth/login/email")
      .send({ email, password: SEED.PASSWORD });

    expect(login.status).toBe(200);

    const res = await request(testApp)
      .post("/api/v1/auth/switch-tenant")
      .set("Authorization", `Bearer ${login.body.data.accessToken}`)
      .send({
        tenantId: SEED.TENANT2_ID,
        refreshToken: login.body.data.refreshToken,
      });

    expect(res.status).toBe(403);
  });

  it("rejects a refresh token that does not belong to the authenticated session", async () => {
    const sessionA = await createMultiFacilityLogin();
    const sessionB = await createMultiFacilityLogin();

    const res = await request(testApp)
      .post("/api/v1/auth/switch-tenant")
      .set("Authorization", `Bearer ${sessionA.accessToken}`)
      .send({
        tenantId: SEED.TENANT2_ID,
        refreshToken: sessionB.refreshToken,
      });

    expect(res.status).toBe(401);
  });
});

describe("POST /refresh", () => {
  it("should return error if refresh token is invalid", async () => {
    const res = await as("admin")
      .post("/api/v1/auth/refresh")
      .send({ authToken: "not-a-valid-refresh-token" });
    expect(res.status).toBe(400);
  });
});

describe("POST /auth/logout", () => {
  it("revokes the access token immediately and deletes the refresh token", async () => {
    const email = trackAuthTestEmail(`logout_${Date.now()}@pin.com`);
    await prisma.user.create({
      data: {
        firstName: "Logout",
        lastName: "Test",
        email,
        roleId: userRoleId,
        tenantId: SEED.TENANT_ID,
        credentials: {
          create: {
            password: await hashPassword(SEED.PASSWORD),
            tenantId: SEED.TENANT_ID,
          },
        },
      },
    });

    const login = await request(testApp).post("/api/v1/auth/login/email").send({
      email,
      password: SEED.PASSWORD,
    });
    expect(login.status).toBe(200);

    const { accessToken, refreshToken } = login.body.data;

    const meBefore = await request(testApp)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(meBefore.status).toBe(200);

    const logout = await request(testApp)
      .post("/api/v1/auth/logout")
      .send({ refreshToken, accessToken });
    expect(logout.status).toBe(200);

    const meAfter = await request(testApp)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(meAfter.status).toBe(401);
    expect(meAfter.text).toContain("Token revoked");

    const refreshAfter = await request(testApp)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken });
    expect(refreshAfter.status).toBe(401);
  });
});

describe("server-side role authorization", () => {
  it("should apply database role permission changes on the next request", async () => {
    const namePrefix = `Stale Permission Test ${Date.now()}`;
    const role = await prisma.role.create({
      data: {
        name: `${namePrefix} Actor`,
        description: "Temporary role for authz cache regression coverage",
        permissions: ["users.write"],
        scope: "ALL",
        defaultOwnership: "team",
        notifyDepartmentPins: false,
        tenantId: SEED.TENANT_ID,
      },
    });
    const user = await prisma.user.create({
      data: {
        firstName: "Permission",
        lastName: "Regression",
        email: `permission-regression-${Date.now()}@pin.com`,
        roleId: role.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    const { accessToken } = generateTokens({
      id: user.id,
      tenantId: user.tenantId,
      roleId: role.id,
      scope: "ALL",
      permissions: ["users.write"],
    });

    try {
      const allowed = await request(testApp)
        .post("/api/v1/roles")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: `${namePrefix} Allowed`,
          permissions: ["pins.read"],
          scope: "ALL",
          defaultOwnership: "team",
          notifyDepartmentPins: false,
        });

      expect(allowed.status).toBe(201);

      await prisma.role.update({
        where: { id: role.id },
        data: { permissions: [] },
      });

      const denied = await request(testApp)
        .post("/api/v1/roles")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          name: `${namePrefix} Denied`,
          permissions: ["pins.read"],
          scope: "ALL",
          defaultOwnership: "team",
          notifyDepartmentPins: false,
        });

      expect(denied.status).toBe(403);
      expect(denied.text).toContain("Insufficient permissions");

      const forbiddenRole = await prisma.role.findFirst({
        where: { name: `${namePrefix} Denied` },
      });
      expect(forbiddenRole).toBeNull();
    } finally {
      await prisma.user.deleteMany({ where: { id: user.id } });
      await prisma.role.deleteMany({
        where: { tenantId: SEED.TENANT_ID, name: { startsWith: namePrefix } },
      });
    }
  });
});

describe("POST /register", () => {
  it("should return error if token is incorrect", async () => {
    const res = await request(testApp)
      .post("/api/v1/auth/register")
      .set("Authorization", `Bearer invalidtoken`)
      .send({
        user: {
          firstName: "Test",
          lastName: "User",
          email: `test_${Date.now()}@example.com`,
          role: "USER",
          departmentIds: ["teamTesting"],
        },
      });

    expect(res.status).toBe(401);
    expect(res.text).toContain("Invalid token");
  });

  it("should return error if token is not send", async () => {
    const res = await request(testApp)
      .post("/api/v1/auth/register")
      .send({
        user: {
          firstName: "Test",
          lastName: "User",
          email: `test_${Date.now()}@example.com`,
          role: "USER",
          departmentIds: ["teamTesting"],
        },
      });
    expect(res.status).toBe(401);
    expect(res.text).toContain("Access denied. Token missing.");
  });

  it("should register user successfully", async () => {
    const departmentId = SEED.DEPT_OPERATIONS;
    const firstName = `first_${Date.now()}`;
    const lastName = `last_${Date.now()}`;
    const email = `test_${Date.now()}@example.com`;
    const res = await as("admin")
      .post("/api/v1/auth/register")
      .send({
        user: {
          firstName,
          lastName,
          email,
          roleId: userRoleId,
          departmentIds: [departmentId],
        },
      });
    expect(res.status).toBe(200);
    expect(res.body.data.firstName).toBe(firstName);
    expect(res.body.data.lastName).toBe(lastName);
    expect(res.body.data.email).toBe(email);
    expect(res.body.data.role.name).toBe("User");
  });

  it("should register manager successfully", async () => {
    const departmentId = SEED.DEPT_OPERATIONS;
    const firstName = `first_${Date.now()}`;
    const lastName = `last_${Date.now()}`;
    const email = `test_${Date.now()}@example.com`;
    const res = await as("admin")
      .post("/api/v1/auth/register")
      .send({
        user: {
          firstName,
          lastName,
          email,
          roleId: managerRoleId,
          departmentIds: [departmentId],
        },
      });
    expect(res.status).toBe(200);
    expect(res.body.data.firstName).toBe(firstName);
    expect(res.body.data.lastName).toBe(lastName);
    expect(res.body.data.email).toBe(email);
    expect(res.body.data.role.name).toBe("Manager");
  });

  it("should return error if register user that already exist", async () => {
    const res = await as("admin")
      .post("/api/v1/auth/register")
      .send({
        user: {
          firstName: "Test",
          lastName: "User",
          email: SEED.MANAGER_EMAIL,
          roleId: userRoleId,
          departmentIds: [SEED.DEPT_OPERATIONS],
        },
      });
    expect(res.status).toBe(409);
    expect(res.text).toContain("A user with this email already exists");
  });
});

describe("POST /reset-password/init", () => {
  it("should return 200 even if email does not exist (prevent enumeration)", async () => {
    const res = await as("admin")
      .post("/api/v1/auth/reset-password/init")
      .send({
        email: "testing@email.com",
      });
    expect(res.status).toBe(200);
  });

  it("should reset the password successfully", async () => {
    const res = await as("admin")
      .post("/api/v1/auth/reset-password/init")
      .send({
        email: "m4@pin.com",
      });
    expect(res.status).toBe(200);
  });
});
describe("POST /me", () => {
  it("should return the correct values for user", async () => {
    const firstName = "MANAGER";
    const lastName = "1";
    const email = SEED.MANAGER_EMAIL;
    const res = await as("admin").get("/api/v1/auth/me");
    expect(res.status).toBe(200);
    expect(res.body.data.user.firstName).toBe(firstName);
    expect(res.body.data.user.lastName).toBe(lastName);
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.user.role).toHaveProperty("name");
    expect(res.body.data.user.role).toHaveProperty("scope");
    expect(res.body.data.user.role).toHaveProperty("permissions");
    expect(res.body.data.user.role.name).toBe("Admin");
  });

  it("should return error if token is invalid", async () => {
    const res = await request(testApp)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer test`);
    expect(res.status).toBe(401);
    expect(res.text).toContain("Invalid token");
  });

  it("should reject token tenant claims that do not match DB user access", async () => {
    const user = await prisma.user.findFirstOrThrow({
      where: { id: SEED.MANAGER_ID },
      select: { id: true, roleId: true },
    });
    const forged = jwt.sign(
      {
        id: user.id,
        userId: user.id,
        tenantId: SEED.TENANT2_ID,
        roleId: user.roleId,
        type: "access",
      },
      process.env.JWT_TOKEN_SECRET as string,
      { expiresIn: "15m" },
    );

    const res = await request(testApp)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${forged}`);
    expect(res.status).toBe(401);
    expect(res.text).toContain("Token claims no longer match");
  });
});

describe("POST /resend-welcome-email", () => {
  it("should return error if user is invalid", async () => {
    const res = await as("admin").post("/api/v1/auth/resend-welcome-email/111");
    expect(res.status).toBe(404);
    expect(res.text).toContain("User not found");
  });
});
