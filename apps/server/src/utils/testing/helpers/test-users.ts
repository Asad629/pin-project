import { unscopedPrisma as prisma } from "@pin/database";
import request from "supertest";
import { beforeAll } from "vitest";
import { testApp } from "./app";

type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

export const TestUsers = {
  admin: {
    id: "11111111-1111-4111-8111-111111111102",
    email: "m1@pin.com",
    roleName: "Admin" as const,
    tenant: "AD",
  },
  manager: {
    id: "11111111-1111-4111-8111-111111111110",
    email: "m5@pin.com",
    roleName: "Manager" as const,
    tenant: "AD",
  },
  user: {
    id: "11111111-1111-4111-8111-111111111101",
    email: "u1@pin.com",
    roleName: "User" as const,
    tenant: "AD",
  },
  userWithIncident: {
    id: "11111111-1111-4111-8111-111111111108",
    email: "u3@pin.com",
    roleName: "User" as const,
    tenant: "AD",
  },
  userWithAdmin: {
    id: "11111111-1111-4111-8111-111111111109",
    email: "u4@pin.com",
    roleName: "User" as const,
    tenant: "AD",
  },
  manager3: {
    id: "11111111-1111-4111-8111-111111111105",
    email: "m3@pin.com",
    roleName: "Admin" as const,
    tenant: "AD",
  },
  tenant2Admin: {
    id: "22222222-2222-4222-8222-222222222201",
    email: "t2m1@pin.com",
    roleName: "Admin" as const,
    tenant: "T2",
  },
} as const;

export type TestUserKey = keyof typeof TestUsers;

const tokenCache: Record<string, string> = {};

async function loginAs(
  email: string,
  password: string,
  _tenantCode: string,
  retries = 5,
): Promise<string> {
  if (tokenCache[email]) return tokenCache[email];
  for (let attempt = 1; attempt <= retries; attempt++) {
    await prisma.refreshToken
      .deleteMany({ where: { user: { email } } })
      .catch(() => {});
    const res = await request(testApp)
      .post("/api/v1/auth/login/email")
      .send({ email, password });
    if (res.body.data?.accessToken) {
      tokenCache[email] = res.body.data.accessToken;
      return tokenCache[email];
    }
    if (attempt < retries) {
      await new Promise((r) =>
        setTimeout(r, 100 * attempt + Math.random() * 100),
      );
    }
  }
  throw new Error(`Login failed for ${email} after ${retries} attempts`);
}

export async function initAuth() {
  if (tokenCache[TestUsers.admin.email]) return;
  for (const u of Object.values(TestUsers)) {
    await loginAs(u.email, "123456", u.tenant);
  }
}

beforeAll(async () => {
  await initAuth();
});

function makeRequest(
  method: HttpMethod,
  path: string,
  _tenantCode: string,
  token: string,
) {
  return request(testApp)[method](path).set("Authorization", `Bearer ${token}`);
}

export function as(userKey: TestUserKey) {
  const user = TestUsers[userKey];
  const token = tokenCache[user.email];
  if (!token) {
    throw new Error(
      `No cached token for "${userKey}" (${user.email}). Ensure initAuth() has run.`,
    );
  }
  return {
    get: (path: string) => makeRequest("get", path, user.tenant, token),
    post: (path: string) => makeRequest("post", path, user.tenant, token),
    put: (path: string) => makeRequest("put", path, user.tenant, token),
    patch: (path: string) => makeRequest("patch", path, user.tenant, token),
    delete: (path: string) => makeRequest("delete", path, user.tenant, token),
  };
}

export function anonymous() {
  return {
    get: (path: string) => request(testApp).get(path),
    post: (path: string) => request(testApp).post(path),
    put: (path: string) => request(testApp).put(path),
    delete: (path: string) => request(testApp).delete(path),
  };
}

export function noTenant() {
  return {
    get: (path: string) => request(testApp).get(path),
    post: (path: string) => request(testApp).post(path),
    put: (path: string) => request(testApp).put(path),
    delete: (path: string) => request(testApp).delete(path),
  };
}
