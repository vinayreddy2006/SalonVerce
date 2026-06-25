import express from 'express';
import { summarizeReviews, aiChatbot, smartSearch } from '../controllers/ai.js';

const router = express.Router();

router.get('/summarize/:salonId', summarizeReviews);
router.post('/chat', aiChatbot);
router.post('/smart-search', smartSearch);

export default router;
