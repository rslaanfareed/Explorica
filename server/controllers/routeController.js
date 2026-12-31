const axios = require('axios');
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

const parseLocation = (value) => {
    if (!value) return null;

    try {
        const location =
            typeof value === 'string' ? JSON.parse(value) : value;

        return validLocation(location)
            ? cleanLocation(location)
            : null;

    } catch {
        return null;
    }
};

const getOwnedTrip = (req) => {
    return Trip.findOne({
        _id: req.params.tripId,
        user: req.user._id
    });
};

// Optimize a day's route
const optimizeDayRoute = async (req, res) => {
    try {
        const trip = await getOwnedTrip(req);

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        const dayNumber = Number(req.params.dayNumber);

        const attractions = trip.itinerary.filter(item =>
            item.dayNumber === dayNumber &&
            item.latitude != null &&
            item.longitude != null &&
            Number.isFinite(Number(item.latitude)) &&
            Number.isFinite(Number(item.longitude))
        );

        if (attractions.length === 0) {
            return res.status(400).json({
                message: 'Add at least one mapped attraction for this day.'
            });
        }

        const startLocation =
            parseLocation(req.query.startLocation) || trip.baseLocation;

        const endLocation =
            parseLocation(req.query.endLocation) || trip.baseLocation;

        if (
            !validLocation(startLocation) ||
            !validLocation(endLocation)
        ) {
            return res.status(400).json({
                message: 'Set a valid base location before optimizing the route.'
            });
        }

        const sameEndpoint =
            Number(startLocation.latitude) === Number(endLocation.latitude) &&
            Number(startLocation.longitude) === Number(endLocation.longitude);

        const coordinates = [
            `${startLocation.longitude},${startLocation.latitude}`,
            ...attractions.map(item =>
                `${item.longitude},${item.latitude}`
            )
        ];

        if (!sameEndpoint) {
            coordinates.push(
                `${endLocation.longitude},${endLocation.latitude}`
            );
        }

        const url =
            `https://router.project-osrm.org/trip/v1/driving/${coordinates.join(';')}`;

        const response = await axios.get(url, {
            params: {
                source: 'first',
                destination: sameEndpoint ? 'any' : 'last',
                roundtrip: sameEndpoint ? 'true' : 'false',
                overview: 'full',
                geometries: 'geojson'
            },
            timeout: 20000
        });

        const data = response.data;

        if (data.code !== 'Ok' || !data.trips?.length) {
            return res.status(502).json({
                message: 'The routing service could not create this route.'
            });
        }

        /*
         * OSRM returns waypoints in their original input order.
         * waypoint_index tells us the optimized visiting position.
         *
         * Index 0 is the starting location, so it is excluded
         * from the attraction order.
         */

        const orderedWaypoints = (data.waypoints || [])
            .map((waypoint, inputIndex) => ({
                waypoint,
                inputIndex
            }))
            .filter(({ inputIndex }) =>
                inputIndex > 0 && inputIndex <= attractions.length
            )
            .sort((a, b) =>
                Number(a.waypoint.waypoint_index) -
                Number(b.waypoint.waypoint_index)
            );

        const orderedAttractions = orderedWaypoints.map(
            ({ inputIndex }) => attractions[inputIndex - 1]
        );

        const places = orderedAttractions.map(item => ({
            id: String(item._id),
            placeName: item.placeName,
            address: item.address,
            latitude: Number(item.latitude),
            longitude: Number(item.longitude)
        }));

        res.json({
            dayNumber,
            startLocation: cleanLocation(startLocation),
            endLocation: cleanLocation(endLocation),
            places,
            distance: data.trips[0].distance,
            duration: data.trips[0].duration,
            geometry: data.trips[0].geometry
        });

    } catch (error) {
        console.error('Route optimization error:', error.message);

        res.status(500).json({
            message: 'Unable to optimize route.'
        });
    }
};

// Save optimized route
const saveOptimizedOrder = async (req, res) => {
    try {
        const trip = await getOwnedTrip(req);

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        const dayNumber = Number(req.params.dayNumber);

        const {
            orderedPlaceIds,
            startLocation,
            endLocation,
            distance,
            duration,
            geometry
        } = req.body;

        const cleanStart = parseLocation(startLocation);
        const cleanEnd = parseLocation(endLocation);

        if (!cleanStart || !cleanEnd) {
            return res.status(400).json({
                message: 'Route start and end locations are required.'
            });
        }

        if (
            !Array.isArray(orderedPlaceIds) ||
            orderedPlaceIds.length === 0 ||
            !Number.isFinite(Number(distance)) ||
            !Number.isFinite(Number(duration)) ||
            !geometry?.coordinates?.length
        ) {
            return res.status(400).json({
                message: 'Invalid route data.'
            });
        }

        const dayItems = trip.itinerary.filter(item =>
            item.dayNumber === dayNumber &&
            item.latitude != null &&
            item.longitude != null
        );

        const expectedIds = dayItems
            .map(item => String(item._id))
            .sort();

        const submittedIds = orderedPlaceIds
            .map(String)
            .sort();

        if (
            expectedIds.length !== submittedIds.length ||
            expectedIds.some((id, index) => id !== submittedIds[index])
        ) {
            return res.status(400).json({
                message: 'The route places do not match this day itinerary.'
            });
        }

        const itemsById = new Map(
            dayItems.map(item => [String(item._id), item])
        );

        const orderedItems = orderedPlaceIds.map(
            id => itemsById.get(String(id))
        );

        const unmappedItems = trip.itinerary.filter(item =>
            item.dayNumber === dayNumber &&
            (item.latitude == null || item.longitude == null)
        );

        const otherDays = trip.itinerary.filter(
            item => item.dayNumber !== dayNumber
        );

        trip.itinerary = [
            ...otherDays,
            ...orderedItems,
            ...unmappedItems
        ];

        trip.savedRoutes = trip.savedRoutes.filter(
            route => route.dayNumber !== dayNumber
        );

        trip.savedRoutes.push({
            dayNumber,
            startLocation: cleanStart,
            endLocation: cleanEnd,
            distance: Number(distance),
            duration: Number(duration),
            geometry,
            orderedPlaceIds
        });

        await trip.save();

        res.json({
            message: 'Optimized route saved.',
            savedRoute: trip.savedRoutes[
                trip.savedRoutes.length - 1
            ]
        });

    } catch (error) {
        console.error('Save route error:', error.message);

        res.status(500).json({
            message: 'Unable to save optimized route.'
        });
    }
};

// Retrieve saved route
const getSavedRoute = async (req, res) => {
    try {
        const trip = await getOwnedTrip(req);

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        const dayNumber = Number(req.params.dayNumber);

        const savedRoute = trip.savedRoutes.find(
            route => route.dayNumber === dayNumber
        );

        if (!savedRoute) {
            return res.status(404).json({
                message: 'No saved route for this day.'
            });
        }

        const itemsById = new Map(
            trip.itinerary.map(item => [String(item._id), item])
        );

        const places = savedRoute.orderedPlaceIds
            .map(id => itemsById.get(String(id)))
            .filter(Boolean)
            .map(item => ({
                id: String(item._id),
                placeName: item.placeName,
                address: item.address,
                latitude: Number(item.latitude),
                longitude: Number(item.longitude)
            }));

        res.json({
            dayNumber,
            startLocation: savedRoute.startLocation,
            endLocation: savedRoute.endLocation,
            places,
            distance: savedRoute.distance,
            duration: savedRoute.duration,
            geometry: savedRoute.geometry,
            savedAt: savedRoute.savedAt
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to load saved route.'
        });
    }
};

module.exports = {
    optimizeDayRoute,
    saveOptimizedOrder,
    getSavedRoute
};