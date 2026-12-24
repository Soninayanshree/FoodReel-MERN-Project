const express = require("express");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateRequest = require("../middlewares/validateRequest.middleware");
const { uploadImage } = require("../config/multer");
const {
  registerFoodPartnerSchema,
  loginFoodPartnerSchema,
  verifyOtpSchema,
  resendOtpSchema,
  updateUserProfileSchema,
  updateFoodPartnerProfileSchema,
} = require("../validations/request.validation");
const { rateLimit } = require("express-rate-limit");

const createAuthLimiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message },
  });

const registerLimiter = createAuthLimiter(
  60 * 60 * 1000,   // 1 ghanta
  5,                // ek IP se 5 signup
  "Too many signups from this device. Try again later."
);

const verifyLimiter = createAuthLimiter(
  15 * 60 * 1000,   // 15 minutes
  10,               // max 10 OTP verification requests per IP
  "Too many OTP verification attempts from this device. Try again later."
);

const resendLimiter = createAuthLimiter(
  15 * 60 * 1000,   // 15 minutes
  5,                // max 5 OTP resend requests per IP
  "Too many OTP resend requests from this device. Try again later."
);

const adminLoginLimiter = createAuthLimiter(
  15 * 60 * 1000,   // 15 minutes
  10,               // max 10 admin login attempts per IP
  "Too many admin login attempts from this device. Try again later."
);

const router = express.Router();

//common api 
router.post("/verify-email", verifyLimiter, validateRequest(verifyOtpSchema), authController.verifyEmail);
router.post("/resend-verification", resendLimiter, validateRequest(resendOtpSchema), authController.resendVerification);

//user auth api
router.post("/user/register", registerLimiter, authController.registerUser);
router.post("/user/login", authController.loginUser);
router.post("/user/logout", authController.logoutUser);
router.get("/user/me", authMiddleware.authUserMiddleware, authController.getCurrentUser);
router.patch(
  "/user/me",
  authMiddleware.authUserMiddleware,
  uploadImage.single("profileImage"),
  validateRequest(updateUserProfileSchema),
  authController.updateCurrentUser
);

//food partner auth api
router.post("/food-partner/register", registerLimiter, validateRequest(registerFoodPartnerSchema), authController.registerFoodPartner);
router.post("/food-partner/login", validateRequest(loginFoodPartnerSchema), authController.loginFoodPartner);
router.post("/food-partner/logout", authController.logoutFoodPartner);
router.get("/food-partner/me", authMiddleware.authFoodPartnerMiddleware, authController.getCurrentFoodPartner);
router.patch(
  "/food-partner/me",
  authMiddleware.authFoodPartnerMiddleware,
  uploadImage.single("profileImage"),
  validateRequest(updateFoodPartnerProfileSchema),
  authController.updateCurrentFoodPartner
);

//admin auth api (no public registration)
router.post("/admin/login", adminLoginLimiter, validateRequest(loginFoodPartnerSchema), authController.loginAdmin);
router.post("/admin/logout", authController.logoutAdmin);
router.get("/admin/me", authMiddleware.authAdminMiddleware, authController.getCurrentAdmin);
module.exports = router;