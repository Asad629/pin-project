import { log } from "@/middleware/logger";
import { validate } from "@/middleware/validate";
import Boom from "@hapi/boom";
import express from "express";
import rateLimit from "express-rate-limit";
import {
  createPublicPin,
  generatePublicPresignedUrls,
  getPublicLocationById,
  searchPublicLocations,
  verifyTurnstile,
} from "./service";
import { createPublicPinSchema, publicPresignedUrlsSchema } from "./validation";

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many submissions. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: "Too many requests. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

const publicRouterLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many requests. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(publicRouterLimiter);

router.post(
  "/:publicSubmissionId/pins",
  submitLimiter,
  validate(createPublicPinSchema),
  async (req, res, next) => {
    try {
      const { turnstileToken, ...pinData } = req.body;

      const isValid = await verifyTurnstile(turnstileToken);
      if (!isValid) {
        throw Boom.forbidden("CAPTCHA verification failed");
      }

      const result = await createPublicPin(pinData);
      res.status(201).json(result);
    } catch (error) {
      log.error({ err: error }, "Public pin creation failed");
      next(error);
    }
  },
);

router.get(
  "/:publicSubmissionId/locations",
  searchLimiter,
  async (req, res, next) => {
  try {
    const query = typeof req.query.search === "string" ? req.query.search : "";
    const result = await searchPublicLocations(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get(
  "/:publicSubmissionId/locations/:id",
  searchLimiter,
  async (req, res, next) => {
    try {
      const result = await getPublicLocationById(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/:publicSubmissionId/media/presigned-urls",
  submitLimiter,
  validate(publicPresignedUrlsSchema),
  async (req, res, next) => {
    try {
      const { files } = req.body;
      const result = await generatePublicPresignedUrls(files);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
