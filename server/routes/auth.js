const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
    registerUser,
    loginUser,
    getCurrentUser,
    updateProfile,
} = require('../controllers/authController');

// Auth routes
router.post('/register', upload.single('avatar'), registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getCurrentUser);
router.put('/profile', protect, upload.single('avatar'), updateProfile);

module.exports = router;
