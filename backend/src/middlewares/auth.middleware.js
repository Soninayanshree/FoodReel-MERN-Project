const foodPartnerModel = require("../models/foodpartner.model");
const userModel = require("../models/user.model");
const env = require("../config/env");
const { ROLES } = require("../../constants/enums");
const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const createRoleAuthMiddleware = ({
    expectedRole,
    model,
    reqKey,
    notFoundMessage,
    checkDbRole = false,
}) =>
    asyncHandler(async (req, res, next) => {
        const token = req.cookies.token;

        if (!token) {
            throw new ApiError(401, "Please login first");
        }

        const decoded = jwt.verify(token, env.JWT_SECRET);
        if (decoded.role !== expectedRole) {
            throw new ApiError(403, "Access denied");
        }

        const account = await model.findById(decoded.id);
        if (!account) {
            throw new ApiError(404, notFoundMessage);
        }

        if (checkDbRole && (account.role || ROLES.USER) !== expectedRole) {
            throw new ApiError(403, "Access denied");
        }

        if (account.isActive === false) {
            res.clearCookie("token", {
                httpOnly: true,
                secure: env.NODE_ENV === "production",
                sameSite: "lax",
            });
            throw new ApiError(
                403,
                "Account is deactivated",
                null,
                "ACCOUNT_DEACTIVATED"
            );
        }

        req[reqKey] = account;
        next();
    });

const authFoodPartnerMiddleware = createRoleAuthMiddleware({
    expectedRole: ROLES.FOOD_PARTNER,
    model: foodPartnerModel,
    reqKey: "foodPartner",
    notFoundMessage: "Food partner not found",
});

const authUserMiddleware = createRoleAuthMiddleware({
    expectedRole: ROLES.USER,
    model: userModel,
    reqKey: "user",
    notFoundMessage: "User not found",
    checkDbRole: true,
});

const authAdminMiddleware = createRoleAuthMiddleware({
    expectedRole: ROLES.ADMIN,
    model: userModel,
    reqKey: "admin",
    notFoundMessage: "Admin not found",
    checkDbRole: true,
});

module.exports = {
    authFoodPartnerMiddleware,
    authUserMiddleware,
    authAdminMiddleware,
};
