import express from 'express';
import {
  getBookings,
  getBooking,
  addBooking,
  updateBooking,
  cancelBooking
} from '../controllers/bookings.js';

import { protect, authorize } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router.use(protect);

router
  .route('/')
  .get(getBookings)
  .post(authorize('customer'), addBooking);

router
  .route('/:id')
  .get(getBooking)
  .put(authorize('owner', 'admin'), updateBooking);

router
  .route('/:id/cancel')
  .put(cancelBooking);

export default router;
