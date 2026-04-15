const Ride = require('../models/Ride');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { buildConversationId } = require('./chatController');

// @desc    Create a booking for a ride
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
    try {
        const userId = req.user.id;
        const { rideId, seats = 1 } = req.body;

        if (!rideId) {
            return res.status(400).json({ message: 'Identifiant du trajet manquant' });
        }

        const seatsRequested = Number(seats) || 1;
        if (seatsRequested < 1) {
            return res.status(400).json({ message: 'Nombre de places invalide' });
        }

        const ride = await Ride.findById(rideId);

        if (!ride) {
            return res.status(404).json({ message: 'Trajet introuvable' });
        }

        // Vérifier doublon de réservation
        const alreadyBooked = Array.isArray(ride.passengers)
            ? ride.passengers.some(
                (p) =>
                    p.user &&
                    p.user.toString() === userId.toString() &&
                    (p.status === 'confirmed' || !p.status)
            )
            : false;

        if (alreadyBooked) {
            return res.status(400).json({ message: 'Vous avez déjà réservé ce trajet' });
        }

        // Calcul des places restantes
        const totalSeats =
            typeof ride.seats === 'number' && !Number.isNaN(ride.seats)
                ? ride.seats
                : typeof ride.seatsAvailable === 'number'
                    ? ride.seatsAvailable
                    : 0;

        const seatsTaken = Array.isArray(ride.passengers)
            ? ride.passengers.filter((p) => p.status === 'confirmed' || !p.status).length
            : 0;

        const seatsAvailable = totalSeats - seatsTaken;

        if (seatsAvailable <= 0) {
            return res.status(400).json({ message: 'Trajet complet' });
        }

        if (seatsRequested > seatsAvailable) {
            return res
                .status(400)
                .json({ message: "Pas assez de places disponibles pour cette réservation" });
        }

        // Enregistrer la réservation dans le tableau des passagers
        const now = new Date();
        for (let i = 0; i < seatsRequested; i += 1) {
            ride.passengers.push({
                user: userId,
                status: 'confirmed',
                bookedAt: now,
                bookingDate: now,
            });
        }

        // Mettre à jour seatsAvailable pour compatibilité avec l'existant
        ride.seatsAvailable = totalSeats - (seatsTaken + seatsRequested);

        // Mettre à jour le statut du trajet si nécessaire
        if (ride.seatsAvailable <= 0) {
            ride.status = 'full';
        }

        await ride.save();

        // ===== AUTOMATISATION: Find or Create Conversation =====
        let conversationId = null;
        const driverId = ride.driver;

        try {
            // 1) Chercher une conversation existante entre passager et conducteur
            let conversation = await Conversation.findOne({
                members: { $all: [userId, driverId] },
            });

            // 2) Si elle n'existe pas, la créer
            if (!conversation) {
                conversation = await Conversation.create({
                    members: [userId, driverId],
                });
                console.log(`✅ Conversation créée: ${conversation._id} (${userId} <-> ${driverId})`);
            } else {
                console.log(`ℹ️  Conversation existante: ${conversation._id}`);
            }

            conversationId = conversation._id;

            // 3) Injecter un premier message système automatique
            const msgConversationId = buildConversationId(userId, driverId);
            const existingMessage = await Message.findOne({ conversationId: msgConversationId });

            if (!existingMessage) {
                const departureCity = ride.departure?.city || ride.from || 'Ville de départ';
                const arrivalCity = ride.arrival?.city || ride.to || "Ville d'arrivée";
                const departureDate = ride.departureTime
                    ? new Date(ride.departureTime).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                    })
                    : 'Date à confirmer';

                const systemMessage = `🚗 Nouvelle réservation confirmée !\n\nTrajet: ${departureCity} → ${arrivalCity}\nDate: ${departureDate}\nPlaces réservées: ${seatsRequested}\n\nVous pouvez maintenant discuter pour organiser les détails du voyage.`;

                await Message.create({
                    conversationId: msgConversationId,
                    sender: driverId,
                    receiver: userId,
                    text: systemMessage,
                    read: false,
                });

                console.log(`✅ Message système envoyé dans la conversation`);
            }
        } catch (chatError) {
            // Ne pas bloquer la réservation si la création du chat échoue
            console.error('Erreur lors de la création de la conversation:', chatError);
        }
        // ===== FIN AUTOMATISATION =====

        return res.status(201).json({
            success: true,
            data: {
                rideId: ride._id,
                seatsRequested,
                seatsAvailable: ride.seatsAvailable,
                status: ride.status,
                driverId: ride.driver,
                conversationId,
            },
        });
    } catch (error) {
        console.error('Erreur lors de la création de la réservation:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la création de la réservation',
            error: error.message,
        });
    }
};

module.exports = {
    createBooking,
};
