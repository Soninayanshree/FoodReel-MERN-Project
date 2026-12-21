const userModel = require("../models/user.model");//import user model
const foodPartnerModel = require("../models/foodpartner.model");//import food partner model
const env = require("../config/env");//import env config
const bcrypt = require("bcryptjs");//import bcrypt for password hashing
const jwt = require("jsonwebtoken");//import jwt for token generation
const { ROLES } = require("../../constants/enums");//import roles
const asyncHandler = require("../utils/asyncHandler");//import async handler
const ApiError = require("../utils/ApiError");//import api error handler
const storageService = require("../services/storage.service");
const { v4: uuid } = require("uuid");

//register user function
const registerUser = asyncHandler(async (req, res) => {
    const { fullName, email, password } = req.body;

    const isUserAlreadyExists = await userModel.findOne({ email });//check if user already exists

    if (isUserAlreadyExists) {
        throw new ApiError(409, "User account already exists");
    }
    const hashedPassword = await bcrypt.hash(password, 10);//hash password

    const user = await userModel.create({//create user
        fullName,
        email,
        password: hashedPassword,
    });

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

    res.status(201).json({//send response
        message: "user registered successfully",
        user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
        }
    })
});

//login user function
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });//find user by email

    if (!user) {
        throw new ApiError(401, "Invalid email and password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);//compare password

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email and password");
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

    res.status(200).json({//send response
        message: "User logged in successfully",
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            profileImage: user.profileImage || "",
            token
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
    const { name, email, contact, address, password } = req.body;

    const isAccountAlreadyExists = await foodPartnerModel.findOne({ email });

    if (isAccountAlreadyExists) {
        throw new ApiError(409, "Food partner account already exists");
    }
    const hashedPassword = await bcrypt.hash(password, 10);//hash password

    const foodPartner = await foodPartnerModel.create({//create food partner
        name,
        email,
        contact,
        address,
        password: hashedPassword,
    });

    const token = jwt.sign({
        id: foodPartner._id,
        role: ROLES.FOOD_PARTNER
    }, env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN })

    res.cookie("token", token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
    });//set cookie

    res.status(201).json({//send response
        message: "Food partner registered successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            contact: foodPartner.contact,
            address: foodPartner.address,
            name: foodPartner.name,
        }
    });
});

//login food partner function
const loginFoodPartner = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const foodPartner = await foodPartnerModel.findOne({ email });//find food partner by email

    if (!foodPartner) {
        throw new ApiError(401, "Invalid email and password");
    }

    const isPasswordValid = await bcrypt.compare(password, foodPartner.password);//compare password

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email and password");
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

    res.status(200).json({//send response
        message: "Food partner logged in successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
            token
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

module.exports = {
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
}