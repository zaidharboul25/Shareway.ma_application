require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const Message = require('./models/Message');
const { buildConversationId } = require('./controllers/chatController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'https://sprucing-trudy-dewily.ngrok-free.dev',
    ],
    credentials: true,
  })
);
app.use(express.json());
app.use(helmet());
app.use(morgan('dev'));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'API ShareWay is running' });
});

// Routes
const authRoutes = require('./routes/auth');
const rideRoutes = require('./routes/rideRoutes');
const communityRoutes = require('./routes/communityRoutes');
const chatRoutes = require('./routes/chatRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const rideRequestRoutes = require('./routes/rideRequestRoutes');
const mapRoutes = require('./routes/mapRoutes');
const aiRoutes = require('./routes/aiRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/requests', rideRequestRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/ai', aiRoutes);

// Création du serveur HTTP pour Socket.io
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:5173',
      'https://sprucing-trudy-dewily.ngrok-free.dev',
    ],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log('User connected', socket.id);

  // Rejoindre une room basée sur l'ID utilisateur
  socket.on('join_room', (userId) => {
    if (!userId) return;
    const roomId = userId.toString();
    socket.join(roomId);
    console.log(`User ${userId} joined room ${roomId}`);
  });

  // Envoi d'un message
  socket.on('send_message', async (data) => {
    try {
      const { senderId, receiverId, text } = data || {};
      if (!senderId || !receiverId || !text || !text.trim()) {
        return;
      }

      const conversationId = buildConversationId(senderId, receiverId);

      const message = await Message.create({
        conversationId,
        sender: senderId,
        receiver: receiverId,
        text: text.trim(),
      });

      const safeMessage = {
        id: message._id,
        conversationId: message.conversationId,
        sender: message.sender,
        receiver: message.receiver,
        text: message.text,
        read: message.read,
        createdAt: message.createdAt,
      };

      // Émettre vers le destinataire
      io.to(receiverId.toString()).emit('receive_message', safeMessage);

      // Optionnel : émettre aussi vers l'expéditeur pour confirmation
      io.to(senderId.toString()).emit('message_sent', safeMessage);
    } catch (error) {
      console.error('Erreur lors de send_message via Socket.io:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected', socket.id);
  });
});

// Connexion MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connecté');
    server.listen(PORT, () => {
      console.log(`Serveur démarré sur le port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erreur de connexion MongoDB:', err.message);
    process.exit(1);
  });
