const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

// Helper to normalise languages from string or array
const normaliseLanguages = (languages) => {
    if (!languages) return [];
    if (Array.isArray(languages)) return languages.filter(Boolean);
    if (typeof languages === 'string') {
        return languages
            .split(',')
            .map((lang) => lang.trim())
            .filter(Boolean);
    }
    return [];
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            avatar,
            bio,
            languages,
            role,
            cin,
            googleId,
            facebookId,
            appleId,
        } = req.body;

        // Basic validation
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Veuillez fournir au minimum un nom, un email et un mot de passe',
            });
        }

        // Check if user already exists by email
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: 'Un utilisateur avec cet email existe déjà',
            });
        }

        // Handle avatar: prioritize uploaded file over URL string
        let avatarUrl = avatar;
        if (req.file) {
            // File uploaded via multer
            avatarUrl = `/uploads/images/${req.file.filename}`;
        }

        const allowedRoles = ['passenger', 'driver', 'traveler'];

        const user = await User.create({
            name,
            email,
            password,
            phone,
            avatar: avatarUrl,
            bio,
            languages: normaliseLanguages(languages),
            role: allowedRoles.includes(role) ? role : undefined, // fallback to model default
            cin,
            googleId,
            facebookId,
            appleId,
        });

        const token = generateToken(user._id);

        return res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                phone: user.phone,
                bio: user.bio,
                languages: user.languages,
                cin: user.cin,
                cinVerified: user.cinVerified,
            },
        });
    } catch (error) {
        console.error("Erreur lors de l'inscription:", error);
        return res.status(500).json({
            message: "Erreur serveur lors de l'inscription",
            error: error.message,
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Veuillez fournir un email et un mot de passe',
            });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect',
            });
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect',
            });
        }

        const token = generateToken(user._id);

        return res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                phone: user.phone,
                bio: user.bio,
                languages: user.languages,
                cin: user.cin,
                cinVerified: user.cinVerified,
            },
        });
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la connexion',
            error: error.message,
        });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur non trouvé',
            });
        }

        return res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            phone: user.phone,
            bio: user.bio,
            languages: user.languages,
            cin: user.cin,
            cinVerified: user.cinVerified,
            isVerified: user.isVerified,
        });
    } catch (error) {
        console.error("Erreur lors de la récupération de l'utilisateur:", error);
        return res.status(500).json({
            message: 'Erreur serveur',
            error: error.message,
        });
    }
};

// @desc    Update user profile (onboarding / completion)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            avatar,
            bio,
            languages,
            role,
            cin,
        } = req.body;

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (phone !== undefined) updates.phone = phone;

        // Handle avatar: prioritize uploaded file over URL string
        if (req.file) {
            updates.avatar = `/uploads/images/${req.file.filename}`;
        } else if (avatar !== undefined) {
            updates.avatar = avatar;
        }

        if (bio !== undefined) updates.bio = bio;
        if (languages !== undefined) updates.languages = normaliseLanguages(languages);
        if (cin !== undefined) updates.cin = cin;

        if (role !== undefined) {
            const allowedRoles = ['passenger', 'driver', 'traveler'];
            if (allowedRoles.includes(role)) {
                updates.role = role;
            }
        }

        // Do NOT allow direct changes to verification flags from this route

        const user = await User.findByIdAndUpdate(req.user.id, updates, {
            new: true,
            runValidators: true,
        });

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur non trouvé',
            });
        }

        return res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                phone: user.phone,
                bio: user.bio,
                languages: user.languages,
                cin: user.cin,
                cinVerified: user.cinVerified,
                isVerified: user.isVerified,
            },
        });
    } catch (error) {
        console.error('Erreur lors de la mise à jour du profil:', error);
        return res.status(500).json({
            message: 'Erreur serveur lors de la mise à jour du profil',
            error: error.message,
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    updateProfile,
};

