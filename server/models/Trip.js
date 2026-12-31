const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        default: ''
    },
    latitude: {
        type: Number,
        required: true
    },
    longitude: {
        type: Number,
        required: true
    }
}, { _id: false });

const itineraryItemSchema = new mongoose.Schema({
    placeName: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        default: 'Attraction'
    },
    dayNumber: {
        type: Number,
        required: true,
        min: 1
    },
    address: {
        type: String,
        default: ''
    },
    latitude: {
        type: Number,
        default: null
    },
    longitude: {
        type: Number,
        default: null
    },
    notes: {
        type: String,
        default: ''
    },
    estimatedCost: {
        type: Number,
        default: 0,
        min: 0
    }
}, { timestamps: true });

const savedRouteSchema = new mongoose.Schema({
    dayNumber: {
        type: Number,
        required: true,
        min: 1
    },
    startLocation: {
        type: locationSchema,
        required: true
    },
    endLocation: {
        type: locationSchema,
        required: true
    },
    distance: {
        type: Number,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    geometry: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    orderedPlaceIds: [{
        type: mongoose.Schema.Types.ObjectId
    }],
    savedAt: {
        type: Date,
        default: Date.now
    }
});

const tripSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    destination: {
        type: String,
        required: true,
        trim: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    travellers: {
        type: Number,
        required: true,
        min: 1
    },
    budget: {
        type: Number,
        required: true,
        min: 0
    },
    baseLocation: {
        type: locationSchema,
        default: null
    },
    status: {
        type: String,
        enum: ['planned', 'completed'],
        default: 'planned'
    },
    itinerary: [itineraryItemSchema],
    savedRoutes: [savedRouteSchema]
}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);