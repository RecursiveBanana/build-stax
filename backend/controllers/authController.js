const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const sendEmail = require('../utils/emailService');
const { logActivity } = require('./activityController');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Send OTP (Login/Register)
// @route   POST /api/auth/send-otp
// @access  Public
const sendOtp = async (req, res) => {
    try {
        const { email, name } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        let user = await User.findOne({ email });

        if (!user) {
            // Check if email matches admin email
            if (email === process.env.ADMIN_EMAIL) {
                user = await User.create({
                    name: name || email.split('@')[0],
                    email,
                    role: 'admin',
                });
            } else {
                return res.status(404).json({ message: 'User not found. Please contact support.' });
            }
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Hash OTP before saving
        const salt = await bcrypt.genSalt(10);
        const hashedOtp = await bcrypt.hash(otp, salt);

        const OTP_EXPIRE_MINUTES = 10;
        user.otp = hashedOtp;
        user.otpExpires = Date.now() + OTP_EXPIRE_MINUTES * 60 * 1000;
        await user.save();

        // PROD: Send email here
        try {
            // Send OTP Email with Enhanced Design
            await sendEmail(
                user.email,
                'Your Login OTP - BuildStax',
                `Your OTP is ${otp}. It expires in 10 minutes.`,
                `
            <div style="text-align: center; font-family: sans-serif;">
                <h2 style="color: #1e293b; margin-bottom: 24px;">Your One-Time Password</h2>
                <p style="color: #64748b; font-size: 16px; margin-bottom: 32px;">
                    Use the verification code below to securely log in to your BuildStax dashboard. 
                    This code is valid for <strong>10 minutes</strong>.
                </p>
                <div style="
                    background-color: #f1f5f9; 
                    border: 1px dashed #cbd5e1; 
                    border-radius: 12px; 
                    padding: 24px; 
                    margin: 0 auto; 
                    max-width: 280px;
                ">
                    <span style="
                        font-size: 32px; 
                        font-weight: 700; 
                        color: #0f172a; 
                        letter-spacing: 6px;
                    ">${otp}</span>
                </div>
                <p style="color: #94a3b8; font-size: 14px; margin-top: 32px;">
                    If you didn't request this code, you can safely ignore this email.
                </p>
            </div>
            `
            );
            console.log(`OTP sent to ${email}`); // Keep log for basic server-side tracking

            res.status(200).json({
                message: 'OTP sent successfully to your email',
            });
        } catch (emailError) {
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();
            console.error(emailError);
            res.status(500).json({ message: 'Email could not be sent' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Verify OTP and Login
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        if (!user.otp || !user.otpExpires || user.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'OTP expired or invalid' });
        }

        const isMatch = await bcrypt.compare(otp, user.otp);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // Clear OTP
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        // LOG ACTIVITY
        await logActivity(user._id, 'LOGGED_IN', 'User', user._id, 'User logged in via OTP');

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-otp -otpExpires');
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    sendOtp,
    verifyOtp,
    getMe,
};
