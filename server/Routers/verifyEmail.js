import express from "express";
import { Otp } from "../Database/otp.js";

const router = express.Router();
const MAX_ATTEMPTS = 5;

router.post("/submitotp", async (req, res) => {
    const email = String(req.query.email || "").trim().toLowerCase();
    const otp = String(req.query.otp || "").trim();

    try {
        const record = await Otp.findOne({ email, verified: false });
        if (!record) {
            return res.json({ error: "OTP has been expired" });
        }
        if (record.attempts >= MAX_ATTEMPTS) {
            await Otp.deleteOne({ _id: record._id });
            return res.json({ error: "Too many wrong attempts. Please request a new OTP." });
        }
        if (record.otp !== otp) {
            await Otp.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
            return res.json({ error: "OTP did not match" });
        }

        // Mark verified and give the user 10 minutes to finish signing up.
        await Otp.updateOne(
            { _id: record._id },
            { verified: true, expireAt: new Date(Date.now() + 10 * 60 * 1000) }
        );
        res.status(200).json({ success: "Email has been verified successfully" });
    } catch (err) {
        console.error("OTP verification failed:", err);
        res.status(500).json({ error: "Could not verify the OTP. Please try again." });
    }
});

export default router;
