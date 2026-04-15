const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Le nom est requis'],
            trim: true,
            minlength: [2, 'Le nom doit contenir au moins 2 caractères'],
            maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères'],
        },
        email: {
            type: String,
            required: [true, "L'email est requis"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Veuillez fournir un email valide',
            ],
        },
        password: {
            type: String,
            required: [true, 'Le mot de passe est requis'],
            minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
            select: false, // Ne pas retourner le mot de passe par défaut
        },
        role: {
            type: String,
            enum: ['passenger', 'driver', 'traveler'],
            default: 'passenger',
        },
        phone: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },
        avatar: {
            type: String,
            default: 'https://i.pravatar.cc/150?img=68',
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        googleId: {
            type: String,
            index: true,
            sparse: true,
        },
        facebookId: {
            type: String,
            index: true,
            sparse: true,
        },
        appleId: {
            type: String,
            index: true,
            sparse: true,
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 300,
        },
        languages: [
            {
                type: String,
                trim: true,
            },
        ],
        cin: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },
        cinVerified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Hash password before saving
userSchema.pre('save', async function () {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error(error);
    }
};

// Method to get user without password
userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    return user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
