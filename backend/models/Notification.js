const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['MEETING_REMINDER', 'SYSTEM', 'PROJECT_UPDATE', 'PAYMENT', 'MESSAGE'],
        default: 'SYSTEM',
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    relatedId: {
        type: mongoose.Schema.Types.ObjectId,
        // Optional: ref to Project or Meeting if needed
    },
    systemNotificationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SystemNotification'
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
