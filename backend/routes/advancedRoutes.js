import express from 'express';
import { authenticate, authorizeAdmin } from '../middlewares/authMiddleware.js';
import recommendationEngine from '../utils/recommendationEngine.js';
import smartSearchEngine from '../utils/smartSearch.js';
import { AnalyticsEvent, SalesAnalytics, CustomerBehavior, ProductAnalytics } from '../models/analyticsModel.js';
import { Wishlist, RecentlyViewed, SavedForLater } from '../models/wishlistModel.js';
import Notification from '../models/notificationModel.js';
import { emitToUser, emitToAdmins } from '../utils/socket.js';
// import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// ========== RECOMMENDATION ROUTES ==========

// Get personalized recommendations for user
router.get('/recommendations/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10 } = req.query;

    if (req.user._id.toString() !== userId && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const recommendations = await recommendationEngine.getRecommendationsForUser(
      userId, 
      parseInt(limit)
    );

    res.json({
      success: true,
      recommendations: recommendations,
      count: recommendations.length
    });
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ message: 'Error getting recommendations', error: error.message });
  }
});

// Get similar products
router.get('/recommendations/similar/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { limit = 5 } = req.query;

    const similarProducts = await recommendationEngine.getSimilarProducts(
      productId, 
      parseInt(limit)
    );

    res.json({
      success: true,
      similarProducts: similarProducts,
      count: similarProducts.length
    });
  } catch (error) {
    console.error('Error getting similar products:', error);
    res.status(500).json({ message: 'Error getting similar products', error: error.message });
  }
});

// Update recommendation engine (admin only)
router.post('/recommendations/update', authenticate, authorizeAdmin, async (req, res) => {
  try {
    await recommendationEngine.updateRecommendations();
    res.json({ success: true, message: 'Recommendation engine updated successfully' });
  } catch (error) {
    console.error('Error updating recommendations:', error);
    res.status(500).json({ message: 'Error updating recommendations', error: error.message });
  }
});

// ========== SMART SEARCH ROUTES ==========

// Smart search with AI features
router.get('/search', async (req, res) => {
  try {
    const { q, limit, minPrice, maxPrice, category, brand, rating, sortBy } = req.query;
    const userId = req.user?._id;

    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchResults = await smartSearchEngine.search(q, {
      limit: parseInt(limit) || 20,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      category,
      brand,
      rating: rating ? parseFloat(rating) : undefined,
      sortBy: sortBy || 'relevance',
      userId
    });

    // Track search analytics
    if (userId) {
      const analyticsEvent = new AnalyticsEvent({
        eventType: 'search',
        userId: userId,
        sessionId: req.sessionID || 'anonymous',
        searchQuery: q,
        pageUrl: req.get('Referer'),
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip,
        metadata: {
          resultsCount: searchResults.results.length,
          filters: { minPrice, maxPrice, category, brand, rating, sortBy }
        }
      });
      await analyticsEvent.save();
    }

    res.json(searchResults);
  } catch (error) {
    console.error('Error performing smart search:', error);
    res.status(500).json({ message: 'Error performing search', error: error.message });
  }
});

// Get search suggestions
router.get('/search/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    const userId = req.user?._id;

    if (!q || q.trim() === '') {
      // Return popular search terms if no query
      const popularTerms = smartSearchEngine.getPopularSearchTerms(10);
      return res.json({ suggestions: popularTerms });
    }

    const results = await smartSearchEngine.search(q, { limit: 5 });
    const suggestions = results.suggestions;

    res.json({ suggestions });
  } catch (error) {
    console.error('Error getting search suggestions:', error);
    res.status(500).json({ message: 'Error getting suggestions', error: error.message });
  }
});

// Get user search history
router.get('/search/history', authenticate, async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    const userId = req.user._id.toString();
    const history = smartSearchEngine.getUserSearchHistory(userId);
    res.json({ history });
  } catch (error) {
    console.error('Error getting search history:', error);
    res.status(500).json({ message: 'Error getting search history', error: error.message });
  }
});

// ========== ANALYTICS ROUTES ==========

// Track analytics event
router.post('/analytics/track', async (req, res) => {
  try {
    const { eventType, productId, categoryId, orderId, pageUrl, metadata } = req.body;
    const userId = req.user?._id;

    const analyticsEvent = new AnalyticsEvent({
      eventType,
      userId,
      sessionId: req.sessionID || 'anonymous',
      productId,
      categoryId,
      orderId,
      pageUrl,
      referrer: req.get('Referer'),
      userAgent: req.get('User-Agent'),
      ipAddress: req.ip,
      device: req.device?.type || 'desktop',
      browser: req.useragent?.browser || 'unknown',
      metadata: metadata || {}
    });

    await analyticsEvent.save();

    res.json({ success: true, message: 'Event tracked successfully' });
  } catch (error) {
    console.error('Error tracking analytics event:', error);
    res.status(500).json({ message: 'Error tracking event', error: error.message });
  }
});

// Get sales analytics (admin only)
router.get('/analytics/sales', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { period = 'day', startDate, endDate, limit = 30 } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const salesData = await SalesAnalytics.find({
      period,
      ...dateFilter
    })
    .sort({ date: -1 })
    .limit(parseInt(limit))
    .populate('topProducts.productId')
    .populate('topCategories.categoryId');

    res.json({ success: true, data: salesData });
  } catch (error) {
    console.error('Error getting sales analytics:', error);
    res.status(500).json({ message: 'Error getting sales analytics', error: error.message });
  }
});

// Get customer behavior analytics (admin only)
router.get('/analytics/customers/:userId?', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    const requestingUserId = req.user._id.toString();

    // Users can only see their own behavior, admins can see any user's
    if (userId && userId !== requestingUserId && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const targetUserId = userId || requestingUserId;
    const behavior = await CustomerBehavior.findOne({ userId: targetUserId })
      .populate('favoriteCategories.categoryId');

    res.json({ success: true, data: behavior });
  } catch (error) {
    console.error('Error getting customer behavior:', error);
    res.status(500).json({ message: 'Error getting customer behavior', error: error.message });
  }
});

// ========== WISHLIST ROUTES ==========

// Get user wishlist
router.get('/wishlist', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    
    let wishlist = await Wishlist.findOne({ user: userId })
      .populate('items.product');

    if (!wishlist) {
      wishlist = new Wishlist({ user: userId, items: [] });
      await wishlist.save();
    }

    res.json({ success: true, wishlist });
  } catch (error) {
    console.error('Error getting wishlist:', error);
    res.status(500).json({ message: 'Error getting wishlist', error: error.message });
  }
});

// Add item to wishlist
router.post('/wishlist/add', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, notes } = req.body;

    let wishlist = await Wishlist.findOne({ user: userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({ user: userId, items: [] });
    }

    // Check if item already exists
    const existingItem = wishlist.items.find(item => 
      item.product.toString() === productId
    );

    if (existingItem) {
      return res.status(400).json({ message: 'Item already in wishlist' });
    }

    wishlist.items.push({
      product: productId,
      notes: notes || '',
      addedAt: new Date()
    });

    await wishlist.save();
    await wishlist.populate('items.product');

    // Track analytics
    const analyticsEvent = new AnalyticsEvent({
      eventType: 'wishlist_add',
      userId,
      productId,
      sessionId: req.sessionID || 'anonymous'
    });
    await analyticsEvent.save();

    res.json({ success: true, wishlist, message: 'Item added to wishlist' });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ message: 'Error adding to wishlist', error: error.message });
  }
});

// Remove item from wishlist
router.delete('/wishlist/remove/:productId', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: userId });
    
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    wishlist.items = wishlist.items.filter(item => 
      item.product.toString() !== productId
    );

    await wishlist.save();
    await wishlist.populate('items.product');

    res.json({ success: true, wishlist, message: 'Item removed from wishlist' });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({ message: 'Error removing from wishlist', error: error.message });
  }
});

// ========== RECENTLY VIEWED ROUTES ==========

// Get recently viewed products
router.get('/recently-viewed', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 10 } = req.query;
    
    let recentlyViewed = await RecentlyViewed.findOne({ user: userId })
      .populate('items.product');

    if (!recentlyViewed) {
      recentlyViewed = new RecentlyViewed({ user: userId, items: [] });
      await recentlyViewed.save();
    }

    // Sort by most recently viewed and limit
    recentlyViewed.items.sort((a, b) => b.viewedAt - a.viewedAt);
    recentlyViewed.items = recentlyViewed.items.slice(0, parseInt(limit));

    res.json({ success: true, recentlyViewed });
  } catch (error) {
    console.error('Error getting recently viewed:', error);
    res.status(500).json({ message: 'Error getting recently viewed', error: error.message });
  }
});

// Add product to recently viewed
router.post('/recently-viewed/add', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.body;

    let recentlyViewed = await RecentlyViewed.findOne({ user: userId });
    
    if (!recentlyViewed) {
      recentlyViewed = new RecentlyViewed({ user: userId, items: [] });
    }

    // Check if item already exists
    const existingItemIndex = recentlyViewed.items.findIndex(item => 
      item.product.toString() === productId
    );

    if (existingItemIndex !== -1) {
      // Update existing item
      recentlyViewed.items[existingItemIndex].viewedAt = new Date();
      recentlyViewed.items[existingItemIndex].viewCount += 1;
    } else {
      // Add new item
      recentlyViewed.items.unshift({
        product: productId,
        viewedAt: new Date(),
        viewCount: 1
      });
    }

    // Keep only last 20 items
    if (recentlyViewed.items.length > 20) {
      recentlyViewed.items = recentlyViewed.items.slice(0, 20);
    }

    await recentlyViewed.save();

    res.json({ success: true, message: 'Added to recently viewed' });
  } catch (error) {
    console.error('Error adding to recently viewed:', error);
    res.status(500).json({ message: 'Error adding to recently viewed', error: error.message });
  }
});

// ========== SAVED FOR LATER ROUTES ==========

// Get saved for later items
router.get('/saved-for-later', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    
    let savedForLater = await SavedForLater.findOne({ user: userId })
      .populate('items.product');

    if (!savedForLater) {
      savedForLater = new SavedForLater({ user: userId, items: [] });
      await savedForLater.save();
    }

    res.json({ success: true, savedForLater });
  } catch (error) {
    console.error('Error getting saved for later:', error);
    res.status(500).json({ message: 'Error getting saved for later', error: error.message });
  }
});

// Move item from cart to saved for later
router.post('/saved-for-later/add', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, quantity, price, notes } = req.body;

    let savedForLater = await SavedForLater.findOne({ user: userId });
    
    if (!savedForLater) {
      savedForLater = new SavedForLater({ user: userId, items: [] });
    }

    // Check if item already exists
    const existingItem = savedForLater.items.find(item => 
      item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity = quantity;
      existingItem.price = price;
      existingItem.notes = notes || existingItem.notes;
      existingItem.savedAt = new Date();
    } else {
      savedForLater.items.push({
        product: productId,
        quantity,
        price,
        notes: notes || '',
        savedAt: new Date()
      });
    }

    await savedForLater.save();
    await savedForLater.populate('items.product');

    res.json({ success: true, savedForLater, message: 'Item saved for later' });
  } catch (error) {
    console.error('Error saving for later:', error);
    res.status(500).json({ message: 'Error saving for later', error: error.message });
  }
});

// ========== NOTIFICATIONS ROUTES ==========

// Get user notifications
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    const query = { recipient: userId };
    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });

    res.json({
      success: true,
      notifications,
      unreadCount,
      currentPage: parseInt(page),
      totalPages: Math.ceil(notifications.length / limit)
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ message: 'Error getting notifications', error: error.message });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ success: true, notification });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Error updating notification', error: error.message });
  }
});

// ========== PDF REPORT GENERATION ==========

// Generate PDF report (admin only) - Temporarily disabled
router.get('/reports/pdf/:type', authenticate, authorizeAdmin, async (req, res) => {
  try {
    res.json({ 
      success: false, 
      message: 'PDF generation temporarily disabled - please install pdfkit to enable this feature' 
    });
  } catch (error) {
    console.error('Error generating PDF report:', error);
    res.status(500).json({ message: 'Error generating report', error: error.message });
  }
});

// Helper functions for PDF generation
async function generateSalesReport(doc, startDate, endDate) {
  try {
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const salesData = await SalesAnalytics.find({
      period: 'day',
      ...dateFilter
    }).sort({ date: -1 }).limit(30);

    let yPosition = 120;
    doc.fontSize(14).text('Sales Summary:', 50, yPosition);
    yPosition += 30;

    const totalRevenue = salesData.reduce((sum, data) => sum + data.totalRevenue, 0);
    const totalOrders = salesData.reduce((sum, data) => sum + data.totalOrders, 0);

    doc.fontSize(11)
       .text(`Total Revenue: $${totalRevenue.toFixed(2)}`, 50, yPosition)
       .text(`Total Orders: ${totalOrders}`, 50, yPosition + 15)
       .text(`Average Order Value: $${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}`, 50, yPosition + 30);

  } catch (error) {
    console.error('Error generating sales report section:', error);
    doc.fontSize(11).text('Error loading sales data', 50, 120);
  }
}

async function generateProductsReport(doc) {
  // Implementation for products report
  doc.fontSize(11).text('Products report implementation pending', 50, 120);
}

async function generateCustomersReport(doc) {
  // Implementation for customers report
  doc.fontSize(11).text('Customers report implementation pending', 50, 120);
}

export default router;
