const mongoose = require('mongoose');

const activityLogSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    action: {
        type: String,
        required: true,
        // e.g., 'LOGGED_IN', 'CREATED_PROJECT', 'UPDATED_TASK'
    },
    entity: {
        type: String,
        // e.g., 'User', 'Project', 'Task'
    },
    entityId: {
        type: mongoose.Schema.Types.ObjectId,
    },
    details: {
        type: String,
        // Detailed description or JSON string
    },
    ipAddress: {
        type: String,
    }
}, {
    timestamps: true,
});

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

module.exports = ActivityLog;
