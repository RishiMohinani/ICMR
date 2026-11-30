import express from "express";
import { HFAT1Controller } from "../controller/HFAT-1.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
router.post("/HFAT-1", express.json({ limit: "4mb" }), requireAuth, HFAT1Controller);

export default router;
