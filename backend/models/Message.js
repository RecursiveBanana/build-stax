const mongoose = require('mongoose');

const messageSchema = mongoose.Schema(
    {
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, trim: true },
        chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
        project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' }, // Added for project isolation
        readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        attachments: [
            {
                type: {
                    type: String,
                    enum: ['image', 'video', 'file'],
                    required: true
                },
                url: { type: String, required: true },
                name: { type: String }
            }
        ],
        isDeleted: { type: Boolean, default: false },
        isEdited: { type: Boolean, default: false }
    },
    {
        timestamps: true,
    }
);

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
