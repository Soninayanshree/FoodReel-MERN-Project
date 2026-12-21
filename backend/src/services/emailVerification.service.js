const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const pendingSignupModel = require("../models/pendingSignup.model");
const { generateOtp } = require("../utils/verificationToken");
const { sendOtpEmail } = require("./email.service");

const OTP_EXPIRY_MS = 5 * 60 * 1000;      // 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000;     // 60 seconds
const MAX_OTP_ATTEMPTS = 5;

const tryDeliverOtpEmail = async (pendingRecord, otp) => {
    try {
        await sendOtpEmail({
            to: pendingRecord.email,
            name: pendingRecord.signupData?.fullName || pendingRecord.signupData?.name,
            otp,
        });
        return true;
    } catch (err) {
        console.error("Failed to send OTP email:", err.message);
        return false;
    }
};

const issueOtp = async ({ email, role, signupData }) => {
    const { otp, otpHash } = generateOtp();
    const now = new Date();

    const pendingRecord = await pendingSignupModel.findOneAndUpdate(
        { email, role },
        {
            email,
            role,
            signupData,
            otpHash,
            expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
            attempts: 0,
            lastSentAt: now,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const emailSent = await tryDeliverOtpEmail(pendingRecord, otp);
    if (!emailSent) {
        // Reset cooldown so the user is not locked out after a transient email failure
        pendingRecord.lastSentAt = null;
        await pendingRecord.save();
    }

    return {
        emailSent,
        ...(env.NODE_ENV === "development" ? { devOtp: otp } : {}),
    };
};

const resendOtp = async ({ email, role }) => {
    const pendingRecord = await pendingSignupModel.findOne({ email, role });

    if (!pendingRecord) {
        throw new ApiError(404, "No pending registration found for this email. Please register again.");
    }

    if (pendingRecord.lastSentAt) {
        const elapsed = Date.now() - pendingRecord.lastSentAt.getTime();
        if (elapsed < RESEND_COOLDOWN_MS) {
            const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
            throw new ApiError(
                429,
                `Please wait ${waitSeconds} second${waitSeconds === 1 ? "" : "s"} before requesting a new OTP.`
            );
        }
    }

    const previousState = {
        otpHash: pendingRecord.otpHash,
        expiresAt: pendingRecord.expiresAt,
        attempts: pendingRecord.attempts,
        lastSentAt: pendingRecord.lastSentAt,
    };

    const { otp, otpHash } = generateOtp();
    const now = new Date();

    pendingRecord.otpHash = otpHash;
    pendingRecord.expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);
    pendingRecord.attempts = 0;
    pendingRecord.lastSentAt = now;
    await pendingRecord.save();

    const emailSent = await tryDeliverOtpEmail(pendingRecord, otp);

    if (!emailSent) {
        pendingRecord.otpHash = previousState.otpHash;
        pendingRecord.expiresAt = previousState.expiresAt;
        pendingRecord.attempts = previousState.attempts;
        pendingRecord.lastSentAt = null;
        await pendingRecord.save();
    }

    return {
        emailSent,
        ...(emailSent && env.NODE_ENV === "development" ? { devOtp: otp } : {}),
    };
};

module.exports = {
    OTP_EXPIRY_MS,
    RESEND_COOLDOWN_MS,
    MAX_OTP_ATTEMPTS,
    issueOtp,
    resendOtp,
};