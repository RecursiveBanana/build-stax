const express = require('express');
const router = express.Router();
const { createTask, getProjectTasks, updateTask, deleteTask } = require('../controllers/taskController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createTask);

router.route('/project/:projectId')
    .get(protect, getProjectTasks);

router.route('/:id')
    .put(protect, admin, updateTask)
    .delete(protect, admin, deleteTask);

module.exports = router;
