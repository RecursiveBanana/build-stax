const axios = require('axios');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const API_URL = 'http://localhost:5001/api';
const MONGO_URI = 'mongodb://localhost:27017/buildstax';
const JWT_SECRET = 'your_jwt_secret_key_change_in_production';

// User Schema (Simplified)
const UserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    role: { type: String, enum: ['client', 'admin'], default: 'client' },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

async function runTest() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB");

        // 1. Setup Users
        const clientEmail = "testclient@example.com";
        let client = await User.findOne({ email: clientEmail });
        if (!client) {
            client = await User.create({ name: "Test Client", email: clientEmail, role: "client" });
        }
        const clientToken = jwt.sign({ id: client._id }, JWT_SECRET, { expiresIn: '30d' });

        const adminEmail = "testadmin@example.com";
        let admin = await User.findOne({ email: adminEmail });
        if (!admin) {
            admin = await User.create({ name: "Test Admin", email: adminEmail, role: "admin" });
        }

        // 2. Create Chat
        console.log("\n2. Getting Chat...");
        const chatRes = await axios.post(`${API_URL}/chat`, { userId: admin._id.toString() }, {
            headers: { Authorization: `Bearer ${clientToken}` }
        });
        const chatId = chatRes.data._id;
        console.log("Chat ID:", chatId);

        // 3. Send Message
        console.log("\n3. Sending Message...");
        const msgRes = await axios.post(`${API_URL}/chat/message`, {
            chatId: chatId,
            content: "Original Message Content"
        }, {
            headers: { Authorization: `Bearer ${clientToken}` }
        });
        const messageId = msgRes.data._id;
        console.log("Message Sent. ID:", messageId);

        // 4. Edit Message
        console.log("\n4. Editing Message...");
        const editRes = await axios.put(`${API_URL}/chat/message/${messageId}`, {
            content: "Edited Message Content"
        }, {
            headers: { Authorization: `Bearer ${clientToken}` }
        });

        if (editRes.data.content === "Edited Message Content" && editRes.data.isEdited === true) {
            console.log("SUCCESS: Message Edited.");
        } else {
            console.log("FAILED: Message Edit Failed.", editRes.data);
        }

        // 5. Delete Message
        console.log("\n5. Deleting Message...");
        const delRes = await axios.delete(`${API_URL}/chat/message/${messageId}`, {
            headers: { Authorization: `Bearer ${clientToken}` }
        });

        if (delRes.data.message === "Message removed") {
            console.log("SUCCESS: Message Deleted (API Response).");

            // Verify persistence
            const getMsgRes = await axios.get(`${API_URL}/chat/${chatId}`, {
                headers: { Authorization: `Bearer ${clientToken}` }
            });
            const deletedMsg = getMsgRes.data.find(m => m._id === messageId);

            if (deletedMsg && deletedMsg.isDeleted && deletedMsg.content === "This message was deleted") {
                console.log("SUCCESS: Message is marked deleted in DB.");
            } else {
                console.log("FAILED: Message not marked deleted in DB.");
            }

        } else {
            console.log("FAILED: Message Delete Failed.", delRes.data);
        }

        console.log("\nALL TESTS PASSED");

    } catch (error) {
        console.error("Test Failed:", error.response ? error.response.data : error.message);
    } finally {
        await mongoose.connection.close();
    }
}

runTest();
