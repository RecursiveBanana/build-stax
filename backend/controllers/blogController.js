const Blog = require('../models/Blog');
const slugify = require('slugify');

// Create a new blog
const createBlog = async (req, res) => {
    try {
        const { title, content, excerpt, coverImage, tags, isPublished } = req.body;

        // Generate unique slug
        let slug = slugify(title, { lower: true, strict: true });
        let slugExists = await Blog.findOne({ slug });
        if (slugExists) {
            slug = `${slug}-${Date.now()}`;
        }

        const blog = new Blog({
            title,
            slug,
            content,
            excerpt,
            coverImage,
            tags,
            isPublished,
            publishedAt: isPublished ? Date.now() : null,
            author: 'Admin'
        });

        const savedBlog = await blog.save();
        res.status(201).json(savedBlog);
    } catch (error) {
        res.status(500).json({ message: 'Error creating blog', error: error.message });
    }
};

// Get all published blogs (Public)
const getPublicBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ isPublished: true })
            .sort({ publishedAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching blogs', error: error.message });
    }
};

// Get all blogs (Admin)
const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching blogs', error: error.message });
    }
};

// Get single blog by slug (Public)
const getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug, isPublished: true });
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }
        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching blog', error: error.message });
    }
};

// Update blog
const updateBlog = async (req, res) => {
    try {
        const { title, content, excerpt, coverImage, tags, isPublished } = req.body;
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Update fields
        blog.title = title || blog.title;
        blog.content = content || blog.content;
        blog.excerpt = excerpt || blog.excerpt;
        blog.coverImage = coverImage || blog.coverImage;
        blog.tags = tags || blog.tags;

        // Handle slug update if title changed? - Usually better to keep slug stable or handle carefully. 
        // For now, we won''t re-slugify on title change to preserve SEO URLs, unless explicitly requested.

        if (typeof isPublished !== 'undefined') {
            if (isPublished && !blog.isPublished) {
                blog.publishedAt = Date.now();
            }
            blog.isPublished = isPublished;
        }

        const updatedBlog = await blog.save();
        res.status(200).json(updatedBlog);
    } catch (error) {
        res.status(500).json({ message: 'Error updating blog', error: error.message });
    }
};

// Delete blog
const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndDelete(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }
        res.status(200).json({ message: 'Blog deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting blog', error: error.message });
    }
};

module.exports = {
    createBlog,
    getPublicBlogs,
    getAllBlogs,
    getBlogBySlug,
    updateBlog,
    deleteBlog
};
