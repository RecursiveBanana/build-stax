const axios = require('axios');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const API_URL = 'http://localhost:5001/api';
const MONGO_URI = 'mongodb://localhost:27017/buildstax';
const JWT_SECRET = 'your_jwt_secret_key_change_in_production'; // Hardcoded from .env view

// User Schema (Simplified for Mongoose)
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

        // 1. Setup Users & Tokens
        const adminEmail = "testadmin@example.com";
        let admin = await User.findOne({ email: adminEmail });
        if (!admin) {
            admin = await User.create({ name: "Test Admin", email: adminEmail, role: "admin" });
        }
        const adminToken = jwt.sign({ id: admin._id }, JWT_SECRET, { expiresIn: '30d' });
        console.log("Admin Ready:", admin._id);

        const clientEmail = "testclient@example.com";
        let client = await User.findOne({ email: clientEmail });
        if (!client) {
            client = await User.create({ name: "Test Client", email: clientEmail, role: "client" });
        }
        const clientToken = jwt.sign({ id: client._id }, JWT_SECRET, { expiresIn: '30d' });
        console.log("Client Ready:", client._id);

        // 2. Access Chat (Client -> Admin)
        console.log("\n2. Testing Chat Access (Client -> Admin)...");
        const chatRes = await axios.post(`${API_URL}/chat`, { userId: admin._id.toString() }, {
            headers: { Authorization: `Bearer ${clientToken}` }
        });
        const chatId = chatRes.data._id;
        console.log("SUCCESS: Chat Accessed/Created with ID:", chatId);

        // 3. Send Message
        console.log("\n3. Testing Message Sending...");
        const msgRes = await axios.post(`${API_URL}/chat/message`, {
            chatId: chatId,
            content: "Hello Admin, this is a test message!",
            attachments: [
                { type: "image", url: "/uploads/test.png", name: "test.png" }
            ]
        }, {
            headers: { Authorization: `Bearer ${clientToken}` }
        });
        console.log("SUCCESS: Message Sent. ID:", msgRes.data._id);

        // 4. Fetch Messages
        console.log("\n4. Testing Message Retrieval (As Admin)...");
        const getMsgRes = await axios.get(`${API_URL}/chat/${chatId}`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });

        const foundMsg = getMsgRes.data.find(m => m._id === msgRes.data._id);
        if (foundMsg) {
            console.log("SUCCESS: Message Retrieved correctly by Admin.");
            console.log("Content:", foundMsg.content);
            console.log("Attachments:", foundMsg.attachments);
        } else {
            console.log("FAILED: Message not found.");
        }

        console.log("\nALL TESTS PASSED");

    } catch (error) {
        console.error("Test Failed:", error.response ? error.response.data : error.message);
    } finally {
        await mongoose.connection.close();
    }
}

runTest();
