const express = require('express');
const router = express.Router();
const { generateTrip, saveTrip, getMyTrips } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

// Génération de voyage (pas besoin d'auth pour tester)
router.post('/generate-trip', generateTrip);

// Sauvegarde et récupération (auth requise)
router.post('/save-trip', protect, saveTrip);
router.get('/my-trips', protect, getMyTrips);

module.exports = router;
