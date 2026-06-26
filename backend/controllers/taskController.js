const Task = require('../models/Task');
const Project = require('../models/Project'); // To ensure project exists

// @desc    Create a new task or milestone
// @route   POST /api/tasks
// @access  Admin

const updateProjectProgress = async (projectId) => {
    try {
        const totalTasks = await Task.countDocuments({ project: projectId, isMilestone: false });
        const completedTasks = await Task.countDocuments({ project: projectId, isMilestone: false, status: 'Completed' });

        const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

        await Project.findByIdAndUpdate(projectId, { progress });
    } catch (error) {
        console.error("Error updating project progress:", error);
    }
};

// Helper to update milestone status based on tasks
const { sendNotification } = require('./notificationController');

const updateMilestoneStatus = async (milestoneId) => {
    try {
        if (!milestoneId) return;

        const totalTasks = await Task.countDocuments({ milestone: milestoneId });
        // If no tasks, we don't necessarily want to force it to Completed or anything. 
        // But if tasks were deleted until 0, maybe? Let's stick to user request: "if all tasks completed".
        if (totalTasks === 0) return;

        const completedTasks = await Task.countDocuments({ milestone: milestoneId, status: 'Completed' });

        let newStatus = 'In Progress';
        if (totalTasks > 0 && totalTasks === completedTasks) {
            newStatus = 'Completed';

            // Notification Logic
            const milestone = await Task.findById(milestoneId);

            // Fix: Only send notification if it wasn't already completed
            if (milestone.status !== 'Completed') {
                const project = await Project.findById(milestone.project);
                if (project && project.client) {
                    await sendNotification(
                        project.client,
                        'Milestone Completed',
                        `Milestone "${milestone.name}" in project "${project.name}" has been completed.`,
                        'PROJECT_UPDATE',
                        project._id
                    );
                }
            }
        }

        await Task.findByIdAndUpdate(milestoneId, { status: newStatus });
    } catch (error) {
        console.error("Error updating milestone status:", error);
    }
};

// @desc    Create a new task or milestone
// @route   POST /api/tasks
// @access  Admin
const createTask = async (req, res) => {
    try {
        const { project, milestone, name, isMilestone, status, dueDate, assignee } = req.body;

        const assigneeInitials = assignee
            ? assignee.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
            : '';

        const task = await Task.create({
            project,
            milestone: milestone || null,
            name,
            isMilestone: isMilestone || false,
            status: status || 'Pending',
            dueDate,
            assignee,
            assigneeInitials
        });

        // Recalculate progress if it's a task (not just milestone)
        if (!isMilestone) {
            await updateProjectProgress(project);
            if (milestone) {
                await updateMilestoneStatus(milestone);
            }
        }

        res.status(201).json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all tasks for a specific project
// @route   GET /api/tasks/project/:projectId
// @access  Admin
const getProjectTasks = async (req, res) => {
    try {
        const projectId = req.params.projectId;

        // Fetch all items for this project
        const tasks = await Task.find({ project: projectId }).sort({ dueDate: 1 });

        // Separate milestones and standard tasks
        const milestones = tasks.filter(t => t.isMilestone);
        const subTasks = tasks.filter(t => !t.isMilestone);

        const formattedMilestones = milestones.map(m => {
            const myTasks = subTasks.filter(t => t.milestone && t.milestone.toString() === m._id.toString());
            return {
                ...m._doc,
                tasks: myTasks
            };
        });

        res.json(formattedMilestones);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Admin
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (task) {
            task.name = req.body.name || task.name;
            task.status = req.body.status || task.status;
            task.dueDate = req.body.dueDate || task.dueDate;
            task.assignee = req.body.assignee !== undefined ? req.body.assignee : task.assignee;

            if (req.body.assignee) {
                task.assigneeInitials = req.body.assignee.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            }

            const updatedTask = await task.save();

            // Recalculate progress
            if (!task.isMilestone) {
                await updateProjectProgress(task.project);
                if (task.milestone) {
                    await updateMilestoneStatus(task.milestone);
                }
            }

            res.json(updatedTask);
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Admin
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (task) {
            const projectId = task.project;
            const isMilestone = task.isMilestone;
            const milestoneId = task.milestone;

            // If it is a milestone, delete all subtasks too
            if (isMilestone) {
                await Task.deleteMany({ milestone: task._id });
            }
            await task.deleteOne();

            // Recalculate progress (if milestone deleted, subtasks gone, so count changes; if task deleted, count changes)
            await updateProjectProgress(projectId);

            if (!isMilestone && milestoneId) {
                await updateMilestoneStatus(milestoneId);
            }

            res.json({ message: 'Task removed' });
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createTask,
    getProjectTasks,
    updateTask,
    deleteTask
};

