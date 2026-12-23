const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const foodPartnerController = require('../controllers/food-partner.controller');
const validateRequest = require('../middlewares/validateRequest.middleware');
const {
  foodQuerySchema,
  idParamsSchema,
} = require('../validations/request.validation');
const router = express.Router();

/* /api/food-partner/:id */
// Food partner dashboard
router.get('/dashboard', authMiddleware.authFoodPartnerMiddleware, foodPartnerController.getFoodPartnerDashboard)
router.get(
  '/followers',
  authMiddleware.authFoodPartnerMiddleware,
  validateRequest(foodQuerySchema),
  foodPartnerController.getMyFollowers
);
router.delete(
  '/followers/:id',
  authMiddleware.authFoodPartnerMiddleware,
  validateRequest(idParamsSchema),
  foodPartnerController.removeFollower
);

// Follow / Unfollow food partner (User only)
router.put(
  '/:id/follow',
  authMiddleware.authUserMiddleware,
  validateRequest(idParamsSchema),
  foodPartnerController.followFoodPartner
);

router.delete(
  '/:id/follow',
  authMiddleware.authUserMiddleware,
  validateRequest(idParamsSchema),
  foodPartnerController.unfollowFoodPartner
);

// Public food partner profile
router.get('/:id', authMiddleware.authUserMiddleware, foodPartnerController.getFoodPartnerById)


module.exports = router;