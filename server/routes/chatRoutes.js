const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getConversationHistory,
  getConversations,
} = require('../controllers/chatController');

const router = express.Router();

// Toutes les routes de chat nécessitent l’authentification
router.use(protect);

// Historique avec un utilisateur spécifique
router.get('/history/:userId', getConversationHistory);

// Liste des conversations de l’utilisateur connecté
router.get('/conversations', getConversations);

module.exports = router;

