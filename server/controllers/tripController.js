const Trip = require('../models/Trip');

const validLocation = (location) => {
    return (
        location &&
        String(location.name || '').trim() &&
        Number.isFinite(Number(location.latitude)) &&
        Number.isFinite(Number(location.longitude))
    );
};

const cleanLocation = (location) => ({
    name: String(location.name).trim(),
    address: String(location.address || ''),
    latitude: Number(location.latitude),
    longitude: Number(location.longitude)
});

// Get all trips belonging to the logged-in user
const getTrips = async (req, res) => {
    try {
        const trips = await Trip.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.json({ trips });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch trips.'
        });
    }
};

// Create a new trip
const createTrip = async (req, res) => {
    try {
        const {
            destination,
            startDate,
            endDate,
            travellers,
            budget,
            baseLocation
        } = req.body;

        if (!validLocation(baseLocation)) {
            return res.status(400).json({
                message: 'Select a valid hotel or base location from the search results.'
            });
        }

        if (
            !destination ||
            !startDate ||
            !endDate ||
            Number(travellers) < 1 ||
            Number(budget) < 0
        ) {
            return res.status(400).json({
                message: 'Please provide valid trip details.'
            });
        }

        if (new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({
                message: 'End date cannot be before start date.'
            });
        }

        const trip = await Trip.create({
            user: req.user._id,
            destination: destination.trim(),
            startDate,
            endDate,
            travellers: Number(travellers),
            budget: Number(budget),
            baseLocation: cleanLocation(baseLocation)
        });

        res.status(201).json({
            message: 'Trip created successfully.',
            trip
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to create trip.'
        });
    }
};

// Get a single trip
const getTripById = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        res.json({ trip });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch trip.'
        });
    }
};

// Update trip
const updateTrip = async (req, res) => {
    try {
        const trip = await Trip.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        const {
            destination,
            startDate,
            endDate,
            travellers,
            budget,
            baseLocation,
            status
        } = req.body;

        if (destination !== undefined) {
            trip.destination = String(destination).trim();
        }

        if (startDate !== undefined) {
            trip.startDate = startDate;
        }

        if (endDate !== undefined) {
            trip.endDate = endDate;
        }

        if (travellers !== undefined) {
            trip.travellers = Number(travellers);
        }

        if (budget !== undefined) {
            trip.budget = Number(budget);
        }

        if (status !== undefined) {
            trip.status = status;
        }

        if (baseLocation !== undefined) {
            if (!validLocation(baseLocation)) {
                return res.status(400).json({
                    message: 'Select a valid base location from the search results.'
                });
            }

            const newLocation = cleanLocation(baseLocation);
            const oldLocation = trip.baseLocation;

            const changed =
                !oldLocation ||
                Number(oldLocation.latitude) !== newLocation.latitude ||
                Number(oldLocation.longitude) !== newLocation.longitude;

            trip.baseLocation = newLocation;

            // Existing routes are no longer valid if the base changes.
            if (changed) {
                trip.savedRoutes = [];
            }
        }

        if (new Date(trip.endDate) < new Date(trip.startDate)) {
            return res.status(400).json({
                message: 'End date cannot be before start date.'
            });
        }

        await trip.save();

        res.json({
            message: 'Trip updated successfully.',
            trip
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to update trip.'
        });
    }
};

// Delete trip
const deleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        res.json({
            message: 'Trip deleted successfully.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to delete trip.'
        });
    }
};

module.exports = {
    getTrips,
    createTrip,
    getTripById,
    updateTrip,
    deleteTrip
};