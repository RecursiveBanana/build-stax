const ActivityLog = require('../models/ActivityLog');

// @desc    Get all activity logs
// @route   GET /api/activity
// @access  Admin
const getLogs = async (req, res) => {
    try {
        const logs = await ActivityLog.find({})
            .populate('user', 'name email role')
            .sort({ createdAt: -1 })
            .limit(100); // Limit to last 100 for now
        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Helper function to log activity
// This is NOT an API endpoint, but a utility for other controllers
const logActivity = async (userId, action, entity, entityId, details, ipAddress = null) => {
    try {
        await ActivityLog.create({
            user: userId,
            action,
            entity,
            entityId,
            details,
            ipAddress
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
        // We don't throw here to avoid failing the main request just because logging failed
    }
};

module.exports = {
    getLogs,
    logActivity
};
