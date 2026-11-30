import { Counter } from "../Database/counter.js";

// Fields arrive as JSON strings (read from the browser's localStorage).
// Missing tables are allowed; anything that isn't valid JSON is rejected.
function parseField(value) {
    if (value === undefined || value === null || value === "") return null;
    if (typeof value !== "string") return value;
    return JSON.parse(value);
}

// Next number for this key, atomic so two submissions can't get the same code.
// The first time a key is used, the counter starts after the records that
// already exist, so codes stay unique alongside older data.
async function nextSequence(Model, counterId, keyField, keyValue) {
    const existing = await Model.countDocuments({ [keyField]: keyValue });
    await Counter.updateOne({ _id: counterId }, { $max: { seq: existing } }, { upsert: true });
    const doc = await Counter.findOneAndUpdate({ _id: counterId }, { $inc: { seq: 1 } }, { new: true });
    return doc.seq;
}

export function makeFormController({ Model, name, keyField, tables, extra }) {
    return async (req, res) => {
        let completeform;
        const parsedTables = {};
        try {
            completeform = parseField(req.body?.completeform);
            for (const t of tables) parsedTables[t] = parseField(req.body?.[t]);
        } catch {
            return res.status(400).json({ error: "The form data is not valid. Please refill the form and try again." });
        }
        if (!completeform || typeof completeform !== "object" || Array.isArray(completeform)) {
            return res.status(400).json({ error: "The form is empty. Please fill in the form before submitting." });
        }
        delete completeform._id;
        const keyValue = completeform[keyField];
        if (!keyValue) {
            return res.status(400).json({ error: `Required field ${keyField} is missing.` });
        }

        try {
            const seq = await nextSequence(Model, `${name}:${keyValue}`, keyField, keyValue);
            const result = await Model.create({
                ...completeform,
                ...parsedTables,
                ...(extra ? extra(req) : {}),
                uniqueCode: `${keyValue}_${seq}`,
                submittedBy: req.auth?.username,
            });
            res.status(200).json({ success: "data saved", result });
        } catch (err) {
            console.error(`Failed to save ${name} form:`, err);
            res.status(500).json({ error: "Could not save the form. Please try again." });
        }
    };
}
