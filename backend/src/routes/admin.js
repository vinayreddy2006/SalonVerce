import express from 'express';
import { 
  getStats, 
  getUsers, 
  toggleBlockUser, 
  deleteUser, 
  updateSalonStatus, 
  getAllSalons 
} from '../controllers/admin.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);
router.get('/salons', getAllSalons);
router.put('/salons/:id/status', updateSalonStatus);

export default router;
