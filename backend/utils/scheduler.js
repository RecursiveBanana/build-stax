const cron = require('node-cron');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const sendEmail = require('./sendEmail');

const scheduleReminders = () => {
    // Run every 15 minutes
    cron.schedule('*/15 * * * *', async () => {
        // console.log('Running meeting reminder scheduler...');
        try {
            const projects = await Project.find({ 'meetings.status': 'Upcoming' })
                .populate('client', 'email name');

            const now = new Date();
            const oneHour = 60 * 60 * 1000;
            const twentyFourHours = 24 * 60 * 60 * 1000;

            for (const project of projects) {
                let projectModified = false;

                for (const meeting of project.meetings) {
                    if (meeting.status !== 'Upcoming') continue;

                    // Parse meeting date and time
                    // meeting.date is a Date object (usually set to midnight UTC or specific time)
                    // meeting.time is a string "HH:mm"

                    const meetingDateStr = meeting.date.toISOString().split('T')[0];
                    const meetingDateTimeStr = `${meetingDateStr}T${meeting.time}:00`;
                    const meetingTime = new Date(meetingDateTimeStr);

                    // If meetingTime is invalid (e.g. time format issue), skip or handle
                    if (isNaN(meetingTime.getTime())) continue;

                    const timeDiff = meetingTime - now;

                    // 24 Hour Reminder (Check if within 23.5 - 24.5 hours to avoid double sending if cron runs every 15m)
                    // Actually, simpler logic: if timeDiff < 24.5hours AND > 23hours AND !reminderSent24h
                    // Let's broaden window slightly since cron is 15 mins.
                    // If timeDiff is between 23h and 25h, and not sent.
                    // Ideally we want to send it roughly 24h before.

                    // Logic:
                    // If timeDiff <= 24 hours (plus buffer) AND timeDiff > 1 hour AND !reminderSent24h
                    // Wait, if we run every 15 mins, we just need to catch it once.
                    // If timeDiff <= 24 * oneHour && timeDiff > 23 * oneHour && !meeting.reminderSent24h

                    const hoursLeft = timeDiff / oneHour;

                    // 24 Hour Reminder (Between 23 and 25 hours to be safe)
                    if (hoursLeft <= 25 && hoursLeft >= 23 && !meeting.reminderSent24h) {
                        // Send 24h Reminder
                        await sendReminder(project.client, meeting, project, '24 hours');
                        meeting.reminderSent24h = true;
                        projectModified = true;
                    }

                    // 1 Hour Reminder (Between 0.5 and 1.5 hours)
                    if (hoursLeft <= 1.5 && hoursLeft > 0 && !meeting.reminderSent1h) {
                        // Send 1h Reminder
                        await sendReminder(project.client, meeting, project, '1 hour');
                        meeting.reminderSent1h = true;
                        projectModified = true;
                    }
                }

                if (projectModified) {
                    await project.save();
                }
            }
        } catch (error) {
            console.error('Error in meeting reminder scheduler:', error);
        }
    });
};

const sendReminder = async (user, meeting, project, timeString) => {
    if (!user || !user.email) return;

    const message = `Reminder: You have a meeting for project "${project.name}" in ${timeString}.\nTopic: ${meeting.topic}\nTime: ${meeting.time}`;

    // Send Email
    try {
        await sendEmail({
            email: user.email,
            subject: `Meeting Reminder: ${meeting.topic}`,
            message: message,
        });
        console.log(`Email sent to ${user.email} for meeting ${meeting.topic}`);
    } catch (emailError) {
        console.error(`Failed to send email to ${user.email}`, emailError);
    }

    // Create In-App Notification
    try {
        await Notification.create({
            user: user._id,
            message: `Meeting "${meeting.topic}" in ${timeString}.`,
            type: 'MEETING_REMINDER',
            relatedId: project._id
        });
    } catch (notifError) {
        console.error('Failed to create notification', notifError);
    }
};

module.exports = scheduleReminders;
