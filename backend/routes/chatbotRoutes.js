import express from 'express';
import {
  getChatSession,
  sendMessage,
  getChatHistory,
  rateSession,
  getFAQSuggestions,
  escalateToHuman
} from '../controllers/chatbotController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes (no authentication required)
router.post('/session', getChatSession);
router.post('/message', sendMessage);
router.post('/rate', rateSession);
router.get('/faq', getFAQSuggestions);

// Private routes (authentication required)
router.get('/history/:sessionId', authenticate, getChatHistory);
router.post('/escalate', authenticate, escalateToHuman);

export default router;
