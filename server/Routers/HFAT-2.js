import express from "express";
import { HFAT2Controller } from "../controller/HFAT-2.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
router.post("/HFAT-2", express.json({ limit: "4mb" }), requireAuth, HFAT2Controller);

export default router;
