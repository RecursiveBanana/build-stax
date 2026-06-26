const express = require('express');
const router = express.Router();
const { getNotifications, getAllNotifications, markRead, markAllRead, broadcastNotification, deleteNotification, updateNotification, sendCsvCampaign } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminOnly');

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.use(protect); // All routes are protected

// User Routes
router.get('/', getNotifications);
router.put('/read-all', markAllRead);
router.put('/:id/read', markRead);

// Admin Routes (move :id routes here or keep them last)
router.get('/all', adminOnly, getAllNotifications);
router.post('/broadcast', adminOnly, broadcastNotification);
router.post('/csv-campaign', adminOnly, upload.single('file'), sendCsvCampaign);

// Parameterized routes must come LAST
router.delete('/:id', adminOnly, deleteNotification);
router.put('/:id', adminOnly, updateNotification);

module.exports = router;
