const Trip = require('../models/Trip');

// Add an attraction to the itinerary
const addItineraryItem = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            _id: req.params.tripId,
            user: req.user._id
        });

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        const {
            placeName,
            category,
            dayNumber,
            address,
            notes,
            estimatedCost,
            latitude,
            longitude
        } = req.body;

        const day = Number(dayNumber);

        const totalDays = Math.floor(
            (new Date(trip.endDate) - new Date(trip.startDate)) / 86400000
        ) + 1;

        if (
            !placeName ||
            !Number.isInteger(day) ||
            day < 1 ||
            day > totalDays
        ) {
            return res.status(400).json({
                message: 'Provide a place name and a valid trip day.'
            });
        }

        trip.itinerary.push({
            placeName: String(placeName).trim(),
            category: category || 'Attraction',
            dayNumber: day,
            address: address || '',
            notes: notes || '',
            estimatedCost: Number(estimatedCost || 0),
            latitude: latitude == null ? null : Number(latitude),
            longitude: longitude == null ? null : Number(longitude)
        });

        // Adding an attraction invalidates that day's saved route.
        trip.savedRoutes = trip.savedRoutes.filter(
            route => route.dayNumber !== day
        );

        await trip.save();

        res.status(201).json({
            message: 'Place added.',
            itinerary: trip.itinerary
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to add itinerary item.'
        });
    }
};

// Get itinerary
const getItinerary = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            _id: req.params.tripId,
            user: req.user._id
        });

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        res.json({
            itinerary: trip.itinerary
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch itinerary.'
        });
    }
};

// Delete an attraction
const deleteItineraryItem = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            _id: req.params.tripId,
            user: req.user._id
        });

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        const item = trip.itinerary.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                message: 'Itinerary item not found.'
            });
        }

        const affectedDay = item.dayNumber;

        item.deleteOne();

        trip.savedRoutes = trip.savedRoutes.filter(
            route => route.dayNumber !== affectedDay
        );

        await trip.save();

        res.json({
            message: 'Place removed.',
            itinerary: trip.itinerary
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to remove itinerary item.'
        });
    }
};

module.exports = {
    addItineraryItem,
    getItinerary,
    deleteItineraryItem
};