import express from "express";
import tenantRouter from "./tenant";

const router = express.Router();

router.use("/", tenantRouter);

export default router;
