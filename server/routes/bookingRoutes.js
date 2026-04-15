const express = require('express');
const { protect } = require('../middleware/auth');
const { createBooking } = require('../controllers/bookingController');

const router = express.Router();

// Toutes les réservations nécessitent l’authentification
router.use(protect);

// Créer une réservation pour un trajet
router.post('/', createBooking);

module.exports = router;

