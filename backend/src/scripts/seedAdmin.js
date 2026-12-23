const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const env = require("../config/env");
const connectDB = require("../db/db");
const userModel = require("../models/user.model");
const { ROLES } = require("../../constants/enums");

const seedAdmin = async () => {
    const email = String(env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = String(env.ADMIN_PASSWORD || "");
    const fullName = String(env.ADMIN_NAME || "RasaRoute Admin").trim() || "RasaRoute Admin";

    if (!email || !password) {
        throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured in environment variables");
    }

    if (password.length < 6) {
        throw new Error("ADMIN_PASSWORD must be at least 6 characters");
    }

    let connected = false;
    try {
        await connectDB();
        connected = true;

        const existingAccount = await userModel.findOne({ email });
        if (existingAccount) {
            if (existingAccount.role === ROLES.ADMIN) {
                console.log(`Admin account already exists for ${email}. Skipping creation.`);
                return { created: false, email };
            }
            throw new Error(
                `A non-admin account already exists with ${email}. Aborting without promoting existing user.`
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await userModel.create({
            fullName,
            email,
            password: hashedPassword,
            role: ROLES.ADMIN,
            isEmailVerified: true,
            isActive: true,
        });

        console.log(`Admin account created successfully for ${email}.`);
        return { created: true, email };
    } finally {
        if (connected) {
            await mongoose.disconnect();
        }
    }
};

if (require.main === module) {
    seedAdmin()
        .then(() => process.exit(0))
        .catch((err) => {
            console.error("Admin seed failed:", err.message);
            process.exit(1);
        });
}

module.exports = { seedAdmin };
