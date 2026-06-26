const express = require('express');
const router = express.Router();
const {
    getTestimonials,
    getAllTestimonialsAudio,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial
} = require('../controllers/testimonialController');
const { protect, admin } = require('../middleware/authMiddleware'); // Assuming these middlewares exist based on other controllers

router.route('/').get(getTestimonials).post(protect, admin, createTestimonial);
router.route('/admin/all').get(protect, admin, getAllTestimonialsAudio);
router.route('/:id').put(protect, admin, updateTestimonial).delete(protect, admin, deleteTestimonial);

module.exports = router;
