const mongoose = require('mongoose');

const { Schema } = mongoose;

// Group schema: city / destination / interest communities
const groupSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Le nom du groupe est requis'],
            trim: true,
        },
        type: {
            type: String,
            enum: ['city', 'destination', 'interest'],
            required: [true, 'Le type de groupe est requis'],
        },
        members: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        image: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Post schema: community feed posts
const postSchema = new Schema(
    {
        author: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "L'auteur du post est requis"],
        },
        content: {
            type: String,
            required: [true, 'Le contenu du post est requis'],
            trim: true,
        },
        group: {
            type: Schema.Types.ObjectId,
            ref: 'Group',
        },
        image: {
            type: String,
            trim: true,
        },
        likes: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        type: {
            type: String,
            enum: ['experience', 'recommendation', 'general'],
            default: 'general',
        },
    },
    {
        timestamps: true,
    }
);

const Group = mongoose.model('Group', groupSchema);
const Post = mongoose.model('Post', postSchema);

module.exports = { Group, Post };

