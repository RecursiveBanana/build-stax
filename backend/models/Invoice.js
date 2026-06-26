const mongoose = require('mongoose');

const invoiceSchema = mongoose.Schema({
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
    },
    invoiceNumber: {
        type: String,
        required: true,
        unique: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    paidAmount: {
        type: Number,
        default: 0
    },
    subtotal: {
        type: Number,
        default: 0
    },
    taxRate: {
        type: Number,
        default: 0
    },
    taxAmount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Paid', 'Pending', 'Overdue'],
        default: 'Pending',
    },
    dueDate: {
        type: Date,
        required: true,
    },
    issuedDate: {
        type: Date,
        default: Date.now,
    },
    items: [{
        description: { type: String, required: true },
        amount: { type: Number, required: true }
    }]
}, {
    timestamps: true,
});

module.exports = mongoose.model('Invoice', invoiceSchema);
