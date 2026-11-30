import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Config } from "../Database/config.js";

// The signing key is generated randomly by the server the first time it is
// needed and kept in the database, so it never appears in code, settings or
// chat. Replacing it (deleting the "jwt-secret" config document) logs
// everyone out.
let secretPromise;
function getSecret() {
    if (!secretPromise) {
        secretPromise = Config.findOneAndUpdate(
            { _id: "jwt-secret" },
            { $setOnInsert: { value: crypto.randomBytes(48).toString("hex") } },
            { upsert: true, new: true }
        ).then((doc) => doc.value);
        secretPromise.catch(() => { secretPromise = undefined; });
    }
    return secretPromise;
}

export async function signToken(username) {
    return jwt.sign({ username }, await getSecret(), { algorithm: "HS256", expiresIn: "1h" });
}

// Returns the payload, or throws if the token is missing, forged or expired.
export async function verifyToken(token) {
    return jwt.verify(String(token || ""), await getSecret(), { algorithms: ["HS256"] });
}

export function bearerToken(req) {
    const header = req.headers.authorization || "";
    return header.startsWith("Bearer ") ? header.slice(7) : null;
}
