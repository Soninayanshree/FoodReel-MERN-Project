const express = require("express");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const validateRequest = require("../middlewares/validateRequest.middleware");
const {
  registerFoodPartnerSchema,
  loginFoodPartnerSchema,
} = require("../validations/request.validation");

const router =express.Router();

//user auth api
router.post("/user/register",authController.registerUser);
router.post("/user/login",authController.loginUser);
router.post("/user/logout",authController.logoutUser);
router.get("/user/me", authMiddleware.authUserMiddleware, authController.getCurrentUser);

//food partner auth api
router.post("/food-partner/register",validateRequest(registerFoodPartnerSchema),authController.registerFoodPartner);
router.post("/food-partner/login",validateRequest(loginFoodPartnerSchema),authController.loginFoodPartner);
router.post("/food-partner/logout",authController.logoutFoodPartner);
router.get("/food-partner/me", authMiddleware.authFoodPartnerMiddleware, authController.getCurrentFoodPartner);
module.exports = router;