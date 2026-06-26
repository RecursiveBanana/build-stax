const Research = require('../models/Research');
const Project = require('../models/Project');
const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

// Default stages for a new research paper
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

// @desc    Create a new research project
// @route   POST /api/research
// @access  Admin
const createResearch = async (req, res) => {
    try {
        const { title, client, deadline, status, plagiarismScore } = req.body;

        // Initialize stages
        const stages = DEFAULT_STAGES.map((name, index) => ({
            name,
            status: index === 0 ? 'current' : 'pending' // Start with first stage current
        }));

        const research = await Research.create({
            title,
            client,
            deadline,
            status: status || 'In Progress',
            plagiarismScore,
            progress: 0,
            stages
        });

        res.status(201).json(research);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all research projects
// @route   GET /api/research
// @access  Admin
const getAllResearch = async (req, res) => {
    try {
        // Find and populate client name
        const researches = await Research.find({}).populate('client', 'name email').sort({ createdAt: -1 });
        res.json(researches);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update research project
// @route   PUT /api/research/:id
// @access  Admin
const updateResearch = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            research.title = req.body.title || research.title;
            research.client = req.body.client || research.client;
            research.status = req.body.status || research.status;
            research.deadline = req.body.deadline || research.deadline;
            research.plagiarismScore = req.body.plagiarismScore !== undefined ? req.body.plagiarismScore : research.plagiarismScore;

            if (req.body.progress !== undefined) {
                research.progress = req.body.progress;
            }

            if (req.body.stages) {
                research.stages = req.body.stages;
            }

            const updatedResearch = await research.save();
            res.json(updatedResearch);
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete research project
// @route   DELETE /api/research/:id
// @access  Admin
const deleteResearch = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            await research.deleteOne();
            res.json({ message: 'Research project removed' });
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update stage status
// @route   PUT /api/research/:id/stage
// @access  Admin
const updateResearchStage = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            const { stageName, status } = req.body;

            const stageIndex = research.stages.findIndex(s => s.name === stageName);
            if (stageIndex !== -1) {
                research.stages[stageIndex].status = status;

                // Calculate Progress
                const totalStages = research.stages.length;
                const completedStages = research.stages.filter(s => s.status === 'completed').length;
                const progress = totalStages === 0 ? 0 : Math.round((completedStages / totalStages) * 100);

                research.progress = progress;

                await research.save();

                // SYNC WTH PROJECT
                if (research.project) {
                    const project = await Project.findById(research.project);
                    if (project) {
                        project.progress = progress;
                        // Optional: Sync status if fully complete
                        if (progress === 100) {
                            project.status = 'Completed';
                        } else if (progress > 0 && project.status === 'Not Started') {
                            project.status = 'In Progress';
                        }
                        await project.save();
                    }
                }

                res.json(research);
            } else {
                res.status(404).json({ message: 'Stage not found' });
            }
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add document
// @route   POST /api/research/:id/documents
// @access  Admin
const addResearchDocument = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            const { name, url, type } = req.body;

            research.documents.push({ name, url, type });
            await research.save();

            // SYNC: Add to Project if linked
            if (research.project) {
                const project = await Project.findById(research.project);
                if (project) {
                    project.documents.push({
                        name,
                        url,
                        type: type || 'file',
                        size: 'Unknown', // Research doesn't store size currently
                        uploadedBy: 'Admin (Research)',
                        uploadedAt: new Date()
                    });
                    await project.save();
                }
            }

            res.json(research);
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete document
// @route   DELETE /api/research/:id/documents/:docId
// @access  Admin
const deleteResearchDocument = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            const docToDelete = research.documents.id(req.params.docId);

            if (!docToDelete) {
                return res.status(404).json({ message: 'Document not found' });
            }

            // Delete from S3
            if (docToDelete.url) {
                try {
                    const urlObj = new URL(docToDelete.url);
                    const key = urlObj.pathname.substring(1);
                    await s3.send(new DeleteObjectCommand({
                        Bucket: process.env.AWS_BUCKET_NAME,
                        Key: key
                    }));
                } catch (err) {
                    console.error("S3 Delete Error (Research):", err);
                }
            }

            // Sync: Remove from Project
            if (research.project) {
                const project = await Project.findById(research.project);
                if (project) {
                    // Try to find matching document by URL
                    const projectDoc = project.documents.find(d => d.url === docToDelete.url);
                    if (projectDoc) {
                        project.documents.pull(projectDoc._id);
                        await project.save();
                    }
                }
            }

            research.documents.pull(req.params.docId);
            await research.save();
            res.json(research);
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get research project by Project ID
// @route   GET /api/research/project/:projectId
// @access  Private
const getResearchByProjectId = async (req, res) => {
    try {
        const research = await Research.findOne({ project: req.params.projectId });
        if (research) {
            res.json(research);
        } else {
            res.status(404).json({ message: 'Research project not found for this project ID' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add a new stage
// @route   POST /api/research/:id/stages
// @access  Admin
const addResearchStage = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            const { name } = req.body;

            research.stages.push({
                name,
                status: 'pending'
            });

            // Recalculate progress just in case, though adding a pending one usually decreases percentage if it was 100%
            // But let's keep it simple or do full calc.
            const totalStages = research.stages.length;
            const completedStages = research.stages.filter(s => s.status === 'completed').length;
            research.progress = totalStages === 0 ? 0 : Math.round((completedStages / totalStages) * 100);

            await research.save();
            res.status(201).json(research);
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update stage details (name/status) by ID
// @route   PUT /api/research/:id/stages/:stageId
// @access  Admin
const updateResearchStageDetails = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            const { name, status } = req.body;
            const stage = research.stages.id(req.params.stageId);

            if (stage) {
                if (name) stage.name = name;
                if (status) stage.status = status;

                // Calculate Progress
                const totalStages = research.stages.length;
                const completedStages = research.stages.filter(s => s.status === 'completed').length;
                const progress = totalStages === 0 ? 0 : Math.round((completedStages / totalStages) * 100);

                research.progress = progress;

                await research.save();

                // SYNC WTH PROJECT (if needed, copying logic from updateResearchStage)
                if (research.project) {
                    const project = await Project.findById(research.project);
                    if (project) {
                        project.progress = progress;
                        if (progress === 100) {
                            project.status = 'Completed';
                        } else if (progress > 0 && project.status === 'Not Started') {
                            project.status = 'In Progress';
                        }
                        await project.save();
                    }
                }

                res.json(research);
            } else {
                res.status(404).json({ message: 'Stage not found' });
            }
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a stage
// @route   DELETE /api/research/:id/stages/:stageId
// @access  Admin
const deleteResearchStage = async (req, res) => {
    try {
        const research = await Research.findById(req.params.id);

        if (research) {
            research.stages.pull(req.params.stageId);

            // Calculate Progress
            const totalStages = research.stages.length;
            const completedStages = research.stages.filter(s => s.status === 'completed').length;
            const progress = totalStages === 0 ? 0 : Math.round((completedStages / totalStages) * 100);

            research.progress = progress;

            await research.save();

            // SYNC WTH PROJECT
            if (research.project) {
                const project = await Project.findById(research.project);
                if (project) {
                    project.progress = progress;
                    if (progress === 100) {
                        project.status = 'Completed';
                    } else if (progress > 0 && project.status === 'Not Started') {
                        project.status = 'In Progress';
                    }
                    await project.save();
                }
            }

            res.json(research);
        } else {
            res.status(404).json({ message: 'Research project not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createResearch,
    getAllResearch,
    updateResearch,
    deleteResearch,
    updateResearchStage,
    addResearchDocument,
    deleteResearchDocument,
    getResearchByProjectId,
    addResearchStage,
    updateResearchStageDetails,
    deleteResearchStage
};
