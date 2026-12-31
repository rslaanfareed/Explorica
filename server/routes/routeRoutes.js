
const express = require('express');

const {
    optimizeDayRoute,
    saveOptimizedOrder,
    getSavedRoute
} = require('../controllers/routeController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:tripId/:dayNumber/saved', getSavedRoute);
router.get('/:tripId/:dayNumber', optimizeDayRoute);
router.put('/:tripId/:dayNumber/order', saveOptimizedOrder);

module.exports = router;
