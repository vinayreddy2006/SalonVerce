# SalonVerse ✂️✨

SalonVerse is a premium salon discovery and booking platform built for the **AI Startup Buildathon 2026**.

## Core Features

- **Discover Salons**: Search and filter through the best salons in Hyderabad using a responsive 3-2-1 grid layout.
- **Instant Booking**: Securely book appointments for your favorite services.
- **Role-Based Workflows**: Automatic routing and dedicated dashboards for Customers, Salon Owners, and Platform Admins.
- **Admin Management**: Admins can block users, approve/reject new salon requests, and view platform analytics.
- **AI Integration**: Powered by `@google/genai`. Customers can chat with the AI Beauty Assistant for recommendations, and review summaries are dynamically generated based on real user feedback.
- **Email Notifications**: Integrated with Brevo to send welcome emails, booking updates, and approval notices.
- **Premium UI & Dark Mode**: Built entirely without Tailwind, relying on custom CSS variables to provide a stunning Blue Theme and a fully persistent Dark Mode.

## Environment Variables

Check `.env.example` in both `backend` and `frontend` directories.
Important backend variables include:
*   `ADMIN_EMAIL` / `ADMIN_PASSWORD` - Auto-creates the platform admin.
*   `BREVO_SMTP_USER` / `BREVO_SMTP_PASS` - Enables transactional emails.

## Running the Application

1. **Install Dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Seed the Database:**
   This will populate realistic Indian salons, dynamic reviews, and create the default admin account.
   ```bash
   cd backend && npm run seed
   ```

3. **Start Servers:**
   Open two terminals:
   *   Terminal 1: `cd backend && npm run dev`
   *   Terminal 2: `cd frontend && npm run dev`
