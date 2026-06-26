const nodemailer = require('nodemailer');
const getEmailTemplate = require('./emailTemplate');

const sendEmail = async (options) => {
    const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE, // e.g., 'gmail'
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const htmlContent = getEmailTemplate(`<p>${options.message.replace(/\n/g, '<br>')}</p>`);

    const path = require('path');
    const logoPath = path.join(__dirname, '../../buildstax-frontend/public/logo/favacon.png');

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: htmlContent,
        attachments: [{
            filename: 'favacon.png',
            path: logoPath,
            cid: 'logo'
        }]
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
