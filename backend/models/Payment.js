const mongoose = require('mongoose');

const paymentSchema = mongoose.Schema({
    invoice: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Invoice',
        required: true,
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    method: {
        type: String,
        enum: ['Stripe', 'PayPal', 'Bank Transfer', 'Cash', 'UPI'],
        required: true,
    },
    transactionId: {
        type: String,
    },
    status: {
        type: String,
        enum: ['Pending', 'Verified', 'Rejected'],
        default: 'Pending'
    },
    proof: {
        type: String // URL to uploaded document
    },
    notes: {
        type: String
    },
    date: {
        type: Date,
        default: Date.now,
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('Payment', paymentSchema);
