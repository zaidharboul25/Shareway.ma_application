const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    activity: String,
    location: {
        lat: Number,
        lng: Number,
    },
    price_range: String,
    description: String,
}, { _id: false });

const mealSchema = new mongoose.Schema({
    suggestion: String,
    price: String,
    location: {
        lat: Number,
        lng: Number,
    },
}, { _id: false });

const daySchema = new mongoose.Schema({
    day: Number,
    morning: activitySchema,
    lunch: mealSchema,
    afternoon: activitySchema,
    evening: activitySchema,
}, { _id: false });

const scamAlertSchema = new mongoose.Schema({
    type: String,
    description: String,
    severity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
}, { _id: false });

const savedTripSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    trip_name: { type: String, required: true },
    city: { type: String, required: true },
    duration: { type: Number, required: true },
    budget: { type: String, enum: ['eco', 'comfort', 'luxury'], default: 'comfort' },
    interests: [String],
    itinerary: [daySchema],
    scam_alerts: [scamAlertSchema],
    cultural_tips: [String],
    total_estimated_budget: String,
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('SavedTrip', savedTripSchema);
