const User = require('../models/User');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Task = require('../models/Task');
const Research = require('../models/Research');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const Chat = require('../models/Chat');
const sendEmail = require('../utils/sendEmail');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;

            user.company = req.body.company || user.company;
            user.phone = req.body.phone || user.phone;

            // Allow updating avatar if provided
            if (req.body.avatar) {
                user.avatar = req.body.avatar;
            }

            // If password was handled, it would be here.

            const updatedUser = await user.save();

            // Send Confirmation Email
            try {
                await sendEmail({
                    email: updatedUser.email,
                    subject: 'Profile Updated - BuildStax',
                    message: `Hello ${updatedUser.name},\n\nYour profile details have been successfully updated.\n\nIf you did not make this change, please contact support immediately.\n\nBest regards,\nBuildStax Team`
                });
            } catch (emailError) {
                console.error("Email send failed:", emailError);
            }

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                avatar: updatedUser.avatar,
                company: updatedUser.company,
                phone: updatedUser.phone,
                token: req.body.token, // Optional: return new token if needed
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    updateUserProfile,
    getAdmins: async (req, res) => {
        try {
            const admins = await User.find({ role: 'admin' }).sort({ updatedAt: -1 }).select('-password');
            res.json(admins);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    getUserProfile: async (req, res) => {
        try {
            const user = await User.findById(req.user.id).select('-password');
            if (user) {
                res.json(user);
            } else {
                res.status(404).json({ message: 'User not found' });
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    updateBankDetails: async (req, res) => {
        try {
            const user = await User.findById(req.user.id);
            if (user) {
                // Merge existing details with new ones
                user.bankDetails = {
                    ...user.bankDetails,
                    ...req.body.bankDetails
                };

                // Explicitly check for upiId if passed separately or ensure it's in bankDetails
                if (req.body.bankDetails && req.body.bankDetails.upiId) {
                    user.bankDetails.upiId = req.body.bankDetails.upiId;
                }

                const updatedUser = await user.save();
                res.json(updatedUser);
            } else {
                res.status(404).json({ message: 'User not found' });
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    updateBankDetailsQr: async (req, res) => {
        try {
            const user = await User.findById(req.user.id);
            if (user) {
                if (req.file) {
                    // multer-s3 adds 'location' to req.file
                    user.bankDetails.qrCode = req.file.location;
                    const updatedUser = await user.save();
                    res.json(updatedUser);
                } else {
                    res.status(400).json({ message: 'No file uploaded' });
                }
            } else {
                res.status(404).json({ message: 'User not found' });
            }
        } catch (error) {
            console.error("QR Upload Error:", error);
            res.status(500).json({ message: 'Server error' });
        }
    },
    deleteUser: async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            if (!user) return res.status(404).json({ message: 'User not found' });

            // 1. Find all projects by this user
            const projects = await Project.find({ client: user._id });
            const projectIds = projects.map(p => p._id);

            // 2. Cascade Delete Project Data
            if (projectIds.length > 0) {
                // Invoices linked to these projects
                const projectInvoices = await Invoice.find({ project: { $in: projectIds } });
                const projectInvoiceIds = projectInvoices.map(inv => inv._id);

                await Payment.deleteMany({ invoice: { $in: projectInvoiceIds } });
                await Invoice.deleteMany({ project: { $in: projectIds } });
                await Task.deleteMany({ project: { $in: projectIds } });
                await Research.deleteMany({ project: { $in: projectIds } });
                await ActivityLog.deleteMany({ entity: 'Project', entityId: { $in: projectIds } });
                await Project.deleteMany({ _id: { $in: projectIds } });
            }

            // 3. Delete Direct User Data
            await Payment.deleteMany({ client: user._id });
            await Invoice.deleteMany({ client: user._id });
            await Research.deleteMany({ client: user._id });
            await Notification.deleteMany({ user: user._id });
            await ActivityLog.deleteMany({ user: user._id });

            // 4. Remove User from Chats
            await Chat.updateMany(
                { users: user._id },
                { $pull: { users: user._id } }
            );

            // 5. Delete the User
            await user.deleteOne();

            res.json({ message: 'User and all associated data deleted successfully' });
        } catch (error) {
            console.error("Delete User Error:", error);
            res.status(500).json({ message: error.message });
        }
    }
};
