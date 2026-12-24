const env = require("../config/env");

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const sendBrevoEmail = async ({ to, name, subject, htmlContent }) => {
    if (!env.BREVO_API_KEY || !env.SENDER_EMAIL) {
        throw new Error("Brevo email credentials (BREVO_API_KEY, SENDER_EMAIL) are not configured");
    }

    const response = await fetch(BREVO_API_URL, {
        method: "POST",
        headers: {
            "api-key": env.BREVO_API_KEY,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            sender: {
                name: env.SENDER_NAME || "RasaRoute",
                email: env.SENDER_EMAIL,
            },
            to: [{ email: to, ...(name ? { name } : {}) }],
            subject,
            htmlContent,
        }),
    });

    if (!response.ok) {
        const errorBody = await response.text().catch(() => "");
        throw new Error(
            `Brevo email request failed (${response.status})${errorBody ? `: ${errorBody}` : ""}`
        );
    }
};

const sendOtpEmail = async ({ to, name, otp }) => {
    if (env.NODE_ENV !== "production") {
        console.log(`\n[dev] OTP for ${to}: ${otp}\n`);
        return;
    }

    await sendBrevoEmail({
        to,
        name,
        subject: "Your RasaRoute Verification OTP",
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #26265A; margin-bottom: 12px;">Verify your RasaRoute email</h2>
                <p style="color: #444; font-size: 14px;">Hi ${name || "there"},</p>
                <p style="color: #444; font-size: 14px;">Use the 6-digit OTP below to complete your registration. It expires in <strong>5 minutes</strong>:</p>
                <div style="margin: 20px 0; padding: 14px 20px; background: #FBF1DC; border: 1px solid #E8DFCE; border-radius: 10px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #26265A;">
                    ${otp}
                </div>
                <p style="color: #777; font-size: 12px;">If you did not request this, you can safely ignore this email.</p>
            </div>
        `,
    });
};

const sendWelcomeEmail = async ({ to, name, role }) => {
    if (env.NODE_ENV !== "production") {
        return;
    }

    const isPartner = role === "partner";
    const headline = isPartner ? "Welcome to RasaRoute Partner Studio!" : "Welcome to RasaRoute!";
    const intro = isPartner
        ? "Your business partner account is ready. Start sharing your dish reels and connecting with local food lovers."
        : "Your account is ready. Discover mouth-watering dish reels and visit local restaurants near you.";

    await sendBrevoEmail({
        to,
        name,
        subject: headline,
        htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #26265A; margin-bottom: 12px;">${headline}</h2>
                <p style="color: #444; font-size: 14px;">Hi ${name || "there"},</p>
                <p style="color: #444; font-size: 14px;">${intro}</p>
                <p style="color: #777; font-size: 12px; margin-top: 20px;">Happy exploring,<br/>Team RasaRoute</p>
            </div>
        `,
    });
};

module.exports = { sendBrevoEmail, sendOtpEmail, sendWelcomeEmail };
