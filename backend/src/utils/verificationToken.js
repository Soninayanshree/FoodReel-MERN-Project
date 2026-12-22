const crypto = require("crypto");

const hashToken = (token) =>
    crypto.createHash("sha256").update(String(token)).digest("hex");

const generateOtp = () => {
    const otp = String(crypto.randomInt(100000, 1000000)); // 6-digit numeric OTP
    return { otp, otpHash: hashToken(otp) };
};

module.exports = { generateOtp, hashToken };
