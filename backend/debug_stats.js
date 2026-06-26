const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Project = require('./models/Project');
const Task = require('./models/Task');
const User = require('./models/User');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const runDebug = async () => {
    await connectDB();

    console.log('\n--- PROJECTS ---');
    const projects = await Project.find({});
    projects.forEach(p => {
        console.log(`ID: ${p._id} | Name: ${p.name} | Status: "${p.status}" | Budget: ${p.budget}`);
    });

    console.log('\n--- TASKS (MILESTONES) ---');
    const milestones = await Task.find({ isMilestone: true });
    console.log(`Total Milestones Found: ${milestones.length}`);
    milestones.forEach(m => {
        console.log(`ID: ${m._id} | Name: ${m.name} | Status: "${m.status}" | Project: ${m.project}`);
    });

    console.log('\n--- ACTIVE CLIENT CALCULATIONS ---');
    const activeStatuses = ['In Progress', 'In Review'];
    const activeProjectClients = await Project.find({ status: { $in: activeStatuses } }).distinct('client');
    console.log(`Active Project Clients (IDs):`, activeProjectClients);
    console.log(`Count: ${activeProjectClients.length}`);

    console.log('\n--- PENDING REVENUE CALCULATIONS ---');
    const activeProjects = await Project.find({ status: { $in: activeStatuses } });
    const pendingRevenue = activeProjects.reduce((acc, curr) => acc + (curr.budget || 0), 0);
    console.log(`Active Projects Count: ${activeProjects.length}`);
    console.log(`Total Pending Revenue: ${pendingRevenue}`);

    process.exit();
};

runDebug();
