const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const foodPartnerController = require('../controllers/food-partner.controller');
const router = express.Router();

/* /api/food-partner/:id */
// Food partner dashboard
router.get('/dashboard', authMiddleware.authFoodPartnerMiddleware, foodPartnerController.getFoodPartnerDashboard)

// Public food partner profile
router.get('/:id', authMiddleware.authUserMiddleware, foodPartnerController.getFoodPartnerById)


module.exports = router;