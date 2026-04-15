const express = require('express');
const { protect } = require('../middleware/auth');
const {
  createRideRequest,
  getRideRequests,
} = require('../controllers/rideRequestController');

const router = express.Router();

router.use(protect);

// Passager : créer une demande de trajet
router.post('/', createRideRequest);

// Conducteur : consulter les demandes en attente
router.get('/', getRideRequests);

module.exports = router;

