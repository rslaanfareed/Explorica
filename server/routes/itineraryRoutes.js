
const express = require('express');

const {
    addItineraryItem,
    getItinerary,
    deleteItineraryItem
} = require('../controllers/itineraryController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:tripId', getItinerary);
router.post('/:tripId', addItineraryItem);
router.delete('/:tripId/:itemId', deleteItineraryItem);

module.exports = router;
