import mongoose from 'mongoose';

const loyaltyTransactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['earned', 'redeemed', 'expired', 'bonus'],
    required: true
  },
  points: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  expiryDate: {
    type: Date
  }
}, {
  timestamps: true
});

const loyaltyPointsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  availablePoints: {
    type: Number,
    default: 0
  },
  tier: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: 'bronze'
  },
  tierProgress: {
    type: Number,
    default: 0
  },
  lifetimeEarned: {
    type: Number,
    default: 0
  },
  transactions: [loyaltyTransactionSchema]
}, {
  timestamps: true
});

// Tier thresholds
const TIER_THRESHOLDS = {
  bronze: 0,
  silver: 1000,
  gold: 5000,
  platinum: 15000
};

// Calculate tier based on lifetime points
loyaltyPointsSchema.methods.calculateTier = function() {
  const lifetime = this.lifetimeEarned;
  if (lifetime >= TIER_THRESHOLDS.platinum) {
    this.tier = 'platinum';
    this.tierProgress = Math.min(100, ((lifetime - TIER_THRESHOLDS.platinum) / 10000) * 100);
  } else if (lifetime >= TIER_THRESHOLDS.gold) {
    this.tier = 'gold';
    this.tierProgress = ((lifetime - TIER_THRESHOLDS.gold) / (TIER_THRESHOLDS.platinum - TIER_THRESHOLDS.gold)) * 100;
  } else if (lifetime >= TIER_THRESHOLDS.silver) {
    this.tier = 'silver';
    this.tierProgress = ((lifetime - TIER_THRESHOLDS.silver) / (TIER_THRESHOLDS.gold - TIER_THRESHOLDS.silver)) * 100;
  } else {
    this.tier = 'bronze';
    this.tierProgress = (lifetime / TIER_THRESHOLDS.silver) * 100;
  }
};

// Add points
loyaltyPointsSchema.methods.addPoints = function(points, description, orderId = null) {
  this.totalPoints += points;
  this.availablePoints += points;
  this.lifetimeEarned += points;
  
  this.transactions.push({
    user: this.user,
    type: 'earned',
    points: points,
    description: description,
    orderId: orderId,
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year expiry
  });
  
  this.calculateTier();
};

// Redeem points
loyaltyPointsSchema.methods.redeemPoints = function(points, description) {
  if (this.availablePoints < points) {
    throw new Error('Insufficient points');
  }
  
  this.availablePoints -= points;
  
  this.transactions.push({
    user: this.user,
    type: 'redeemed',
    points: -points,
    description: description
  });
};

// Index for efficient querying
loyaltyPointsSchema.index({ user: 1 });
loyaltyTransactionSchema.index({ user: 1, createdAt: -1 });

const LoyaltyPoints = mongoose.model('LoyaltyPoints', loyaltyPointsSchema);
const LoyaltyTransaction = mongoose.model('LoyaltyTransaction', loyaltyTransactionSchema);

export { LoyaltyPoints, LoyaltyTransaction, TIER_THRESHOLDS };
