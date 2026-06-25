import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import connectDB from './config/db.js';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: true, // Dynamically allow any origin (great for hackathons/Render)
  credentials: true
}));
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Route files
import auth from './routes/auth.js';
import users from './routes/users.js';
import salons from './routes/salons.js';
import services from './routes/services.js';
import bookings from './routes/bookings.js';
import reviews from './routes/reviews.js';
import ai from './routes/ai.js';
import notifications from './routes/notifications.js';
import errorHandler from './middleware/error.js';

import admin from './routes/admin.js';

// Mount routes
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/salons', salons);
app.use('/api/services', services);
app.use('/api/bookings', bookings);
app.use('/api/reviews', reviews);
app.use('/api/ai', ai);
app.use('/api/notifications', notifications);
app.use('/api/admin', admin);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'SalonVerse API is running' });
});

// Custom error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

import User from './models/User.js';

// Connect to database and start server
connectDB().then(async () => {
  // Auto-create Admin Account
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    try {
      const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
      if (!adminExists) {
        await User.create({
          name: 'Platform Admin',
          email: process.env.ADMIN_EMAIL,
          password: process.env.ADMIN_PASSWORD,
          role: 'admin'
        });
        console.log(`Default admin account created: ${process.env.ADMIN_EMAIL}`);
      }
    } catch (err) {
      console.error('Error creating default admin:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
}).catch(err => {
  console.error(`Failed to connect to database. Error: ${err.message}`);
  process.exit(1);
});
