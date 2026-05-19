import IUserToken from "@/types/IUserToken";
import argon2 from "argon2";
import { createHash, randomInt, randomUUID } from "crypto";
import jwt from "jsonwebtoken";

const { JWT_TOKEN_SECRET } = process.env;

export const ACCESS_TOKEN_EXPIRY = "15m";
export const ACCESS_TOKEN_EXPIRY_SECONDS = 15 * 60;
export const REFRESH_TOKEN_EXPIRY_DAYS = 45;
export const REFRESH_TOKEN_EXPIRY_SECONDS =
  REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60;
export const PASSWORD_RESET_EXPIRY_MINUTES = 15;
export const TENANT_SELECTION_TOKEN_EXPIRY = "10m";

export interface TenantSelectionTokenPayload extends jwt.JwtPayload {
  type: "tenant-selection";
  email: string;
  userIds: string[];
}

export function generateTokens(user: {
  id: string;
  tenantId: string;
  roleId: string;
  scope: "OWN" | "TEAMS" | "ALL";
  permissions: string[];
}) {
  const basePayload = {
    id: user.id,
    userId: user.id,
    tenantId: user.tenantId,
    roleId: user.roleId,
    scope: user.scope,
    permissions: user.permissions,
  };

  const accessJti = randomUUID();

  const accessToken = jwt.sign(
    { ...basePayload, type: "access" } as IUserToken,
    JWT_TOKEN_SECRET as string,
    { expiresIn: ACCESS_TOKEN_EXPIRY, jwtid: accessJti },
  );

  const refreshToken = jwt.sign(
    { ...basePayload, type: "refresh" } as IUserToken,
    JWT_TOKEN_SECRET as string,
    { expiresIn: `${REFRESH_TOKEN_EXPIRY_DAYS}d` },
  );

  return { accessToken, refreshToken, accessJti };
}

export function generateResetCode(): string {
  return randomInt(0, 1000000).toString().padStart(6, "0");
}

export function getResetTokenExpiry(): Date {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + PASSWORD_RESET_EXPIRY_MINUTES);
  return expiresAt;
}

export function getRefreshTokenExpiry(): Date {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);
  return expiry;
}

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

/** Precomputed hash used only to normalize login timing when no user exists. */
export const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$jGE0U1pVUNeaciH3zEOb8Q$SJx40lT01ahCEphu5+nXfB4xbcKqNMZ/GlClkT2fUng";

export async function verifyPassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  return argon2.verify(hashedPassword, password);
}

/** Runs argon2 verify against a dummy hash to reduce login timing leaks. */
export async function runDummyPasswordVerify(password: string): Promise<void> {
  await verifyPassword(password, DUMMY_PASSWORD_HASH);
}

export function verifyRefreshToken(token: string): IUserToken | null {
  try {
    const decoded = jwt.verify(token, JWT_TOKEN_SECRET as string) as IUserToken;
    return decoded.type === "refresh" ? decoded : null;
  } catch {
    return null;
  }
}

export function generateTenantSelectionToken(input: {
  email: string;
  userIds: string[];
}): string {
  return jwt.sign(
    {
      type: "tenant-selection",
      email: input.email,
      userIds: input.userIds,
    } satisfies TenantSelectionTokenPayload,
    JWT_TOKEN_SECRET as string,
    { expiresIn: TENANT_SELECTION_TOKEN_EXPIRY },
  );
}

export function verifyTenantSelectionToken(
  token: string,
): TenantSelectionTokenPayload | null {
  try {
    const decoded = jwt.verify(
      token,
      JWT_TOKEN_SECRET as string,
    ) as TenantSelectionTokenPayload;
    return decoded.type === "tenant-selection" && Array.isArray(decoded.userIds)
      ? decoded
      : null;
  } catch {
    return null;
  }
}

export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
