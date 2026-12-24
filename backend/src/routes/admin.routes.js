const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const adminController = require("../controllers/admin.controller");
const validateRequest = require("../middlewares/validateRequest.middleware");
const {
  adminFoodPartnerQuerySchema,
  adminUserQuerySchema,
  idParamsSchema,
} = require("../validations/request.validation");

const router = express.Router();

// Protect all Admin routes
router.use(authMiddleware.authAdminMiddleware);

router.get("/dashboard", adminController.getAdminDashboard);

router.get(
  "/users",
  validateRequest(adminUserQuerySchema),
  adminController.getAllUsers
);

router.patch(
  "/users/:id/activate",
  validateRequest(idParamsSchema),
  adminController.activateUser
);

router.patch(
  "/users/:id/deactivate",
  validateRequest(idParamsSchema),
  adminController.deactivateUser
);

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

router.patch(
  "/food-partners/:id/activate",
  validateRequest(idParamsSchema),
  adminController.activateFoodPartner
);

router.patch(
  "/food-partners/:id/deactivate",
  validateRequest(idParamsSchema),
  adminController.deactivateFoodPartner
);

module.exports = router;
