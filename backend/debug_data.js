require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');
const Task = require('./models/Task');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('Error connecting:', err.message);
        process.exit(1);
    }
};

const debugData = async () => {
    await connectDB();

    console.log('\n--- PROJECTS ---');
    const projects = await Project.find({});
    projects.forEach(p => console.log(`Project: ${p.name} (_id: ${p._id})`));

    console.log('\n--- TASKS (ALL) ---');
    const tasks = await Task.find({});
    tasks.forEach(t => {
        console.log(`Task: ${t.name}`);
        console.log(`  _id: ${t._id}`);
        console.log(`  project: ${t.project}`);
        console.log(`  isMilestone: ${t.isMilestone}`);
        console.log(`  milestone (parent): ${t.milestone}`);
        console.log('---');
    });

    console.log('\n--- MAPPING CHECK ---');
    for (const p of projects) {
        const pTasks = await Task.find({ project: p._id });
        const milestones = pTasks.filter(t => t.isMilestone);
        console.log(`Project "${p.name}" has ${pTasks.length} tasks total, ${milestones.length} milestones.`);
    }

    process.exit();
};

debugData();
