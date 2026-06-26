const mongoose = require('mongoose');

const taskSchema = mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Project',
    },
    // If it's a subtask, it belongs to a milestone
    milestone: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
        default: null,
    },
    name: {
        type: String,
        required: true,
    },
    isMilestone: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed'],
        default: 'Pending',
    },
    dueDate: {
        type: Date,
    },
    assignee: {
        type: String, // Can be a name or ObjectId if we link to users later
        default: '',
    },
    assigneeInitials: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
