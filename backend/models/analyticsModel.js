import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema({
  eventType: {
    type: String,
    enum: ['page_view', 'product_view', 'add_to_cart', 'purchase', 'search', 'wishlist_add', 'review_add'],
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  sessionId: {
    type: String,
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  searchQuery: {
    type: String
  },
  pageUrl: {
    type: String
  },
  referrer: {
    type: String
  },
  userAgent: {
    type: String
  },
  ipAddress: {
    type: String
  },
  country: {
    type: String
  },
  city: {
    type: String
  },
  device: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet']
  },
  browser: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Sales Analytics Schema
const salesAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  period: {
    type: String,
    enum: ['hour', 'day', 'week', 'month', 'year'],
    required: true
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  totalOrders: {
    type: Number,
    default: 0
  },
  totalProducts: {
    type: Number,
    default: 0
  },
  totalUsers: {
    type: Number,
    default: 0
  },
  newUsers: {
    type: Number,
    default: 0
  },
  returningUsers: {
    type: Number,
    default: 0
  },
  conversionRate: {
    type: Number,
    default: 0
  },
  averageOrderValue: {
    type: Number,
    default: 0
  },
  topProducts: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    quantity: Number,
    revenue: Number
  }],
  topCategories: [{
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    orders: Number,
    revenue: Number
  }],
  trafficSources: {
    direct: { type: Number, default: 0 },
    organic: { type: Number, default: 0 },
    social: { type: Number, default: 0 },
    email: { type: Number, default: 0 },
    paid: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Customer Behavior Schema
const customerBehaviorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionCount: {
    type: Number,
    default: 0
  },
  totalPageViews: {
    type: Number,
    default: 0
  },
  totalTimeSpent: {
    type: Number,
    default: 0
  },
  averageSessionDuration: {
    type: Number,
    default: 0
  },
  bounceRate: {
    type: Number,
    default: 0
  },
  purchaseCount: {
    type: Number,
    default: 0
  },
  totalSpent: {
    type: Number,
    default: 0
  },
  averageOrderValue: {
    type: Number,
    default: 0
  },
  favoriteCategories: [{
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    score: Number
  }],
  favoriteBrands: [{
    brand: String,
    score: Number
  }],
  priceRange: {
    min: Number,
    max: Number,
    average: Number
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  customerLifetimeValue: {
    type: Number,
    default: 0
  },
  churnProbability: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Product Analytics Schema
const productAnalyticsSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  addToCart: {
    type: Number,
    default: 0
  },
  purchases: {
    type: Number,
    default: 0
  },
  revenue: {
    type: Number,
    default: 0
  },
  conversionRate: {
    type: Number,
    default: 0
  },
  cartAbandonmentRate: {
    type: Number,
    default: 0
  },
  avgRating: {
    type: Number,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  wishlistAdds: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
analyticsEventSchema.index({ eventType: 1, createdAt: -1 });
analyticsEventSchema.index({ userId: 1, createdAt: -1 });
analyticsEventSchema.index({ productId: 1, createdAt: -1 });
analyticsEventSchema.index({ sessionId: 1 });

salesAnalyticsSchema.index({ date: 1, period: 1 }, { unique: true });
customerBehaviorSchema.index({ userId: 1 }, { unique: true });
productAnalyticsSchema.index({ productId: 1, date: 1 }, { unique: true });

const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);
const SalesAnalytics = mongoose.model('SalesAnalytics', salesAnalyticsSchema);
const CustomerBehavior = mongoose.model('CustomerBehavior', customerBehaviorSchema);
const ProductAnalytics = mongoose.model('ProductAnalytics', productAnalyticsSchema);

export { AnalyticsEvent, SalesAnalytics, CustomerBehavior, ProductAnalytics };
