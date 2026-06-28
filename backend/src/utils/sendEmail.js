const sendEmail = async (options) => {
  try {
    // Check if Brevo credentials exist
    if (!process.env.BREVO_API_KEY) {
      console.log(`[Email Simulation] To: ${options.email}, Subject: ${options.subject}`);
      console.log(`[Email Simulation] HTML: ${options.html}`);
      return; // Skip actual sending if no key
    }

    const payload = {
      sender: {
        name: process.env.BREVO_SENDER_NAME || 'SalonVerse',
        email: process.env.BREVO_SENDER_EMAIL,
      },
      to: [
        {
          email: options.email,
        },
      ],
      subject: options.subject,
      htmlContent: options.html,
    };

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Brevo API Error:', errorData);
      throw new Error(`Email sending failed: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Message sent via Brevo API: %s', data.messageId);
  } catch (error) {
    console.error('Email could not be sent:', error.message);
    // Don't throw error to prevent application from crashing
  }
};

export default sendEmail;
