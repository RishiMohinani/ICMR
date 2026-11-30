import mongoose from "mongoose";

// One document per (action, client) pair; MongoDB deletes it when expireAt passes.
const rateLimitSchema = new mongoose.Schema({
    _id: String,
    count: { type: Number, default: 0 },
    expireAt: { type: Date, index: { expires: 0 } },
});

export const RateLimit = mongoose.model("ratelimit", rateLimitSchema);
