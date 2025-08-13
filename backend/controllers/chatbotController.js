import asyncHandler from '../middlewares/asyncHandler.js';
import { ChatSession, FAQ, QuickResponse, Intent } from '../models/chatbotModel.js';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import Order from '../models/orderModel.js';
import { v4 as uuidv4 } from 'uuid';

// Simple intent matching (in production, you'd use a proper NLP service)
const matchIntent = (message) => {
  const lowerMessage = message.toLowerCase();
  
  // Greeting patterns
  if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
    return 'greeting';
  }
  
  // Order inquiry patterns
  if (lowerMessage.match(/(order|track|tracking|status|where is my)/)) {
    return 'order_inquiry';
  }
  
  // Product inquiry patterns
  if (lowerMessage.match(/(product|item|recommend|suggest|looking for)/)) {
    return 'product_inquiry';
  }
  
  // Shipping patterns
  if (lowerMessage.match(/(ship|shipping|delivery|when will)/)) {
    return 'shipping_inquiry';
  }
  
  // Return patterns
  if (lowerMessage.match(/(return|refund|exchange|cancel)/)) {
    return 'return_inquiry';
  }
  
  // Help patterns
  if (lowerMessage.match(/(help|support|problem|issue)/)) {
    return 'help';
  }
  
  return 'general';
};

// Generate bot responses based on intent and context
const generateBotResponse = async (intent, message, context) => {
  const responses = {
    greeting: [
      "Hello! I'm your shopping assistant. How can I help you today?",
      "Hi there! Welcome to our store. What are you looking for?",
      "Hey! I'm here to help you with your shopping needs. What can I do for you?"
    ],
    
    order_inquiry: [
      "I can help you track your order. Could you please provide your order number?",
      "Let me help you with your order. Do you have your order ID handy?",
      "I'll be happy to check your order status. What's your order number?"
    ],
    
    product_inquiry: [
      "I'd be happy to help you find the perfect product! What are you looking for?",
      "Let me help you discover some great products. What category interests you?",
      "I can recommend products based on your preferences. Tell me what you need!"
    ],
    
    shipping_inquiry: [
      "We offer various shipping options. Standard shipping takes 3-5 business days, while express shipping is 1-2 days.",
      "Our shipping policies vary by location. Where are you located?",
      "I can provide shipping information. Are you asking about a specific order or general shipping options?"
    ],
    
    return_inquiry: [
      "I can help you with returns and refunds. Do you have an order you'd like to return?",
      "Our return policy allows returns within 30 days. What item would you like to return?",
      "I'll assist you with the return process. Can you tell me about the item you want to return?"
    ],
    
    help: [
      "I'm here to help! You can ask me about orders, products, shipping, returns, or anything else.",
      "I can assist with order tracking, product recommendations, shipping info, and more. What do you need help with?",
      "Feel free to ask me about our products, your orders, shipping, or any other questions you might have."
    ],
    
    general: [
      "I understand you have a question. Could you provide more details so I can better assist you?",
      "I'd like to help you with that. Can you tell me more about what you're looking for?",
      "Let me try to help you. Could you rephrase your question or provide more context?"
    ]
  };
  
  const responseList = responses[intent] || responses.general;
  return responseList[Math.floor(Math.random() * responseList.length)];
};

// @desc    Start or get chat session
// @route   POST /api/chatbot/session
// @access  Public
const getChatSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.body;
  const userId = req.user ? req.user._id : null;
  const guestId = req.body.guestId || uuidv4();
  
  let session;
  
  if (sessionId) {
    session = await ChatSession.findOne({ sessionId });
  }
  
  if (!session) {
    const newSessionId = uuidv4();
    session = new ChatSession({
      sessionId: newSessionId,
      user: userId,
      guestId: userId ? null : guestId,
      status: 'active',
      messages: [{
        sender: 'bot',
        message: "Hello! I'm your AI shopping assistant. How can I help you today?",
        timestamp: new Date()
      }]
    });
    await session.save();
  }
  
  res.json({
    success: true,
    data: {
      sessionId: session.sessionId,
      messages: session.messages,
      status: session.status
    }
  });
});

// @desc    Send message to chatbot
// @route   POST /api/chatbot/message
// @access  Public
const sendMessage = asyncHandler(async (req, res) => {
  const { sessionId, message } = req.body;
  
  if (!sessionId || !message) {
    res.status(400);
    throw new Error('Session ID and message are required');
  }
  
  const session = await ChatSession.findOne({ sessionId });
  
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }
  
  // Add user message
  session.messages.push({
    sender: 'user',
    message: message,
    timestamp: new Date()
  });
  
  // Analyze intent and generate response
  const intent = matchIntent(message);
  let botResponse = await generateBotResponse(intent, message, session.context);
  
  // Handle specific intents with database lookups
  if (intent === 'order_inquiry' && session.user) {
    const orderPattern = message.match(/order\s*#?(\w+)/i);
    if (orderPattern) {
      const orderId = orderPattern[1];
      const order = await Order.findOne({ 
        _id: orderId, 
        user: session.user 
      });
      
      if (order) {
        botResponse = `I found your order #${order._id}. Status: ${order.orderStatus}. Total: $${order.totalPrice}`;
        session.context.lastOrderId = order._id;
      } else {
        botResponse = "I couldn't find that order number. Please check and try again, or I can show you your recent orders.";
      }
    } else if (session.user) {
      const recentOrders = await Order.find({ user: session.user })
        .sort({ createdAt: -1 })
        .limit(3);
      
      if (recentOrders.length > 0) {
        botResponse = "Here are your recent orders:\n" + 
          recentOrders.map(order => 
            `Order #${order._id} - ${order.orderStatus} - $${order.totalPrice}`
          ).join('\n');
      } else {
        botResponse = "You don't have any recent orders. Would you like to browse our products?";
      }
    }
  }
  
  if (intent === 'product_inquiry') {
    const productKeywords = extractProductKeywords(message);
    if (productKeywords.length > 0) {
      const products = await Product.find({
        $or: [
          { name: { $regex: productKeywords.join('|'), $options: 'i' } },
          { description: { $regex: productKeywords.join('|'), $options: 'i' } },
          { tags: { $in: productKeywords } }
        ]
      }).limit(3);
      
      if (products.length > 0) {
        botResponse = "I found some products that might interest you:\n" +
          products.map(product => 
            `${product.name} - $${product.price} (Rating: ${product.rating}/5)`
          ).join('\n') + 
          "\n\nWould you like more details about any of these products?";
      }
    }
  }
  
  // Add bot response
  session.messages.push({
    sender: 'bot',
    message: botResponse,
    timestamp: new Date(),
    metadata: { intent, confidence: 0.8 }
  });
  
  // Update context
  session.context.currentTopic = intent;
  session.context.conversationFlow.push(intent);
  
  await session.save();
  
  res.json({
    success: true,
    data: {
      message: botResponse,
      intent,
      sessionId: session.sessionId
    }
  });
});

// @desc    Get chat history
// @route   GET /api/chatbot/history/:sessionId
// @access  Private
const getChatHistory = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  
  const session = await ChatSession.findOne({ sessionId });
  
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }
  
  // Check if user owns this session
  if (session.user && (!req.user || session.user.toString() !== req.user._id.toString())) {
    res.status(403);
    throw new Error('Access denied');
  }
  
  res.json({
    success: true,
    data: {
      sessionId: session.sessionId,
      messages: session.messages,
      status: session.status,
      createdAt: session.createdAt
    }
  });
});

// @desc    Rate chat session
// @route   POST /api/chatbot/rate
// @access  Public
const rateSession = asyncHandler(async (req, res) => {
  const { sessionId, rating, feedback } = req.body;
  
  if (!sessionId || !rating) {
    res.status(400);
    throw new Error('Session ID and rating are required');
  }
  
  const session = await ChatSession.findOne({ sessionId });
  
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }
  
  session.satisfaction.rating = rating;
  session.satisfaction.feedback = feedback || '';
  session.satisfaction.ratedAt = new Date();
  session.status = 'resolved';
  session.resolvedAt = new Date();
  
  await session.save();
  
  res.json({
    success: true,
    message: 'Thank you for your feedback!'
  });
});

// @desc    Get FAQ suggestions
// @route   GET /api/chatbot/faq
// @access  Public
const getFAQSuggestions = asyncHandler(async (req, res) => {
  const { query } = req.query;
  
  let faqs;
  
  if (query) {
    faqs = await FAQ.find({
      $or: [
        { question: { $regex: query, $options: 'i' } },
        { keywords: { $in: [new RegExp(query, 'i')] } }
      ],
      isActive: true
    }).limit(5).sort({ usageCount: -1 });
  } else {
    faqs = await FAQ.find({ isActive: true })
      .limit(10)
      .sort({ usageCount: -1 });
  }
  
  res.json({
    success: true,
    data: faqs
  });
});

// @desc    Escalate to human agent
// @route   POST /api/chatbot/escalate
// @access  Private
const escalateToHuman = asyncHandler(async (req, res) => {
  const { sessionId, reason } = req.body;
  
  const session = await ChatSession.findOne({ sessionId });
  
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }
  
  session.status = 'escalated';
  session.escalatedAt = new Date();
  session.priority = 'high';
  
  // Add escalation message
  session.messages.push({
    sender: 'bot',
    message: "I've escalated your query to our human support team. They'll be with you shortly!",
    timestamp: new Date(),
    metadata: { escalation: true, reason }
  });
  
  await session.save();
  
  res.json({
    success: true,
    message: 'Your query has been escalated to our support team'
  });
});

// Helper function to extract product keywords
const extractProductKeywords = (message) => {
  const productTerms = [
    'laptop', 'phone', 'tablet', 'computer', 'headphones', 'speaker',
    'shirt', 'dress', 'shoes', 'jacket', 'pants', 'watch',
    'book', 'toy', 'game', 'furniture', 'home', 'kitchen',
    'beauty', 'makeup', 'skincare', 'health', 'fitness'
  ];
  
  const words = message.toLowerCase().split(/\s+/);
  return words.filter(word => productTerms.includes(word));
};

export {
  getChatSession,
  sendMessage,
  getChatHistory,
  rateSession,
  getFAQSuggestions,
  escalateToHuman
};
