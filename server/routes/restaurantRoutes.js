const express = require('express');
const controller = require('../controllers/restaurantController');

const router = express.Router();

router.get('/', controller.getRestaurants);
router.get('/live-foods', controller.getLiveFoodListings);
router.get('/:id', controller.getRestaurantById);
router.post('/:id/foods', controller.uploadFoodListing);

module.exports = router;
