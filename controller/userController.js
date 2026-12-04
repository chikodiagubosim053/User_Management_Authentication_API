const userModel = require('../models/userModels.js');
const bcrypt = require('bcrypt');
const cloudinary = require('../config/cloudinary');
const sendEmail = require('../utils/email.js');
const otp_generator = require('otp-generator');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const { signUpTemplate, resendOtpTemplate } = require('../utils/emailTemplates.js');



exports.register = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;
        const existingUser = await userModel.findOne({ email: email.toLowerCase() });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already exists'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            fullName,
            email: email.toLowerCase(),
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                code: newUser.emailVerificationCode,
                expiresAt: newUser.emailVerificationOTPExpires,
                emailVerified: newUser.emailVerified
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        });

    }

};


exports.sendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await userModel.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.emailVerificationCode !== emailVerificationCode || user.emailVerificationOTPExpires < new Date()) {
            return res.status(400).json({
                message: 'Invalid or Expired OTP'
            })
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: 'Email already verified'
            });
        }
        const emailVerificationOTP = otp_generator.generate(6, {digits: true, lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false})
        const hashedOTP = await bcrypt.hash(emailVerificationOTP, 10);
        const OTPExpiry = new Date(Date.now() + 5 * 60 * 1000);

        user.emailVerificationOTP = hashedOTP;
        user.emailVerificationOTPExpires = OTPExpiry;

        await user.save();

         await sendEmail(
            email,
            'Verify Your Email Address',
            signUpTemplate(
                user.fullName,
                emailVerificationOTP,
                OTPExpiry.toLocaleString()
            )
        );

        res.status(200).json({
            message: 'OTP sent successfully. Please check your email.',
            data: {
                email: user.email,
                code: emailVerificationOTP,
                expiresAt: OTPExpiry
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to send OTP'
        });

    }

};


exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await userModel.findOne({email: email.toLowerCase()});

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: 'Email already verified'
            });
        }

        const emailVerificationCode = otp_generator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false
        });

        const hashedOTP = await bcrypt.hash(emailVerificationCode, 10);
        const OTPExpiry = new Date(Date.now() + 5 * 60 * 1000);

        user.emailVerificationOTP = hashedOTP;
        user.emailVerificationOTPExpires = OTPExpiry;

        await user.save();

        await sendEmail(
            email,
            'Your New Verification Code',
            resendOtpTemplate(
                user.fullName,
                emailVerificationCode,
                OTPExpiry.toLocaleString()
            )
        );

        res.status(200).json({
            message: 'New verification OTP sent successfully. Please check your email.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to resend verification OTP',
            error: error.message
        });
    }
};



exports.verifyOTP = async (req, res) => {
    try {
        const { email, emailVerificationOTP } = req.body;
        const user = await userModel.findOne({ email: email.toLowerCase()}).select('+emailVerificationOTP +emailVerificationOTPExpires');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: 'Email already verified'
            });
        }

        if (!user.emailVerificationOTP || !user.emailVerificationOTPExpires) {
            return res.status(400).json({
                message: 'Please request a new OTP'
            });
        }

        if (user.emailVerificationOTPExpires < Date.now()) {
            return res.status(400).json({
                message: 'OTP has expired. Please request a new one'
            });
        }

        const isOTPValid = await bcrypt.compare(
            emailVerificationOTP,
            user.emailVerificationOTP
        );

        if (!isOTPValid) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        user.emailVerified = true;

        user.emailVerificationOTP = undefined;
        user.emailVerificationOTPExpires = undefined;

        await user.save();

        res.status(200).json({
            message: 'Email verified successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: 'Email verification failed'
        });

    }

};


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email: email.toLowerCase()}).select('+password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (!user.emailVerified) {
            return res.status(403).json({
                message: 'Please verify your email before logging in'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign({
                id: user._id,
                tokenVersion: user.tokenVersion
            }, process.env.JWT_SECRET,{expiresIn: process.env.JWT_EXPIRES_IN});


        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                emailVerified: user.emailVerified
            }
        });

    } catch (error) {

        res.status(500).json({
            message: 'Login failed',
            error: error.message
        });

    }

};


exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await userModel.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const passwordResetCode = otp_generator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false
        });

        const hashedOTP = await bcrypt.hash(passwordResetCode, 10);
        const OTPExpiry = new Date(Date.now() + 5 * 60 * 1000);

        user.passwordResetOTP = hashedOTP;
        user.passwordResetOTPExpires = OTPExpiry;

        await user.save();

        await sendEmail(
            email,
            'Password Reset OTP',
            `
                <h2>Password Reset</h2>
                <p>Your password reset code is:</p>
                <h1>${passwordResetCode}</h1>
                <p>This code expires in 5 minutes.</p>
            `
        );

        res.status(200).json({
            message: 'Password reset OTP sent successfully. Check your email.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to send password reset OTP'
        });
    }

};


exports.resetPassword = async (req, res) => {
    try {
        const { email, passwordResetCode, newPassword } = req.body;
        const user = await userModel.findOne({email: email.toLowerCase()}).select('+passwordResetOTP +passwordResetOTPExpires');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (!user.passwordResetOTP || !user.passwordResetOTPExpires) {
            return res.status(400).json({
                message: 'Please request a new password reset OTP'
            });
        }

        if (user.passwordResetOTPExpires < Date.now()) {
            return res.status(400).json({
                message: 'OTP has expired. Please request a new one'
            });
        }

        const isOTPValid = await bcrypt.compare(passwordResetCode,user.passwordResetOTP);

        if (!isOTPValid) {
            return res.status(400).json({
                message: 'Invalid password reset OTP'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        user.password = hashedPassword;

        user.passwordResetOTP = undefined;
        user.passwordResetOTPExpires = undefined;

        user.tokenVersion += 1;

        await user.save();

        res.status(200).json({
            message: 'Password reset successfully. Please login with your new password.'
        });

    } catch (error) {

        res.status(500).json({
            message: 'Password reset failed'
        });

    }

};


exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await userModel.findById(req.user._id).select('+password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({
                message: 'Current password is incorrect'
            });
        }

        const isSamePassword = await bcrypt.compare(newPassword, user.password);
        if (isSamePassword) {
            return res.status(400).json({
                message: 'New password must be different from current password'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        user.password = hashedPassword;

        user.tokenVersion += 1;

        await user.save();

        res.status(200).json({
            message: 'Password changed successfully. Please login again.'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Password change failed'
        });
    }
};



exports.getProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await userModel.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile retrieved successfully',
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                emailVerified: user.emailVerified,
                profilePicture: user.profilePicture,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve profile'
        });
    }
};



exports.updateProfile = async (req, res) => {
    try {
        const { fullName } = req.body;
        const user = await userModel.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        user.fullName = fullName;

        await user.save();

        res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                emailVerified: user.emailVerified,
                profilePicture: user.profilePicture
            }
        });

    } catch (error) {

        res.status(500).json({
            message: 'Failed to update profile'
        });

    }

};


exports.uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload a profile picture'
            });
        }
        const user = await userModel.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const result = await cloudinary.uploader.upload(req.file.path, {folder: 'user_profile_pictures'});

        fs.unlinkSync(req.file.path)

        user.profilePicture = {
            url: result.secure_url,
            public_id: result.public_id
        };

        await user.save();

        res.status(200).json({
            message: 'Profile picture uploaded successfully',
            profilePicture: user.profilePicture
        });

    } catch (error) {
        res.status(500).json({
            message: 'Profile picture upload failed'
        });
    }
};