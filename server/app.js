import express from "express";
import mongoose from "mongoose";
import "dotenv/config";
import cors from "cors";
import helmet from "helmet";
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
import contactRouter from "./Routers/contact.js";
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

// Standard security headers. The API only returns JSON and redirects, so it
// allows nothing to be loaded or framed.
app.use(
  helmet({
    contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
    crossOriginResourcePolicy: { policy: "same-site" },
  })
);

// Login uses JWTs (no server sessions), so passport only runs the Google OAuth step.
app.use(passport.initialize());

app.use(
  cors({
    origin: client,
    methods: "GET,POST,PUT,DELETE",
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
app.use(contactRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Turn body-parsing problems and unexpected crashes into JSON errors
// instead of HTML pages or requests that never get a response.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request data is not valid." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "The form is too large to submit." });
  }
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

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
