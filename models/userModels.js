const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        // lowercase: true,
        // trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    emailVerified: {
        type: Boolean,
        default: false
    },

    emailVerificationOTP: {
        type: String,
        select: false
    },

    emailVerificationOTPExpires: {
        type: Date,
        select: false
    },

    passwordResetOTP: {
        type: String,
        select: false
    },

    passwordResetOTPExpires: {
        type: Date,
        select: false
    },

    profilePicture: {
        url: {
            type: String,
            default: null
        },

        public_id: {
            type: String,
            default: null
        }
    },

    tokenVersion: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

const userModel = mongoose.model('User', userSchema);

module.exports = userModel;