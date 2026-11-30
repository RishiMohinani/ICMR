import express from "express";
import mongoose from "mongoose";
import "dotenv/config";
import cors from "cors";
import session from "express-session";
import passport from "passport";
import router from "./AuthRouters/auth.js";
import emailRouter from "./Routers/sendEmail.js";
import verifyEmailRouter from "./Routers/verifyEmail.js";
import "./AuthRouters/passport.js";
import localAuthRouter from "./AuthRouters/localAuth.js";
import HFAT1ROUTER from "./Routers/HFAT-1.js";
import HFAT3ROUTER from "./Routers/HFAT-3.js";
import HFAT2ROUTER from "./Routers/HFAT-2.js";
import AMBULANCEROUTER from "./Routers/Ambulance.js";
const mongoURL = process.env.MONGO_URL || process.env.MONGODB_URI;
const client = process.env.CLIENT_URL;

// Fail fast instead of hanging requests when the database isn't reachable.
mongoose.set("bufferCommands", false);

const dbReady = mongoose
  .connect(mongoURL)
  .then(() => {
    console.log("Database connected...");
    return true;
  })
  .catch((err) => {
    console.log(err);
  });

const app = express();
app.enable("trust proxy");

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
      maxAge: 1000 * 60 * 2,
      sameSite: "none",
      secure: true,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(
  cors({
    origin: [`${client}`, `${client}/sign-up`, `${client}/sign-in`],
    methods: "GET,POST,PUT,DELETE",
    credentials: true,
  })
);

// Without a database every API call would fail; say so clearly.
app.use(async (req, res, next) => {
  if (req.path === "/" || (await dbReady)) return next();
  res.status(503).json({ error: "Database is not connected. Set MONGO_URL on the server." });
});

app.use(router);
app.use(emailRouter);
app.use(verifyEmailRouter);
app.use(localAuthRouter);
app.use(HFAT1ROUTER);
app.use(HFAT2ROUTER);
app.use(HFAT3ROUTER);
app.use(AMBULANCEROUTER);

app.get("/", (req, res) => {
  res.json({
    message: "this site has been deployed!",
  });
});

// On Vercel the platform serves the exported app; elsewhere (local, Render) listen on a port.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
  });
}

export default app;
