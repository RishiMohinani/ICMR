import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import { User } from "../Database/user.js";

const router=express.Router();
const CLIENT_URL=process.env.CLIENT_URL;

// If Google credentials aren't configured, explain instead of crashing with a 500.
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
router.use(["/google", "/auth/google/callback"], (req, res, next) => {
    if (googleEnabled) return next();
    res.status(503).send("Google sign-in is not set up yet. Please sign up with email instead.");
});

router.get("/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));


router.get("/login/success", (req, res) => {
    console.log(req.user);
    if (req.user) {
        res.status(200).json({
            user: req.user
        })
    } else {
        res.status(403).json({
            error: "You are not Autherized to access this resource"
        })
    }
})

router.get("/login/failed", (req, res) => {
    res.status(401).json({
        error: "Login failed!"
    })
})

// Google login issues the same JWT as email/password login and hands it to the
// client in the URL fragment. This avoids server-side sessions (which don't
// survive across serverless instances) and cross-site cookies (blocked by many
// browsers, since the client and API live on different vercel.app domains).
// The client opens this URL directly, so a request without ?code starts the
// Google flow, and Google's redirect back (with ?code) finishes it.
router.get("/auth/google/callback", (req, res, next) => {
    passport.authenticate("google", { scope: ["profile", "email"], session: false }, async (err, profile) => {
        if (err || !profile) {
            console.error("Google login failed:", err);
            return res.redirect(`${CLIENT_URL}/sign-in?error=google`);
        }
        try {
            const email = profile.emails?.[0]?.value;
            if (!email) return res.redirect(`${CLIENT_URL}/sign-in?error=google-email`);

            let user = await User.findOne({ username: email });
            if (!user) {
                user = await new User({ username: email, name: profile.displayName || email }).save();
            }

            const token = jwt.sign({ username: email }, process.env.JWT_SECRET, { expiresIn: "1h" });
            res.redirect(`${CLIENT_URL}/#token=${encodeURIComponent(token)}`);
        } catch (e) {
            console.error("Google login failed:", e);
            res.redirect(`${CLIENT_URL}/sign-in?error=google`);
        }
    })(req, res, next);
});



router.get("/logout",(req,res)=>{
    console.log(req.logOut);
    console.log(req.user);
    req.logout(req.user,(err)=>{
        if(err){
            console.log(err);
        }
        console.log(req.user)
        res.redirect(`${CLIENT_URL}`)
    });
})


export default router;