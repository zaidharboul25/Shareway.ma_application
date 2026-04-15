const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema(
    {
        driver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Le conducteur est requis'],
        },
        // Bloc départ (Section 4.2)
        departure: {
            city: {
                type: String,
                required: [true, 'La ville de départ est requise'],
                trim: true,
            },
            // Adresse textuelle pour l'UI / point de rendez-vous
            address: {
                type: String,
                trim: true,
            },
            // Coordonnées précises (héritées de la première version du schéma)
            location: {
                lat: {
                    type: Number,
                    min: -90,
                    max: 90,
                },
                lng: {
                    type: Number,
                    min: -180,
                    max: 180,
                },
            },
            date: {
                type: Date,
                required: [true, 'La date de départ est requise'],
                validate: {
                    validator: function (value) {
                        return value > new Date();
                    },
                    message: 'La date de départ doit être dans le futur',
                },
            },
        },
        // Bloc arrivée (Section 4.2)
        arrival: {
            city: {
                type: String,
                required: [true, "La ville d'arrivée est requise"],
                trim: true,
            },
            address: {
                type: String,
                trim: true,
            },
            location: {
                lat: {
                    type: Number,
                    min: -90,
                    max: 90,
                },
                lng: {
                    type: Number,
                    min: -180,
                    max: 180,
                },
            },
        },
        // Prix par place
        price: {
            type: Number,
            required: [true, 'Le prix est requis'],
            min: [0, 'Le prix doit être positif'],
        },
        // Nombre de places totales (nouvelle clé) – alias seatsAvailable
        seats: {
            type: Number,
            required: [true, 'Le nombre de places est requis'],
            min: [1, 'Au moins une place doit être disponible'],
            max: [8, 'Maximum 8 places disponibles'],
        },
        // Champ historique pour compatibilité avec l’existant
        // Peut être à 0 lorsque le trajet est complet
        seatsAvailable: {
        type: Number,
        min: [0, 'Le nombre de places disponibles ne peut pas être négatif'],
        max: [8, 'Maximum 8 places disponibles'],
        },
        status: {
            type: String,
            enum: {
                // Inclut les statuts de la spec + l'ancien "scheduled" pour compat
                values: ['scheduled', 'active', 'full', 'completed', 'cancelled'],
                message: '{VALUE} n\'est pas un statut valide',
            },
            default: 'active',
        },
        preferences: {
            ladiesOnly: {
                type: Boolean,
                default: false,
            },
            smoking: {
                type: Boolean,
                default: false,
            },
            pets: {
                type: Boolean,
                default: false,
            },
            music: {
                type: Boolean,
                default: true,
            },
        },
        // AI Features (Skill-Up)
        smartStops: [
            {
                name: {
                    type: String,
                    trim: true,
                },
                type: {
                    type: String,
                    enum: ['rest_area', 'gas_station', 'restaurant', 'scenic_point', 'emergency'],
                },
                coordinates: {
                    lat: Number,
                    lng: Number,
                },
                reason: {
                    type: String,
                    trim: true,
                },
            },
        ],
        scamAlerts: [
            {
                type: String,
                trim: true,
            },
        ],
        passengers: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                },
                status: {
                    type: String,
                    enum: ['confirmed', 'pending'],
                    default: 'pending',
                },
                // Historique initial : date de réservation
                bookedAt: {
                    type: Date,
                    default: Date.now,
                },
                // Alias plus explicite pour le module ShareWay
                bookingDate: {
                    type: Date,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Index for search performance
rideSchema.index({ 'departure.city': 1, 'arrival.city': 1, 'departure.date': 1 });
rideSchema.index({ driver: 1 });
rideSchema.index({ status: 1 });

// Virtual for available seats count
rideSchema.virtual('currentSeatsAvailable').get(function () {
    const confirmedPassengers = this.passengers.filter(
        (p) => p.status === 'confirmed'
    ).length;
    const totalSeats = typeof this.seats === 'number' ? this.seats : this.seatsAvailable;
    return totalSeats - confirmedPassengers;
});

// Method to check if ride is bookable
rideSchema.methods.isBookable = function () {
    return (
        this.status === 'scheduled' &&
        this.currentSeatsAvailable > 0 &&
        this.departure.date > new Date()
    );
};

// Ensure virtuals are included in JSON
rideSchema.set('toJSON', { virtuals: true });
rideSchema.set('toObject', { virtuals: true });

const Ride = mongoose.model('Ride', rideSchema);

module.exports = Ride;
