import { verifyToken, bearerToken } from "../utils/token.js";
import { User } from "../Database/user.js";

// Requires a valid login token ("Authorization: Bearer <token>") for an
// account that still exists, so a deleted account's token stops working.
export default async function requireAuth(req, res, next) {
    const token = bearerToken(req);
    if (!token) {
        return res.status(401).json({ error: "Please sign in first." });
    }
    let payload;
    try {
        payload = await verifyToken(token);
    } catch {
        return res.status(401).json({ error: "Your session has expired. Please sign in again." });
    }
    try {
        const user = await User.findOne({ username: String(payload.username) });
        if (!user) {
            return res.status(401).json({ error: "Your session has expired. Please sign in again." });
        }
        req.auth = { username: user.username };
        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
}
