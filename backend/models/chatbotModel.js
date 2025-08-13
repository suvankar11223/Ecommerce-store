import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  sender: {
    type: String,
    enum: ['user', 'bot', 'admin'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
});

const chatSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  guestId: {
    type: String // For non-logged-in users
  },
  status: {
    type: String,
    enum: ['active', 'resolved', 'escalated', 'closed'],
    default: 'active'
  },
  category: {
    type: String,
    enum: ['general', 'product_inquiry', 'order_status', 'technical_support', 'complaint', 'feedback'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  messages: [chatMessageSchema],
  context: {
    currentTopic: String,
    userIntent: String,
    extractedEntities: mongoose.Schema.Types.Mixed,
    conversationFlow: [String],
    lastProductViewed: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    lastOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    }
  },
  satisfaction: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: String,
    ratedAt: Date
  },
  assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  escalatedAt: Date,
  resolvedAt: Date
}, {
  timestamps: true
});

// FAQ Schema for bot responses
const faqSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  keywords: [String],
  category: {
    type: String,
    enum: ['general', 'shipping', 'returns', 'payments', 'products', 'account'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  effectiveness: {
    type: Number,
    default: 0 // Based on user ratings
  }
}, {
  timestamps: true
});

// Quick responses for common scenarios
const quickResponseSchema = new mongoose.Schema({
  trigger: {
    type: String,
    required: true
  },
  response: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['greeting', 'goodbye', 'help', 'error', 'product_info', 'order_status'],
    required: true
  },
  conditions: {
    userType: String, // 'guest', 'registered', 'premium'
    timeOfDay: String, // 'morning', 'afternoon', 'evening', 'night'
    context: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Intent classification for better responses
const intentSchema = new mongoose.Schema({
  intent: {
    type: String,
    required: true,
    unique: true
  },
  patterns: [String], // Training phrases
  responses: [String], // Possible bot responses
  requiresAuth: {
    type: Boolean,
    default: false
  },
  actions: [String], // Actions to trigger (e.g., 'fetch_order', 'recommend_product')
  confidence: {
    type: Number,
    default: 0.5
  }
}, {
  timestamps: true
});

// Bot analytics
const chatAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  totalSessions: {
    type: Number,
    default: 0
  },
  resolvedSessions: {
    type: Number,
    default: 0
  },
  escalatedSessions: {
    type: Number,
    default: 0
  },
  averageSessionLength: {
    type: Number,
    default: 0
  },
  averageResponseTime: {
    type: Number,
    default: 0
  },
  topQuestions: [{
    question: String,
    count: Number
  }],
  satisfactionRating: {
    type: Number,
    default: 0
  },
  commonIssues: [{
    issue: String,
    count: Number
  }]
}, {
  timestamps: true
});

// Indexes for efficient querying
chatSessionSchema.index({ sessionId: 1 });
chatSessionSchema.index({ user: 1, createdAt: -1 });
chatSessionSchema.index({ status: 1, createdAt: -1 });
faqSchema.index({ keywords: 1, category: 1 });
quickResponseSchema.index({ trigger: 1, type: 1 });
intentSchema.index({ intent: 1 });
chatAnalyticsSchema.index({ date: 1 });

const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
const FAQ = mongoose.model('FAQ', faqSchema);
const QuickResponse = mongoose.model('QuickResponse', quickResponseSchema);
const Intent = mongoose.model('Intent', intentSchema);
const ChatAnalytics = mongoose.model('ChatAnalytics', chatAnalyticsSchema);

export { ChatSession, FAQ, QuickResponse, Intent, ChatAnalytics };
