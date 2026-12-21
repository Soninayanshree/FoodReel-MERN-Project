const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const foodController = require("../controllers/food.controller");
const router = express.Router();
const upload = require("../config/multer");
const validateRequest = require("../middlewares/validateRequest.middleware");
const {
  foodUploadSchema,
  foodStatusSchema,
  foodQuerySchema,
  idParamsSchema,
  foodUpdateSchema,
  foodIdBodySchema,
} = require("../validations/request.validation");
const validateFile = require("../middlewares/validateFile.middleware");

/* POST /api/food/ [protected]*/
router.post(
  "/",
  authMiddleware.authFoodPartnerMiddleware,
  upload.single("video"),
  validateFile("Video"),
  validateRequest(foodUploadSchema),
  foodController.createFood
);

router.get(
  "/",
  validateRequest(foodQuerySchema),
  foodController.getFoodItems
);

router.get(
  "/my-reels",
  authMiddleware.authFoodPartnerMiddleware,
  validateRequest(foodQuerySchema),
  foodController.getMyReels
);

router.post(
  "/like",
  authMiddleware.authUserMiddleware,
  validateRequest(foodIdBodySchema),
  foodController.likeFood
);

router.post(
  "/save",
  authMiddleware.authUserMiddleware,
  validateRequest(foodIdBodySchema),
  foodController.saveFood
);

router.get(
  "/save",
  authMiddleware.authUserMiddleware,
  foodController.getSaveFood
);

/* Dynamic :id routes (registered after static routes) */
router.get(
  "/:id",
  validateRequest(idParamsSchema),
  foodController.getFoodById
);

router.patch(
  "/:id",
  authMiddleware.authFoodPartnerMiddleware,
  validateRequest(foodUpdateSchema),
  foodController.updateFood
);

// Update food reel status
router.patch(
  "/:id/status",
  authMiddleware.authFoodPartnerMiddleware,
  validateRequest(foodStatusSchema),
  foodController.updateFoodStatus
);

router.delete(
  "/:id",
  authMiddleware.authFoodPartnerMiddleware,
  validateRequest(idParamsSchema),
  foodController.deleteFood
);

module.exports = router;
