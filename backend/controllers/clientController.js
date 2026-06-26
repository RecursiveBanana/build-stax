const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @desc    Create a new client
// @route   POST /api/clients
// @access  Admin
const createClient = async (req, res) => {
    try {
        const { name, email, company, phone, status } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: 'Name and email are required' });
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const client = await User.create({
            name,
            email,
            company,
            phone,
            role: 'client',
            status: status || 'Active',
        });

        if (client) {
            // Send Welcome Email
            try {
                const message = `
                    <h3>Hello ${client.name},</h3>
                    <p>Welcome to BuildStax! Your account has been created by the administrator.</p>
                    <p>You can login using your email: ${client.email}</p>
                    <p>Please contact the admin to set up your access or wait for the OTP login instructions.</p>
                    <p>Best regards,<br>BuildStax Team</p>
                `;

                await sendEmail({
                    email: client.email,
                    subject: 'Welcome to BuildStax',
                    message: `Welcome to BuildStax! Your account has been created.`, // Plain text fallback logic in sendEmail might need check, but assuming it handles html or just text. 
                    // Wait, sendEmail.js uses 'text: options.message', so it sends plain text. 
                    // Let's stick to plain text or update sendEmail for HTML. 
                    // For now, I'll provide a nice plain text message.
                    message: `Hello ${client.name},\n\nWelcome to BuildStax! Your account has been created by the administrator.\n\nYou can login using your email: ${client.email}\n\nBest regards,\nBuildStax Team`
                });
            } catch (emailError) {
                console.error("Email send failed:", emailError);
                // Don't fail the request if email fails, just log it.
            }

            res.status(201).json({
                _id: client._id,
                name: client.name,
                email: client.email,
                company: client.company,
                role: client.role,
                status: client.status,
            });
        } else {
            res.status(400).json({ message: 'Invalid client data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all clients or search
// @route   GET /api/clients?search=keyword
// @access  Admin
const getClients = async (req, res) => {
    try {
        const keyword = req.query.search
            ? {
                $or: [
                    { name: { $regex: req.query.search, $options: 'i' } },
                    { email: { $regex: req.query.search, $options: 'i' } },
                    { company: { $regex: req.query.search, $options: 'i' } },
                    { phone: { $regex: req.query.search, $options: 'i' } },
                ],
            }
            : {};

        const clients = await User.find({ role: 'client', ...keyword }).select('-otp -otpExpires');
        res.json(clients);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update client details
// @route   PUT /api/clients/:id
// @access  Admin
const updateClient = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.company = req.body.company || user.company;
            user.phone = req.body.phone || user.phone;
            user.status = req.body.status || user.status;

            const updatedUser = await user.save();

            // Send Update Notification Email
            try {
                await sendEmail({
                    email: updatedUser.email,
                    subject: 'Account Details Updated - BuildStax',
                    message: `Hello ${updatedUser.name},\n\nYour account details have been updated by the administrator.\n\nNew Details:\nName: ${updatedUser.name}\nEmail: ${updatedUser.email}\nCompany: ${updatedUser.company || 'N/A'}\nPhone: ${updatedUser.phone || 'N/A'}\nStatus: ${updatedUser.status}\n\nIf you have any questions, please contact support.\n\nBest regards,\nBuildStax Team`
                });
            } catch (emailError) {
                console.error("Email send failed:", emailError);
            }

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                company: updatedUser.company,
                phone: updatedUser.phone,
                role: updatedUser.role,
                status: updatedUser.status,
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
    createClient,
    getClients,
    updateClient,
};
