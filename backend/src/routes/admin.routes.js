const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const adminController = require("../controllers/admin.controller");
const validateRequest = require("../middlewares/validateRequest.middleware");
const {
  adminFoodPartnerQuerySchema,
  idParamsSchema,
} = require("../validations/request.validation");

const router = express.Router();

// Protect all Admin routes
router.use(authMiddleware.authAdminMiddleware);

router.get("/dashboard", adminController.getAdminDashboard);

router.get(
  "/food-partners",
  validateRequest(adminFoodPartnerQuerySchema),
  adminController.getAllFoodPartners
);

router.patch(
  "/food-partners/:id/approve",
  validateRequest(idParamsSchema),
  adminController.approveFoodPartner
);

router.patch(
  "/food-partners/:id/reject",
  validateRequest(idParamsSchema),
  adminController.rejectFoodPartner
);

module.exports = router;
