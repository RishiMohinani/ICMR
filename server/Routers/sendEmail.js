import express from "express";
import crypto from "crypto";
import { Otp } from "../Database/otp.js";
import { sendMail, EMAIL_RE } from "../utils/mailer.js";
import { rateLimit, isRateLimited } from "../utils/rateLimit.js";

const router = express.Router();

// At most 5 code requests per IP address every 15 minutes, and one per email
// address per minute, so the site can't be used to flood inboxes.
router.get("/getotp", rateLimit("getotp", 5, 15 * 60), async (req, res) => {
    const email = String(req.query.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
        return res.json({ error: "Please enter a valid email address." });
    }

    try {
        if (await isRateLimited(`getotp-email:${email}`, 1, 60)) {
            return res.json({ error: "A code was just sent. Please wait a minute before asking again." });
        }

        const OTP = crypto.randomInt(0, 1000000).toString().padStart(6, "0");

        await sendMail({
            to: email,
            subject: "Here's the otp you requested",
            text: `Your ICMR verification code is ${OTP}. It expires in 3 minutes. If you did not request it, please ignore this email.`,
            html: `<h1>${OTP}</h1><p>This code expires in 3 minutes.</p><p>If you did not request it, please ignore this email.</p>`,
        });

        await Otp.deleteMany({ email });
        await Otp.create({ email, otp: OTP });
        res.json({ success: "otp sent successfully" });
    } catch (err) {
        console.error("Failed to send OTP email:", err);
        res.json({ error: "Could not send the OTP email. Please try again later." });
    }
});

export default router;
