const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        required: true,
        enum: ['Development', 'Research', 'Design', 'Consulting'],
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: ['In Progress', 'In Review', 'Delivered', 'On Hold', 'Completed'],
        default: 'In Progress',
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    nextStep: {
        type: String,
        default: 'Not defined'
    },
    manager: {
        type: String,
        required: true,
    },
    deadline: {
        type: Date,
        required: true,
    },
    implementationPlan: {
        type: String,
        default: '',
        // Markdown content for the backend implementation plan
    },
    budget: {
        type: Number,
        default: 0
    },
    technologies: [{
        type: String
    }],
    description: {
        type: String,
    },
    meetings: [{
        topic: { type: String, required: true },
        date: { type: Date, required: true },
        time: { type: String, required: true },
        link: { type: String },
        status: {
            type: String,
            enum: ['Upcoming', 'Rescheduled', 'Completed'],
            default: 'Upcoming'
        },
        notes: { type: String },
        reminderSent24h: { type: Boolean, default: false },
        reminderSent1h: { type: Boolean, default: false }
    }],
    documents: [{
        name: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String, required: true },
        size: { type: String },
        uploadedBy: { type: String },
        uploadedAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
