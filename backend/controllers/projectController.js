const Project = require('../models/Project');
const User = require('../models/User');
const Research = require('../models/Research');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { logActivity } = require('./activityController');
const sendEmail = require('../utils/emailService');

const DEFAULT_STAGES = [
    "Topic Selection",
    "Literature Review",
    "Methodology",
    "Data Collection",
    "Analysis",
    "Draft Writing",
    "Peer Review",
    "Final Submission"
];

// Create new project
exports.createProject = async (req, res) => {
    try {
        const project = new Project(req.body);
        await project.save();

        // If 'Research' type, create a corresponding Research entry
        if (project.type === 'Research') {
            const stages = DEFAULT_STAGES.map((name, index) => ({
                name,
                status: index === 0 ? 'current' : 'pending' // Start with first stage current
            }));

            await Research.create({
                title: project.name,
                client: project.client,
                status: 'In Progress',
                deadline: project.deadline,
                progress: 0,
                stages,
                project: project._id
            });
        }

        // LOG ACTIVITY
        // Assuming req.user is set by auth middleware
        if (req.user) {
            await logActivity(req.user.id, 'CREATED_PROJECT', 'Project', project._id, `Created project: ${project.name}`);
        }

        res.status(201).json(project);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all projects
exports.getAllProjects = async (req, res) => {
    try {
        let query = {};

        // If user is NOT admin, restrict to their own projects
        if (req.user && req.user.role !== 'admin') {
            query.client = req.user._id;
        }

        const projects = await Project.find(query)
            .populate('client', 'name email company avatar')
            .sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single project
exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('client', 'name email company avatar');
        if (!project) return res.status(404).json({ message: 'Project not found' });
        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update project
exports.updateProject = async (req, res) => {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        ).populate('client', 'name email company avatar');

        if (!project) return res.status(404).json({ message: 'Project not found' });

        // Send Email Notification
        if (project.client && project.client.email) {
            try {
                await sendEmail(
                    project.client.email,
                    `Project Update: ${project.name}`,
                    `Your project "${project.name}" has been updated. Log in to view the latest status.`,
                    `<h2>Project Updated</h2>
                     <p>Hello ${project.client.name.split(' ')[0]},</p>
                     <p>There have been updates to your project <strong>${project.name}</strong>.</p>
                     <p>Please log in to your dashboard to view the changes.</p>
                     <a href="https://buildstax.com/dashboard/projects/${project._id}" class="button">View Project</a>`
                );
            } catch (emailError) {
                console.error("Failed to send update email:", emailError);
            }
        }

        res.json(project);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete project
exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        // 1. Delete Invoices & Linked Payments
        const invoices = await Invoice.find({ project: project._id });
        const invoiceIds = invoices.map(inv => inv._id);
        if (invoiceIds.length > 0) {
            await Payment.deleteMany({ invoice: { $in: invoiceIds } });
            await Invoice.deleteMany({ project: project._id });
        }

        // 2. Delete Tasks
        await Task.deleteMany({ project: project._id });

        // 3. Delete Research (if linked)
        await Research.deleteMany({ project: project._id });

        // 4. Delete Activity Logs (Entity = Project)
        await ActivityLog.deleteMany({ entity: 'Project', entityId: project._id });

        // 5. Delete the Project itself
        await project.deleteOne();

        res.json({ message: 'Project and all associated data (invoices, payments, tasks, research) deleted successfully' });
    } catch (error) {
        console.error("Delete Project Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// Add Meeting
exports.addMeeting = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        project.meetings.push(req.body);
        await project.save();

        // Notification Logic
        const { sendNotification } = require('./notificationController');
        if (project.client) {
            await sendNotification(
                project.client,
                'New Meeting Scheduled',
                `A new meeting "${req.body.topic}" has been scheduled for ${new Date(req.body.date).toLocaleDateString()} at ${req.body.time}.`,
                'MEETING_REMINDER',
                project._id
            );

            // Email Notification
            const client = await User.findById(project.client);
            if (client && client.email) {
                try {
                    await sendEmail(
                        client.email,
                        `New Meeting: ${req.body.topic}`,
                        `A new meeting has been scheduled regarding your project "${project.name}".`,
                        `<h2>Meeting Scheduled</h2>
                         <p>Hello ${client.name.split(' ')[0]},</p>
                         <p>A new meeting has been scheduled for your project <strong>${project.name}</strong>.</p>
                         <p><strong>Topic:</strong> ${req.body.topic}<br>
                         <strong>Date:</strong> ${new Date(req.body.date).toDateString()}<br>
                         <strong>Time:</strong> ${req.body.time}<br>
                         <strong>Link:</strong> <a href="${req.body.link}">${req.body.link || 'TBD'}</a></p>
                         <a href="https://buildstax.com/dashboard" class="button">View Dashboard</a>`
                    );
                } catch (emailError) {
                    console.error("Failed to send meeting email:", emailError);
                }
            }
        }

        res.status(201).json(project);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update Meeting
exports.updateMeeting = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const meeting = project.meetings.id(req.params.meetingId);
        if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

        Object.assign(meeting, req.body);
        await project.save();

        // Email Notification for Update
        // Need to fetch client details as project might not populate it here
        const projectWithClient = await Project.findById(project._id).populate('client');
        if (projectWithClient.client && projectWithClient.client.email) {
            try {
                await sendEmail(
                    projectWithClient.client.email,
                    `Meeting Updated: ${meeting.topic}`,
                    `The meeting "${meeting.topic}" for project "${project.name}" has been updated.`,
                    `<h2>Meeting Updated</h2>
                     <p>Hello ${projectWithClient.client.name.split(' ')[0]},</p>
                     <p>The meeting <strong>${meeting.topic}</strong> has been updated.</p>
                     <p><strong>New Details:</strong><br>
                     <strong>Date:</strong> ${new Date(meeting.date).toDateString()}<br>
                     <strong>Time:</strong> ${meeting.time}<br>
                     <strong>Link:</strong> <a href="${meeting.link}">${meeting.link || 'TBD'}</a></p>`
                );
            } catch (emailError) {
                console.error("Failed to send meeting update email:", emailError);
            }
        }

        res.json(project);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete Meeting
exports.deleteMeeting = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const meeting = project.meetings.id(req.params.meetingId);
        if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

        if (meeting.status === 'Completed') {
            return res.status(400).json({ message: 'Completed meetings cannot be deleted' });
        }

        project.meetings.pull(req.params.meetingId);
        await project.save();

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

exports.deleteDocument = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const document = project.documents.id(req.params.documentId);
        if (!document) return res.status(404).json({ message: 'Document not found' });

        // Helper to extract key from URL
        // URL format: https://bucket.s3.region.amazonaws.com/key
        // or https://s3.region.amazonaws.com/bucket/key
        const deleteFromS3 = async (url) => {
            try {
                // Determine Key
                // Assuming URL path equals Key (after host)
                // If using multer-s3 with ACL public-read, location is full URL
                const urlObj = new URL(url);
                // Key is pathname without leading slash
                const key = urlObj.pathname.substring(1);

                await s3.send(new DeleteObjectCommand({
                    Bucket: process.env.AWS_BUCKET_NAME,
                    Key: key
                }));
            } catch (err) {
                console.error("S3 Delete Error:", err);
                // We might want to verify if it failed because key not found or permission
            }
        };

        if (document.url) {
            await deleteFromS3(document.url);
        }

        // SYNC: Remove from Research if linked
        const research = await Research.findOne({ project: project._id });
        if (research) {
            // Find document by URL to ensure correct one is deleted
            const researchDoc = research.documents.find(d => d.url === document.url);
            if (researchDoc) {
                research.documents.pull(researchDoc._id);
                await research.save();
            }
        }

        project.documents.pull(req.params.documentId);
        await project.save();

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add Document (New Method for Notifications)
exports.addDocument = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        project.documents.push(req.body);
        await project.save();

        // SYNC: Add to Research if linked
        const research = await Research.findOne({ project: project._id });
        if (research) {
            research.documents.push({
                name: req.body.name,
                url: req.body.url,
                type: req.body.type
            });
            await research.save();
        }

        // Notification Logic
        const { sendNotification } = require('./notificationController');
        if (project.client) {
            await sendNotification(
                project.client,
                'New Document Uploaded',
                `A new document "${req.body.name}" has been uploaded to project "${project.name}".`,
                'PROJECT_UPDATE',
                project._id
            );

            // Email Notification
            const client = await User.findById(project.client);
            if (client && client.email) {
                try {
                    await sendEmail(
                        client.email,
                        `New Document: ${req.body.name}`,
                        `A new document "${req.body.name}" has been uploaded to your project "${project.name}".`,
                        `<h2>New Document Uploaded</h2>
                         <p>Hello ${client.name.split(' ')[0]},</p>
                         <p>A new document has been uploaded to your project <strong>${project.name}</strong>.</p>
                         <p><strong>Document:</strong> ${req.body.name}<br>
                         <strong>Type:</strong> ${req.body.type || 'File'}</p>
                         <a href="https://buildstax.com/dashboard/projects/${project._id}" class="button">View Documents</a>`
                    );
                } catch (emailError) {
                    console.error("Failed to send document email:", emailError);
                }
            }
        }

        res.status(201).json(project);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
