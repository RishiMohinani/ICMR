import jwt from "jsonwebtoken";

// Requires a valid login token (the JWT issued by email or Google sign-in),
// sent as "Authorization: Bearer <token>".
export default function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
        return res.status(401).json({ error: "Please sign in to submit this form." });
    }
    try {
        req.auth = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ error: "Your session has expired. Please sign in again." });
    }
}
