const nodemailer = require("nodemailer");

const transport = nodemailer.createTransport({
  service: "Gmail", 
    auth: { 
        user: process.env.NODE_SEND_EMAIL,
        pass: process.env.NODE_SEND_EMAIL_PASSWORD

    }
});

module.exports = transport ;