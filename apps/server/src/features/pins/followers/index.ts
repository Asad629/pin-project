import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import { updatePinFollowersRequestSchema } from "@pin/contracts/pins";
import express from "express";
import { updateFollowers } from "./utils";

const router = express.Router();

router.put(
  "/:id/followers",
  validate({
    body: updatePinFollowersRequestSchema,
  }),
  authenticate,
  requirePermission("pins.write"),
  asyncHandler(async (req, res) => {
    const { id: pinId } = req.params;
    const { followerIds, updateScope } = req.body;
    const currentUser = req.user;

    if (!currentUser) {
      throw Boom.unauthorized("User not authenticated");
    }

    try {
      const result = await updateFollowers(
        pinId,
        followerIds,
        currentUser,
        updateScope,
      );
      res.json({ data: result });
    } catch (error: any) {
      if (error.statusCode === 404) {
        throw Boom.notFound("Pin not found");
      }
      throw error;
    }
  }),
);

export default router;
