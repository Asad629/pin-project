import { sesv2 } from "@/lib/ses-client";
import { log } from "@/middleware/logger";
import { authenticate } from "@/middleware/withAuth";
import { unsubscribePage } from "@/templates/emails/index.js";
import { asyncHandler } from "@/utils/asyncHandler";
import { GetContactCommand, UpdateContactCommand } from "@aws-sdk/client-sesv2";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import express, { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { CONTACT_LIST_NAME, TOPIC_NAME } from "./constants";

const router = express.Router();

const { JWT_TOKEN_SECRET } = process.env;

interface UnsubscribePayload {
  email: string;
  topic: string;
  contactList: string;
}

async function getSubscriptionEmail(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId },
    select: { email: true },
  });

  if (!user) {
    throw Boom.notFound("User not found");
  }

  return user.email;
}

async function getSubscriptionStatus(userId: string) {
  const email = await getSubscriptionEmail(userId);

  try {
    const contact = await sesv2.send(
      new GetContactCommand({
        ContactListName: CONTACT_LIST_NAME,
        EmailAddress: email,
      }),
    );

    const topicPref = contact.TopicPreferences?.find(
      (t) => t.TopicName === TOPIC_NAME,
    );

    return { subscribed: topicPref?.SubscriptionStatus !== "OPT_OUT" };
  } catch (err: any) {
    if (err?.name === "NotFoundException") {
      return { subscribed: true };
    }
    throw Boom.internal("Failed to fetch subscription status");
  }
}

async function updateSubscriptionStatus(userId: string, subscribed: boolean) {
  const email = await getSubscriptionEmail(userId);

  await sesv2.send(
    new UpdateContactCommand({
      ContactListName: CONTACT_LIST_NAME,
      EmailAddress: email,
      TopicPreferences: [
        {
          TopicName: TOPIC_NAME,
          SubscriptionStatus: subscribed ? "OPT_IN" : "OPT_OUT",
        },
      ],
    }),
  );

  return { subscribed };
}

function getRequestedSubscription(req: Request) {
  const { subscribed } = req.body as { subscribed?: unknown };

  if (typeof subscribed !== "boolean") {
    throw Boom.badRequest("subscribed must be a boolean");
  }

  return subscribed;
}

router.get("/unsubscribe", async (req: Request, res: Response) => {
  const { token } = req.query;

  if (!token || typeof token !== "string") {
    res.status(400).send(unsubscribePage("Invalid unsubscribe link.", false));
    return;
  }

  try {
    const payload = jwt.verify(
      token,
      JWT_TOKEN_SECRET as string,
    ) as UnsubscribePayload;

    await sesv2.send(
      new UpdateContactCommand({
        ContactListName: payload.contactList,
        EmailAddress: payload.email,
        TopicPreferences: [
          {
            TopicName: payload.topic,
            SubscriptionStatus: "OPT_OUT",
          },
        ],
      }),
    );

    res
      .status(200)
      .send(
        unsubscribePage(
          "You have been unsubscribed from daily summary emails.",
          true,
        ),
      );
  } catch (err: any) {
    if (
      err?.name === "TokenExpiredError" ||
      err?.name === "JsonWebTokenError"
    ) {
      res
        .status(400)
        .send(
          unsubscribePage(
            "This unsubscribe link has expired or is invalid.",
            false,
          ),
        );
      return;
    }

    log.error({ err }, "Unsubscribe failed");
    res
      .status(500)
      .send(
        unsubscribePage("Something went wrong. Please try again later.", false),
      );
  }
});

router.get(
  "/subscription/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getSubscriptionStatus(req.user!.id);
    res.json({ data });
  }),
);

router.put(
  "/subscription/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const subscribed = getRequestedSubscription(req);
    const data = await updateSubscriptionStatus(req.user!.id, subscribed);
    res.json({ data });
  }),
);

export default router;
