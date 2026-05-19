import {
  syncBroadcastChannel,
  syncDepartmentChat,
} from "@/features/chat/streamClient";
import { formatUserResponse } from "@/features/user/user-utils";
import type { AuditActor } from "@/lib/auditLog";
import { createAuditLog } from "@/lib/auditLog";
import { getTenant, getTenantId, runWithTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import {
  resetPasswordEmail,
  verificationCodeEmail,
  welcomeEmail,
} from "@/templates/emails/index.js";
import { tenantConfigInclude } from "@/utils/commonIncludes";
import {
  assertTenantRecordExists,
  assertTenantRecordsExist,
} from "@/utils/security";
import { sendEmail } from "@/utils/sendEmail";
import Boom from "@hapi/boom";
import type { FacilityOption, RegisterUserProfile } from "@pin/contracts/auth";
import prisma, { unscopedPrisma } from "@pin/database";
import { Prisma } from "@pin/database/generated/client";
import safeCompare from "safe-compare";
import {
  bindRefreshTokenToAccessJti,
  revokeAccessJtiForRefreshToken,
} from "@/lib/auth/token-revocation";
import {
  generateResetCode,
  generateTenantSelectionToken,
  generateTokens,
  getRefreshTokenExpiry,
  getResetTokenExpiry,
  hashPassword,
  hashToken,
  normalizeEmail,
  REFRESH_TOKEN_EXPIRY_SECONDS,
  runDummyPasswordVerify,
  verifyPassword,
  verifyRefreshToken,
  verifyTenantSelectionToken,
} from "./auth.helpers";

async function sendOTPIfNeeded(user: {
  id: string;
  email: string;
  passwordResetToken?: { expiresAt: Date } | null;
}) {
  const tenant = getTenant();
  const hasValidToken =
    user.passwordResetToken && new Date() < user.passwordResetToken.expiresAt;

  if (!hasValidToken) {
    const resetCode = generateResetCode();

    await prisma.passwordResetToken.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        token: resetCode,
        expiresAt: getResetTokenExpiry(),
        tenantId: getTenantId(),
      },
      update: {
        token: resetCode,
        expiresAt: getResetTokenExpiry(),
        createdAt: new Date(),
      },
    });

    await sendEmail({
      to: user.email,
      subject: "Your verification code",
      text: "VerificationCode",
      html: verificationCodeEmail({ code: resetCode }),
      tenantId: tenant.id,
      templateName: "verification-code",
      recipientId: user.id,
    });
  }
}

function formatAuthenticatedTenantResponse(tenant: any) {
  return {
    id: tenant.id,
    code: tenant.code,
    publicSubmissionId: tenant.publicSubmissionId,
    name: tenant.name,
    logoUrl: tenant.logoUrl,
    timezone: tenant.timezone,
    active: tenant.active,
    plan: tenant.plan,
    showDispatchCallOption: tenant.showDispatchCallOption,
    dispatchPhoneNumber: tenant.dispatchPhoneNumber,
    createdAt: tenant.createdAt,
    updatedAt: tenant.updatedAt,
    mapConfig: {
      mapId: tenant.mappedInMapId,
      key: tenant.mappedInClientId,
      secret: tenant.mappedInClientSecret,
      defaultBearing: tenant.mapDefaultBearing,
      defaultZoom: tenant.mapDefaultZoom,
      defaultPitch: tenant.mapDefaultPitch,
      minZoom: tenant.mapMinZoom,
    },
    levels: tenant.levels ?? [],
  };
}

async function getActiveTenantForSession(tenantId: string) {
  const tenant = await unscopedPrisma.tenant.findFirst({
    where: { id: tenantId, active: true },
    include: tenantConfigInclude,
  });

  if (!tenant) {
    throw Boom.unauthorized("Tenant is inactive or no longer available.");
  }

  return tenant;
}

async function issueTokensForUser(user: any) {
  const tenant = await getActiveTenantForSession(user.tenantId);

  return runWithTenant(tenant, async () => {
    const { accessToken, refreshToken, accessJti } = generateTokens({
      id: user.id,
      tenantId: user.tenantId as string,
      roleId: user.roleId,
      scope: user.role.scope,
      permissions: user.role.permissions as string[],
    });

    await prisma.refreshToken.create({
      data: {
        token: hashToken(refreshToken),
        userId: user.id,
        expiresAt: getRefreshTokenExpiry(),
        tenantId: user.tenantId,
      },
    });

    await bindRefreshTokenToAccessJti(
      refreshToken,
      accessJti,
      REFRESH_TOKEN_EXPIRY_SECONDS,
    );

    return {
      accessToken,
      refreshToken,
      user: formatUserResponse(user),
      tenant: formatAuthenticatedTenantResponse(tenant),
    };
  });
}

function formatFacilityOption(
  user: {
    tenantId: string;
    tenant: { id: string; name: string; logoUrl: string | null };
  },
  currentTenantId: string,
): FacilityOption {
  return {
    id: user.tenant.id,
    name: user.tenant.name,
    logoUrl: user.tenant.logoUrl,
    isCurrent: user.tenantId === currentTenantId,
  };
}

async function getCurrentActiveUserForTenantSwitch(userId: string) {
  const user = await unscopedPrisma.user.findFirst({
    where: {
      id: userId,
      deletedAt: null,
      tenant: { active: true },
    },
    select: {
      id: true,
      email: true,
      tenantId: true,
    },
  });

  if (!user) {
    throw Boom.unauthorized("Current session is no longer valid.");
  }

  return user;
}

async function findFacilityUsersForEmail(email: string) {
  return unscopedPrisma.user.findMany({
    where: {
      email: { equals: email, mode: "insensitive" },
      deletedAt: null,
      tenant: { active: true },
    },
    select: {
      id: true,
      tenantId: true,
      tenant: {
        select: {
          id: true,
          name: true,
          logoUrl: true,
        },
      },
    },
  });
}

export async function listAvailableFacilities(currentUserId: string) {
  const currentUser = await getCurrentActiveUserForTenantSwitch(currentUserId);
  const normalizedEmail = normalizeEmail(currentUser.email);
  const users = await findFacilityUsersForEmail(normalizedEmail);
  const uniqueByTenant = new Map<string, FacilityOption>();

  for (const user of users) {
    if (!uniqueByTenant.has(user.tenantId)) {
      uniqueByTenant.set(
        user.tenantId,
        formatFacilityOption(user, currentUser.tenantId),
      );
    }
  }

  return [...uniqueByTenant.values()].sort((a, b) => {
    if (a.isCurrent) return -1;
    if (b.isCurrent) return 1;
    return a.name.localeCompare(b.name);
  });
}

export async function switchTenant(
  currentUserId: string,
  refreshToken: string,
  targetTenantId: string,
) {
  const currentUser = await getCurrentActiveUserForTenantSwitch(currentUserId);
  const decoded = verifyRefreshToken(refreshToken);
  const decodedUserId = decoded?.userId ?? decoded?.id;

  if (
    !decoded ||
    decodedUserId !== currentUser.id ||
    decoded.tenantId !== currentUser.tenantId
  ) {
    throw Boom.unauthorized("Invalid or expired refresh token.");
  }

  const storedToken = await unscopedPrisma.refreshToken.findFirst({
    where: {
      token: hashToken(refreshToken),
      userId: currentUser.id,
      tenantId: currentUser.tenantId,
      expiresAt: { gt: new Date() },
    },
  });

  if (!storedToken) {
    throw Boom.unauthorized("Invalid or expired refresh token.");
  }

  const targetUser = await unscopedPrisma.user.findFirst({
    where: {
      email: {
        equals: normalizeEmail(currentUser.email),
        mode: "insensitive",
      },
      tenantId: targetTenantId,
      deletedAt: null,
      tenant: { active: true },
    },
    include: {
      departments: true,
      credentials: true,
      passwordResetToken: true,
      role: true,
      tenant: true,
    },
  });

  if (!targetUser) {
    throw Boom.forbidden("Selected facility is not available.");
  }

  await revokeAccessJtiForRefreshToken(refreshToken);

  await unscopedPrisma.refreshToken.delete({
    where: { id: storedToken.id },
  });

  return issueTokensForUser(targetUser);
}

export async function registerUser(
  input: RegisterUserProfile,
  actor?: AuditActor,
) {
  const tenant = getTenant();
  const email = normalizeEmail(input.email);

  const existingEmail = await prisma.user.findFirst({
    where: { email, deletedAt: null },
  });
  if (existingEmail) {
    throw Boom.conflict("A user with this email already exists");
  }

  if (input.phone) {
    const existingPhone = await prisma.user.findFirst({
      where: { phone: input.phone, deletedAt: null },
    });
    if (existingPhone) {
      throw Boom.conflict("A user with this phone already exists");
    }
  }

  await assertTenantRecordExists("role", input.roleId, "role");
  await assertTenantRecordsExist(
    "department",
    input.departmentIds,
    "departments",
  );

  let user;
  try {
    user = await prisma.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email,
        phone: input.phone,
        roleId: input.roleId,
        tenantId: getTenantId(),
        credentials: {
          create: { password: null, tenantId: getTenantId() },
        },
        departments: {
          connect: input.departmentIds.map((id) => ({ id })),
        },
      },
      include: {
        departments: true,
        role: true,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw Boom.conflict(
        error.message.split("\n").pop() || "Failed to create user",
      );
    }
    throw error;
  }

  if (actor) {
    createAuditLog({
      actor,
      action: "user.create",
      resource: "user",
      resourceId: user.id,
      resourceName: `${user.firstName} ${user.lastName}`,
      data: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role?.name,
        departments: user.departments.map((d) => d.name),
      },
    }).catch((err) => log.error({ err }, "Failed to create audit log"));
  }

  const uniqueDeptIds = [...new Set(input.departmentIds)];
  Promise.allSettled(
    uniqueDeptIds.map((deptId) => syncDepartmentChat(deptId)),
  ).catch((err) =>
    log.error({ err }, "Failed to sync department chats on register"),
  );

  syncBroadcastChannel().catch((err) =>
    log.error({ err }, "Failed to sync broadcast channel on register"),
  );

  await sendEmail({
    to: email,
    subject: "Welcome to Pin!",
    text: `Welcome to Pin x ${tenant.name}. Open Pin and sign in with this email address.`,
    html: welcomeEmail({ tenantName: tenant.name }),
    tenantId: tenant.id,
    templateName: "welcome",
    recipientId: user.id,
  });

  return formatUserResponse(user);
}

export async function checkEmail(email: string, sendOTP: boolean = false) {
  const normalizedEmail = normalizeEmail(email);

  const users = await unscopedPrisma.user.findMany({
    where: {
      email: normalizedEmail,
      deletedAt: null,
      tenant: { active: true },
    },
    include: {
      credentials: true,
      passwordResetToken: true,
      tenant: true,
    },
  });

  if (users.length === 0) {
    throw Boom.notFound("No user account with this email was found.");
  }

  const hasPassword = users.some((user) => !!user.credentials?.password);

  if (!hasPassword && sendOTP && users.length === 1) {
    await runWithTenant(users[0].tenant, () => sendOTPIfNeeded(users[0]));
  }

  return { hasPassword };
}

export async function loginWithEmail(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email);

  const users = await unscopedPrisma.user.findMany({
    where: {
      email: normalizedEmail,
      deletedAt: null,
      tenant: { active: true },
    },
    include: {
      departments: true,
      credentials: true,
      passwordResetToken: true,
      role: true,
      tenant: true,
    },
  });

  if (users.length === 0) {
    await runDummyPasswordVerify(password);
    throw Boom.unauthorized("Invalid email or password.");
  }

  if (users.length === 1 && !users[0].credentials?.password) {
    await runWithTenant(users[0].tenant, () => sendOTPIfNeeded(users[0]));
    const error = Boom.forbidden(
      "Account not activated. Please check your email to set up your password.",
    );
    error.output.payload.code = "PASSWORD_NOT_SET";
    throw error;
  }

  const validUsers = [];
  let matchedPasswordHash: string | null = null;
  let performedPasswordVerify = false;
  for (const user of users) {
    if (!user.credentials?.password) continue;
    performedPasswordVerify = true;
    const isValid = await verifyPassword(password, user.credentials.password);
    if (isValid) {
      matchedPasswordHash ??= user.credentials.password;
      validUsers.push(user);
    }
  }

  if (validUsers.length === 0) {
    if (!performedPasswordVerify) {
      await runDummyPasswordVerify(password);
    }
    throw Boom.unauthorized("Invalid email or password.");
  }

  const passwordlessUsers = users.filter((user) => !user.credentials?.password);

  if (matchedPasswordHash && passwordlessUsers.length > 0) {
    await unscopedPrisma.$transaction([
      ...passwordlessUsers.map((user) =>
        unscopedPrisma.userCredentials.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            password: matchedPasswordHash,
            tenantId: user.tenantId,
          },
          update: { password: matchedPasswordHash },
        }),
      ),
      unscopedPrisma.passwordResetToken.deleteMany({
        where: { userId: { in: passwordlessUsers.map((user) => user.id) } },
      }),
    ]);
  }

  const loginUsers = [...validUsers, ...passwordlessUsers];

  if (loginUsers.length === 1) {
    return issueTokensForUser(loginUsers[0]);
  }

  return {
    requiresTenantSelection: true,
    selectionToken: generateTenantSelectionToken({
      email: normalizedEmail,
      userIds: loginUsers.map((user) => user.id),
    }),
    tenants: loginUsers.map((user) => ({
      id: user.tenant.id,
      code: user.tenant.code,
      name: user.tenant.name,
      logoUrl: user.tenant.logoUrl,
    })),
  };
}

export async function selectTenant(selectionToken: string, tenantId: string) {
  const decoded = verifyTenantSelectionToken(selectionToken);
  if (!decoded) {
    throw Boom.unauthorized("Invalid or expired tenant selection token.");
  }

  const user = await unscopedPrisma.user.findFirst({
    where: {
      id: { in: decoded.userIds },
      email: decoded.email,
      tenantId,
      deletedAt: null,
      tenant: { active: true },
    },
    include: {
      departments: true,
      credentials: true,
      passwordResetToken: true,
      role: true,
      tenant: true,
    },
  });

  if (!user) {
    throw Boom.forbidden("Selected organization is not available.");
  }

  return issueTokensForUser(user);
}

async function findUserForReset(email: string, resetToken: string) {
  const normalizedEmail = normalizeEmail(email);
  const users = await unscopedPrisma.user.findMany({
    where: {
      email: normalizedEmail,
      deletedAt: null,
      tenant: { active: true },
    },
    include: {
      departments: true,
      passwordResetToken: true,
      role: true,
      tenant: true,
    },
  });

  for (const user of users) {
    const token = user.passwordResetToken;
    if (!token || new Date() >= token.expiresAt) continue;
    if (safeCompare(resetToken, token.token)) return user;
  }

  return null;
}

export async function initiatePasswordReset(email: string) {
  const normalizedEmail = normalizeEmail(email);

  const users = await unscopedPrisma.user.findMany({
    where: {
      email: normalizedEmail,
      deletedAt: null,
      tenant: { active: true },
    },
    include: { tenant: true },
  });

  if (users.length === 0) {
    return {};
  }

  await Promise.all(
    users.map((user) =>
      runWithTenant(user.tenant, async () => {
        const resetCode = generateResetCode();

        await prisma.passwordResetToken.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            token: resetCode,
            expiresAt: getResetTokenExpiry(),
            tenantId: getTenantId(),
          },
          update: {
            token: resetCode,
            expiresAt: getResetTokenExpiry(),
            createdAt: new Date(),
          },
        });

        await sendEmail({
          to: email,
          subject: "Reset your password",
          text: "ResetPassword",
          html: resetPasswordEmail({ code: resetCode }),
          tenantId: user.tenant.id,
          templateName: "reset-password",
          recipientId: user.id,
        });
      }),
    ),
  );

  return {};
}

export async function verifyResetToken(email: string, resetToken: string) {
  const user = await findUserForReset(email, resetToken);
  if (!user) throw Boom.unauthorized("Reset code is invalid or expired.");

  return {};
}

export async function confirmPasswordReset(
  email: string,
  newPassword: string,
  resetToken: string,
) {
  const user = await findUserForReset(email, resetToken);
  if (!user) throw Boom.unauthorized("Reset code is invalid or expired.");

  const hashedPassword = await hashPassword(newPassword);

  await runWithTenant(user.tenant, async () => {
    await prisma.userCredentials.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        password: hashedPassword,
        tenantId: getTenantId(),
      },
      update: { password: hashedPassword },
    });

    await prisma.passwordResetToken.delete({
      where: { userId: user.id },
    });
  });

  return issueTokensForUser(user);
}

export async function refreshTokens(refreshToken: string) {
  const decoded = verifyRefreshToken(refreshToken);
  if (!decoded) {
    throw Boom.unauthorized("Invalid or expired refresh token.");
  }

  const tokenHash = hashToken(refreshToken);
  const storedToken = await unscopedPrisma.refreshToken.findFirst({
    where: {
      token: tokenHash,
      expiresAt: { gt: new Date() },
    },
    include: {
      user: {
        include: {
          departments: true,
          role: true,
          tenant: true,
        },
      },
    },
  });

  if (
    !storedToken ||
    storedToken.user.deletedAt ||
    storedToken.user.tenant.active !== true ||
    decoded.id !== storedToken.userId ||
    decoded.tenantId !== storedToken.tenantId
  ) {
    throw Boom.unauthorized("Invalid or expired refresh token.");
  }

  await revokeAccessJtiForRefreshToken(refreshToken);

  await unscopedPrisma.refreshToken.delete({
    where: { id: storedToken.id },
  });

  const issued = await issueTokensForUser(storedToken.user);

  return {
    accessToken: issued.accessToken,
    refreshToken: issued.refreshToken,
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { departments: true, role: true },
  });

  if (!user) {
    throw Boom.notFound("User not found.");
  }

  const tenant = await getActiveTenantForSession(user.tenantId);

  return {
    user: formatUserResponse(user),
    tenant: formatAuthenticatedTenantResponse(tenant),
  };
}

export async function logout(refreshToken: string, accessToken?: string) {
  await revokeAccessJtiForRefreshToken(refreshToken, accessToken);

  await unscopedPrisma.refreshToken.deleteMany({
    where: { token: hashToken(refreshToken) },
  });

  return {};
}

export async function resendWelcomeEmail(userId: string) {
  const tenant = getTenant();
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { credentials: true },
  });

  if (!user) {
    throw Boom.notFound("User not found.");
  }

  if (user.credentials?.password) {
    throw Boom.badRequest("User already has a password set.");
  }

  await sendEmail({
    to: user.email,
    subject: "Welcome to Pin!",
    text: `Welcome to Pin x ${tenant.name}. Open Pin and sign in with this email address.`,
    html: welcomeEmail({ tenantName: tenant.name }),
    tenantId: tenant.id,
    templateName: "welcome",
    recipientId: user.id,
  });

  return {};
}
