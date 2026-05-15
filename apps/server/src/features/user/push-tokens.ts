import { authenticatedRouteLimiter } from "@/middleware/rateLimiter";
import { validate } from "@/middleware/validate";
import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  pushTokenParamsSchema,
  registerPushTokenRequestSchema,
} from "@pin/contracts/users";
import prisma from "@pin/database";
import express from "express";
const router = express.Router();

router
  .post(
    "/register",
    authenticatedRouteLimiter,
    authenticate,
    validate({ body: registerPushTokenRequestSchema }),
    asyncHandler(async (req, res) => {
      const { token, platform, osVersion, appVersion, deviceModel } = req.body;
      const userId = req.user!.id;
      const user = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
      });

      if (!user) {
        throw Boom.notFound("User not found");
      }

      await prisma.pushToken.deleteMany({
        where: {
          token,
          userId: { not: userId },
        },
      });

      const pushToken = await prisma.pushToken.upsert({
        where: { token },
        update: {
          platform,
          osVersion,
          appVersion,
          deviceModel,
        },
        create: {
          userId,
          token,
          platform,
          osVersion,
          appVersion,
          deviceModel,
          tenantId: user.tenantId,
        },
      });

      res.json({ data: pushToken });
    }),
  )
  .delete(
    "/:token",
    authenticatedRouteLimiter,
    authenticate,
    validate({ params: pushTokenParamsSchema }),
    asyncHandler(async (req, res) => {
      const { token } = req.params;

      await prisma.pushToken.deleteMany({
        where: { token, userId: req.user!.id },
      });

      res.status(204).send();
    }),
  );

export default router;
