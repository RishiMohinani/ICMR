import mongoose from "mongoose";

// Atomic per-key sequence numbers for form unique codes (e.g. "A3_5").
const counterSchema = new mongoose.Schema({
    _id: String,
    seq: { type: Number, default: 0 },
});

export const Counter = mongoose.model("counter", counterSchema);
