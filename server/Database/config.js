import mongoose from "mongoose";

// Server-generated settings that must never live in code or chat, e.g. the
// key used to sign login tokens.
const configSchema = new mongoose.Schema({
    _id: String,
    value: String,
});

export const Config = mongoose.model("config", configSchema);
