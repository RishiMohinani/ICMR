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

export function clientIp(req) {
    return req.ip || req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || "unknown";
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
