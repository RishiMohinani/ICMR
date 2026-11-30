import express from "express";
import passport from "passport";

const router=express.Router();
const CLIENT_URL=process.env.CLIENT_URL;

// If Google credentials aren't configured, explain instead of crashing with a 500.
const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
router.use(["/google", "/auth/google/callback"], (req, res, next) => {
    if (googleEnabled) return next();
    res.status(503).send("Google sign-in is not set up yet. Please sign up with email instead.");
});

router.get("/google",passport.authenticate("google" , ["profile","email"]));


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

router.get("/auth/google/callback", passport.authenticate("google", {
    successRedirect: process.env.CLIENT_URL,
    failureRedirect: "/login/failed"
}))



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