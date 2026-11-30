import express from "express";
import bcrypt from "bcryptjs";
import 'dotenv/config'
import { User } from "../Database/user.js";
import { Otp } from "../Database/otp.js";
import { rateLimit } from "../utils/rateLimit.js";
import { signToken, verifyToken, bearerToken } from "../utils/token.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
const json = express.json({ limit: "10kb" });

const SITES = ["Ludhiana, Punjab", "Vadodara, Gujarat", "Vidisha, Madhya Pradesh", "Puri, Odisha", "Puducherry"];
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;
// One message for every failed sign-in, so it can't be used to find out
// which email addresses have accounts.
const BAD_LOGIN = "Email or password is wrong";

// Compared against when an account doesn't exist, so failed sign-ins take the
// same time either way and response timing doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const str = (value) => (typeof value === "string" ? value : "");
const emailKey = (req) => str(req.body?.username).trim().toLowerCase() || "none";

router.post("/register", json, rateLimit("register", 10, 15 * 60), async (req, res) => {
    const username = str(req.body?.username).trim().toLowerCase();
    const name = str(req.body?.name).trim().slice(0, 100);
    const password = str(req.body?.password);
    const sitename = str(req.body?.sitename);

    if (!username || !name) {
        return res.status(400).json({ error: "Please fill in your name and email." });
    }
    if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
        return res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD} characters long.` });
    }
    if (!SITES.includes(sitename)) {
        return res.status(400).json({ error: "Please select your site." });
    }

    try {
        // The email must have been verified with an OTP in the last few minutes.
        const verified = await Otp.findOne({ email: username, verified: true });
        if (!verified) {
            return res.status(400).json({ error: "Please verify your email with the OTP before signing up." });
        }

        if (await User.findOne({ username })) {
            return res.json({ error: "This username / email already exists." });
        }

        const hash = await bcrypt.hash(password, 12);
        const user = await User.create({ name, password: hash, username, sitename });
        await Otp.deleteMany({ email: username });

        res.status(200).json({
            success: "Registration completed!",
            user,
            token: await signToken(username)
        });
    } catch (err) {
        console.error("Sign up failed:", err);
        res.status(500).json({ error: "Error occured in sign up. try again!" });
    }
});


router.get("/localauth", async (req, res) => {
    let payload;
    try {
        payload = await verifyToken(bearerToken(req));
    } catch {
        return res.status(401).json({ error: "you are not authorised" });
    }
    try {
        const user = await User.findOne({ username: String(payload.username) });
        if (!user) {
            return res.status(401).json({ error: "you are not authorised" });
        }
        res.status(200).json({ user, success: "you are authorised!" });
    } catch {
        res.status(500).json({ error: "Could not check your login. Try again." });
    }
});


// Limited to 20 attempts per IP address and 10 per account every 15 minutes,
// to slow down password guessing.
router.post(
    "/signin",
    json,
    rateLimit("signin", 20, 15 * 60),
    rateLimit("signin-account", 10, 15 * 60, emailKey),
    async (req, res) => {
        const password = str(req.body?.password);
        const username = str(req.body?.username).trim();

        try {
            // Older accounts may have been saved with capital letters in the email.
            const user = await User.findOne({ username: { $in: [username, username.toLowerCase()] } });
            // Google-only accounts have no password and can't sign in this way.
            const ok = await bcrypt.compare(password, user?.password || DUMMY_HASH);
            if (!user || !user.password || !ok) {
                return res.status(401).json({ error: BAD_LOGIN });
            }
            res.status(200).json({
                success: "You are signed in!",
                user,
                token: await signToken(user.username)
            });
        } catch (err) {
            console.error("Sign in failed:", err);
            res.status(500).json({ error: "Error occurred in sign in!" });
        }
    }
);


// Forgotten password: the user asks for an email code (GET /getotp), then sends
// the code with a new password here. Same 5-guess limit as sign-up codes.
router.post("/reset-password", json, rateLimit("reset-password", 10, 15 * 60), async (req, res) => {
    const username = str(req.body?.username).trim().toLowerCase();
    const otp = str(req.body?.otp).trim();
    const password = str(req.body?.password);

    if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
        return res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD} characters long.` });
    }

    try {
        const record = await Otp.findOne({ email: username, verified: false });
        if (!record) {
            return res.status(400).json({ error: "The code has expired. Please request a new one." });
        }
        if (record.attempts >= 5) {
            await Otp.deleteOne({ _id: record._id });
            return res.status(400).json({ error: "Too many wrong attempts. Please request a new code." });
        }
        if (record.otp !== otp) {
            await Otp.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
            return res.status(400).json({ error: "The code is wrong." });
        }

        const user = await User.findOne({ username: { $in: [username, str(req.body?.username).trim()] } });
        if (!user) {
            await Otp.deleteMany({ email: username });
            return res.status(400).json({ error: "There is no account with this email. Please sign up instead." });
        }

        user.password = await bcrypt.hash(password, 12);
        await user.save();
        await Otp.deleteMany({ email: username });
        res.json({ success: "Your password has been changed. Please sign in." });
    } catch (err) {
        console.error("Password reset failed:", err);
        res.status(500).json({ error: "Could not reset the password. Please try again." });
    }
});


// Deletes the signed-in user's own account. Needs the login token and, for
// email/password accounts, the password too, so a leaked token alone can't do it.
router.delete("/account", json, rateLimit("delete-account", 10, 15 * 60), requireAuth, async (req, res) => {
    try {
        const user = req.user;
        if (user.password && !(await bcrypt.compare(str(req.body?.password), user.password))) {
            return res.status(401).json({ error: "Password is wrong" });
        }
        await User.deleteOne({ _id: user._id });
        await Otp.deleteMany({ email: user.username });
        res.json({ success: "Your account has been deleted." });
    } catch (err) {
        console.error("Account deletion failed:", err);
        res.status(500).json({ error: "Could not delete the account. Please try again." });
    }
});


export default router;
