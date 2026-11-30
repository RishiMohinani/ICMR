import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import 'dotenv/config'
import { User } from "../Database/user.js";
import { Otp } from "../Database/otp.js";
import { rateLimit } from "../utils/rateLimit.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();
const jwt_secret = process.env.JWT_SECRET;

const SITES = ["Ludhiana, Punjab", "Vadodara, Gujarat", "Vidisha, Madhya Pradesh", "Puri, Odisha", "Puducherry"];

const signToken = (username) => jwt.sign({ username }, jwt_secret, { expiresIn: '1h' });

router.post("/register", rateLimit("register", 10, 15 * 60), async (req, res) => {
    const username = String(req.headers.username || "").trim().toLowerCase();
    const name = String(req.headers.name || "").trim();
    const password = String(req.headers.password || "");
    const sitename = String(req.headers.sitename || "");

    if (!username || !name || password.length < 6) {
        return res.status(400).json({ error: "Please fill in your name, email and a password of at least 6 characters." });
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

        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, password: hash, username, sitename });
        await Otp.deleteMany({ email: username });

        res.status(200).json({
            success: "Registration completed!",
            user,
            token: signToken(username)
        });
    } catch (err) {
        console.error("Sign up failed:", err);
        res.status(500).json({ error: "Error occured in sign up. try again!" });
    }
});


router.get("/localauth", async (req, res) => {
    let payload;
    try {
        payload = jwt.verify(String(req.query.token || ""), jwt_secret);
    } catch {
        return res.status(401).json({ error: "you are not authorised" });
    }
    try {
        const user = await User.findOne({ username: payload.username });
        if (!user) {
            return res.status(401).json({ error: "you are not authorised" });
        }
        res.status(200).json({ user, success: "you are authorised!" });
    } catch {
        res.status(500).json({ error: "Could not check your login. Try again." });
    }
});


// 20 sign-in attempts per IP address every 15 minutes, to slow password guessing.
router.get("/signin", rateLimit("signin", 20, 15 * 60), async (req, res) => {
    const password = String(req.headers.password || "");
    const username = String(req.headers.username || "").trim();

    try {
        // Older accounts may have been saved with capital letters in the email.
        const user = await User.findOne({ username: { $in: [username, username.toLowerCase()] } });
        if (!user) {
            return res.status(401).json({ error: "This user does not exist" });
        }
        if (!user.password) {
            return res.status(401).json({ error: "This account uses Google sign-in. Please sign in with Google." });
        }
        if (!(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: "Password is wrong" });
        }
        res.status(200).json({
            success: "You are signed in!",
            user,
            token: signToken(user.username)
        });
    } catch (err) {
        console.error("Sign in failed:", err);
        res.status(401).json({ error: "Error occurred in sign in!" });
    }
});


// Deletes the signed-in user's own account. Needs the login token and, for
// email/password accounts, the password too, so a leaked token alone can't do it.
router.delete("/account", rateLimit("delete-account", 10, 15 * 60), requireAuth, async (req, res) => {
    try {
        const user = await User.findOne({ username: req.auth.username });
        if (!user) {
            return res.status(404).json({ error: "This account no longer exists." });
        }
        if (user.password && !(await bcrypt.compare(String(req.headers.password || ""), user.password))) {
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
