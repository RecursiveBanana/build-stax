const Testimonial = require('../models/Testimonial');

// @desc    Get all testimonials (Public - only published)
// @route   GET /api/testimonials
// @access  Public
const getTestimonials = async (req, res) => {
    try {
        const testimonials = await Testimonial.find({ isPublished: true }).sort({ createdAt: -1 });
        res.json(testimonials);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all testimonials (Admin - all)
// @route   GET /api/testimonials/admin/all
// @access  Private/Admin
const getAllTestimonialsAudio = async (req, res) => {
    try {
        const testimonials = await Testimonial.find({}).sort({ createdAt: -1 });
        res.json(testimonials);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a testimonial
// @route   POST /api/testimonials
// @access  Private/Admin
const createTestimonial = async (req, res) => {
    try {
        const { name, role, company, content, rating, image, isPublished } = req.body;

        const testimonial = new Testimonial({
            name,
            role,
            company,
            content,
            rating,
            image,
            isPublished
        });

        const createdTestimonial = await testimonial.save();
        res.status(201).json(createdTestimonial);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update a testimonial
// @route   PUT /api/testimonials/:id
// @access  Private/Admin
const updateTestimonial = async (req, res) => {
    try {
        const { name, role, company, content, rating, image, isPublished } = req.body;

        const testimonial = await Testimonial.findById(req.params.id);

        if (testimonial) {
            testimonial.name = name !== undefined ? name : testimonial.name;
            testimonial.role = role !== undefined ? role : testimonial.role;
            testimonial.company = company !== undefined ? company : testimonial.company;
            testimonial.content = content !== undefined ? content : testimonial.content;
            testimonial.rating = rating !== undefined ? rating : testimonial.rating;
            testimonial.image = image !== undefined ? image : testimonial.image;
            testimonial.isPublished = isPublished !== undefined ? isPublished : testimonial.isPublished;

            const updatedTestimonial = await testimonial.save();
            res.json(updatedTestimonial);
        } else {
            res.status(404).json({ message: 'Testimonial not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private/Admin
const deleteTestimonial = async (req, res) => {
    try {
        const testimonial = await Testimonial.findById(req.params.id);

        if (testimonial) {
            await testimonial.deleteOne();
            res.json({ message: 'Testimonial removed' });
        } else {
            res.status(404).json({ message: 'Testimonial not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    getTestimonials,
    getAllTestimonialsAudio,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial
};
