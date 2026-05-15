import createNotesRouter from "@/features/notes";
import express from "express";
import categoriesRouter from "./categories";
import inventoryRouter from "./inventory";
import suppliersRouter from "./suppliers";

const router = express.Router();

router.use("/", createNotesRouter("inventory"));
router.use("/suppliers", suppliersRouter);
router.use("/categories", categoriesRouter);
router.use("/", inventoryRouter);

export default router;
