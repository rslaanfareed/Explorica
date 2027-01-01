
const Trip = require('../models/Trip');

// Validate the selected accommodation/base location.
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

// Convert a date into a UTC calendar date.
// Supports YYYY-MM-DD and valid date values.
const parseDate = (value) => {
    if (!value) return null;

    let date;

    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number);

        date = new Date(Date.UTC(year, month - 1, day));

        if (
            date.getUTCFullYear() !== year ||
            date.getUTCMonth() !== month - 1 ||
            date.getUTCDate() !== day
        ) {
            return null;
        }
    } else {
        date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return null;
        }

        date = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate()
        ));
    }

    return Number.isNaN(date.getTime()) ? null : date;
};

// Get today's date according to Pakistan time.
const getPakistanToday = () => {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return new Date(Date.UTC(
        Number(values.year),
        Number(values.month) - 1,
        Number(values.day)
    ));
};

// Check if the selected dates overlap another trip.
// The same trip is excluded when updating.
const findOverlappingTrip = async (
    userId,
    startDate,
    endDate,
    excludedTripId = null
) => {
    const start = parseDate(startDate);
    const end = parseDate(endDate);

    if (!start || !end) {
        return null;
    }

    const endOfSelectedDay = new Date(end);
    endOfSelectedDay.setUTCHours(23, 59, 59, 999);

    const query = {
        user: userId,
        startDate: { $lte: endOfSelectedDay },
        endDate: { $gte: start }
    };

    if (excludedTripId) {
        query._id = { $ne: excludedTripId };
    }

    return Trip.findOne(query);
};

// Validate common trip fields.
const validateTripDetails = ({
    destination,
    startDate,
    endDate,
    travellers,
    budget
}) => {
    if (!destination || !String(destination).trim()) {
        return 'Please enter a valid destination.';
    }

    if (!startDate || !endDate) {
        return 'Please select both trip dates.';
    }

    const start = parseDate(startDate);
    const end = parseDate(endDate);

    if (!start || !end) {
        return 'Please select valid trip dates.';
    }

    if (end < start) {
        return 'End date cannot be before start date.';
    }

    if (
        !Number.isInteger(Number(travellers)) ||
        Number(travellers) < 1
    ) {
        return 'Number of travellers must be at least 1.';
    }

    if (
        budget === undefined ||
        budget === null ||
        budget === '' ||
        !Number.isFinite(Number(budget)) ||
        Number(budget) < 0
    ) {
        return 'Please enter a valid trip budget.';
    }

    return null;
};

// Get all trips belonging to the logged-in user.
const getTrips = async (req, res) => {
    try {
        const trips = await Trip.find({
            user: req.user._id
        }).sort({ startDate: 1, createdAt: -1 });

        res.json({ trips });

    } catch (error) {
        console.error('Get trips error:', error);

        res.status(500).json({
            message: 'Unable to fetch trips.'
        });
    }
};

// Create a new trip.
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

        const validationError = validateTripDetails({
            destination,
            startDate,
            endDate,
            travellers,
            budget
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const start = parseDate(startDate);
        const end = parseDate(endDate);

        if (start < getPakistanToday()) {
            return res.status(400).json({
                message: 'Trip start date cannot be in the past. Please select today or a future date.'
            });
        }

        const overlappingTrip = await findOverlappingTrip(
            req.user._id,
            start,
            end
        );

        if (overlappingTrip) {
            return res.status(409).json({
                message: `These dates overlap with your existing trip to ${overlappingTrip.destination}. Please choose different dates.`
            });
        }

        const trip = await Trip.create({
            user: req.user._id,
            destination: String(destination).trim(),
            startDate: start,
            endDate: end,
            travellers: Number(travellers),
            budget: Number(budget),
            baseLocation: cleanLocation(baseLocation)
        });

        res.status(201).json({
            message: 'Trip created successfully.',
            trip
        });

    } catch (error) {
        console.error('Create trip error:', error);

        res.status(500).json({
            message: 'Unable to create trip.'
        });
    }
};

// Get a single trip.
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

// Update trip.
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

        const newDestination = destination !== undefined
            ? String(destination).trim()
            : trip.destination;

        const newStartDate = startDate !== undefined
            ? parseDate(startDate)
            : parseDate(trip.startDate);

        const newEndDate = endDate !== undefined
            ? parseDate(endDate)
            : parseDate(trip.endDate);

        const newTravellers = travellers !== undefined
            ? travellers
            : trip.travellers;

        const newBudget = budget !== undefined
            ? budget
            : trip.budget;

        if (!newDestination) {
            return res.status(400).json({
                message: 'Please enter a valid destination.'
            });
        }

        if (!newStartDate || !newEndDate) {
            return res.status(400).json({
                message: 'Please select valid trip dates.'
            });
        }

        if (newEndDate < newStartDate) {
            return res.status(400).json({
                message: 'End date cannot be before start date.'
            });
        }

        if (
            !Number.isInteger(Number(newTravellers)) ||
            Number(newTravellers) < 1
        ) {
            return res.status(400).json({
                message: 'Number of travellers must be at least 1.'
            });
        }

        if (
            !Number.isFinite(Number(newBudget)) ||
            Number(newBudget) < 0
        ) {
            return res.status(400).json({
                message: 'Budget cannot be negative or invalid.'
            });
        }

        // If the user changes either date, the new start date
        // must not be in the past.
        if (
            (startDate !== undefined || endDate !== undefined) &&
            newStartDate < getPakistanToday()
        ) {
            return res.status(400).json({
                message: 'Trip start date cannot be in the past.'
            });
        }

        // Check against other trips, excluding the trip being edited.
        const overlappingTrip = await findOverlappingTrip(
            req.user._id,
            newStartDate,
            newEndDate,
            trip._id
        );

        if (overlappingTrip) {
            return res.status(409).json({
                message: `These dates overlap with your existing trip to ${overlappingTrip.destination}. Please choose different dates.`
            });
        }

        trip.destination = newDestination;
        trip.startDate = newStartDate;
        trip.endDate = newEndDate;
        trip.travellers = Number(newTravellers);
        trip.budget = Number(newBudget);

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

        await trip.save();

        res.json({
            message: 'Trip updated successfully.',
            trip
        });

    } catch (error) {
        console.error('Update trip error:', error);

        res.status(500).json({
            message: 'Unable to update trip.'
        });
    }
};

// Delete trip.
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
