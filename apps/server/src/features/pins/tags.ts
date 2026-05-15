import { log } from "@/middleware/logger";
import { validate } from "@/middleware/validate";
import { getCompletion } from "@/utils/ai";
import { suggestPinTagsRequestSchema } from "@pin/contracts/pins";
import express from "express";

const router = express.Router();

const TAGS_SUGGESTION_PROMPT = `You are an incident-classification assistant for large venues such as malls, airports, and hospitals.
Your task: Given an incident title and an optional description, generate up to 5 short, highly relevant tags.
Requirements:
- Tags must be directly related to:
  • department relevance (cleaning, security, maintenance, IT)
  • incident type (spill, repair, inspection, outage, damage, malfunction)
  • urgency indicators (emergency, high priority, hazard)
  • location (restroom, food court, parking, elevator, corridor, entrance)
  • equipment involved (HVAC, escalator, lighting, plumbing, electrical, camera)
- Each tag must be:
  • a maximum of 2 words
  • always in lower case
  • concrete and specific, never abstract
  • relevant to venue operations

Formatting rules:
- Respond ONLY with a JSON array of strings.
- Do NOT include explanations, comments, or additional text.

Example output:
["cleaning", "spill", "restroom", "hazard", "maintenance"]`;

router.post(
  "/tags-suggestions",
  validate({
    body: suggestPinTagsRequestSchema,
  }),
  async (req, res) => {
    const { title, description } = req.body;
    try {
      const response = await getCompletion({
        systemPrompt: TAGS_SUGGESTION_PROMPT,
        userMessage: `title:${title}, description:${description}`,
      });

      res.json({ data: JSON.parse(response) });
    } catch (error) {
      log.error(
        { err: error, title },
        "Error creating suggested tags for incident",
      );
      res.status(409).json({
        message: `Failed to generate suggested tags for incident ${title}`,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },
);

export default router;
