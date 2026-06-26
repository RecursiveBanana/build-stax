const Inquiry = require('../models/Inquiry');
const sendEmail = require('../utils/sendEmail');

// @desc    Create a new inquiry (Public)
// @route   POST /api/inquiries
// @access  Public
const createInquiry = async (req, res) => {
    try {
        const { name, email, projectType, description } = req.body;

        if (!name || !email || !projectType || !description) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const inquiry = await Inquiry.create({
            name,
            email,
            projectType,
            description
        });

        // Send Email to Admin
        try {
            const adminEmail = process.env.ADMIN_EMAIL || 'admin@buildstax.com'; // Fallback or env var
            await sendEmail({
                email: adminEmail,
                subject: `New Project Inquiry: ${projectType} from ${name}`,
                message: `You have received a new inquiry on BuildStax.\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType}\n\nDescription:\n${description}\n\nLogin to Admin Dashboard to view more details.`
            });
        } catch (emailError) {
            console.error("Failed to send admin notification email:", emailError);
            // Don't fail the request
        }

        res.status(201).json(inquiry);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all inquiries
// @route   GET /api/inquiries
// @access  Admin
const getInquiries = async (req, res) => {
    try {
        const inquiries = await Inquiry.find().sort({ createdAt: -1 });
        res.status(200).json(inquiries);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update inquiry status
// @route   PUT /api/inquiries/:id/status
// @access  Admin
const updateInquiryStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const inquiry = await Inquiry.findById(req.params.id);

        if (!inquiry) {
            return res.status(404).json({ message: 'Inquiry not found' });
        }

        inquiry.status = status;
        const updatedInquiry = await inquiry.save();
        res.status(200).json(updatedInquiry);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete inquiry
// @route   DELETE /api/inquiries/:id
// @access  Admin
const deleteInquiry = async (req, res) => {
    try {
        const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
        if (!inquiry) {
            return res.status(404).json({ message: 'Inquiry not found' });
        }
        res.status(200).json({ message: 'Inquiry deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createInquiry,
    getInquiries,
    updateInquiryStatus,
    deleteInquiry
};
