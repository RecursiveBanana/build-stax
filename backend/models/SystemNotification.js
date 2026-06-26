const mongoose = require('mongoose');

const systemNotificationSchema = new mongoose.Schema({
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
        enum: ['MEETING_REMINDER', 'SYSTEM', 'PROJECT_UPDATE', 'PAYMENT', 'MESSAGE', 'WARNING', 'SUCCESS', 'ERROR'],
        default: 'SYSTEM',
    },
    audience: {
        type: String,
        enum: ['all', 'clients', 'team'],
        default: 'all'
    },
    adminUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        // required: true // Optional if we want to track who sent it
    }
}, { timestamps: true });

module.exports = mongoose.model('SystemNotification', systemNotificationSchema);
