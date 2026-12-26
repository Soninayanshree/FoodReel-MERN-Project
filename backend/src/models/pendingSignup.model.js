const mongoose = require("mongoose");

const pendingSignupSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        role: {
            type: String,
            required: true,
            enum: ["user", "partner"],
        },
        signupData: {
            fullName: { type: String, trim: true },
            name: { type: String, trim: true },
            businessName: { type: String, trim: true },
            contact: { type: String, lowercase: true, trim: true },
            address: { type: String, trim: true },
            password: { type: String, required: true }, // hashed password only
        },
        otpHash: {
            type: String,
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        attempts: {
            type: Number,
            default: 0,
        },
        lastSentAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

pendingSignupSchema.index({ email: 1, role: 1 }, { unique: true });
pendingSignupSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const pendingSignupModel = mongoose.model("pendingSignup", pendingSignupSchema);

module.exports = pendingSignupModel;
