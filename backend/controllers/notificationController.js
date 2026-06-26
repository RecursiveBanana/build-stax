const Notification = require('../models/Notification');
const SystemNotification = require('../models/SystemNotification');
const User = require('../models/User'); // Assuming User model exists
const sendEmail = require('../utils/emailService');
const { Readable } = require('stream');
const csv = require('csv-parser');


// @desc    Send a notification (Internal Helper)
// @param   recipientId: User ID to send to
// @param   title: Notification Title (used for Email Subject)
// @param   message: Notification Body
// @param   type: 'MEETING_REMINDER', 'SYSTEM', 'PROJECT_UPDATE', 'PAYMENT', 'MESSAGE', 'DOCUMENT'
// @param   relatedId: Optional ID of related entity
const sendNotification = async (recipientId, title, message, type, relatedId = null) => {
    try {
        // 1. Create In-App Notification
        await Notification.create({
            user: recipientId,
            title, // Added title
            message,
            type,
            relatedId
        });

        // 2. Send Email
        const user = await User.findById(recipientId);
        if (user && user.email) {
            const emailSubject = `BuildStax Notification: ${title}`;
            const emailBody = `Hi ${user.name},\n\n${message}\n\nCheck your dashboard for more details.`;
            await sendEmail(user.email, emailSubject, emailBody);
        }

    } catch (error) {
        console.error("Error sending notification:", error);
    }
};

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);
        res.json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get ALL notifications (Admin)
// @route   GET /api/notifications/all
// @access  Private/Admin
const getAllNotifications = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const count = await SystemNotification.countDocuments();
        const notifications = await SystemNotification.find({})
            .populate('adminUser', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            notifications,
            page,
            pages: Math.ceil(count / limit),
            total: count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private/Admin
const deleteNotification = async (req, res) => {
    try {
        // Check if it's a system notification
        const systemNotification = await SystemNotification.findById(req.params.id);

        if (systemNotification) {
            // Delete system notification and all child notifications
            await SystemNotification.findByIdAndDelete(req.params.id);
            await Notification.deleteMany({ systemNotificationId: req.params.id });
            return res.json({ message: 'System notification and all recipient copies removed' });
        }

        // Fallback: Check if it's a single user notification
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        await notification.deleteOne();
        res.json({ message: 'Notification removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update notification
// @route   PUT /api/notifications/:id
// @access  Private/Admin
const updateNotification = async (req, res) => {
    try {
        const { title, message, type } = req.body;
        // Check if it's a system notification
        const systemNotification = await SystemNotification.findById(req.params.id);

        if (systemNotification) {
            // Update system notification
            systemNotification.title = title || systemNotification.title;
            systemNotification.message = message || systemNotification.message;
            systemNotification.type = type || systemNotification.type;
            const updatedSystem = await systemNotification.save();

            // Update all linked child notifications
            await Notification.updateMany(
                { systemNotificationId: req.params.id },
                {
                    $set: {
                        title: title || systemNotification.title,
                        message: message || systemNotification.message,
                        type: type || systemNotification.type
                    }
                }
            );

            return res.json(updatedSystem);
        }

        // Fallback: Single notification update
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        notification.title = title || notification.title;
        notification.message = message || notification.message;
        notification.type = type || notification.type;

        const updatedNotification = await notification.save();
        res.json(updatedNotification);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markRead = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        // Ensure user owns notification
        if (notification.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        notification.isRead = true;
        await notification.save();

        res.json(notification);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Mark all as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { user: req.user._id, isRead: false },
            { $set: { isRead: true } }
        );
        res.json({ message: 'All marked as read' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Broadcast notification to all users or specific group
// @route   POST /api/notifications/broadcast
// @access  Private/Admin
const broadcastNotification = async (req, res) => {
    const { title, message, type, audience } = req.body;

    try {
        let query = {};

        // Filter users based on audience
        if (audience === 'clients') {
            query.role = 'client';
        } else if (audience === 'team') {
            query.role = { $in: ['admin', 'employee'] }; // Assuming 'employee' role exists or adjust as needed
        }
        // 'all' audience leaves query empty to select all users

        const users = await User.find(query).select('_id email name');

        if (!users.length) {
            return res.status(404).json({ message: 'No recipients found for the selected audience' });
        }

        // Send notifications
        // 1. Create System Notification (Master Record)
        const systemNotification = await SystemNotification.create({
            title,
            message,
            type,
            audience,
            adminUser: req.user._id
        });

        // 2. Create Individual User Notifications linked to Master
        const notificationPromises = users.map(user => {
            // We duplicate the sendNotification logic here to include the systemNotificationId
            // OR we update sendNotification to accept it. Let's do it inline for now or update helper.
            return Notification.create({
                user: user._id,
                title,
                message,
                type: type || 'SYSTEM',
                systemNotificationId: systemNotification._id
            });
            // Note: Email sending is separate, let's keep it simple for now or create another loop
        });

        await Promise.all(notificationPromises);

        // Optional: Send Emails asynchronously (fire and forget or await)
        users.forEach(user => {
            if (user.email) {
                const emailSubject = `BuildStax Notification: ${title}`;
                const emailBody = `Hi ${user.name},\n\n${message}\n\nCheck your dashboard for more details.`;
                sendEmail(user.email, emailSubject, emailBody).catch(err => console.error("Email failed", err));
            }
        });

        res.json({
            message: `Notification broadcasted to ${users.length} users`,
            count: users.length,
            systemNotification
        });

    } catch (error) {
        console.error("Broadcast Error:", error);
        res.status(500).json({ message: 'Server error during broadcast' });
    }
};

// @desc    Send cold emails from CSV
// @route   POST /api/notifications/csv-campaign
// @access  Private/Admin
const sendCsvCampaign = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No CSV file uploaded' });
    }

    const { subject, message } = req.body;

    if (!subject || !message) {
        return res.status(400).json({ message: 'Subject and message are required' });
    }

    const results = [];
    let successCount = 0;
    let failureCount = 0;

    try {
        const stream = Readable.from(req.file.buffer);

        stream
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', async () => {
                // Process each row
                const emailPromises = results.map(async (row) => {
                    const name = row.name || row.Name || 'There';
                    const email = row.email || row.Email;

                    if (!email) {
                        failureCount++;
                        return;
                    }

                    // Personalize message
                    const personalizedMessage = message.replace(/{{name}}/g, name);

                    try {
                        await sendEmail(email, subject, personalizedMessage);
                        successCount++;
                    } catch (err) {
                        console.error(`Failed to send to ${email}:`, err);
                        failureCount++;
                    }
                });

                await Promise.all(emailPromises);

                res.json({
                    message: `Campaign finished. Sent: ${successCount}, Failed: ${failureCount}`,
                    successCount,
                    failureCount
                });
            });

    } catch (error) {
        console.error("CSV Campaign Error:", error);
        res.status(500).json({ message: 'Server error processing CSV' });
    }
};

module.exports = {
    sendNotification,
    getNotifications,
    getAllNotifications,
    deleteNotification,
    updateNotification,
    markRead,
    markAllRead,
    broadcastNotification,
    sendCsvCampaign
};

