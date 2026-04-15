const mongoose = require('mongoose');

const { Schema } = mongoose;

const rideRequestSchema = new Schema(
  {
    passenger: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le passager est requis'],
    },
    departure: {
      city: {
        type: String,
        required: [true, 'La ville de départ est requise'],
        trim: true,
      },
      date: {
        type: Date,
        required: [true, 'La date souhaitée est requise'],
      },
    },
    arrival: {
      city: {
        type: String,
        required: [true, "La ville d'arrivée est requise"],
        trim: true,
      },
    },
    proposedPrice: {
      type: Number,
      min: [0, 'Le budget doit être positif'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'negotiating'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

rideRequestSchema.index({ 'departure.city': 1, 'arrival.city': 1, 'departure.date': 1 });
rideRequestSchema.index({ passenger: 1 });

const RideRequest = mongoose.model('RideRequest', rideRequestSchema);

module.exports = RideRequest;

