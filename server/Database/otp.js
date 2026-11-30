import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
    email: { type: String },
    otp: { type: String },
    attempts: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    // MongoDB deletes the document once this time has passed.
    expireAt: { type: Date, default: () => new Date(Date.now() + 3 * 60 * 1000), index: { expires: 0 } },
});

export const Otp = mongoose.model("otp", otpSchema);
