const RideRequest = require('../models/RideRequest');

// @desc    Create a new passenger ride request
// @route   POST /api/requests
// @access  Private
const createRideRequest = async (req, res) => {
    try {
        const passengerId = req.user.id;
        const { departureCity, departureDate, arrivalCity, proposedPrice } = req.body;

        if (!departureCity || !arrivalCity || !departureDate) {
            return res.status(400).json({
                message: 'Départ, arrivée et date sont requis pour une demande',
            });
        }

        const request = await RideRequest.create({
            passenger: passengerId,
            departure: {
                city: departureCity.trim(),
                date: new Date(departureDate),
            },
            arrival: {
                city: arrivalCity.trim(),
            },
            proposedPrice: proposedPrice || undefined,
        });

        await request.populate('passenger', 'name avatar role');

        return res.status(201).json({
            success: true,
            data: request,
        });
    } catch (error) {
        console.error('Erreur lors de la création de la demande de trajet:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la création de la demande de trajet',
            error: error.message,
        });
    }
};

// @desc    Get pending passenger ride requests (for drivers)
// @route   GET /api/requests
// @access  Private
const getRideRequests = async (req, res) => {
    try {
        const requests = await RideRequest.find({ status: 'pending' })
            .sort({ createdAt: -1 })
            .populate('passenger', 'name avatar role');

        return res.json({
            success: true,
            count: requests.length,
            data: requests,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des demandes de trajet:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la récupération des demandes de trajet',
            error: error.message,
        });
    }
};

module.exports = {
    createRideRequest,
    getRideRequests,
};

