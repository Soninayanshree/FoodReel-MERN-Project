const mongoose = require("mongoose");//import mongoose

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
    isEmailVerified: { type: Boolean },            // preserved for existing login check
    welcomeEmailSent: { type: Boolean, default: false },
},
    {
        timestamps: true//when user is created and updated
    }
);

const userModel = mongoose.model("user", userSchema);//user model is created

module.exports = userModel;//export user model