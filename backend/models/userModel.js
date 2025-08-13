import mongoose from "mongoose";

const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    isAdmin: {
      type: Boolean,
      required: true,
      default: false,
    },
    
    // Enhanced profile information
    firstName: String,
    lastName: String,
    avatar: String,
    phone: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say']
    },
    
    // Address information
    addresses: [{
      type: {
        type: String,
        enum: ['home', 'work', 'other'],
        default: 'home'
      },
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
      isDefault: { type: Boolean, default: false }
    }],
    
    // Social features
    socialProfile: {
      bio: { type: String, maxlength: 500 },
      isPublic: { type: Boolean, default: false },
      socialLinks: {
        instagram: String,
        twitter: String,
        facebook: String
      },
      interests: [String],
      followersCount: { type: Number, default: 0 },
      followingCount: { type: Number, default: 0 }
    },
    
    // Preferences
    preferences: {
      notifications: {
        email: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
        sms: { type: Boolean, default: false }
      },
      privacy: {
        showPurchases: { type: Boolean, default: false },
        showWishlist: { type: Boolean, default: false },
        allowFollowing: { type: Boolean, default: true }
      },
      shopping: {
        preferredCategories: [String],
        priceRange: {
          min: Number,
          max: Number
        },
        preferredBrands: [String]
      }
    },
    
    // Account status
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
    
    // Analytics data
    analytics: {
      totalOrders: { type: Number, default: 0 },
      totalSpent: { type: Number, default: 0 },
      averageOrderValue: { type: Number, default: 0 },
      favoriteCategory: String,
      registrationSource: String // 'direct', 'google', 'facebook'
    }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
