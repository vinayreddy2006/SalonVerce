import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  try {
    // Check if Brevo credentials exist
    if (!process.env.BREVO_SMTP_USER || !process.env.BREVO_SMTP_PASS) {
      console.log(`[Email Simulation] To: ${options.email}, Subject: ${options.subject}`);
      console.log(`[Email Simulation] HTML: ${options.html}`);
      return; // Skip actual sending without crashing
    }

    const transporter = nodemailer.createTransport({
      host: process.env.BREVO_SMTP_HOST,
      port: process.env.BREVO_SMTP_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.BREVO_SMTP_USER,
        pass: process.env.BREVO_SMTP_PASS,
      },
    });

    const message = {
      from: `${process.env.BREVO_SENDER_NAME} <${process.env.BREVO_SENDER_EMAIL}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(message);
    console.log('Message sent: %s', info.messageId);
  } catch (error) {
    console.error('Email could not be sent:', error.message);
    // Don't throw error to prevent application from crashing
  }
};

export default sendEmail;
