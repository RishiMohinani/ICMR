import express from "express";
import { AMBULANCEController } from "../controller/Ambulance.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
router.post("/AMBULANCE", express.json({ limit: "4mb" }), requireAuth, AMBULANCEController);

export default router;
