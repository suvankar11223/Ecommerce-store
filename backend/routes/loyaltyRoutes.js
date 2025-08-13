import express from 'express';
import { 
  getLoyaltyPoints, 
  getLoyaltyTransactions, 
  awardPoints, 
  redeemPoints, 
  getAvailableRewards 
} from '../controllers/loyaltyController.js';
import { authenticate, authorizeAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Get loyalty points and tier info
router.get('/points', authenticate, getLoyaltyPoints);

// Get transaction history  
router.get('/transactions', authenticate, getLoyaltyTransactions);

// Get available rewards
router.get('/rewards', authenticate, getAvailableRewards);

// Redeem points
router.post('/redeem', authenticate, redeemPoints);

// Award points (Admin only)
router.post('/award', authenticate, authorizeAdmin, awardPoints);

export default router;
