const nodemailer = require("nodemailer");
const ejs = require("ejs");
const path = require("path");


require('dotenv').config();

let transporter = nodemailer.createTransport({
    host: 'smtp.sendgrid.net',
    port: 587,
    auth: {
        user: "apikey",
        pass: process.env.SENDGRID_API_KEY
    }
})

const sendEmail = async ({ to, subject, text, template, data }) => {
    try {
const html = await ejs.renderFile(
    path.join(__dirname, "../template", template),
    data
);

const info = await transporter.sendMail({
    from: process.env.SENDGRID_FROM_EMAIL,
    to,
    subject,
    text,
    html
});
        console.log('Email sent: ' + info.response);
        return {
            success: true,
            message: "Email sent successfully",
            messageId: info.messageId,
        }

    } catch (err) {
       console.error("Email sending failed:", err.message);
    throw err;
    }
}

module.exports = { sendEmail }
