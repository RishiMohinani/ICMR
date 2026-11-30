import { RateLimit } from "../Database/rateLimit.js";

// Stored in MongoDB rather than memory, because Vercel runs several server
// instances that don't share memory.
export async function isRateLimited(key, max, windowSeconds) {
    const now = Date.now();
    const doc = await RateLimit.findOneAndUpdate(
        { _id: key },
        { $inc: { count: 1 }, $setOnInsert: { expireAt: new Date(now + windowSeconds * 1000) } },
        { upsert: true, new: true }
    );
    // If the TTL monitor hasn't removed an expired window yet, start a new one.
    if (doc.expireAt && doc.expireAt.getTime() < now) {
        await RateLimit.updateOne({ _id: key }, { count: 1, expireAt: new Date(now + windowSeconds * 1000) });
        return false;
    }
    return doc.count > max;
}

// Vercel sets these headers itself, so visitors can't fake them. The usual
// X-Forwarded-For header can be set by anyone and must not be trusted.
export function clientIp(req) {
    return (
        req.headers["x-vercel-forwarded-for"]?.split(",")[0]?.trim() ||
        req.headers["x-real-ip"] ||
        req.socket?.remoteAddress ||
        "unknown"
    );
}

// Wraps a route so requests over the limit get a 429 instead of running.
export function rateLimit(action, max, windowSeconds, keyFn = clientIp) {
    return async (req, res, next) => {
        try {
            if (await isRateLimited(`${action}:${keyFn(req)}`, max, windowSeconds)) {
                return res.status(429).json({ error: "Too many requests. Please wait a few minutes and try again." });
            }
            next();
        } catch (err) {
            next(err);
        }
    };
}
