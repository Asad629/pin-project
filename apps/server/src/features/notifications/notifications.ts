import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import express from "express";
import {
  clearAllNotifications,
  deleteNotification,
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
  markAsUnread,
} from "./service";

const router = express.Router();

router
  .get(
    "/",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const { limit = 50, offset = 0, pinId, unreadOnly = "false" } = req.query;

      const result = await getNotifications(userId, {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        unreadOnly: unreadOnly === "true",
        pinId: pinId as string,
      });

      res.json({
        data: result.notifications,
        meta: {
          totalCount: result.totalCount,
          unreadCount: result.unreadCount,
        },
      });
    }),
  )
  .get(
    "/unread-count",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const unreadCount = await getUnreadCount(userId);
      res.json({ data: { unreadCount } });
    }),
  )
  .put(
    "/:notificationId/read",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      const { notificationId } = req.params;

      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const success = await markAsRead(notificationId, userId);

      if (!success) {
        throw Boom.notFound("Notification not found or already read");
      }

      res.status(204).send();
    }),
  )
  .put(
    "/:notificationId/unread",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      const { notificationId } = req.params;

      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const success = await markAsUnread(notificationId, userId);

      if (!success) {
        throw Boom.notFound("Notification not found or already unread");
      }

      res.status(204).send();
    }),
  )
  .put(
    "/read-all",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const count = await markAllAsRead(userId);
      res.json({ data: { markedCount: count } });
    }),
  )
  .delete(
    "/clear-all",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const count = await clearAllNotifications(userId);
      res.json({ data: { deletedCount: count } });
    }),
  )
  .delete(
    "/:notificationId",
    authenticate,
    asyncHandler(async (req, res) => {
      const userId = req.user?.id;
      const { notificationId } = req.params;

      if (!userId) {
        throw Boom.unauthorized("Unauthorized");
      }

      const success = await deleteNotification(notificationId, userId);

      if (!success) {
        throw Boom.notFound("Notification not found");
      }

      res.status(204).send();
    }),
  );

export default router;
