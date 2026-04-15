const express = require('express');
const router = express.Router();
const {
    createRide,
    searchRides,
    getRideById,
    getRidesByDriver,
    getMyRides,
    updateRide,
    cancelRide,
} = require('../controllers/rideController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/', searchRides);

// Protected routes
router.post('/', protect, createRide);
router.get('/my-rides', protect, getMyRides);
router.get('/driver/:driverId', protect, getRidesByDriver);
router.get('/:id', protect, getRideById);
router.put('/:id', protect, updateRide);
router.delete('/:id', protect, cancelRide);

module.exports = router;
