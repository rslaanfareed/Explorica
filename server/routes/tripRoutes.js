
const express = require('express');

const {
    createTrip,
    getTrips,
    getTripById,
    updateTrip,
    deleteTrip
} = require('../controllers/tripController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All trip routes require authentication
router.use(protect);

// Get all trips
router.get('/', getTrips);

// Create a trip
router.post('/', createTrip);

// Get a specific trip
router.get('/:id', getTripById);

// Update a trip
router.put('/:id', updateTrip);

// Delete a trip
router.delete('/:id', deleteTrip);

module.exports = router;
