const mongoose = require("mongoose");//import mongoose
const { ROLES } = require("../../constants/enums");

const userSchema = new mongoose.Schema({//user schema is created
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
    },
    profileImage: {
        type: String,
        default: "",
    },
    isActive: {
        type: Boolean,
        default: true
    },
    role: {
        type: String,
        enum: [ROLES.USER, ROLES.ADMIN],
        default: ROLES.USER,
    },
    isEmailVerified: { type: Boolean },            // preserved for existing login check
    welcomeEmailSent: { type: Boolean, default: false },
},
    {
        timestamps: true//when user is created and updated
    }
);

const userModel = mongoose.model("user", userSchema);//user model is created

module.exports = userModel;//export user model