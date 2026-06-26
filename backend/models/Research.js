const mongoose = require('mongoose');

const researchSchema = mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: false, // Optional, only if created via Project
    },
    status: {
        type: String,
        enum: ['In Review', 'On Hold', 'In Progress', 'Completed'],
        default: 'In Progress',
    },
    deadline: {
        type: Date,
        required: true,
    },
    plagiarismScore: {
        type: Number,
        default: null, // Null means not checked yet or not applicable
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    stages: [
        {
            name: { type: String, required: true },
            status: {
                type: String,
                enum: ['pending', 'current', 'completed'],
                default: 'pending'
            }
        }
    ],
    documents: [{
        name: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String },
        uploadedAt: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true,
});

const Research = mongoose.model('Research', researchSchema);

module.exports = Research;
