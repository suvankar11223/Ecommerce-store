import asyncHandler from '../middlewares/asyncHandler.js';
import { LoyaltyPoints, LoyaltyTransaction, TIER_THRESHOLDS } from '../models/loyaltyModel.js';
import User from '../models/userModel.js';
import Order from '../models/orderModel.js';

// @desc    Get user loyalty points and tier info
// @route   GET /api/loyalty/points
// @access  Private
const getLoyaltyPoints = asyncHandler(async (req, res) => {
  let loyaltyData = await LoyaltyPoints.findOne({ user: req.user._id });
  
  if (!loyaltyData) {
    // Create initial loyalty record
    loyaltyData = new LoyaltyPoints({
      user: req.user._id,
      totalPoints: 0,
      availablePoints: 0,
      tier: 'bronze',
      tierProgress: 0,
      lifetimeEarned: 0
    });
    await loyaltyData.save();
  }
  
  // Calculate next tier info
  const currentTier = loyaltyData.tier;
  const nextTierThreshold = getNextTierThreshold(currentTier);
  const pointsToNextTier = nextTierThreshold ? nextTierThreshold - loyaltyData.lifetimeEarned : 0;
  
  res.json({
    success: true,
    data: {
      ...loyaltyData.toObject(),
      tierThresholds: TIER_THRESHOLDS,
      nextTier: getNextTier(currentTier),
      pointsToNextTier,
      benefits: getTierBenefits(currentTier)
    }
  });
});

// @desc    Get loyalty transaction history
// @route   GET /api/loyalty/transactions
// @access  Private
const getLoyaltyTransactions = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  
  const loyaltyData = await LoyaltyPoints.findOne({ user: req.user._id });
  
  if (!loyaltyData) {
    return res.json({
      success: true,
      data: {
        transactions: [],
        pagination: { page, limit, total: 0, pages: 0 }
      }
    });
  }
  
  const totalTransactions = loyaltyData.transactions.length;
  const transactions = loyaltyData.transactions
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(skip, skip + limit);
  
  res.json({
    success: true,
    data: {
      transactions,
      pagination: {
        page,
        limit,
        total: totalTransactions,
        pages: Math.ceil(totalTransactions / limit)
      }
    }
  });
});

// @desc    Award points to user (Admin only)
// @route   POST /api/loyalty/award
// @access  Private/Admin
const awardPoints = asyncHandler(async (req, res) => {
  const { userId, points, description } = req.body;
  
  if (!userId || !points || !description) {
    res.status(400);
    throw new Error('User ID, points, and description are required');
  }
  
  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  let loyaltyData = await LoyaltyPoints.findOne({ user: userId });
  
  if (!loyaltyData) {
    loyaltyData = new LoyaltyPoints({ user: userId });
  }
  
  loyaltyData.addPoints(points, description);
  await loyaltyData.save();
  
  res.json({
    success: true,
    message: `Awarded ${points} points to ${user.username}`,
    data: loyaltyData
  });
});

// @desc    Redeem points
// @route   POST /api/loyalty/redeem
// @access  Private
const redeemPoints = asyncHandler(async (req, res) => {
  const { points, rewardId, description } = req.body;
  
  if (!points || !description) {
    res.status(400);
    throw new Error('Points and description are required');
  }
  
  const loyaltyData = await LoyaltyPoints.findOne({ user: req.user._id });
  
  if (!loyaltyData) {
    res.status(404);
    throw new Error('Loyalty data not found');
  }
  
  if (loyaltyData.availablePoints < points) {
    res.status(400);
    throw new Error('Insufficient points');
  }
  
  try {
    loyaltyData.redeemPoints(points, description);
    await loyaltyData.save();
    
    res.json({
      success: true,
      message: `Successfully redeemed ${points} points`,
      data: loyaltyData
    });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Get available rewards
// @route   GET /api/loyalty/rewards
// @access  Private
const getAvailableRewards = asyncHandler(async (req, res) => {
  const loyaltyData = await LoyaltyPoints.findOne({ user: req.user._id });
  const availablePoints = loyaltyData ? loyaltyData.availablePoints : 0;
  const tier = loyaltyData ? loyaltyData.tier : 'bronze';
  
  const rewards = [
    {
      id: 'discount_5',
      name: '5% Discount Coupon',
      description: 'Get 5% off your next purchase',
      pointsRequired: 100,
      type: 'discount',
      value: 5,
      available: availablePoints >= 100
    },
    {
      id: 'discount_10',
      name: '10% Discount Coupon',
      description: 'Get 10% off your next purchase',
      pointsRequired: 200,
      type: 'discount',
      value: 10,
      available: availablePoints >= 200
    },
    {
      id: 'free_shipping',
      name: 'Free Shipping',
      description: 'Free shipping on your next order',
      pointsRequired: 150,
      type: 'shipping',
      available: availablePoints >= 150
    },
    {
      id: 'discount_15',
      name: '15% Discount Coupon',
      description: 'Get 15% off your next purchase (Silver tier and above)',
      pointsRequired: 300,
      type: 'discount',
      value: 15,
      available: availablePoints >= 300 && ['silver', 'gold', 'platinum'].includes(tier),
      tierRestricted: 'silver'
    },
    {
      id: 'discount_20',
      name: '20% Discount Coupon',
      description: 'Get 20% off your next purchase (Gold tier and above)',
      pointsRequired: 500,
      type: 'discount',
      value: 20,
      available: availablePoints >= 500 && ['gold', 'platinum'].includes(tier),
      tierRestricted: 'gold'
    },
    {
      id: 'discount_25',
      name: '25% Discount Coupon',
      description: 'Get 25% off your next purchase (Platinum tier only)',
      pointsRequired: 750,
      type: 'discount',
      value: 25,
      available: availablePoints >= 750 && tier === 'platinum',
      tierRestricted: 'platinum'
    }
  ];
  
  res.json({
    success: true,
    data: rewards
  });
});

// @desc    Process points for order (called internally)
const processOrderPoints = async (order) => {
  try {
    const pointsRate = 0.01; // 1 point per dollar spent
    const pointsToAward = Math.floor(order.totalPrice * pointsRate);
    
    let loyaltyData = await LoyaltyPoints.findOne({ user: order.user });
    
    if (!loyaltyData) {
      loyaltyData = new LoyaltyPoints({ user: order.user });
    }
    
    // Award points for purchase
    loyaltyData.addPoints(
      pointsToAward,
      `Purchase reward for order #${order._id}`,
      order._id
    );
    
    // Bonus points for tier
    const tierBonus = getTierBonusPoints(loyaltyData.tier, pointsToAward);
    if (tierBonus > 0) {
      loyaltyData.addPoints(
        tierBonus,
        `${loyaltyData.tier.toUpperCase()} tier bonus`,
        order._id
      );
    }
    
    await loyaltyData.save();
    
    return {
      basePoints: pointsToAward,
      bonusPoints: tierBonus,
      totalPoints: pointsToAward + tierBonus
    };
  } catch (error) {
    console.error('Error processing order points:', error);
    return null;
  }
};

// Helper functions
const getNextTier = (currentTier) => {
  const tiers = ['bronze', 'silver', 'gold', 'platinum'];
  const currentIndex = tiers.indexOf(currentTier);
  return currentIndex < tiers.length - 1 ? tiers[currentIndex + 1] : null;
};

const getNextTierThreshold = (currentTier) => {
  const nextTier = getNextTier(currentTier);
  return nextTier ? TIER_THRESHOLDS[nextTier] : null;
};

const getTierBenefits = (tier) => {
  const benefits = {
    bronze: ['Earn 1 point per $1 spent', 'Basic customer support'],
    silver: ['Earn 1.25 points per $1 spent', 'Priority customer support', 'Early access to sales'],
    gold: ['Earn 1.5 points per $1 spent', 'Premium customer support', 'Free shipping on all orders', 'Exclusive promotions'],
    platinum: ['Earn 2 points per $1 spent', 'VIP customer support', 'Free express shipping', 'Personal shopping assistant', 'Birthday rewards']
  };
  return benefits[tier] || benefits.bronze;
};

const getTierBonusPoints = (tier, basePoints) => {
  const bonusMultipliers = {
    bronze: 0,
    silver: 0.25,
    gold: 0.5,
    platinum: 1
  };
  return Math.floor(basePoints * (bonusMultipliers[tier] || 0));
};

export {
  getLoyaltyPoints,
  getLoyaltyTransactions,
  awardPoints,
  redeemPoints,
  getAvailableRewards,
  processOrderPoints
};
