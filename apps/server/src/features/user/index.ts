import express from "express";
import pushTokensRouter from "./push-tokens";
import userRouter from "./user";

const router = express.Router();

router.use("/push-tokens", pushTokensRouter);
router.use("/", userRouter);

export default router;
