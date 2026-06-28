import express from 'express';
import {
  getSalons,
  getSalon,
  createSalon,
  updateSalon,
  deleteSalon,
  getMySalons
} from '../controllers/salons.js';

import { protect, authorize } from '../middleware/auth.js';
import upload from '../config/cloudinary.js';

// Re-route into other resource routers if needed (e.g., /api/salons/:salonId/services)
import serviceRouter from './services.js';
import bookingRouter from './bookings.js';
import reviewRouter from './reviews.js';

const router = express.Router();

router.use('/:salonId/services', serviceRouter);
router.use('/:salonId/bookings', bookingRouter);
router.use('/:salonId/reviews', reviewRouter);

router.get('/me', protect, authorize('owner'), getMySalons);

router
  .route('/')
  .get(getSalons)
  .post(protect, authorize('owner', 'admin'), upload.array('images', 5), createSalon);

router
  .route('/:id')
  .get(getSalon)
  .put(protect, authorize('owner', 'admin'), upload.array('images', 5), updateSalon)
  .delete(protect, authorize('owner', 'admin'), deleteSalon);

export default router;
