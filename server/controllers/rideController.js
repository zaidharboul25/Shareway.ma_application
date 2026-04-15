const Ride = require('../models/Ride');
const User = require('../models/User');

// @desc    Create a new ride
// @route   POST /api/rides
// @access  Private
const createRide = async (req, res) => {
    try {
        const {
            departure,
            arrival,
            price,
            seats,
            seatsAvailable,
            preferences,
            smartStops,
            scamAlerts,
        } = req.body;

        // Only drivers & travelers can publish rides
        if (!req.user || !['driver', 'traveler'].includes(req.user.role)) {
            return res.status(403).json({
                message: 'Seuls les conducteurs et voyageurs peuvent publier un trajet',
            });
        }

        const seatsValue = typeof seats === 'number' ? seats : seatsAvailable;

        // Validation basique
        if (!departure || !arrival || !price || !seatsValue) {
            return res.status(400).json({
                message: 'Veuillez fournir la ville de départ, la ville d’arrivée, le prix et le nombre de places',
            });
        }

        // Validate departure and arrival cities are different
        if (departure.city === arrival.city) {
            return res.status(400).json({
                message: 'La ville de départ et d\'arrivée doivent être différentes',
            });
        }

        // Create ride
        const ride = await Ride.create({
            driver: req.user.id,
            departure,
            arrival,
            price,
            seats: seatsValue,
            seatsAvailable: seatsValue, // compat avec l’ancien champ
            preferences: {
                smoking: preferences?.smoking ?? false,
                pets: preferences?.pets ?? false,
                music: preferences?.music ?? true,
                ladiesOnly: preferences?.ladiesOnly ?? false,
            },
            smartStops: smartStops || [],
            scamAlerts: scamAlerts || [],
            status: 'active',
        });

        // Populate driver info
        await ride.populate('driver', 'name email avatar');

        res.status(201).json({
            success: true,
            data: ride,
        });
    } catch (error) {
        console.error('Erreur lors de la création du trajet:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la création du trajet',
            error: error.message,
        });
    }
};

// @desc    Search rides with filters
// @route   GET /api/rides
// @access  Public
const searchRides = async (req, res) => {
    try {
        const {
            departureCity,
            arrivalCity,
            date,
            minPrice,
            maxPrice,
            minSeats,
            ladiesOnly,
            status,
            page = 1,
            limit = 10,
        } = req.query;

        // Build query
        const query = {};

        // Filter by cities
        if (departureCity) {
            query['departure.city'] = new RegExp(departureCity, 'i');
        }
        if (arrivalCity) {
            query['arrival.city'] = new RegExp(arrivalCity, 'i');
        }

        // Filter by date (same day)
        if (date) {
            const searchDate = new Date(date);
            const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
            const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));
            query['departure.date'] = {
                $gte: startOfDay,
                $lte: endOfDay,
            };
        } else {
            // By default, only show future rides
            query['departure.date'] = { $gte: new Date() };
        }

        // Filter by price range
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Filter by minimum seats
        if (minSeats) {
            const min = Number(minSeats);
            // Supporte à la fois seats et seatsAvailable
            query.$or = [
                { seats: { $gte: min } },
                { seatsAvailable: { $gte: min } },
            ];
        }

        // Filter by preferences
        if (ladiesOnly === 'true') {
            query['preferences.ladiesOnly'] = true;
        }

        // Filter by status (default: active)
        query.status = status || 'active';

        // Pagination
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;

        // Execute query
        const rides = await Ride.find(query)
            .populate('driver', 'name email avatar rating')
            .populate('passengers.user', 'name avatar')
            .sort({ 'departure.date': 1 })
            .skip(skip)
            .limit(limitNum);

        // Get total count for pagination
        const total = await Ride.countDocuments(query);

        res.json({
            success: true,
            count: rides.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: rides,
        });
    } catch (error) {
        console.error('Erreur lors de la recherche de trajets:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la recherche',
            error: error.message,
        });
    }
};

// @desc    Get ride by ID
// @route   GET /api/rides/:id
// @access  Private
const getRideById = async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id)
            .populate('driver', 'name email avatar phone rating')
            .populate('passengers.user', 'name email avatar');

        if (!ride) {
            return res.status(404).json({
                message: 'Trajet non trouvé',
            });
        }

        res.json({
            success: true,
            data: ride,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du trajet:', error);

        // Handle invalid ObjectId
        if (error.kind === 'ObjectId') {
            return res.status(404).json({
                message: 'Trajet non trouvé',
            });
        }

        res.status(500).json({
            message: 'Erreur serveur',
            error: error.message,
        });
    }
};

// @desc    Get rides by driver (admin / public profile)
// @route   GET /api/rides/driver/:driverId
// @access  Private
const getRidesByDriver = async (req, res) => {
    try {
        const rides = await Ride.find({ driver: req.params.driverId })
            .populate('passengers.user', 'name avatar')
            .sort({ 'departure.date': -1 });

        res.json({
            success: true,
            count: rides.length,
            data: rides,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des trajets du conducteur:', error);
        res.status(500).json({
            message: 'Erreur serveur',
            error: error.message,
        });
    }
};

// @desc    Get rides for current user (driver: published rides, passenger: booked rides)
// @route   GET /api/rides/my-rides
// @access  Private
const getMyRides = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let rides;

        if (userRole === 'driver' || userRole === 'traveler') {
            // Conducteur / Voyageur: trajets qu'il a publiés + trajets où il est passager
            const [publishedRides, bookedRides] = await Promise.all([
                Ride.find({ driver: userId })
                    .populate('driver', 'name email avatar phone rating')
                    .populate('passengers.user', 'name avatar')
                    .sort({ 'departure.date': -1 }),
                Ride.find({
                    'passengers.user': userId,
                    driver: { $ne: userId }, // exclure ses propres trajets
                })
                    .populate('driver', 'name email avatar phone rating')
                    .populate('passengers.user', 'name avatar')
                    .sort({ 'departure.date': -1 }),
            ]);

            // Marquer chaque trajet avec son type pour le frontend
            const published = publishedRides.map((r) => {
                const obj = r.toObject();
                obj._viewType = 'driver';
                return obj;
            });
            const booked = bookedRides.map((r) => {
                const obj = r.toObject();
                obj._viewType = 'passenger';
                return obj;
            });

            rides = [...published, ...booked];
        } else {
            // Passager pur: trajets où il apparaît dans le tableau passengers
            rides = await Ride.find({ 'passengers.user': userId })
                .populate('driver', 'name email avatar phone rating')
                .populate('passengers.user', 'name avatar')
                .sort({ 'departure.date': -1 });

            rides = rides.map((r) => {
                const obj = r.toObject();
                obj._viewType = 'passenger';
                return obj;
            });
        }

        res.json({
            success: true,
            count: rides.length,
            data: rides,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de vos trajets:', error);
        res.status(500).json({
            message: 'Erreur serveur',
            error: error.message,
        });
    }
};

// @desc    Update ride
// @route   PUT /api/rides/:id
// @access  Private
const updateRide = async (req, res) => {
    try {
        let ride = await Ride.findById(req.params.id);

        if (!ride) {
            return res.status(404).json({
                message: 'Trajet non trouvé',
            });
        }

        // Check if user is the driver
        if (ride.driver.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Non autorisé à modifier ce trajet',
            });
        }

        // Update ride
        ride = await Ride.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate('driver', 'name email avatar');

        res.json({
            success: true,
            data: ride,
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du trajet:', error);
        res.status(500).json({
            message: 'Erreur serveur',
            error: error.message,
        });
    }
};

// @desc    Cancel ride
// @route   DELETE /api/rides/:id
// @access  Private
const cancelRide = async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id);

        if (!ride) {
            return res.status(404).json({
                message: 'Trajet non trouvé',
            });
        }

        // Check if user is the driver
        if (ride.driver.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'Non autorisé à annuler ce trajet',
            });
        }

        // Update status to cancelled
        ride.status = 'cancelled';
        await ride.save();

        res.json({
            success: true,
            message: 'Trajet annulé avec succès',
            data: ride,
        });
    } catch (error) {
        console.error('Erreur lors de l\'annulation du trajet:', error);
        res.status(500).json({
            message: 'Erreur serveur',
            error: error.message,
        });
    }
};

module.exports = {
    createRide,
    searchRides,
    getRideById,
    getRidesByDriver,
    getMyRides,
    updateRide,
    cancelRide,
};
