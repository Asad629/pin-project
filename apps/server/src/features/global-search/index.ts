import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { globalSearchQuerySchema } from "@pin/contracts/global-search";
import express from "express";
import { searchGlobal } from "./service";

const router = express.Router();

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const params = globalSearchQuerySchema.parse(req.query);
    res.json(await searchGlobal(params, req.ctx!));
  }),
);

export default router;
