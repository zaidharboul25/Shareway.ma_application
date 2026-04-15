const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');

const buildConversationId = (userId1, userId2) => {
  const a = userId1.toString();
  const b = userId2.toString();
  return [a, b].sort().join('_');
};

// GET /api/chat/history/:userId
// Historique entre l'utilisateur connecté et un autre utilisateur
const getConversationHistory = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const otherUserId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' });
    }

    const conversationId = buildConversationId(currentUserId, otherUserId);

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate('sender', 'id name avatar')
      .populate('receiver', 'id name avatar')
      .lean();

    // Marquer comme lus les messages reçus par l'utilisateur connecté
    await Message.updateMany(
      { conversationId, receiver: currentUserId, read: false },
      { $set: { read: true } }
    );

    return res.json(messages);
  } catch (error) {
    console.error('Erreur récupération historique de chat:', error);
    return res.status(500).json({ message: 'Erreur serveur lors de la récupération de l’historique' });
  }
};

// GET /api/chat/conversations
// Derniers messages par interlocuteur pour l'utilisateur connecté
const getConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Pipeline d'agrégation pour récupérer le dernier message avec chaque interlocuteur
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: currentUserId }, { receiver: currentUserId }],
        },
      },
      {
        $addFields: {
          otherUser: {
            $cond: [
              { $eq: ['$sender', currentUserId] },
              '$receiver',
              '$sender',
            ],
          },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$otherUser',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiver', currentUserId] },
                    { $eq: ['$read', false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          _id: 0,
          user: {
            id: '$user._id',
            name: '$user.name',
            avatar: '$user.avatar',
          },
          lastMessage: {
            id: '$lastMessage._id',
            text: '$lastMessage.text',
            createdAt: '$lastMessage.createdAt',
            sender: '$lastMessage.sender',
            receiver: '$lastMessage.receiver',
            read: '$lastMessage.read',
          },
          unreadCount: 1,
        },
      },
      {
        $sort: { 'lastMessage.createdAt': -1 },
      },
    ]);

    return res.json(conversations);
  } catch (error) {
    console.error('Erreur récupération des conversations:', error);
    return res.status(500).json({ message: 'Erreur serveur lors de la récupération des conversations' });
  }
};

module.exports = {
  buildConversationId,
  getConversationHistory,
  getConversations,
};

