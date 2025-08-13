import mongoose from 'mongoose';

// Enhanced review schema with media and social features
const enhancedReviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    maxlength: 200
  },
  comment: {
    type: String,
    required: true,
    maxlength: 2000
  },
  images: [{
    url: String,
    caption: String,
    isVerified: {
      type: Boolean,
      default: false
    }
  }],
  videos: [{
    url: String,
    thumbnail: String,
    duration: Number,
    caption: String
  }],
  pros: [String],
  cons: [String],
  verifiedPurchase: {
    type: Boolean,
    default: false
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  unhelpfulCount: {
    type: Number,
    default: 0
  },
  helpfulVotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    helpful: Boolean,
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  replies: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    isSellerReply: {
      type: Boolean,
      default: false
    },
    repliedAt: {
      type: Date,
      default: Date.now
    }
  }],
  featured: {
    type: Boolean,
    default: false
  },
  tags: [String], // e.g., ['size-runs-small', 'good-quality', 'fast-shipping']
  mood: {
    type: String,
    enum: ['very-satisfied', 'satisfied', 'neutral', 'disappointed', 'very-disappointed']
  },
  recommendToFriends: {
    type: Boolean,
    default: true
  },
  wouldBuyAgain: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// User-generated content gallery
const ugcGallerySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  type: {
    type: String,
    enum: ['image', 'video', 'story', 'tutorial'],
    required: true
  },
  mediaUrl: {
    type: String,
    required: true
  },
  thumbnail: String,
  caption: {
    type: String,
    maxlength: 500
  },
  tags: [String],
  isPublic: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    commentedAt: {
      type: Date,
      default: Date.now
    }
  }],
  shares: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    platform: String, // 'facebook', 'instagram', 'twitter', 'internal'
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  featured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  engagement: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Social sharing and wishlist sharing
const sharedWishlistSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    maxlength: 500
  },
  products: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    notes: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  shareCode: {
    type: String,
    unique: true
  },
  sharedWith: [{
    email: String,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  category: {
    type: String,
    enum: ['wedding', 'birthday', 'holiday', 'baby', 'home', 'fashion', 'tech', 'other'],
    default: 'other'
  },
  eventDate: Date,
  budget: {
    min: Number,
    max: Number
  }
}, {
  timestamps: true
});

// Social proof notifications
const socialProofSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['recent_purchase', 'trending_product', 'low_stock', 'price_drop', 'review_alert'],
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  data: {
    count: Number, // number of recent purchases, reviews, etc.
    timeframe: String, // 'last_hour', 'today', 'this_week'
    location: String, // city/country for location-based social proof
    discount: Number, // for price drop notifications
    originalPrice: Number
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 1
  },
  displayUntil: Date
}, {
  timestamps: true
});

// User follow system for social features
const userFollowSchema = new mongoose.Schema({
  follower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  following: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'blocked'],
    default: 'accepted'
  },
  followedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Social activity feed
const socialActivitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['purchase', 'review', 'wishlist_add', 'ugc_post', 'follow', 'like'],
    required: true
  },
  data: {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EnhancedReview'
    },
    ugcPost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UGCGallery'
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  visibility: {
    type: String,
    enum: ['public', 'friends', 'private'],
    default: 'public'
  },
  isVisible: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
enhancedReviewSchema.index({ product: 1, rating: -1 });
enhancedReviewSchema.index({ user: 1, createdAt: -1 });
enhancedReviewSchema.index({ featured: 1, helpfulCount: -1 });
enhancedReviewSchema.index({ verifiedPurchase: 1, rating: -1 });

ugcGallerySchema.index({ product: 1, isApproved: 1, featured: -1 });
ugcGallerySchema.index({ user: 1, createdAt: -1 });
ugcGallerySchema.index({ type: 1, isPublic: 1 });

sharedWishlistSchema.index({ owner: 1 });
sharedWishlistSchema.index({ shareCode: 1 });
sharedWishlistSchema.index({ isPublic: 1, category: 1 });

socialProofSchema.index({ product: 1, type: 1, isActive: 1 });
socialProofSchema.index({ displayUntil: 1 });

userFollowSchema.index({ follower: 1, following: 1 }, { unique: true });
userFollowSchema.index({ following: 1, status: 1 });

socialActivitySchema.index({ user: 1, createdAt: -1 });
socialActivitySchema.index({ type: 1, visibility: 1, isVisible: 1 });

const EnhancedReview = mongoose.model('EnhancedReview', enhancedReviewSchema);
const UGCGallery = mongoose.model('UGCGallery', ugcGallerySchema);
const SharedWishlist = mongoose.model('SharedWishlist', sharedWishlistSchema);
const SocialProof = mongoose.model('SocialProof', socialProofSchema);
const UserFollow = mongoose.model('UserFollow', userFollowSchema);
const SocialActivity = mongoose.model('SocialActivity', socialActivitySchema);

export { 
  EnhancedReview, 
  UGCGallery, 
  SharedWishlist, 
  SocialProof, 
  UserFollow, 
  SocialActivity 
};
