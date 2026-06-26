const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');

const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, projectController.createProject)
    .get(protect, projectController.getAllProjects);

router.route('/:id')
    .get(protect, projectController.getProjectById)
    .put(protect, projectController.updateProject)
    .delete(protect, admin, projectController.deleteProject);

router.route('/:id/meetings')
    .post(protect, projectController.addMeeting);

router.route('/:id/meetings/:meetingId')
    .put(protect, projectController.updateMeeting)
    .delete(protect, projectController.deleteMeeting);

router.route('/:id/documents')
    .post(protect, projectController.addDocument);

router.route('/:id/documents/:documentId')
    .delete(protect, projectController.deleteDocument);

module.exports = router;
