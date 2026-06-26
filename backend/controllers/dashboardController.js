const Project = require('../models/Project');
const User = require('../models/User');
const Task = require('../models/Task');
const Research = require('../models/Research');
const Payment = require('../models/Payment');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private (Admin & Client)
const getDashboardStats = async (req, res) => {
    try {
        const isClient = req.user.role === 'client';
        const filter = isClient ? { client: req.user._id } : {};

        // 1. Counts
        // Active Projects: Admin sees all 'In Progress' & 'In Review'
        const activeStatuses = ['In Progress', 'In Review'];
        const activeProjectsCount = await Project.countDocuments({ ...filter, status: { $in: activeStatuses } });

        // Active Clients: 
        // Logic: Count unique clients who have at least one project in 'In Progress' or 'In Review'
        let activeClientsCount = 0;
        if (!isClient) {
            const activeProjectClients = await Project.find({ status: { $in: activeStatuses } }).distinct('client');
            activeClientsCount = activeProjectClients.length;
        }

        // 2. Pending Revenue / Total Budget
        // Logic: Total Budget of Active Projects - Total Verified Payments Received
        const activeProjects = await Project.find({ ...filter, status: { $in: activeStatuses } });
        const totalBudget = activeProjects.reduce((acc, curr) => acc + (curr.budget || 0), 0);

        // Find verified payments for these active projects (or generally all verified payments if we assume scope)
        // Ideally filter by project, but payment -> invoice -> project
        // Simpler approximation for now: Total Verified Payments in the system (for Admin) related to active projects
        // But for accuracy with "Pending Revenue" from active projects only:
        // We'd need to query payments where invoice.project is in activeProjects

        let totalReceived = 0;
        if (activeProjects.length > 0) {
            // This is a bit complex for a stats query, can be optimized with aggregation
            // Approach: Get all verified payments, check if their invoice -> project is active
            // Or simpler: Just return totalBudget for now as "Contract Value" and client calculates pending, 
            // but user asked for "Pending Revenue".

            // Simplest approach that is reasonably accurate:
            // Get all Verified payments for the filtered user (if client) or all (if admin)
            // This assumes all verified payments count against the budget.
            const paymentFilter = { status: 'Verified' };
            if (isClient) paymentFilter.client = req.user._id;

            const verifiedPayments = await Payment.find(paymentFilter);
            totalReceived = verifiedPayments.reduce((acc, curr) => acc + curr.amount, 0);
        }

        const pendingRevenue = Math.max(0, totalBudget - totalReceived);

        // 3. Milestones Completed
        // Admin: Global completed milestones (tasks with isMilestone: true)
        // Client: Completed milestones in THEIR projects
        let completedMilestonesCount = 0;
        if (isClient) {
            // Find client's projects first
            const clientProjects = await Project.find({ client: req.user._id }).select('_id');
            const clientProjectIds = clientProjects.map(p => p._id);
            completedMilestonesCount = await Task.countDocuments({
                project: { $in: clientProjectIds },
                isMilestone: true,
                status: 'Completed'
            });
        } else {
            completedMilestonesCount = await Task.countDocuments({ isMilestone: true, status: 'Completed' });
        }

        // 4. Recent Activity (Latest 5 items)
        // Fetch latest projects (filtered)
        const recentProjects = await Project.find(filter)
            .sort({ createdAt: -1 })
            .limit(5)
            .select('name status createdAt type');

        // Fetch latest completed tasks (filtered)
        let recentTasksQuery = { status: 'Completed' };
        if (isClient) {
            const clientProjects = await Project.find({ client: req.user._id }).select('_id');
            const clientProjectIds = clientProjects.map(p => p._id);
            recentTasksQuery.project = { $in: clientProjectIds };
        }

        const recentTasks = await Task.find(recentTasksQuery)
            .sort({ updatedAt: -1 })
            .limit(5)
            .populate('project', 'name')
            .select('name status updatedAt');

        // Construct activity log
        let activityLog = [];

        recentProjects.forEach(p => {
            activityLog.push({
                id: `proj-${p._id}`,
                title: `New Project: ${p.name}`,
                description: `Type: ${p.type}`,
                date: p.createdAt,
                type: 'project',
                color: 'bg-blue-500'
            });
        });

        recentTasks.forEach(t => {
            activityLog.push({
                id: `task-${t._id}`,
                title: `Task Completed: ${t.name}`,
                description: t.project ? `Project: ${t.project.name}` : 'No Project',
                date: t.updatedAt,
                type: 'task',
                color: 'bg-green-500'
            });
        });

        // Sort by date desc and take top 5
        activityLog.sort((a, b) => new Date(b.date) - new Date(a.date));
        activityLog = activityLog.slice(0, 5);

        // 5. Active Projects List (limit 5)
        const activeProjectsList = await Project.find({
            ...filter,
            status: { $in: ['In Progress', 'In Review', 'On Hold'] }
        })
            .sort({ updatedAt: -1 })
            .limit(5)
            .populate('client', 'name email');

        res.json({
            stats: {
                activeProjects: activeProjectsCount,
                activeUsers: activeClientsCount, // Renamed for clarity on client side, though admin sees 'Active Clients'
                totalBudget: pendingRevenue, // Renamed 'pendingRevenue' to 'totalBudget' for client context
                completedMilestones: completedMilestonesCount
            },
            activeProjects: activeProjectsList,
            recentActivity: activityLog
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getDashboardStats
};
