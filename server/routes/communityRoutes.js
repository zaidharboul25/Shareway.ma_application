const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
    getGroups,
    getFeed,
    getPosts,
    createPost,
    joinGroup,
    createGroup,
    toggleLikePost,
} = require('../controllers/communityController');

// Public routes
router.get('/groups', getGroups);
router.get('/feed', getFeed);
router.get('/posts', getPosts);

// Protected routes
router.post('/post', protect, upload.single('image'), createPost);
router.post('/join/:groupId', protect, joinGroup);
router.post('/groups', protect, upload.single('image'), createGroup);
router.put('/post/:id/like', protect, toggleLikePost);

module.exports = router;

