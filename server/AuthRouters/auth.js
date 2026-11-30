import express from "express";
import crypto from "crypto";
import passport from "passport";
import { User } from "../Database/user.js";
import { signToken } from "../utils/token.js";
import { rateLimit } from "../utils/rateLimit.js";

const router = express.Router();
const CLIENT_URL = process.env.CLIENT_URL;
const STATE_COOKIE = "google_oauth_state";

// If Google credentials aren't configured, explain instead of crashing with a 500.
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
router.use(["/google", "/auth/google/callback"], (req, res, next) => {
    if (googleEnabled) return next();
    res.status(503).send("Google sign-in is not set up yet. Please sign up with email instead.");
});

function readCookie(req, name) {
    const match = (req.headers.cookie || "").split(";").map((c) => c.trim()).find((c) => c.startsWith(name + "="));
    return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

// Step 1: send the visitor to Google. A random "state" value goes along and is
// also kept in a short-lived cookie; Google sends it back, and the callback
// only accepts the login if the two match. This stops an attacker from
// finishing a login in someone else's browser (login CSRF).
function startGoogleLogin(req, res, next) {
    const state = crypto.randomBytes(24).toString("hex");
    res.cookie(STATE_COOKIE, state, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/auth/google",
        maxAge: 10 * 60 * 1000,
    });
    passport.authenticate("google", { scope: ["profile", "email"], session: false, state })(req, res, next);
}

router.get("/google", rateLimit("google-login", 30, 15 * 60), startGoogleLogin);

// Google login issues the same JWT as email/password login and hands it to the
// client in the URL fragment (never sent to servers or logged). This avoids
// server-side sessions (which don't survive across serverless instances) and
// cross-site cookies to the API (blocked by many browsers).
// The client opens this URL directly, so a request without ?code starts the
// Google flow, and Google's redirect back (with ?code) finishes it.
router.get("/auth/google/callback", rateLimit("google-login", 30, 15 * 60), (req, res, next) => {
    if (!req.query.code && !req.query.error) {
        return startGoogleLogin(req, res, next);
    }

    const expected = readCookie(req, STATE_COOKIE);
    res.clearCookie(STATE_COOKIE, { path: "/auth/google", secure: true, sameSite: "lax", httpOnly: true });
    const received = String(req.query.state || "");
    if (
        !expected ||
        expected.length !== received.length ||
        !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))
    ) {
        return res.redirect(`${CLIENT_URL}/sign-in?error=google`);
    }

    passport.authenticate("google", { session: false }, async (err, profile) => {
        if (err || !profile) {
            console.error("Google login failed:", err);
            return res.redirect(`${CLIENT_URL}/sign-in?error=google`);
        }
        try {
            const verifiedEmail = profile.emails?.find((e) => e.verified !== false)?.value;
            if (!verifiedEmail) return res.redirect(`${CLIENT_URL}/sign-in?error=google-email`);
            const email = verifiedEmail.toLowerCase();

            let user = await User.findOne({ username: email });
            if (!user) {
                user = await new User({ username: email, name: (profile.displayName || email).slice(0, 100) }).save();
            }

            const token = await signToken(email);
            res.redirect(`${CLIENT_URL}/#token=${encodeURIComponent(token)}`);
        } catch (e) {
            console.error("Google login failed:", e);
            res.redirect(`${CLIENT_URL}/sign-in?error=google`);
        }
    })(req, res, next);
});


// Logging out just means the browser forgets its token; nothing is stored on the server.
router.get("/logout", (req, res) => {
    res.json({ success: "Logged out" });
});


export default router;
