import express from "express";
import { HFAT3Controller } from "../controller/HFAT-3.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
router.post("/HFAT-3", express.json({ limit: "4mb" }), requireAuth, HFAT3Controller);

export default router;
