const { Group, Post } = require('../models/Community');

// @desc    Get popular groups
// @route   GET /api/community/groups
// @access  Public
const getGroups = async (req, res) => {
    try {
        const groups = await Group.find({})
            .sort({ createdAt: -1 })
            .limit(12);

        res.json({
            success: true,
            count: groups.length,
            data: groups,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des groupes:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la récupération des groupes',
            error: error.message,
        });
    }
};

// Helper to build post query (optionally filtered by group)
const buildPostQuery = (groupId) => {
    const filter = {};
    if (groupId) {
        filter.group = groupId;
    }
    return filter;
};

// @desc    Get latest feed posts (optionally filtered by group via query)
// @route   GET /api/community/feed
// @access  Public
const getFeed = async (req, res) => {
    try {
        const { groupId } = req.query;
        const filter = buildPostQuery(groupId);

        const posts = await Post.find(filter)
            .sort({ createdAt: -1 })
            .limit(30)
            .populate('author', 'name avatar role')
            .populate('group', 'name type');

        res.json({
            success: true,
            count: posts.length,
            data: posts,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du feed:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la récupération du feed',
            error: error.message,
        });
    }
};

// @desc    Get posts, optionally filtered by groupId (alias for group views)
// @route   GET /api/community/posts?groupId=...
// @access  Public
const getPosts = async (req, res) => {
    try {
        const { groupId } = req.query;
        const filter = buildPostQuery(groupId);

        const posts = await Post.find(filter)
            .sort({ createdAt: -1 })
            .populate('author', 'name avatar role')
            .populate('group', 'name type');

        res.json({
            success: true,
            count: posts.length,
            data: posts,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des posts:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la récupération des posts',
            error: error.message,
        });
    }
};

// @desc    Create a new post
// @route   POST /api/community/post
// @access  Private
const createPost = async (req, res) => {
    try {
        const { content, groupId, type, image } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Le contenu du post est requis',
            });
        }

        // Handle image: prioritize uploaded file over URL string
        let imageUrl = image;
        if (req.file) {
            imageUrl = `/uploads/images/${req.file.filename}`;
        }

        const post = await Post.create({
            author: req.user.id,
            content: content.trim(),
            group: groupId || undefined,
            type: type && ['experience', 'recommendation', 'general'].includes(type) ? type : 'general',
            image: imageUrl || undefined,
        });

        await post.populate('author', 'name avatar role');
        if (post.group) {
            await post.populate('group', 'name type');
        }

        res.status(201).json({
            success: true,
            data: post,
        });
    } catch (error) {
        console.error('Erreur lors de la création du post:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la création du post',
            error: error.message,
        });
    }
};

// @desc    Join a group
// @route   POST /api/community/join/:groupId
// @access  Private
const joinGroup = async (req, res) => {
    try {
        const { groupId } = req.params;

        const group = await Group.findById(groupId);

        if (!group) {
            return res.status(404).json({
                message: 'Groupe introuvable',
            });
        }

        const userId = req.user.id;

        const isMember = group.members.some(
            (memberId) => memberId.toString() === userId.toString()
        );

        if (!isMember) {
            group.members.push(userId);
            await group.save();
        }

        res.json({
            success: true,
            data: group,
        });
    } catch (error) {
        console.error('Erreur lors de la jonction au groupe:', error);
        res.status(500).json({
            message: 'Erreur serveur lors de la jonction au groupe',
            error: error.message,
        });
    }
};

// @desc    Create a new community group
// @route   POST /api/community/groups
// @access  Private
const createGroup = async (req, res) => {
    try {
        const { name, type, image } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Le nom du groupe est requis',
            });
        }

        const allowedTypes = ['city', 'destination', 'interest'];
        if (!type || !allowedTypes.includes(type)) {
            return res.status(400).json({
                message: 'Type de groupe invalide',
            });
        }

        // Handle image: prioritize uploaded file over URL string
        let imageUrl = image;
        if (req.file) {
            imageUrl = `/uploads/images/${req.file.filename}`;
        }

        const group = await Group.create({
            name: name.trim(),
            type,
            image: imageUrl || undefined,
            members: [req.user.id],
        });

        return res.status(201).json({
            success: true,
            data: group,
        });
    } catch (error) {
        console.error('Erreur lors de la création du groupe:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la création du groupe',
            error: error.message,
        });
    }
};

// @desc    Like / Unlike a post
// @route   PUT /api/community/post/:id/like
// @access  Private
const toggleLikePost = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                message: 'Post introuvable',
            });
        }

        const hasLiked = post.likes.some(
            (likeId) => likeId.toString() === userId.toString()
        );

        if (hasLiked) {
            post.likes = post.likes.filter(
                (likeId) => likeId.toString() !== userId.toString()
            );
        } else {
            post.likes.push(userId);
        }

        await post.save();

        return res.json({
            success: true,
            data: {
                id: post._id,
                likes: post.likes,
            },
        });
    } catch (error) {
        console.error('Erreur lors du like du post:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la mise à jour du like',
            error: error.message,
        });
    }
};

module.exports = {
    getGroups,
    getFeed,
    getPosts,
    createPost,
    joinGroup,
    createGroup,
    toggleLikePost,
};

