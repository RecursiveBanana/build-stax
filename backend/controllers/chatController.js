const asyncHandler = require('express-async-handler');
const Chat = require('../models/Chat');
const User = require('../models/User');
const Message = require('../models/Message');
const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

// @desc    Access or create a one-on-one chat
// @route   POST /api/chat
// @access  Protected
const accessChat = asyncHandler(async (req, res) => {
    const { userId } = req.body;

    if (!userId) {
        console.log("UserId param not sent with request");
        return res.sendStatus(400);
    }

    // Restriction: Client can only chat with Admin. Admin can chat with anyone.
    // If requestor is client, target must be admin.
    if (req.user.role === 'client') {
        const targetUser = await User.findById(userId);
        if (!targetUser || targetUser.role !== 'admin') {
            return res.status(403).json({ message: "Clients can only chat with Admins." });
        }
    }

    var isChat = await Chat.find({
        isGroupChat: false,
        $and: [
            { users: { $elemMatch: { $eq: req.user._id } } },
            { users: { $elemMatch: { $eq: userId } } },
        ],
    })
        .populate("users", "-password")
        .populate("latestMessage");

    isChat = await User.populate(isChat, {
        path: "latestMessage.sender",
        select: "name pic email role",
    });

    if (isChat.length > 0) {
        res.send(isChat[0]);
    } else {
        var chatData = {
            chatName: "sender",
            isGroupChat: false,
            users: [req.user._id, userId],
        };

        try {
            const createdChat = await Chat.create(chatData);
            const FullChat = await Chat.findOne({ _id: createdChat._id }).populate(
                "users",
                "-password"
            );
            res.status(200).json(FullChat);
        } catch (error) {
            res.status(400);
            throw new Error(error.message);
        }
    }
});

// @desc    Fetch all chats for a user
// @route   GET /api/chat
// @access  Protected
const fetchChats = asyncHandler(async (req, res) => {
    try {
        Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate("latestMessage")
            .sort({ updatedAt: -1 })
            .then(async (results) => {
                results = await User.populate(results, {
                    path: "latestMessage.sender",
                    select: "name pic email role",
                });
                res.status(200).send(results);
            });
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});


// @desc    Send a message
// @route   POST /api/chat/message
// @access  Protected
const sendMessage = asyncHandler(async (req, res) => {
    const { content, chatId, attachments, project } = req.body;

    if ((!content && (!attachments || attachments.length === 0)) || !chatId) {
        console.log("Invalid data passed into request");
        return res.sendStatus(400);
    }

    var newMessage = {
        sender: req.user._id,
        content: content,
        chat: chatId,
        attachments: attachments || [],
        project: project || undefined // Optional for now to support backward compatibility
    };

    try {
        var message = await Message.create(newMessage);

        message = await message.populate("sender", "name pic");
        message = await message.populate("chat");
        message = await User.populate(message, {
            path: "chat.users",
            select: "name pic email",
        });

        await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });

        // Notification Logic
        const { sendNotification } = require('./notificationController');
        const chat = await Chat.findById(chatId).populate("users");

        // Notify other users in chat
        if (chat && chat.users) {
            chat.users.forEach(async (user) => {
                if (user._id.toString() !== req.user._id.toString()) {
                    await sendNotification(
                        user._id,
                        'New Message',
                        `You have a new message from ${req.user.name}`,
                        'MESSAGE',
                        chat._id
                    );
                }
            });
        }

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});


// @desc    Edit a message
// @route   PUT /api/chat/message/:messageId
// @access  Protected
const editMessage = asyncHandler(async (req, res) => {
    const { content } = req.body;
    const messageId = req.params.messageId;

    if (!content) {
        return res.status(400).json({ message: "Content is required for edit" });
    }

    const message = await Message.findById(messageId);

    if (!message) {
        return res.status(404).json({ message: "Message not found" });
    }

    // Check ownership
    if (message.sender.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Not authorized to edit this message" });
    }

    // Check time limit (1 hour)
    const timeDiff = Date.now() - message.createdAt.getTime();
    if (timeDiff > 1000 * 60 * 60) {
        return res.status(400).json({ message: "Cannot edit message older than 1 hour" });
    }

    message.content = content;
    message.isEdited = true;
    await message.save();

    // Populate for return
    const updatedMessage = await Message.findById(messageId)
        .populate("sender", "name pic")
        .populate("chat");

    res.json(updatedMessage);
});

// @desc    Delete a message
// @route   DELETE /api/chat/message/:messageId
// @access  Protected
const deleteMessage = asyncHandler(async (req, res) => {
    const messageId = req.params.messageId;

    const message = await Message.findById(messageId);

    if (!message) {
        return res.status(404).json({ message: "Message not found" });
    }

    // Check ownership
    if (message.sender.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Not authorized to delete this message" });
    }

    // Check time limit (1 hour)
    const timeDiff = Date.now() - message.createdAt.getTime();
    if (timeDiff > 1000 * 60 * 60) {
        return res.status(400).json({ message: "Cannot delete message older than 1 hour" });
    }

    // Delete attachments from S3
    if (message.attachments && message.attachments.length > 0) {
        // Helper to delete from S3 (can be refactored to utility)
        const deleteFromS3 = async (url) => {
            try {
                const urlObj = new URL(url);
                const key = urlObj.pathname.substring(1);
                await s3.send(new DeleteObjectCommand({
                    Bucket: process.env.AWS_BUCKET_NAME,
                    Key: key
                }));
            } catch (err) {
                console.error("S3 Delete Error for Message Attachment:", err);
            }
        };

        for (const attachment of message.attachments) {
            if (attachment.url) {
                await deleteFromS3(attachment.url);
            }
        }
    }

    message.isDeleted = true;
    message.content = "This message was deleted";
    message.attachments = []; // Clear attachments
    await message.save();

    res.json({ message: "Message removed", messageId: messageId });
});

// @desc    Get all messages for a chat with optional project filter
// @route   GET /api/chat/:chatId?project=projectId
// @access  Protected
const allMessages = asyncHandler(async (req, res) => {
    try {
        const query = { chat: req.params.chatId };

        // If project is specified, filter by it. 
        if (req.query.project) {
            query.project = req.query.project;
        }

        const messages = await Message.find(query)
            .populate("sender", "name pic email")
            .populate("chat");
        res.json(messages);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

module.exports = { accessChat, fetchChats, sendMessage, allMessages, editMessage, deleteMessage };
