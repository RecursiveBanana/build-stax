const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    role: {
        type: String,
        enum: ['client', 'admin'],
        default: 'client',
    },
    company: {
        type: String,
    },
    phone: {
        type: String,
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Completed'],
        default: 'Active',
    },
    avatar: {
        type: String,
    },
    otp: {
        type: String,
    },
    otpExpires: {
        type: Date,
    },
    bankDetails: {
        accountName: String,
        accountNumber: String,
        bankName: String,
        ifscCode: String,
        branchName: String,
        upiId: String,
        qrCode: String
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
