const userModel = require("../models/user.model");//import user model
const foodPartnerModel = require("../models/foodpartner.model");//import food partner model
const env = require("../config/env");//import env config
const bcrypt = require("bcryptjs");//import bcrypt for password hashing
const jwt = require("jsonwebtoken");//import jwt for token generation
const { ROLES, FOOD_PARTNER_STATUS } = require("../../constants/enums");//import roles & partner status
const asyncHandler = require("../utils/asyncHandler");//import async handler
const ApiError = require("../utils/ApiError");//import api error handler
const storageService = require("../services/storage.service");
const pendingSignupModel = require("../models/pendingSignup.model");
const { hashToken } = require("../utils/verificationToken");
const {
    MAX_OTP_ATTEMPTS,
    issueOtp,
    resendOtp,
} = require("../services/emailVerification.service");
const { sendWelcomeEmail } = require("../services/email.service");
const { v4: uuid } = require("uuid");

const trySendFirstLoginWelcome = async (account, role) => {
    if (account.welcomeEmailSent) {
        return;
    }
    try {
        await sendWelcomeEmail({
            to: account.email,
            name: account.fullName || account.name,
            role,
        });
        account.welcomeEmailSent = true;
        await account.save();
    } catch (err) {
        console.error("Failed to send welcome email:", err.message);
    }
};

// ---------------------------------------------------------------
// EMAIL OTP VERIFICATION
// ---------------------------------------------------------------

//verify email OTP and create the User or Food Partner account
const verifyEmail = asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const otp = String(req.body.otp).trim();
    const role = req.body.role || "user";

    const pending = await pendingSignupModel.findOne({ email, role });
    if (!pending) {
        throw new ApiError(
            400,
            "No pending verification found or OTP has expired.",
            null,
            "INVALID_VERIFICATION_OTP"
        );
    }

    if (pending.expiresAt <= new Date()) {
        await pendingSignupModel.deleteOne({ _id: pending._id });
        throw new ApiError(
            400,
            "OTP has expired. Please request a new one.",
            null,
            "OTP_EXPIRED"
        );
    }

    if (pending.attempts >= MAX_OTP_ATTEMPTS) {
        throw new ApiError(
            429,
            "Maximum OTP attempts exceeded. Please request a new OTP.",
            null,
            "MAX_OTP_ATTEMPTS_EXCEEDED"
        );
    }

    if (hashToken(otp) !== pending.otpHash) {
        pending.attempts += 1;
        await pending.save();

        const remaining = MAX_OTP_ATTEMPTS - pending.attempts;
        if (remaining <= 0) {
            throw new ApiError(
                429,
                "Maximum OTP attempts exceeded. Please request a new OTP.",
                null,
                "MAX_OTP_ATTEMPTS_EXCEEDED"
            );
        }

        throw new ApiError(
            400,
            `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
            null,
            "INVALID_VERIFICATION_OTP"
        );
    }

    if (role === "partner") {
        const existingPartner = await foodPartnerModel.findOne({
            $or: [{ email }, { contact: pending.signupData.contact }],
        });
        if (existingPartner) {
            await pendingSignupModel.deleteOne({ _id: pending._id });
            throw new ApiError(409, "Food partner account already exists");
        }

        const foodPartner = await foodPartnerModel.create({
            name: pending.signupData.name,
            email,
            contact: pending.signupData.contact,
            address: pending.signupData.address,
            password: pending.signupData.password,
            status: FOOD_PARTNER_STATUS.PENDING,
            isEmailVerified: true,
        });

        await pendingSignupModel.deleteOne({ _id: pending._id });

        return res.status(201).json({
            message: "Email verified and account created successfully. You can now log in.",
            foodPartner: {
                _id: foodPartner._id,
                email: foodPartner.email,
                contact: foodPartner.contact,
                address: foodPartner.address,
                name: foodPartner.name,
            },
        });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
        await pendingSignupModel.deleteOne({ _id: pending._id });
        throw new ApiError(409, "User account already exists");
    }

    const user = await userModel.create({
        fullName: pending.signupData.fullName,
        email,
        password: pending.signupData.password,
        isEmailVerified: true,
    });

    await pendingSignupModel.deleteOne({ _id: pending._id });

    res.status(201).json({
        message: "Email verified and account created successfully. You can now log in.",
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
        },
    });
});

//resend verification OTP
const resendVerification = asyncHandler(async (req, res) => {
    const email = req.body.email.trim().toLowerCase();
    const role = req.body.role || "user";

    const result = await resendOtp({ email, role });

    res.status(200).json({
        message: result.emailSent
            ? "A new OTP has been sent to your email."
            : "Could not send OTP email right now. Please try again.",
        ...result,
    });
});

//register user function
const registerUser = asyncHandler(async (req, res) => {
    const { fullName, password } = req.body;
    const email = String(req.body.email ?? "").trim().toLowerCase();

    if (!fullName || !email || !password) {
        throw new ApiError(400, "Full name, email, and password are required");
    }

    const isUserAlreadyExists = await userModel.findOne({ email });//check if user already exists

    if (isUserAlreadyExists) {
        throw new ApiError(409, "User account already exists");
    }
    const hashedPassword = await bcrypt.hash(password, 10);//hash password

    const result = await issueOtp({
        email,
        role: "user",
        signupData: {
            fullName: String(fullName).trim(),
            password: hashedPassword,
        },
    });

    //no account or login cookie here: created only after OTP verification
    res.status(201).json({
        message: result.emailSent
            ? "OTP sent to your email. Please verify to complete registration."
            : "Registration is pending, but we could not send the OTP email. Please try resending.",
        requiresEmailVerification: true,
        email,
        ...result,
    });
});

//login user function
const loginUser = asyncHandler(async (req, res) => {
    const { password } = req.body;
    const email = String(req.body.email ?? "").trim().toLowerCase();

    const user = await userModel.findOne({ email });//find user by email

    if (!user || (user.role || ROLES.USER) !== ROLES.USER) {
        throw new ApiError(401, "Invalid email and password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);//compare password

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email and password");
    }

    if (user.isActive === false) {
        throw new ApiError(403, "Account is deactivated");
    }

    //checked AFTER the password so strangers cannot find out which emails are registered
    //(=== false: old accounts without this field are still allowed to log in)
    if (user.isEmailVerified === false) {
        throw new ApiError(403, "Please verify your email before logging in.", null, "EMAIL_NOT_VERIFIED");
    }

    const token = jwt.sign({
        id: user._id,
        role: ROLES.USER
    }, env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN });//generate token

    res.cookie("token", token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });//set cookie

    await trySendFirstLoginWelcome(user, "user");

    res.status(200).json({//send response (token stays only in the httpOnly cookie)
        message: "User logged in successfully",
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            profileImage: user.profileImage || "",
        }
    })
});

//logout user function
const logoutUser = asyncHandler(async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });//clear cookie
    res.status(200).json({
        message: "User logged out successfully"
    });
});

//register food partner function
const registerFoodPartner = asyncHandler(async (req, res) => {
    const { name, contact, address, password } = req.body;
    const email = req.body.email.trim().toLowerCase();
    const normalizedContact = contact.trim().toLowerCase();

    const isAccountAlreadyExists = await foodPartnerModel.findOne({
        $or: [{ email }, { contact: normalizedContact }],
    });

    if (isAccountAlreadyExists) {
        throw new ApiError(409, "Food partner account already exists");
    }
    const hashedPassword = await bcrypt.hash(password, 10);//hash password

    const result = await issueOtp({
        email,
        role: "partner",
        signupData: {
            name: name.trim(),
            contact: normalizedContact,
            address: address.trim(),
            password: hashedPassword,
        },
    });

    //no account or login cookie here: created only after OTP verification
    res.status(201).json({
        message: result.emailSent
            ? "OTP sent to your email. Please verify to complete registration."
            : "Registration is pending, but we could not send the OTP email. Please try resending.",
        requiresEmailVerification: true,
        email,
        ...result,
    });
});

//login food partner function
const loginFoodPartner = asyncHandler(async (req, res) => {
    const { password } = req.body;
    const email = String(req.body.email ?? "").trim().toLowerCase();

    const foodPartner = await foodPartnerModel.findOne({ email });//find food partner by email

    if (!foodPartner) {
        throw new ApiError(401, "Invalid email and password");
    }

    const isPasswordValid = await bcrypt.compare(password, foodPartner.password);//compare password

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email and password");
    }

    if (foodPartner.isActive === false) {
        throw new ApiError(403, "Account is deactivated");
    }

    if (foodPartner.isEmailVerified === false) {
        throw new ApiError(403, "Please verify your email before logging in.", null, "EMAIL_NOT_VERIFIED");
    }

    if (foodPartner.status === FOOD_PARTNER_STATUS.PENDING) {
        throw new ApiError(
            403,
            "Your Food Partner account is pending admin approval.",
            null,
            "PARTNER_PENDING_APPROVAL"
        );
    }

    if (foodPartner.status === FOOD_PARTNER_STATUS.REJECTED) {
        throw new ApiError(
            403,
            "Your Food Partner account registration was rejected.",
            null,
            "PARTNER_REJECTED"
        );
    }

    const token = jwt.sign({
        id: foodPartner._id,
        role: ROLES.FOOD_PARTNER
    }, env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN });//generate token

    res.cookie("token", token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });//set cookie

    await trySendFirstLoginWelcome(foodPartner, "partner");

    res.status(200).json({//send response (token stays only in the httpOnly cookie)
        message: "Food partner logged in successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
        }
    });
});

//logout food partner function
const logoutFoodPartner = asyncHandler(async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });//clear cookie
    res.status(200).json({
        message: "Food partner logged out successfully"
    });
});

//get logged-in user profile
const getCurrentUser = asyncHandler(async (req, res) => {
    const user = req.user;

    res.status(200).json({
        message: "User profile fetched successfully",
        user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profileImage: user.profileImage || "",
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        },
    });
});

//update logged-in user profile (fullName, profileImage)
const updateCurrentUser = asyncHandler(async (req, res) => {
    const updates = {};
    if (req.body.fullName !== undefined) updates.fullName = req.body.fullName;

    if (req.file) {
        const uploadResult = await storageService.uploadFile(
            req.file.buffer,
            uuid()
        );
        updates.profileImage = uploadResult.url;
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "At least one profile field or image must be provided");
    }

    const updatedUser = await userModel.findByIdAndUpdate(
        req.user._id,
        updates,
        { new: true, runValidators: true }
    );

    if (!updatedUser) {
        throw new ApiError(404, "User not found");
    }

    res.status(200).json({
        message: "Profile updated successfully",
        user: {
            _id: updatedUser._id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            profileImage: updatedUser.profileImage || "",
            createdAt: updatedUser.createdAt,
            updatedAt: updatedUser.updatedAt,
        },
    });
});

//get logged-in food partner profile
const getCurrentFoodPartner = asyncHandler(async (req, res) => {
    const foodPartner = req.foodPartner;

    res.status(200).json({
        message: "Food partner profile fetched successfully",
        foodPartner: {
            _id: foodPartner._id,
            name: foodPartner.name,
            email: foodPartner.email,
            contact: foodPartner.contact,
            address: foodPartner.address,
            profileImage: foodPartner.profileImage || "",
            createdAt: foodPartner.createdAt,
        },
    });
});

//update logged-in food partner profile (name, contact, address, profileImage)
const updateCurrentFoodPartner = asyncHandler(async (req, res) => {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.contact !== undefined) updates.contact = req.body.contact;
    if (req.body.address !== undefined) updates.address = req.body.address;

    if (req.file) {
        const uploadResult = await storageService.uploadFile(
            req.file.buffer,
            uuid()
        );
        updates.profileImage = uploadResult.url;
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "At least one profile field or image must be provided");
    }

    const updatedPartner = await foodPartnerModel.findByIdAndUpdate(
        req.foodPartner._id,
        updates,
        { new: true, runValidators: true }
    );

    if (!updatedPartner) {
        throw new ApiError(404, "Food partner not found");
    }

    res.status(200).json({
        message: "Food partner profile updated successfully",
        foodPartner: {
            _id: updatedPartner._id,
            name: updatedPartner.name,
            email: updatedPartner.email,
            contact: updatedPartner.contact,
            address: updatedPartner.address,
            profileImage: updatedPartner.profileImage || "",
            createdAt: updatedPartner.createdAt,
            updatedAt: updatedPartner.updatedAt,
        },
    });
});

// ---------------------------------------------------------------
// ADMIN AUTHENTICATION
// ---------------------------------------------------------------

//login admin function
const loginAdmin = asyncHandler(async (req, res) => {
    const { password } = req.body;
    const email = String(req.body.email ?? "").trim().toLowerCase();

    const admin = await userModel.findOne({ email });

    if (!admin || admin.role !== ROLES.ADMIN) {
        throw new ApiError(401, "Invalid email and password");
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email and password");
    }

    if (admin.isActive === false) {
        throw new ApiError(403, "Account is deactivated");
    }

    const token = jwt.sign(
        { id: admin._id, role: ROLES.ADMIN },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });

    res.status(200).json({
        message: "Admin logged in successfully",
        admin: {
            _id: admin._id,
            fullName: admin.fullName,
            email: admin.email,
            role: admin.role,
            profileImage: admin.profileImage || "",
        },
    });
});

//logout admin function
const logoutAdmin = asyncHandler(async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });
    res.status(200).json({
        message: "Admin logged out successfully",
    });
});

//get logged-in admin profile
const getCurrentAdmin = asyncHandler(async (req, res) => {
    const admin = req.admin;

    res.status(200).json({
        message: "Admin profile fetched successfully",
        admin: {
            _id: admin._id,
            fullName: admin.fullName,
            email: admin.email,
            role: admin.role,
            profileImage: admin.profileImage || "",
            createdAt: admin.createdAt,
            updatedAt: admin.updatedAt,
        },
    });
});

module.exports = {
    verifyEmail,
    resendVerification,
    registerUser,
    loginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner,
    getCurrentUser,
    updateCurrentUser,
    getCurrentFoodPartner,
    updateCurrentFoodPartner,
    loginAdmin,
    logoutAdmin,
    getCurrentAdmin,
}