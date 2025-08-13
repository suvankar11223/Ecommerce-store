import express from 'express';
import {
  createEnhancedReview,
  getEnhancedReviews,
  voteOnReview,
  createUGCPost,
  getUGCGallery,
  likeUGCPost,
  createSharedWishlist,
  getSharedWishlist,
  followUser,
  getSocialProof,
  getSocialFeed
} from '../controllers/socialController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Enhanced Reviews
router.post('/reviews', authenticate, createEnhancedReview);
router.get('/reviews/:productId', getEnhancedReviews);
router.post('/reviews/:reviewId/vote', authenticate, voteOnReview);

// User Generated Content
router.post('/ugc', authenticate, createUGCPost);
router.get('/ugc/:productId', getUGCGallery);
router.post('/ugc/:postId/like', authenticate, likeUGCPost);

// Shared Wishlists
router.post('/wishlists', authenticate, createSharedWishlist);
router.get('/wishlists/share/:shareCode', getSharedWishlist);

// Social Features
router.post('/follow/:userId', authenticate, followUser);
router.get('/feed', authenticate, getSocialFeed);
router.get('/proof/:productId', getSocialProof);

export default router;
