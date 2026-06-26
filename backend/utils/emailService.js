const nodemailer = require('nodemailer');
const getEmailTemplate = require('./emailTemplate');

const sendEmail = async (to, subject, text, html) => {
    try {
        const user = process.env.SMTP_USER || process.env.EMAIL_USER;
        const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

        if (!user || !pass) {
            console.log("Skipping email: Credentials not found.");
            console.log(`[Mock Email] To: ${to} | Subject: ${subject}`);
            return;
        }

        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false,
            auth: { user, pass },
        });

        // Use provided HTML or wrap text content in template
        const emailContent = html ? getEmailTemplate(html) : getEmailTemplate(`<p>${text}</p>`);



        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM || '"BuildStax Notification" <no-reply@buildstax.com>',
            to,
            subject,
            text, // Keep plain text version as fallback
            html: emailContent
        });

        console.log("Email sent: %s", info.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

module.exports = sendEmail;
