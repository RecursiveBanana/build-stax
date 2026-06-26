const express = require('express');
const {
    createBlog,
    getPublicBlogs,
    getAllBlogs,
    getBlogBySlug,
    updateBlog,
    deleteBlog
} = require('../controllers/blogController');
const { protect, admin } = require('../middleware/authMiddleware'); // Assuming these exist

const router = express.Router();

// Public Routes
router.get('/', getPublicBlogs);
router.get('/:slug', getBlogBySlug);

// Admin Routes (Protected)
router.get('/admin/all', protect, admin, getAllBlogs);
router.post('/', protect, admin, createBlog);
router.put('/:id', protect, admin, updateBlog);
router.delete('/:id', protect, admin, deleteBlog);

module.exports = router;
