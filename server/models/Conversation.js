const mongoose = require('mongoose');

const { Schema } = mongoose;

const conversationSchema = new Schema(
    {
        members: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Index pour chercher rapidement les conversations d'un utilisateur
conversationSchema.index({ members: 1 });

const Conversation = mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
