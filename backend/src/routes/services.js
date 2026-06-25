import express from 'express';
import {
  getServices,
  getService,
  addService,
  updateService,
  deleteService
} from '../controllers/services.js';

import { protect, authorize } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

router
  .route('/')
  .get(getServices)
  .post(protect, authorize('owner', 'admin'), addService);

router
  .route('/:id')
  .get(getService)
  .put(protect, authorize('owner', 'admin'), updateService)
  .delete(protect, authorize('owner', 'admin'), deleteService);

export default router;
