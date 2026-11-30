import express from "express";
import { sendMail, escapeHtml, EMAIL_RE } from "../utils/mailer.js";
import { rateLimit } from "../utils/rateLimit.js";

const router = express.Router();

// Contact Us messages are emailed to CONTACT_EMAIL (defaults to the Gmail
// account that sends the OTP emails). Limited to 5 per IP every 15 minutes.
router.post("/contact", express.json({ limit: "20kb" }), rateLimit("contact", 5, 15 * 60), async (req, res) => {
    const name = String(req.body?.name || "").trim().slice(0, 100);
    const email = String(req.body?.email || "").trim().slice(0, 200);
    const phone = String(req.body?.phone || "").trim().slice(0, 30);
    const message = String(req.body?.message || "").trim().slice(0, 5000);

    if (!name || !message) {
        return res.status(400).json({ error: "Please fill in your name and message." });
    }
    if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
    }

    try {
        await sendMail({
            to: process.env.CONTACT_EMAIL || process.env.SMTP_USER,
            replyTo: email,
            subject: `ICMR website: message from ${name.replace(/[\r\n]+/g, " ")}`,
            text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "-"}\n\n${message}`,
            html: `<p><b>Name:</b> ${escapeHtml(name)}<br><b>Email:</b> ${escapeHtml(email)}<br><b>Phone:</b> ${escapeHtml(phone || "-")}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
        });
        res.json({ success: "Thank you! Your message has been sent." });
    } catch (err) {
        console.error("Failed to send contact message:", err);
        res.status(500).json({ error: "Could not send your message. Please try again later." });
    }
});

export default router;
