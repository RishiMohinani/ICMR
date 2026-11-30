import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String
    },
    password: {
        type: String
    },
    name: {
        type: String
    },
    sitename: {
        type: String
    }
}, {
    // Never send the password hash to the browser.
    toJSON: {
        transform: (doc, ret) => {
            // Lets the site know whether to ask for a password (Google accounts have none).
            ret.hasPassword = Boolean(ret.password);
            delete ret.password;
            return ret;
        }
    }
});

export const User = mongoose.model("User", userSchema);
